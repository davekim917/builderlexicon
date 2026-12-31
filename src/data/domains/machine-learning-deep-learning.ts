import type { LexiconTerm } from '../types';

/** Machine Learning & Deep Learning (75 of 75). */
export const MACHINE_LEARNING_DEEP_LEARNING_TERMS: LexiconTerm[] = [
  {
    slug: "data-leakage",
    term: "Data leakage / lookahead bias",
    aka: [
      "lookahead bias",
      "target leakage",
      "future leakage",
      "train-test contamination",
      "data-leakage-lookahead-bias",
      "preprocessing-leakage"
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
    relatedTerms: ["scd-type-2", "calibration-curve", "contrastive-learning-triplets"],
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
            label: "AUC, backtest to live",
            value: "0.98 to 0.54"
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
            label: "AUC, backtest to live",
            value: "0.76 to 0.74"
          },
          explanation: "Features use only events before label_date and the scaler is fit on training rows, so the backtest predicts live performance."
        }
      ]
    }
  },
  {
    slug: "precision-recall-threshold",
    term: "Precision–recall tradeoff & threshold tuning",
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
    relatedTerms: ["data-leakage", "logo-vs-net-dollar-retention", "base-rate-neglect"],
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
    term: "Probability calibration (Platt / isotonic)",
    aka: ["Platt vs isotonic", "Platt scaling", "isotonic regression", "post-hoc calibration", "temperature scaling", "reliability diagram", "expected calibration error (ECE)", "Brier score"],
    domain: "machine-learning-deep-learning",
    short: "Predicted 30% should happen about 30% of the time; if not, refit scores with Platt or isotonic on held-out data.",
    definition: "A model is calibrated when its predicted probabilities match real-world frequencies, so events predicted at 30% happen roughly 30% of the time. Ranking cases well is not enough. Check calibration with a reliability diagram and fix it post hoc by fitting a map from scores to observed frequencies on data the model never trained on. Platt scaling fits a two-parameter sigmoid and is stable on small sets, isotonic regression fits any monotone step function but overfits small sets, and temperature scaling is the one-parameter variant for neural networks.",
    voiceLineage: {
      primaryVoice: "Chip Huyen · ML Systems",
      voiceId: "huyen-husain-yan-liu",
      traditionNote: "An ML systems concern: scores that feed expected-value math must be probabilities, not just rankings."
    },
    typicalValues: ["Isotonic needs about 1,000+ calibration rows; use Platt or temperature scaling below that", "Calibration split: 10–20% of labeled data, disjoint from training and test", "Target ECE under about 2 percentage points on the test split; report Brier score too"],
    implementationNotes: ["Plot a reliability diagram whenever probabilities feed expected-value math or budget allocation; ROC-AUC does not show miscalibration.", "Choose by calibration-set size and curve shape: Platt suits the S-shaped distortion of boosted trees and SVMs, isotonic handles odd shapes such as random forests' underconfidence at the extremes.", "Use `CalibratedClassifierCV(method='sigmoid')` or `method='isotonic'` with cross-validation, or calibrate a frozen model on a dedicated split.", "Evaluate on a third split, not the one used to fit the calibrator.", "Recalibrate after every retrain, oversampling/SMOTE, class re-weighting or significant drift."],
    antiPatterns: ["Multiplying raw predict_proba() from an oversampled or SMOTE-trained classifier by dollar values.", "Treating a high-AUC model's scores as true probabilities, or expecting calibration to raise AUC.", "Fitting the calibrator on the training set, which leaves held-out probabilities just as overconfident.", "Using isotonic regression on 200 calibration rows and shipping its step-function artifacts.", "Calibrating once and reusing the mapping across retrains."],
    triggerPhrases: ["predict_proba is not a real probability", "probabilities are overconfident", "calibrate the model", "platt or isotonic", "fix the reliability curve", "expected revenue", "propensity score", "risk score"],
    companionTerms: [
      "precision-recall-threshold",
      "prediction-interval"
    ],
    relatedTerms: ["data-leakage", "adstock-diminishing-returns", "pinball-vs-winkler-interval-score"],
    promptRule: "Fit Platt (small sets) or isotonic (1,000+ rows) on a held-out split before using probabilities in expected-value math, and report Brier and ECE on a separate test split.",
    promptAvoid: "raw predict_proba() from resampled models multiplied by dollars, calibrating on training data, or isotonic on tiny sets",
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
    term: "Data drift vs. concept drift",
    aka: [
      "data drift",
      "covariate shift",
      "concept drift",
      "model drift",
      "PSI",
      "population stability index"
    ],
    domain: "machine-learning-deep-learning",
    short: "Inputs shifting (data drift) is different from the relationship from input to outcome changing (concept drift).",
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
    relatedTerms: ["data-leakage", "eval-harness", "pretraining-next-token-prediction"],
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
    term: "Data-centric AI (label quality vs. model tweaks)",
    aka: ["data-centric ai", "label consistency first", "fix the data not the model", "data iteration loop"],
    domain: "machine-learning-deep-learning",
    short: "Hold the model roughly fixed and improve the data, because label disagreements can flag correctable mistakes.",
    definition: "Data-centric AI keeps the model architecture roughly fixed and iterates on the dataset instead: making labels consistent, tightening labeling instructions and adding examples for the slices that error analysis shows are failing. When two annotators label the same case differently, check for mistakes or unclear instructions before treating the case as inherently ambiguous. The loop is error analysis, a targeted data fix, retraining the same configuration, and re-measuring on a frozen validation set.",
    voiceLineage: {
      primaryVoice: "Andrew Ng · Data-Centric AI",
      voiceId: "andrew-ng",
      traditionNote: "Comes from applied deep learning practice where well-tuned off-the-shelf models had largely converged, so the remaining gains came from making labels consistent and data coverage deliberate rather than from new architectures."
    },
    typicalValues: [
      "Double-label 100–200 random items before training; Cohen's κ below about 0.6 on a class is a reason to review its labeling definition",
      "Review the top 2–5% of training items ranked by model-label disagreement or per-example loss first",
      "Keep validation data fixed while relabeling training data. Save a separate test set for final evaluation"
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
      caption: "Validation error vs labeled examples. Doubling capacity on noisy labels moves error at 50k only from 0.307 to 0.288; lowering the simulated noise floor to 0.03 with the same model drops it to 0.237. Compare the presets.",
      xLabel: "Labeled training examples (thousands)",
      yLabel: "Error rate",
      xRange: [1, 50],
      yRange: [0, 1],
      formulaId: "learning-curve",
      sliders: [
        { id: "noise", label: "Assumed error floor from label noise", min: 0, max: 0.2, step: 0.01, defaultValue: 0.1 },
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
    term: "Bias–variance tradeoff & learning curves",
    aka: ["underfitting vs overfitting", "high bias or high variance", "train-dev error gap", "bias-variance decomposition", "overfitting"],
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
    term: "Systematic error analysis & slice evaluation",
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
    term: "Train / dev / test split & distribution alignment",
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
    term: "Regularization (L1 / L2 / weight decay / dropout)",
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
    term: "Gradient descent, learning rate & warmup schedules",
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
    relatedTerms: ["calibration-curve", "data-leakage", "statistical-power-mde", "loss-function"],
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
    term: "Batch normalization vs. layer normalization",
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
    term: "Vanishing & exploding gradients (residual connections)",
    aka: ["vanishing gradient problem", "exploding gradients", "gradient flow", "saturating activations"],
    domain: "machine-learning-deep-learning",
    short: "Backpropagated gradients shrink or blow up across many layers; residual paths and careful init keep them usable.",
    definition: "Backpropagation multiplies layer Jacobians that depend on both weights and activation derivatives. Repeated contraction can leave early layers with tiny gradients, while repeated amplification can make updates blow up. Saturating activations such as the logistic sigmoid make this worse because their derivative is at most 0.25 and near zero once a unit saturates. Residual connections give the gradient an identity path around each block, variance-preserving initialization and normalization help stabilize gradient flow, and clipping limits large gradient norms.",
    voiceLineage: {
      primaryVoice: "Andrew Ng · Deep Learning",
      voiceId: "andrew-ng",
      traditionNote: "Comes from the analysis of why deep and recurrent networks were hard to train, which led to non-saturating activations, variance-preserving initialization and identity shortcut connections."
    },
    typicalValues: [
      "The logistic sigmoid's derivative peaks at 0.25, so ten sigmoid derivatives multiply to at most 0.25^10, about 1e-6, before accounting for weights",
      "He (Kaiming) initialization with variance 2 / fan_in for ReLU layers; Xavier (Glorot) with 2 / (fan_in + fan_out) for tanh",
      "Clip the global gradient norm at about 1.0 for transformers and RNNs"
    ],
    implementationNotes: [
      "Log per-layer gradient norms (`p.grad.norm()` for each layer's parameters after `loss.backward()`) for the first few hundred steps.",
      "Use ReLU-family or GELU activations in hidden layers and keep sigmoid for output probabilities or gates.",
      "Add residual connections (`x + block(x)`) with pre-normalization in deep stacks.",
      "Initialize with the scheme that matches the activation, and scale residual branch outputs down in very deep models.",
      "For NaN loss, check for invalid operations and exploding gradients. If gradients explode, lower the learning rate and clip norms."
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
      caption: "Sigmoid output vs pre-activation: the steepest slope is 0.25, so the activation alone shrinks gradients. At z ≈ 2.2 the output reaches 90% of its maximum. The tanh-shaped preset reaches slope 1; the bad-bias preset saturates units at z = 0.",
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
    term: "Class imbalance (ROC-AUC vs. PR-AUC & focal loss)",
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
    term: "Cost-sensitive confusion matrix & expected value",
    aka: ["expected value framework", "cost matrix", "misclassification costs", "expected cost of errors", "profit curve", "expected value threshold", "cost-benefit threshold"],
    domain: "machine-learning-deep-learning",
    short: "Price each confusion-matrix cell and pick the threshold that minimizes expected cost, not the default 0.5.",
    definition: "A confusion matrix counts true positives, false negatives, false positives and true negatives at one decision threshold; attaching a business cost or value to each cell turns it into an expected-value calculation. With calibrated probabilities the best threshold follows directly from those prices, and in the common case it is the cost of acting divided by the cost of a miss. A profit curve plots total expected value across thresholds so the peak can be read off. The 0.5 default and the F1-maximizing cutoff ignore costs, so they are almost never the best choice.",
    voiceLineage: {
      primaryVoice: "Andrew Ng · ML Diagnostics",
      voiceId: "andrew-ng",
      traditionNote: "Draws on decision theory as used in machine learning diagnostics, where a classifier's errors are priced so that model choice and threshold choice follow from expected cost rather than a symmetric accuracy score."
    },
    typicalValues: ["General Elkan (2001) threshold: p* = (C_FP − C_TN) / ((C_FP − C_TN) + (C_FN − C_TP))", "When every flagged case costs c_act and acting prevents the full miss cost: act if p > c_act / c_miss (5 / 150 ≈ 0.033), the same as cost per action ÷ value per true positive", "Treat capacity as a constraint on how many cases can be flagged, for example 500 reviews a day", "Recompute the threshold whenever costs, prevalence or calibration change"],
    implementationNotes: ["Get the cost of acting on a flagged case and the value of a caught positive from the business owner, and store them with the model version so the threshold can be audited.", "Calibrate scores on held-out data first (isotonic or Platt via `CalibratedClassifierCV`); thresholds on raw scores drift with every retrain.", "Sweep thresholds on a validation set at true prevalence, compute expected cost = sum of each cell's count × its cost (or plot the profit curve), and take the best point within capacity.", "Report the confusion matrix and expected cost at the chosen threshold, not only AUC.", "Monitor realized value per flagged case after launch."],
    antiPatterns: ["Using predict() and its implicit 0.5 cutoff for a problem with asymmetric costs, such as fraud at 2% prevalence.", "Optimizing F1 when the business has explicit, unequal costs for each error type.", "Computing expected cost or setting the threshold on uncalibrated scores, for example from a resampled model.", "Setting a threshold that flags more cases than the review team can process, so the queue overflows on day one."],
    triggerPhrases: ["what threshold should we use", "is 0.5 the right cutoff", "false positives cost us money", "missing fraud is expensive", "how many cases should we flag", "how many customers to contact", "maximize profit from the model", "what is this model worth"],
    companionTerms: ["precision-recall-threshold", "calibration-curve"],
    relatedTerms: ["overall-evaluation-criterion", "guardrail-metrics-experiment", "data-leakage", "type-i-vs-type-ii-error"],
    promptRule: "Price each confusion-matrix cell, calibrate the scores, and choose the threshold with the lowest expected cost (highest expected value) within operational capacity.",
    promptAvoid: "default 0.5 or F1-maximizing thresholds, and accuracy as the target when error costs are unequal",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "10,000 transactions, 2% fraud, $150 per missed fraud and $5 per review. The 0.5 default costs $19,105; the cost-optimal 0.033 threshold costs $8,915 despite 713 false alarms. Step through the thresholds and click cells for the math.",
      "rowLabels": ["Actual fraud (200)", "Actual legit (9,800)"], "colLabels": ["Flagged for review", "Passed"], "colorScale": "status", "modes": [{"id": "t050", "label": "Threshold 0.50 (default)", "cells": [[{"value": 76, "display": "76", "detail": "Caught fraud: 76 × $5 review = $380, and each avoids a $150 chargeback.", "state": "active"}, {"value": 124, "display": "124", "detail": "Missed fraud: 124 × $150 chargeback = $18,600.", "state": "warn"}], [{"value": 25, "display": "25", "detail": "False alarms: 25 × $5 review = $125. Precision = 76/101 = 75.2%.", "state": "active"}, {"value": 9775, "display": "9,775", "detail": "Correctly passed: 9,775 legitimate transactions, no cost.", "state": "active"}]], "summaryReadout": {"label": "Expected cost per 10,000 transactions", "value": "$19,105 (recall 38%)"}}, {"id": "t020", "label": "Threshold 0.20", "cells": [[{"value": 120, "display": "120", "detail": "Caught fraud: 120 × $5 review = $600, and each avoids a $150 chargeback.", "state": "active"}, {"value": 80, "display": "80", "detail": "Missed fraud: 80 × $150 chargeback = $12,000.", "state": "warn"}], [{"value": 119, "display": "119", "detail": "False alarms: 119 × $5 review = $595. Precision = 120/239 = 50.2%.", "state": "active"}, {"value": 9681, "display": "9,681", "detail": "Correctly passed: 9,681 legitimate transactions, no cost.", "state": "active"}]], "summaryReadout": {"label": "Expected cost per 10,000 transactions", "value": "$13,195 (recall 60%)"}}, {"id": "t033", "label": "Threshold 0.033 (cost-optimal)", "cells": [[{"value": 170, "display": "170", "detail": "Caught fraud: 170 × $5 review = $850, and each avoids a $150 chargeback.", "state": "active"}, {"value": 30, "display": "30", "detail": "Missed fraud: 30 × $150 chargeback = $4,500.", "state": "warn"}], [{"value": 713, "display": "713", "detail": "False alarms: 713 × $5 review = $3,565. Precision = 170/883 = 19.3%.", "state": "warn"}, {"value": 9087, "display": "9,087", "detail": "Correctly passed: 9,087 legitimate transactions, no cost.", "state": "active"}]], "summaryReadout": {"label": "Expected cost per 10,000 transactions", "value": "$8,915 (recall 85%)"}}, {"id": "t010", "label": "Threshold 0.01", "cells": [[{"value": 187, "display": "187", "detail": "Caught fraud: 187 × $5 review = $935, and each avoids a $150 chargeback.", "state": "active"}, {"value": 13, "display": "13", "detail": "Missed fraud: 13 × $150 chargeback = $1,950.", "state": "warn"}], [{"value": 1630, "display": "1,630", "detail": "False alarms: 1,630 × $5 review = $8,150. Precision = 187/1817 = 10.3%.", "state": "warn"}, {"value": 8170, "display": "8,170", "detail": "Correctly passed: 8,170 legitimate transactions, no cost.", "state": "active"}]], "summaryReadout": {"label": "Expected cost per 10,000 transactions", "value": "$11,035 (recall 94%)"}}]
    }
  },
  {
    slug: "feature-store-point-in-time",
    term: "Feature store & point-in-time correctness",
    aka: ["point-in-time feature retrieval", "as-of feature join", "offline-online feature store", "time-travel features"],
    domain: "machine-learning-deep-learning",
    short: "Training rows must use feature versions valid and available at prediction time. An as-of join must check both.",
    definition: "A feature store keeps feature values with timestamps for when each version became valid and available, serving the latest values online and historical values offline for training. Point-in-time correctness means every training example joins the most recent valid feature value available at its prediction timestamp, excluding later publications and revisions that would leak future information. A time-to-live on features should match what the online store would have served, so stale values become missing in training exactly as they would in production.",
    voiceLineage: {
      primaryVoice: "Chip Huyen · ML Systems",
      voiceId: "huyen-husain-yan-liu",
      traditionNote: "Comes from ML platform engineering, where shared offline and online feature stores were built so that training sets are reconstructed with time-travel joins that match what serving could actually have seen."
    },
    typicalValues: [
      "Require `feature_ts <= prediction_ts AND available_ts <= prediction_ts`. Per entity and prediction timestamp, take the latest feature time, then its latest eligible revision",
      "Set a feature TTL equal to the online store's expiry (for example 30 days) and null older values in training",
      "For immediately available, unrevised snapshots, use Snowflake `ASOF JOIN ... MATCH_CONDITION(l.prediction_ts >= f.feature_ts) ON l.customer_id = f.customer_id` or Feast `get_historical_features`"
    ],
    implementationNotes: [
      "Store each version with its entity key, `feature_ts` and actual serving availability time `available_ts`. Never overwrite history in place.",
      "Build training sets from (entity, prediction_ts, label) with an as-of join. Keep the prediction time separate from the outcome time.",
      "Apply the online TTL in the offline join so stale features are missing in training as they would be at serving time.",
      "Test that every joined version satisfies `feature_ts <= prediction_ts AND available_ts <= prediction_ts`."
    ],
    antiPatterns: [
      "Joining labels to the current customer feature table, so every row sees values computed after the outcome.",
      "Using `feature_ts < prediction_ts + 1 day` and pulling in same-day events after prediction.",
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
    promptRule: "Join each entity to the latest feature version valid and available by prediction time. Apply the online TTL so stale features are null.",
    promptAvoid: "joins to current feature tables or versions published or revised after prediction time.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Here label_ts is prediction time. Snapshots are available at feature_ts and never revised. The latest join leaks on all 4 rows. The as-of join avoids leakage. The 30-day TTL nulls C3's 40-day-old feature.",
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
          sqlSnippet: "SELECT l.customer_id, l.label_ts, f.feature_ts, f.orders_90d, l.churned_next_30d\nFROM label_events l\nLEFT JOIN customer_features f ON f.customer_id = l.customer_id\n AND f.feature_ts <= l.label_ts\nQUALIFY ROW_NUMBER() OVER (PARTITION BY l.customer_id, l.label_ts ORDER BY f.feature_ts DESC) = 1\nORDER BY l.customer_id, l.label_ts;",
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
    term: "Training–serving skew",
    aka: ["train-serve skew", "online-offline feature mismatch", "serving skew", "feature parity bug", "feature-skew"],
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
    relatedTerms: ["concept-drift", "data-leakage", "semantic-drift-unchanged-schema", "schema-registry-enforcement"],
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
    term: "Gradient boosted decision trees (GBDT) on tabular data",
    aka: ["gradient boosting", "XGBoost", "LightGBM", "CatBoost", "boosted trees"],
    domain: "machine-learning-deep-learning",
    short: "An additive ensemble of shallow trees, each fit to the previous ensemble's errors; the default strong model for tabular data.",
    definition: "Classical gradient boosting builds an ensemble one shallow tree at a time, fitting each new tree to the negative gradient of the loss with respect to the current predictions and adding it with a small learning rate. Second-order methods also use loss curvature. Predictions are a base score plus the sum of every tree's leaf value, computed in the model's raw margin space (log-odds for binary classification), and only then passed through the inverse link function. On structured, tabular data with mixed feature types and missing values, tuned GBDTs remain the strong baseline that deep models must beat.",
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
          reconciliationNote: "-1.39 + 1.32 + 0.67 + 0.25 = 0.85 log-odds, and the sigmoid of 0.85 is 0.70; every addition happens in margin space before the inverse link function."
        },
        {
          id: "mixed-space",
          label: "Probability base + margins (wrong)",
          root: {
            label: "Correct P(churn) for customer 1042; the parts below sum to 2.44",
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
    term: "SHAP & feature attribution (global vs. local)",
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
    term: "Hyperparameter search & validation overfitting",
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
    term: "Learned embeddings & representation spaces",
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
    relatedTerms: ["entity-resolution-mdm", "data-leakage", "calibration-curve", "vector-database"],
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
    term: "Transfer learning & freezing layers",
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
    term: "Self-supervised pretraining",
    aka: ["self-supervised learning", "pretext task", "masked modeling", "SSL pretraining"],
    domain: "machine-learning-deep-learning",
    short: "Learn representations from unlabeled data by predicting hidden parts of it, then fine-tune on a few labels.",
    definition: "Self-supervised pretraining creates its own training signal from unlabeled data, for example by masking tokens or image patches and predicting them, predicting the next token, or pulling two augmented views of the same item together. The resulting encoder captures structure that transfers to downstream tasks, so a small labeled set can fine-tune it to accuracy that would otherwise need far more labels. The pretext task and data curation decide what is learned: weak augmentations invite shortcuts, and benchmark data that leaks into the pretraining corpus inflates downstream scores.",
    voiceLineage: {
      primaryVoice: "Andrej Karpathy · Representation Learning",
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
    term: "Contrastive learning & metric spaces",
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
    term: "Shadow mode & canary ML deployments",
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
      "Canary steps such as 1%, 5%, 25%, then 100%, holding each step long enough to reach the guardrails' minimum sample",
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
    term: "Online real-time vs. batch ML inference",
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
    term: "Degenerate feedback loop",
    aka: ["selective labels problem", "model-induced selection bias", "self-fulfilling predictions"],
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
    term: "Active learning & uncertainty sampling",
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
    term: "Weak supervision & programmatic labeling",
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
    term: "Stratified & group k-fold cross-validation",
    aka: ["k-fold cross-validation", "GroupKFold", "StratifiedKFold", "grouped cross-validation", "cross-validation"],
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
    term: "Double descent & interpolation regime",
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
      caption: "Test error falls in the classical regime, peaks near the interpolation threshold (x = 10, params ≈ samples), then descends again in the overparameterized regime. Label noise and fewer examples steepen the peak.",
      xLabel: "Capacity (10 = interpolation threshold, params ≈ samples)",
      yLabel: "Test error",
      xRange: [0, 20],
      yRange: [0, 2.6],
      formulaId: "double-descent",
      sliders: [
        { id: "samples", label: "Training examples", min: 200, max: 5000, step: 100, defaultValue: 1000 },
        { id: "noise", label: "Label-noise floor", min: 0, max: 0.3, step: 0.01, defaultValue: 0.05 }
      ],
      presets: [
        { label: "Clean labels, 1,000 examples", values: { samples: 1000, noise: 0.05 } },
        { label: "Noisy labels, 500 examples", values: { samples: 500, noise: 0.2 } }
      ],
      readouts: [
        { id: "classicalMin", label: "Classical sweet-spot error" },
        { id: "peakError", label: "Peak at interpolation threshold" },
        { id: "overparamError", label: "Overparameterized error (x = 20)" }
      ]
    }
  },
  {
    slug: "model-compression-distillation",
    term: "Knowledge distillation & model pruning",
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
    relatedTerms: ["query-cost-attribution", "data-leakage", "precision-recall-threshold", "quantization-calibration-outliers"],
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
    term: "Baseline model",
    aka: ["heuristic baseline", "rules before ML", "simplest model first", "non-ML baseline"],
    domain: "machine-learning-deep-learning",
    short: "Ship a rule or simple model first to set the bar, validate the pipeline, and learn whether ML is worth it.",
    definition: "Before building a complex model, a simple baseline such as a business rule, a popularity ranking or a logistic regression on a handful of features sets the bar any model must clear and exercises the data, serving and monitoring pipeline end to end. Many problems turn out to be mostly solved by the baseline, and when they are not, the gap between baseline and model is the honest measure of what ML adds. The baseline stays useful later as a fallback during outages and as a sanity check when a complex model regresses.",
    voiceLineage: {
      primaryVoice: "Chip Huyen · ML Systems",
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
  {
    slug: "out-of-fold-target-encoding",
    term: "Out-of-fold smoothed target encoding",
    aka: ["target encoding leakage", "mean encoding", "likelihood encoding", "oof target encoding", "m-estimate encoding"],
    domain: "machine-learning-deep-learning",
    short: "Encode categories with target means from other folds, shrunk to the prior, never the full data.",
    definition: "Target encoding replaces a high-cardinality category such as merchant_id or zip_code with the mean label for that category. Computed on the full training set, each row's encoding contains its own label, so rare categories become perfect lookups and validation scores inflate. The safe version computes each row's encoding only from other folds and shrinks small categories toward the prior mean, so a merchant seen once gets roughly the global rate instead of its own outcome.",
    voiceLineage: {
      primaryVoice: "Andrew Ng · Feature Engineering Traps",
      voiceId: "andrew-ng",
      traditionNote: "A data-centric ML discipline: an encoding is part of the model, so it must be fit only on data the model is allowed to see."
    },
    typicalValues: [
      "5-fold out-of-fold encoding for training rows; full-train encoding only for scoring new data",
      "Smoothing weight m of 10–100 pseudo-rows toward the prior mean",
      "Categories with under ~20 rows end up close to the prior after smoothing"
    ],
    implementationNotes: [
      "Use sklearn TargetEncoder's fit_transform (it cross-fits internally) or CatBoost's ordered target statistics instead of a hand-rolled GROUP BY.",
      "Compute the prior from the same out-of-fold rows, not the full dataset.",
      "Fit the encoder inside each outer CV fold or pipeline so validation folds never contribute to their own encodings.",
      "Give unseen categories the prior mean at serving time."
    ],
    antiPatterns: [
      "Joining AVG(label) GROUP BY merchant_id over the full training table, then splitting.",
      "Calling encoder.fit(X, y).transform(X) on training data, which skips cross-fitting.",
      "Encoding singleton categories with no smoothing, so the feature equals the label.",
      "Reporting validation AUC from a pipeline whose encoder saw the validation labels."
    ],
    triggerPhrases: [
      "encode zip code for the model",
      "high cardinality categorical",
      "merchant id feature",
      "average target per category",
      "mean encode this column",
      "too many categories for one hot"
    ],
    companionTerms: ["data-leakage", "cross-validation-stratified-group", "categorical-unknown-level-handling"],
    relatedTerms: ["high-cardinality-hashing-trick", "entity-id-memorization-leak", "train-val-test-split-hygiene", "hierarchical-bayesian-shrinkage"],
    promptRule: "Target-encode high-cardinality categoricals out-of-fold with smoothing toward the prior; give unseen levels the prior.",
    promptAvoid: "full-dataset GROUP BY target means joined back before the split.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Full-data encoding hands each singleton merchant its own label (2 of 2 leak). Two-fold out-of-fold encoding with m = 4 smoothing gives them the other fold's prior instead.",
      leftTable: {
        name: "train_txns",
        columns: ["txn_id", "merchant_id", "fold", "is_fraud"],
        rows: [
          [1, "m_101", 1, 0],
          [2, "m_101", 2, 0],
          [3, "m_101", 1, 1],
          [4, "m_101", 2, 0],
          [5, "m_207", 1, 1],
          [6, "m_315", 2, 0],
          [7, "m_315", 1, 0],
          [8, "m_480", 2, 1]
        ]
      },
      modes: [
        {
          id: "full-data",
          label: "Full-data mean (leaky)",
          sqlSnippet: "SELECT txn_id, merchant_id, fold, is_fraud,\n  AVG(is_fraud) OVER (PARTITION BY merchant_id) AS merchant_te\nFROM train_txns",
          outputColumns: ["txn_id", "merchant_id", "fold", "is_fraud", "merchant_te"],
          outputRows: [
            [1, "m_101", 1, 0, 0.25],
            [2, "m_101", 2, 0, 0.25],
            [3, "m_101", 1, 1, 0.25],
            [4, "m_101", 2, 0, 0.25],
            [5, "m_207", 1, 1, 1],
            [6, "m_315", 2, 0, 0],
            [7, "m_315", 1, 0, 0],
            [8, "m_480", 2, 1, 1]
          ],
          status: "error",
          metricReadout: { label: "Singleton rows encoded with their own label", value: "2 of 2" },
          highlightRows: [4, 7]
        },
        {
          id: "oof-smoothed",
          label: "Out-of-fold + smoothing (m = 4)",
          sqlSnippet: "-- prior = fraud rate of the OTHER fold (fold 1 sees 0.25, fold 2 sees 0.50)\nSELECT t.txn_id, t.merchant_id, t.fold, t.is_fraud,\n  (COALESCE(SUM(o.is_fraud), 0) + 4 * p.prior) / (COUNT(o.txn_id) + 4) AS merchant_te\nFROM train_txns t\nJOIN other_fold_prior p ON p.fold = t.fold\nLEFT JOIN train_txns o ON o.merchant_id = t.merchant_id AND o.fold <> t.fold\nGROUP BY t.txn_id, t.merchant_id, t.fold, t.is_fraud, p.prior",
          outputColumns: ["txn_id", "merchant_id", "fold", "is_fraud", "merchant_te"],
          outputRows: [
            [1, "m_101", 1, 0, 0.167],
            [2, "m_101", 2, 0, 0.5],
            [3, "m_101", 1, 1, 0.167],
            [4, "m_101", 2, 0, 0.5],
            [5, "m_207", 1, 1, 0.25],
            [6, "m_315", 2, 0, 0.4],
            [7, "m_315", 1, 0, 0.2],
            [8, "m_480", 2, 1, 0.5]
          ],
          status: "ok",
          metricReadout: { label: "Singleton rows encoded with their own label", value: "0 of 2", delta: "fall back to the prior" },
          highlightRows: [4, 7]
        }
      ]
    }
  },
  {
    slug: "smote-calibration-distortion",
    term: "SMOTE & oversampling calibration distortion",
    aka: ["smote probability distortion", "oversampling miscalibration", "resampling bias", "synthetic minority oversampling"],
    domain: "machine-learning-deep-learning",
    short: "Oversampling and class weights can inflate minority probabilities. Tune thresholds on representative data.",
    definition: "SMOTE and random oversampling change the class prior the model learns, so a fraud model trained on a 50/50 sample can predict probabilities far above the real 1–2% base rate. Ranking quality often does not improve, and on gradient-boosted trees synthetic interpolated rows can hurt it. Prefer a tuned decision threshold on the true distribution. After resampling or class weighting, check calibration on untouched representative data and recalibrate as needed.",
    voiceLineage: {
      primaryVoice: "Andrew Ng · Feature Engineering Traps",
      voiceId: "andrew-ng",
      traditionNote: "An ML diagnostics habit: fix the decision rule and the data distribution before manufacturing synthetic examples."
    },
    typicalValues: [
      "Prior correction when P(X given Y) is unchanged: odds × (π_true / (1 − π_true)) ÷ (π_sample / (1 − π_sample))",
      "Compare PR-AUC and Brier score against an unweighted true-prior baseline before keeping any resampler",
      "Resample only inside the training fold; validation and calibration splits keep the real prior"
    ],
    implementationNotes: [
      "Start with an unweighted model and tune the threshold on validation data; check calibration if you add class weights.",
      "If oversampling stays, put it inside an imblearn Pipeline so it runs per training fold only.",
      "After SMOTE, fit Platt or isotonic calibration on an untouched representative split and verify it on a separate holdout.",
      "Plot predicted-probability histograms against the true base rate after every resampling change."
    ],
    antiPatterns: [
      "Running SMOTE on the full dataset before the train/test split, leaking synthetic neighbors of test rows.",
      "Multiplying predict_proba from a 50/50-trained model by dollar amounts.",
      "Reporting accuracy on a rebalanced test set.",
      "Assuming SMOTE helps GBDT because it helped a k-NN baseline."
    ],
    triggerPhrases: [
      "use smote for imbalanced data",
      "oversample the minority class",
      "balance the classes before training",
      "probabilities are too high after resampling",
      "fraud is only 1% of rows"
    ],
    companionTerms: ["class-imbalance-pr-auc", "calibration-curve"],
    relatedTerms: ["confusion-matrix-cost-sensitive", "brier-score-log-loss-ece", "precision-recall-threshold"],
    promptRule: "Prefer threshold tuning on the true prior. Resample in-fold only and check calibration on untouched data after resampling or weighting.",
    promptAvoid: "SMOTE before the split or using resampled-model probabilities as real rates.",
    demoConfig: {
      archetype: "distribution-drift-lab",
      caption: "Illustrative holdout scores (about 14% positives) from a model trained on the true class prior vs. the same model trained on SMOTE-balanced data. The default 2-bin inflation moves mean predicted risk well past the alert line.",
      metricLabel: "Predicted fraud probability on the real-prior holdout",
      baselineBins: [620, 180, 80, 45, 28, 18, 12, 8, 5, 4],
      binLabels: ["0–10%", "10–20%", "20–30%", "30–40%", "40–50%", "50–60%", "60–70%", "70–80%", "80–90%", "90–100%"],
      sliders: [
        { id: "meanShift", label: "Score inflation from oversampling", min: 0, max: 4, step: 0.5, defaultValue: 2, unit: "bins" },
        { id: "spread", label: "Score spread", min: 0.6, max: 1.6, step: 0.1, defaultValue: 1.2 }
      ],
      toggles: [{ id: "showReference", label: "Show true-prior reference", defaultChecked: true }],
      statLabel: "Mean Shift %",
      alertThreshold: 25
    }
  },
  {
    slug: "missingness-indicator-mnar",
    term: "Informative missingness",
    aka: ["missing indicator", "missing not at random", "is null flag feature"],
    domain: "machine-learning-deep-learning",
    short: "When missing income predicts default, add an is_missing flag instead of a bare median fill.",
    definition: "Rubin's taxonomy separates values missing completely at random (MCAR), missing at random given observed columns (MAR) and missing not at random (MNAR), where the missingness depends on the unobserved value itself. Applicants who skip the income field or have no credit file are often riskier, so the fact of missingness is signal. Median imputation alone erases it; a binary indicator next to the imputed value, or a learner that routes NaN natively, keeps it.",
    voiceLineage: {
      primaryVoice: "Andrew Ng · Feature Engineering Traps",
      voiceId: "andrew-ng",
      traditionNote: "A data-centric habit: inspect why data is missing before deciding how to fill it, because the missingness pattern is itself data."
    },
    typicalValues: [
      "Add an indicator for any feature missing in more than ~1–5% of rows",
      "Compare label rate for missing vs. present rows; a gap of a few points means missingness is informative",
      "Tree learners (XGBoost, LightGBM, HistGradientBoosting) learn a default split direction for NaN"
    ],
    implementationNotes: [
      "Profile label rate by missingness for every feature before choosing an imputer.",
      "Use SimpleImputer(add_indicator=True) or MissingIndicator so the flag is fit inside the pipeline.",
      "Keep NaN as NaN for tree learners that handle it natively instead of filling a sentinel.",
      "Check that missingness at serving time comes from the same cause as in training, not a pipeline timeout."
    ],
    antiPatterns: [
      "fillna(df.median()) on every column with no indicator.",
      "Dropping rows with missing values, which removes the riskiest applicants from training.",
      "Filling with 0 when 0 is a valid value, such as zero income.",
      "Imputing with statistics computed on the full dataset before the split."
    ],
    triggerPhrases: [
      "how should i fill missing values",
      "impute nulls before training",
      "lots of missing income",
      "drop rows with nulls",
      "median imputation"
    ],
    companionTerms: ["data-leakage", "feature-null-spike-fallback", "systematic-error-analysis"],
    relatedTerms: ["null-propagation-three-valued", "slice-based-error-evaluation", "gradient-boosted-trees-gbdt", "selection-bias-truncation"],
    promptRule: "Test whether missingness predicts the label and keep it as an is_missing indicator or native NaN handling.",
    promptAvoid: "blanket median fills or dropping rows with missing values.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Median imputation makes applicants with no stated income look average, so the model predicts 4.1% default for a group that actually defaults at 11.8%. Adding the is_missing flag closes the gap.",
      rowLabels: ["Income reported", "Income missing", "No credit file", "All applicants"],
      colLabels: ["Actual default rate", "Predicted default rate", "Share of applicants"],
      colorScale: "status",
      modes: [
        {
          id: "median-only",
          label: "Median impute only",
          cells: [
            [{ value: 3.6, display: "3.6%", detail: "Observed defaults among applicants who reported income." }, { value: 3.9, display: "3.9%", detail: "Close to actual for the reported group." }, { value: 82, display: "82%", detail: "Most applicants report income." }],
            [{ value: 11.8, display: "11.8%", detail: "Skipping the field is a risk signal (MNAR).", state: "warn" }, { value: 4.1, display: "4.1%", detail: "Imputed median income makes them look average.", state: "warn" }, { value: 13, display: "13%", detail: "Large enough to move portfolio losses." }],
            [{ value: 9.4, display: "9.4%", detail: "Thin-file applicants default more often.", state: "warn" }, { value: 4.6, display: "4.6%", detail: "Median credit score hides the missing file.", state: "warn" }, { value: 5, display: "5%", detail: "Small but high-risk group." }],
            [{ value: 4.9, display: "4.9%", detail: "Portfolio default rate." }, { value: 4.0, display: "4.0%", detail: "Under-predicts overall because the risky groups are flattened.", state: "warn" }, { value: 100, display: "100%", detail: "All applicants." }]
          ],
          summaryReadout: { label: "Gap on the income-missing group", value: "−7.7 pp" }
        },
        {
          id: "with-indicator",
          label: "Median + is_missing flags",
          cells: [
            [{ value: 3.6, display: "3.6%", detail: "Observed defaults among applicants who reported income." }, { value: 3.7, display: "3.7%", detail: "Unchanged for the reported group." }, { value: 82, display: "82%", detail: "Most applicants report income." }],
            [{ value: 11.8, display: "11.8%", detail: "Same actual rate." }, { value: 11.2, display: "11.2%", detail: "The flag lets the model learn the missing-field risk." }, { value: 13, display: "13%", detail: "Large enough to move portfolio losses." }],
            [{ value: 9.4, display: "9.4%", detail: "Same actual rate." }, { value: 8.9, display: "8.9%", detail: "Credit-file flag restores the thin-file signal." }, { value: 5, display: "5%", detail: "Small but high-risk group." }],
            [{ value: 4.9, display: "4.9%", detail: "Portfolio default rate." }, { value: 4.9, display: "4.9%", detail: "Aggregate prediction now matches." }, { value: 100, display: "100%", detail: "All applicants." }]
          ],
          summaryReadout: { label: "Gap on the income-missing group", value: "−0.6 pp" }
        }
      ]
    }
  },
  {
    slug: "monotonic-feature-constraints",
    term: "Monotonic & interaction constraints (GBDT)",
    aka: ["monotone constraints", "monotonic constraint", "interaction constraints", "shape constraints"],
    domain: "machine-learning-deep-learning",
    short: "Force GBDT predictions to only rise or fall with a feature so domain rules hold at every split.",
    definition: "A monotonic constraint tells XGBoost, LightGBM or scikit-learn's HistGradientBoosting that predictions may only move in one direction as a feature increases, for example default risk never falling as debt-to-income rises. Interaction constraints limit which features may appear together in a tree branch. Both remove noise-driven wiggles that would produce indefensible decisions, often at little accuracy cost, and make partial-dependence plots match what reviewers and regulators expect.",
    voiceLineage: {
      primaryVoice: "Andrew Ng · Feature Engineering Traps",
      voiceId: "andrew-ng",
      traditionNote: "An applied ML principle: encode known domain structure into the model instead of hoping the data teaches it."
    },
    typicalValues: [
      "XGBoost/LightGBM: monotone_constraints with +1, −1 or 0 per feature; scikit-learn: monotonic_cst",
      "Typical holdout AUC change of well under a point when the constraint matches domain truth",
      "Constrain only features with a defensible direction, usually a handful"
    ],
    implementationNotes: [
      "List features with a known direction and get a domain owner to sign off on each sign.",
      "Train constrained and unconstrained models and compare holdout metrics plus partial-dependence plots.",
      "Use interaction_constraints to keep protected or regulated features out of shared branches.",
      "Add a unit test that sweeps each constrained feature and asserts predictions never reverse."
    ],
    antiPatterns: [
      "Shipping a credit model where a higher balance lowers predicted risk in one band.",
      "Constraining a feature whose true effect is U-shaped, such as age.",
      "Patching non-monotone scores with post-hoc rules instead of constraining the model.",
      "Judging monotonicity from SHAP summary plots rather than sweeping the feature."
    ],
    triggerPhrases: [
      "higher debt should never lower risk",
      "model must be explainable to regulators",
      "partial dependence looks wrong",
      "predictions go the wrong direction",
      "enforce business rules in xgboost"
    ],
    companionTerms: ["gradient-boosted-trees-gbdt", "shap-feature-attribution"],
    relatedTerms: ["regularization-l1-l2-dropout", "correlated-feature-shap-dilution", "baseline-heuristic-first", "feature-importance-permutation-vs-gain"],
    promptRule: "Set monotone_constraints for features with a known direction and verify by sweeping each one.",
    promptAvoid: "unconstrained GBDT scores with reversals patched by post-hoc rules.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "With a +1 constraint on debt-to-income, the learned risk curve can only climb. Move the midpoint and steepness to see the constrained shape; no setting lets risk fall as debt rises.",
      xLabel: "Debt-to-income ratio (%)",
      yLabel: "Predicted default probability (%)",
      xRange: [0, 80],
      yRange: [0, 40],
      formulaId: "sigmoid-response",
      sliders: [
        { id: "midpoint", label: "DTI where risk rises fastest", min: 20, max: 60, step: 1, defaultValue: 43, unit: "%" },
        { id: "steepness", label: "Steepness", min: 0.05, max: 0.4, step: 0.01, defaultValue: 0.15 },
        { id: "ceiling", label: "Risk ceiling", min: 10, max: 40, step: 1, defaultValue: 30, unit: "%" }
      ],
      presets: [
        { label: "Prime book", values: { midpoint: 50, steepness: 0.12, ceiling: 18 } },
        { label: "Subprime book", values: { midpoint: 36, steepness: 0.2, ceiling: 38 } }
      ],
      readouts: [
        { id: "atMid", label: "Risk at the midpoint", unit: "%" },
        { id: "slopeAtMid", label: "Risk added per DTI point at midpoint", unit: "pp" },
        { id: "x90", label: "DTI where risk reaches 90% of ceiling", unit: "%" }
      ]
    }
  },
  {
    slug: "entity-id-memorization-leak",
    term: "Leakage from IDs and timestamps",
    aka: ["id leakage", "row id as feature", "timestamp memorization", "auto-increment id leak"],
    domain: "machine-learning-deep-learning",
    short: "A 0.99 AUC driven by order_id or ingestion time means the model memorized when, not why.",
    definition: "Auto-incrementing IDs, ingestion timestamps and batch numbers encode when a row was created, and if label rates changed over time, after a policy change or a labeling backfill, a model can predict well just by learning which era a row came from. Under random splits the trick looks like real skill, but every production row has a newer ID than anything in training. Drop identifier and load-metadata columns, split by time, and treat any ID among the top features as a leak until proven otherwise.",
    voiceLineage: {
      primaryVoice: "Andrew Ng · Feature Engineering Traps",
      voiceId: "andrew-ng",
      traditionNote: "An ML error-analysis instinct: when a result looks too good, inspect the top features before celebrating."
    },
    typicalValues: [
      "Any single feature with standalone AUC above ~0.9 deserves a leak review",
      "Holdout AUC should drop by less than a point when ID and load-timestamp columns are removed",
      "Use a time-based split for any table whose IDs or timestamps increase monotonically"
    ],
    implementationNotes: [
      "Keep an explicit denylist of identifier and load-metadata columns (ids, _loaded_at, batch_id, file_name).",
      "Rank single-feature AUCs and investigate anything near-perfect.",
      "Retrain without suspected columns and compare holdout metrics on a time-based split.",
      "Check whether label rates shift by ID range or ingestion date."
    ],
    antiPatterns: [
      "SELECT * into the training frame, carrying order_id and _loaded_at along.",
      "Explaining a top-ranked customer_id feature as captured loyalty.",
      "Random-splitting a table where labels were backfilled in one batch.",
      "Hashing an ID and treating the hash as a numeric feature."
    ],
    triggerPhrases: [
      "auc is 0.99",
      "model is too accurate",
      "order id is the top feature",
      "results look too good",
      "use all columns as features"
    ],
    companionTerms: ["data-leakage", "temporal-entity-split-hygiene", "feature-importance-permutation-vs-gain"],
    relatedTerms: ["train-val-test-split-hygiene", "select-star-schema-drift", "systematic-error-analysis", "walk-forward-validation"],
    promptRule: "Exclude ID and ingestion-metadata columns, split by time, and investigate any near-perfect single feature.",
    promptAvoid: "SELECT * feature frames or trusting AUC near 0.99 without a leak review.",
    demoConfig: {
      archetype: "eval-rubric-grader",
      caption: "Two model reviews scored by a careful human reviewer and an automated checklist that only looks at metrics. The checklist passes the 0.99-AUC fraud model; the human finds order_id doing the work.",
      cases: [
        {
          id: "fraud-v3",
          prompt: "Review fraud model v3 before launch: random 80/20 split, holdout AUC 0.991, top feature order_id.",
          outputExcerpt: "Top 3 gain: order_id 0.41, _loaded_at 0.22, amount 0.09. Fraud labels before order 4.1M were backfilled from a chargeback export.",
          rubricChecks: [
            { criterion: "Holdout metric clears the bar", humanPass: true, judgePass: true },
            { criterion: "Top features are plausible causes at prediction time", humanPass: false, judgePass: true, failureMode: "order_id and load time encode the backfill era" },
            { criterion: "Split respects time order", humanPass: false, judgePass: true, failureMode: "random split mixes eras" },
            { criterion: "Score holds after dropping ID and load columns", humanPass: false, judgePass: false, failureMode: "AUC falls to 0.71 on a time split" }
          ]
        },
        {
          id: "fraud-v4",
          prompt: "Review fraud model v4: ID/load columns dropped, trained through March, tested on April.",
          outputExcerpt: "Holdout AUC 0.83. Top 3 gain: amount_vs_card_median 0.18, new_device 0.14, ship_bill_mismatch 0.11.",
          rubricChecks: [
            { criterion: "Holdout metric clears the bar", humanPass: true, judgePass: true },
            { criterion: "Top features are plausible causes at prediction time", humanPass: true, judgePass: true },
            { criterion: "Split respects time order", humanPass: true, judgePass: true },
            { criterion: "Score holds after dropping ID and load columns", humanPass: true, judgePass: true }
          ]
        }
      ],
      strictModeToggleLabel: "Strict: fail any model with an ID or load timestamp among its top 10 features"
    }
  },
  {
    slug: "feature-importance-permutation-vs-gain",
    term: "Permutation importance vs. split-gain bias",
    aka: ["permutation importance", "gain importance bias", "mdi bias", "impurity importance bias"],
    domain: "machine-learning-deep-learning",
    short: "Split-gain importance over-ranks high-cardinality noise; permute columns on holdout instead.",
    definition: "Split-gain (or mean decrease in impurity) importance credits a feature every time a split on it reduces training loss, so features with many distinct values, such as IDs, hashes and continuous noise, get more chances to win splits and look important even when they carry no signal. Permutation importance measures how much a holdout metric drops when one column is shuffled, which reflects what the model actually relies on for unseen data. Correlated features share credit under permutation too, so permute them as a group.",
    voiceLineage: {
      primaryVoice: "Andrew Ng · Feature Engineering Traps",
      voiceId: "andrew-ng",
      traditionNote: "An ML diagnostics habit: measure importance by what breaks on held-out data, not by what the training procedure happened to use."
    },
    typicalValues: [
      "5–10 permutation repeats per feature on the validation set; report mean ± std",
      "Features whose permutation drop is within noise of zero are candidates for removal",
      "Add a random-noise column as a sanity floor; real features should beat it"
    ],
    implementationNotes: [
      "Use sklearn.inspection.permutation_importance on a holdout set with the business metric as scoring.",
      "Add a random column and flag any feature ranked below it.",
      "Permute correlated feature groups together, or compare drop-column retraining for the top few.",
      "Report gain importance only as a training diagnostic, never as a ranking for stakeholders."
    ],
    antiPatterns: [
      "Pasting model.feature_importances_ into a deck as what drives churn.",
      "Computing permutation importance on the training set, which rewards memorized noise.",
      "Dropping one of two correlated features because each looked weak when permuted alone.",
      "Reading importance as causal effect."
    ],
    triggerPhrases: [
      "which features matter most",
      "feature importance chart",
      "feature_importances_",
      "what drives the model",
      "rank the features"
    ],
    companionTerms: ["shap-feature-attribution", "correlated-feature-shap-dilution"],
    relatedTerms: ["gradient-boosted-trees-gbdt", "entity-id-memorization-leak", "permutation-randomization-test", "monotonic-feature-constraints"],
    promptRule: "Rank features with holdout permutation importance (grouped for correlated features) against a random-noise floor.",
    promptAvoid: "default split-gain feature_importances_ presented as drivers.",
    demoConfig: {
      archetype: "distribution-drift-lab",
      caption: "Bars are features ordered by cardinality. The reference is holdout permutation importance; the cardinality-bias slider shows how split-gain shifts credit toward the high-cardinality columns on the right.",
      metricLabel: "Share of importance by feature (low to high cardinality)",
      baselineBins: [16, 12, 9, 21, 31, 10, 1],
      binLabels: ["is_mobile (2)", "plan_tier (4)", "region (12)", "tenure_months (60)", "days_since_order (365)", "merchant_id (8k)", "row_hash (noise)"],
      sliders: [
        { id: "skew", label: "Split-gain cardinality bias", min: 0, max: 10, step: 0.5, defaultValue: 6 }
      ],
      toggles: [{ id: "showReference", label: "Show permutation importance", defaultChecked: true }],
      statLabel: "PSI",
      alertThreshold: 0.25
    }
  },
  {
    slug: "correlated-feature-shap-dilution",
    term: "SHAP collinearity & interventional vs. path-dependent",
    aka: ["shap collinearity", "correlated feature attribution", "interventional shap", "path-dependent treeshap", "grouped shap"],
    domain: "machine-learning-deep-learning",
    short: "Correlated features split SHAP credit arbitrarily; group them and choose the right SHAP flavor.",
    definition: "When two features carry the same information, such as annual and monthly income, a tree model may split on either, so SHAP credit lands on one, the other or both depending on the random seed. TreeSHAP's path-dependent mode follows the training data's correlations, while interventional mode breaks them using a background sample, which can evaluate impossible feature combinations. Sum SHAP values over correlated groups before telling anyone which variable matters, and state which mode produced the numbers.",
    voiceLineage: {
      primaryVoice: "Chip Huyen · Feature Engineering Traps",
      voiceId: "huyen-husain-yan-liu",
      traditionNote: "A production ML lesson: explanations shipped to stakeholders must be stable across retrains, or they erode trust faster than no explanation."
    },
    typicalValues: [
      "Group features with |Spearman ρ| above ~0.8 before reporting attributions",
      "Interventional TreeSHAP: a background sample of 100–1,000 rows",
      "Re-run attributions across 3–5 seeds; per-feature rank swaps flag credit splitting"
    ],
    implementationNotes: [
      "Cluster features by correlation and report grouped SHAP totals.",
      "Pick feature_perturbation deliberately: tree_path_dependent for model-internal reasoning, interventional with a background set for what-if questions.",
      "Compare attributions across retrains with different seeds before publishing.",
      "Drop or merge redundant features when explanations must be stable."
    ],
    antiPatterns: [
      "Telling a business owner monthly income does not matter because its SHAP value is near zero while annual income took the credit.",
      "Mixing path-dependent and interventional SHAP values across model versions in one dashboard.",
      "Reading SHAP magnitudes as causal effects of changing a feature.",
      "Dropping a feature because SHAP ranked it low when a correlated twin absorbed its credit."
    ],
    triggerPhrases: [
      "shap values changed after retrain",
      "explain the model to stakeholders",
      "why does this feature have zero shap",
      "correlated features in the model",
      "which shap explainer to use"
    ],
    companionTerms: ["shap-feature-attribution", "feature-importance-permutation-vs-gain"],
    relatedTerms: ["multicollinearity-vif", "gradient-boosted-trees-gbdt", "monotonic-feature-constraints", "systematic-error-analysis"],
    promptRule: "Group correlated features before reporting SHAP, name the perturbation mode, and check stability across seeds.",
    promptAvoid: "per-feature SHAP rankings for collinear features presented as drivers.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Two retrains with different seeds swap credit between annual and monthly income (ρ = 0.98). The grouped income total stays at 52% in every mode, so report the group.",
      rowLabels: ["annual_income", "monthly_income", "income group total", "utilization", "tenure_months"],
      colLabels: ["Share of mean |SHAP|", "Rank"],
      colorScale: "sequential",
      modes: [
        {
          id: "seed-1",
          label: "Retrain seed 1",
          cells: [
            [{ value: 44, display: "44%", detail: "The trees happened to split on the annual figure." }, { value: 1, display: "#1", detail: "Top-ranked feature." }],
            [{ value: 8, display: "8%", detail: "Its twin got the leftovers." }, { value: 4, display: "#4", detail: "Looks minor." }],
            [{ value: 52, display: "52%", detail: "Stable sum across the correlated pair." }, { value: 1, display: "#1", detail: "Group rank." }],
            [{ value: 30, display: "30%", detail: "Independent signal, stable." }, { value: 2, display: "#2", detail: "Stable." }],
            [{ value: 18, display: "18%", detail: "Independent signal, stable." }, { value: 3, display: "#3", detail: "Stable." }]
          ],
          summaryReadout: { label: "Income group share", value: "52%" }
        },
        {
          id: "seed-2",
          label: "Retrain seed 2",
          cells: [
            [{ value: 9, display: "9%", detail: "Now the twin wins most splits." }, { value: 4, display: "#4", detail: "Dropped three places with no data change." }],
            [{ value: 43, display: "43%", detail: "Same information, different seed." }, { value: 1, display: "#1", detail: "Top-ranked now." }],
            [{ value: 52, display: "52%", detail: "Group total unchanged." }, { value: 1, display: "#1", detail: "Group rank." }],
            [{ value: 30, display: "30%", detail: "Independent signal, stable." }, { value: 2, display: "#2", detail: "Stable." }],
            [{ value: 18, display: "18%", detail: "Independent signal, stable." }, { value: 3, display: "#3", detail: "Stable." }]
          ],
          summaryReadout: { label: "Income group share", value: "52%" }
        },
        {
          id: "interventional",
          label: "Interventional SHAP (seed 2)",
          cells: [
            [{ value: 24, display: "24%", detail: "Breaking the correlation spreads credit, but evaluates off-manifold rows." }, { value: 2, display: "#2", detail: "Tied with its twin." }],
            [{ value: 28, display: "28%", detail: "Spread credit; still sums with its twin." }, { value: 2, display: "#2", detail: "Tied with its twin." }],
            [{ value: 52, display: "52%", detail: "Group total unchanged." }, { value: 1, display: "#1", detail: "Group rank." }],
            [{ value: 30, display: "30%", detail: "Independent signal, stable." }, { value: 1, display: "#1", detail: "Now looks like the top single feature." }],
            [{ value: 18, display: "18%", detail: "Independent signal, stable." }, { value: 3, display: "#3", detail: "Stable." }]
          ],
          summaryReadout: { label: "Income group share", value: "52%" }
        }
      ]
    }
  },
  {
    slug: "temporal-entity-split-hygiene",
    term: "Group + temporal split (preventing entity overlap)",
    aka: ["entity overlap", "user leakage across folds", "group temporal split", "patient-level split"],
    domain: "machine-learning-deep-learning",
    short: "Keep each user, device or patient in one split, trained on the past, to measure new-user skill.",
    definition: "When the same user, device or patient appears in both training and validation rows, the model can recognize the entity instead of learning patterns that transfer, so validation scores overstate how it will do on new people. Splitting by entity group removes that overlap, and adding a time boundary also stops the model from training on an entity's future. The split should mirror production: new users after the cutoff, scored with only their past data.",
    voiceLineage: {
      primaryVoice: "Andrew Ng · Feature Engineering Traps",
      voiceId: "andrew-ng",
      traditionNote: "An applied ML rule: the validation set must look like the data the model will face, or every metric is optimistic."
    },
    typicalValues: [
      "0% of validation entities should appear in training when the goal is generalizing to new users",
      "GroupKFold or StratifiedGroupKFold on the entity key; TimeSeriesSplit when time also matters",
      "Expect validation metrics to drop several points after fixing overlap; that drop is the honest number"
    ],
    implementationNotes: [
      "Pick the split key from the deployment question: new users, new stores or new time periods.",
      "Assign whole entities to splits by hashing the entity ID, then apply a time cutoff inside each split.",
      "Assert zero entity overlap between splits in a test.",
      "Compute features for validation rows using only data before each row's prediction time."
    ],
    antiPatterns: [
      "train_test_split on event rows when users have dozens of events each.",
      "Splitting patients' scans randomly, so one patient's images land in both sets.",
      "Using GroupKFold for a forecasting problem that also needs a time boundary.",
      "Building user aggregates over the full history before splitting."
    ],
    triggerPhrases: [
      "validation is great but production is worse",
      "same user in train and test",
      "random split of events",
      "generalize to new customers",
      "split by user"
    ],
    companionTerms: ["cross-validation-stratified-group", "train-val-test-split-hygiene", "data-leakage"],
    relatedTerms: ["walk-forward-validation", "entity-id-memorization-leak", "nested-cross-validation", "purged-embargoed-kfold-cv"],
    promptRule: "Split by entity group (and time when relevant) so no user, device or patient appears in both train and validation.",
    promptAvoid: "random row-level splits when entities contribute many rows.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "A random row split puts all 4 validation users in training too. Splitting by user and time leaves 0 overlap, matching how the model will meet new users.",
      leftTable: {
        name: "events",
        columns: ["user_id", "event_date", "label"],
        rows: [
          ["u1", "2025-01-03", 0],
          ["u1", "2025-02-11", 1],
          ["u2", "2025-01-09", 0],
          ["u2", "2025-03-02", 0],
          ["u3", "2025-02-20", 1],
          ["u3", "2025-03-14", 1],
          ["u4", "2025-03-05", 0],
          ["u4", "2025-03-28", 1],
          ["u5", "2025-03-18", 0],
          ["u5", "2025-03-30", 1]
        ]
      },
      modes: [
        {
          id: "random-rows",
          label: "Random row split",
          sqlSnippet: "SELECT *, CASE WHEN RANDOM() < 0.8 THEN 'train' ELSE 'valid' END AS split\nFROM events",
          outputColumns: ["split", "rows", "users", "valid users also in train"],
          outputRows: [
            ["train", 6, 5, "—"],
            ["valid", 4, 4, "4 of 4"]
          ],
          status: "error",
          metricReadout: { label: "Validation users seen in training", value: "100%" },
          highlightRows: [1]
        },
        {
          id: "group-temporal",
          label: "Split by user + time cutoff",
          sqlSnippet: "WITH first_seen AS (\n  SELECT user_id, MIN(event_date) AS first_event FROM events GROUP BY user_id\n)\nSELECT e.*, CASE WHEN f.first_event < DATE '2025-03-01' THEN 'train' ELSE 'valid' END AS split\nFROM events e JOIN first_seen f USING (user_id)",
          outputColumns: ["split", "rows", "users", "valid users also in train"],
          outputRows: [
            ["train", 6, 3, "—"],
            ["valid", 4, 2, "0 of 2"]
          ],
          status: "ok",
          metricReadout: { label: "Validation users seen in training", value: "0%" },
          highlightRows: [1]
        }
      ]
    }
  },
  {
    slug: "high-cardinality-hashing-trick",
    term: "Feature hashing (hashing trick) & collisions",
    aka: ["hashing trick", "feature hashing", "hash collisions", "hashed features"],
    domain: "machine-learning-deep-learning",
    short: "Hash unbounded IDs into fixed buckets: bounded memory and no vocabulary, at a collision cost.",
    definition: "Feature hashing maps each raw value, such as a URL or ad ID, through a hash function into one of a fixed number of buckets, so the feature space never grows and unseen values need no vocabulary update. The price is collisions, where unrelated values share a bucket and their signals blur; at load factor k/m (distinct values over buckets), roughly that fraction of values share a bucket. Size the bucket count from the expected cardinality, and use signed hashing so collisions partly cancel instead of always adding.",
    voiceLineage: {
      primaryVoice: "Chip Huyen · Feature Engineering Traps",
      voiceId: "huyen-husain-yan-liu",
      traditionNote: "A production ML systems pattern: bounded memory and no vocabulary maintenance matter more than perfect separability for streaming categorical data."
    },
    typicalValues: [
      "scikit-learn FeatureHasher defaults to 2^20 (about 1M) buckets",
      "Keep load factor k/m at or below ~0.1 for few collisions",
      "Signed hashing (alternate_sign=True) so colliding values do not all push the same way"
    ],
    implementationNotes: [
      "Estimate distinct values per feature over a realistic window and size buckets to a low load factor.",
      "Hash feature name plus value (country=US) so different features do not collide systematically.",
      "Use the identical hash function and seed in training and serving; test parity on sample rows.",
      "Measure the metric cost by comparing hashed vs. exact vocabularies on a sample."
    ],
    antiPatterns: [
      "Using Python's built-in hash(), which is salted per process, so serving buckets differ from training.",
      "Hashing millions of IDs into 1,024 buckets.",
      "Inspecting hashed feature weights as if each bucket were one value.",
      "Changing the bucket count without retraining."
    ],
    triggerPhrases: [
      "too many categories to one hot",
      "vocabulary keeps growing",
      "millions of unique ids",
      "streaming categorical features",
      "fixed memory features"
    ],
    companionTerms: ["categorical-unknown-level-handling", "out-of-fold-target-encoding"],
    relatedTerms: ["embedding-representation-learning", "training-serving-skew", "surrogate-key-hashing", "online-vs-batch-inference"],
    promptRule: "Size hash buckets from expected cardinality (load ≤ ~0.1), hash name=value with a stable seeded function, and keep train/serve parity.",
    promptAvoid: "process-salted hash() or tiny bucket counts for huge vocabularies.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Pick a data shape: a fixed 40-country list wants one-hot, streaming URLs want hashing, and a large ad catalog with lots of traffic per ID can afford learned embeddings with an OOV bucket.",
      axes: ["Bounded memory", "Handles unseen values", "Collision-free signal", "Interpretability", "Low maintenance"],
      options: [
        { id: "onehot", label: "Fixed vocabulary one-hot", scores: [30, 25, 95, 90, 50], bestFor: "Small, stable category sets.", avoidWhen: "New values appear daily or cardinality is in the millions." },
        { id: "hash-small", label: "Hashing, 2^18 buckets", scores: [95, 95, 55, 20, 90], bestFor: "Huge streaming vocabularies where memory is tight.", avoidWhen: "Distinct values far exceed 2^18 and rare values matter." },
        { id: "hash-large", label: "Hashing, 2^24 buckets", scores: [75, 95, 85, 20, 90], bestFor: "Very high cardinality with enough memory for a low load factor.", avoidWhen: "Serving memory is constrained." },
        { id: "embed-oov", label: "Learned embeddings + OOV bucket", scores: [60, 60, 90, 35, 45], bestFor: "IDs with plenty of traffic each and a deep model.", avoidWhen: "Most IDs are rare or new." }
      ],
      presets: [
        { id: "countries", label: "40 countries, stable list", recommendedOptionId: "onehot", rationale: "Small and stable; exact columns are cheap and readable." },
        { id: "urls", label: "Streaming URLs, tight memory", recommendedOptionId: "hash-small", rationale: "Unbounded values, no vocabulary job, fixed memory." },
        { id: "ad-ids", label: "Ad catalog with heavy traffic per ID", recommendedOptionId: "embed-oov", rationale: "Enough data per ID to learn dense vectors; the OOV bucket absorbs new ads." }
      ]
    }
  },
  {
    slug: "categorical-unknown-level-handling",
    term: "Unseen category / cold-start level handling",
    aka: ["unknown category error", "handle_unknown", "unseen categorical level", "infrequent category bucket"],
    domain: "machine-learning-deep-learning",
    short: "New SKUs, browsers or countries must map to an unknown bucket instead of crashing the scorer.",
    definition: "Encoders fit on training data only know the categories they saw, so the first new SKU, browser version or country at serving time either raises an error or is silently mis-encoded. Robust pipelines reserve an explicit unknown or infrequent bucket, train that bucket on rare categories so it has sensible weights, and monitor how often production traffic falls into it. A rising unknown rate is an early retraining signal.",
    voiceLineage: {
      primaryVoice: "Chip Huyen · Feature Engineering Traps",
      voiceId: "huyen-husain-yan-liu",
      traditionNote: "A production ML systems concern: serving code must degrade gracefully on inputs the training data never contained."
    },
    typicalValues: [
      "OneHotEncoder(handle_unknown='infrequent_if_exist', min_frequency=…) or OrdinalEncoder(handle_unknown='use_encoded_value', unknown_value=-1)",
      "Group categories below ~0.1–1% frequency into an infrequent bucket during training",
      "Alert when more than a few percent of requests hit the unknown bucket"
    ],
    implementationNotes: [
      "Fit encoders with an explicit unknown or infrequent category and serialize them with the model.",
      "Train on rare categories mapped to that bucket so it has learned weights.",
      "Log and monitor the unknown-bucket rate per categorical feature.",
      "Add a contract test that scores rows with never-seen values for every categorical."
    ],
    antiPatterns: [
      "OneHotEncoder() with the default handle_unknown='error' in a production scorer.",
      "pd.get_dummies at serving time, which produces a different column set than training.",
      "Mapping unknowns to zeros that collide with a real category's code.",
      "Catching the exception and returning a default score with no log."
    ],
    triggerPhrases: [
      "valueerror unknown category",
      "new product not in training data",
      "model crashes on new values",
      "get_dummies columns dont match",
      "new country in production"
    ],
    companionTerms: ["high-cardinality-hashing-trick", "cold-start-item-user-hybrid", "training-serving-skew"],
    relatedTerms: ["schema-evolution-compatibility", "feature-null-spike-fallback", "out-of-fold-target-encoding", "model-rollback-kill-switch"],
    promptRule: "Fit every categorical encoder with a trained unknown/infrequent bucket and monitor its hit rate in production.",
    promptAvoid: "handle_unknown='error' or serving-time get_dummies.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "The scorer's feature contract vs. three production surprises. With handle_unknown='error', a new country is a hard failure; mapped to a trained unknown bucket, it is a warning you monitor.",
      baselineSchema: [
        { field: "country", type: "category", required: true, constraint: "42 levels seen in training" },
        { field: "browser", type: "category", required: true, constraint: "infrequent levels become __other__" },
        { field: "sku_id", type: "category", required: true, constraint: "hashed, 2^20 buckets" },
        { field: "basket_value", type: "float", required: true, constraint: ">= 0" }
      ],
      mutations: [
        {
          id: "new-country",
          label: "country = 'XK' appears (encoder raises)",
          diffSummary: "Unseen level for an encoder fit with handle_unknown='error'.",
          severity: "breaking",
          failingChecks: ["encoder.transform raises ValueError", "scoring endpoint 500s for affected requests"],
          downstreamImpact: "Every checkout from the new market fails to score until a redeploy."
        },
        {
          id: "new-browser",
          label: "New browser version string",
          diffSummary: "Unseen level routed to the trained __other__ bucket.",
          severity: "warning",
          failingChecks: ["unknown-bucket rate for browser rises from 0.4% to 6%"],
          downstreamImpact: "Scores stay sensible; the rising unknown rate flags a retrain."
        },
        {
          id: "new-sku",
          label: "10k new SKUs launch",
          diffSummary: "Hashed feature absorbs new IDs with no vocabulary change.",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "No failure; collision rate rises slightly with cardinality."
        }
      ]
    }
  },
  {
    slug: "brier-score-log-loss-ece",
    term: "Proper scoring rules (log-loss, Brier, ECE)",
    aka: ["proper scoring rule", "log loss", "cross-entropy loss metric", "brier decomposition"],
    domain: "machine-learning-deep-learning",
    short: "When decisions use probability size, score with log-loss or Brier, not accuracy or F1 at 0.5.",
    definition: "A proper scoring rule is minimized only when predicted probabilities equal the true probabilities, so it rewards honesty about uncertainty: log-loss punishes confident mistakes heavily, and the Brier score is the mean squared error of probabilities and decomposes into reliability, resolution and uncertainty. Accuracy and F1 only check which side of a threshold a prediction falls on, so two models with very different probability quality can tie. Expected calibration error is a useful diagnostic but not a proper scoring rule, because binning lets a useless constant predictor score well.",
    voiceLineage: {
      primaryVoice: "Andrew Ng · Evaluation & Calibration",
      voiceId: "andrew-ng",
      traditionNote: "An ML evaluation principle: choose the metric that matches how predictions will be used, and probabilities used as numbers need probabilistic metrics."
    },
    typicalValues: [
      "Report log-loss or Brier alongside AUC whenever scores feed pricing, budgets or expected value",
      "Brier skill score vs. a base-rate predictor: 1 − Brier / Brier_baseline (above 0 means better than the base rate)",
      "ECE with 10–15 bins as a diagnostic, paired with a reliability diagram"
    ],
    implementationNotes: [
      "Compute sklearn log_loss and brier_score_loss on the test split next to ranking metrics.",
      "Compare against a constant base-rate predictor to get a skill score.",
      "Decompose Brier into reliability and resolution to tell calibration problems from weak signal.",
      "Never select models on ECE alone; pair it with a proper score."
    ],
    antiPatterns: [
      "Choosing the model with the best accuracy at 0.5 when its probabilities drive dollar decisions.",
      "Reporting ECE as the headline metric; a constant prediction at the base rate has near-zero ECE.",
      "Comparing log-loss across datasets with different base rates without a baseline.",
      "Clipping probabilities to exact 0 or 1, making log-loss infinite on one mistake."
    ],
    triggerPhrases: [
      "which metric for probabilities",
      "is accuracy the right metric",
      "evaluate risk scores",
      "log loss vs brier",
      "compare probabilistic models"
    ],
    companionTerms: ["calibration-curve", "smote-calibration-distortion"],
    relatedTerms: ["crps-probabilistic-scoring", "precision-recall-threshold", "confusion-matrix-cost-sensitive", "class-imbalance-pr-auc", "loss-function"],
    promptRule: "Score probability models with log-loss or Brier (plus a base-rate skill score) and use ECE only as a diagnostic.",
    promptAvoid: "accuracy or F1 at 0.5 as the selection metric for probability outputs.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Sharpening scores is a monotone transform: ranking, AUC and the best-threshold F1 do not change, but probabilities get worse. Only a calibration-aware metric moves; slide k and watch ECE.",
      xLabel: "Predicted probability (%)",
      yLabel: "Observed frequency (%)",
      xRange: [0, 100],
      yRange: [0, 100],
      formulaId: "calibration-reliability",
      sliders: [
        { id: "sharpness", label: "Score sharpening k (ranking unchanged)", min: 1, max: 3, step: 0.1, defaultValue: 1.8 }
      ],
      presets: [
        { label: "Calibrated (k = 1)", values: { sharpness: 1 } },
        { label: "Overconfident (k = 3)", values: { sharpness: 3 } }
      ],
      readouts: [
        { id: "ece", label: "Expected calibration error", unit: "pp" },
        { id: "overstatementAt90", label: "Overstatement when model says 90%", unit: "×" }
      ]
    }
  },
  {
    slug: "slice-based-error-evaluation",
    term: "Subgroup / slice-based evaluation",
    aka: ["slice evaluation", "subgroup evaluation", "per-segment metrics", "worst-slice performance"],
    domain: "machine-learning-deep-learning",
    short: "Report metrics per slice; a better overall model can still fail on mobile Safari or new users.",
    definition: "Aggregate metrics average over traffic, so a model can gain overall while collapsing on a slice that matters, such as one browser, new users or the highest-value tier. Slice-based evaluation fixes a list of business-critical segments before training, reports each one's metric with its sample size, and blocks a release when any critical slice regresses beyond a tolerance. It turns error analysis into a release gate.",
    voiceLineage: {
      primaryVoice: "Andrew Ng · Evaluation & Calibration",
      voiceId: "andrew-ng",
      traditionNote: "A data-centric evaluation habit: find where the model fails by slicing errors, because averages hide the failures users actually feel."
    },
    typicalValues: [
      "Define 5–20 critical slices up front (platform, tenure, region, value tier)",
      "Block release if any critical slice drops more than ~2–3 points on the primary metric",
      "Show a confidence interval per slice; slices under a few hundred examples are noisy"
    ],
    implementationNotes: [
      "Store slice definitions in code next to the evaluation set.",
      "Report overall and per-slice metrics with counts and confidence intervals for every candidate.",
      "Gate releases on worst-slice regression as well as the overall metric.",
      "Mine new slices from error analysis and add them to the gate."
    ],
    antiPatterns: [
      "Shipping on a 0.6-point overall gain without checking per-platform recall.",
      "Defining slices after seeing results, which invites cherry-picking.",
      "Reading 40-example slices as precise.",
      "Fixing a weak slice with a separate hard-coded rule and never revisiting it."
    ],
    triggerPhrases: [
      "model works overall but not for some users",
      "metrics by segment",
      "new model is better overall",
      "fails on mobile",
      "check fairness across groups"
    ],
    companionTerms: ["systematic-error-analysis", "data-centric-ai"],
    relatedTerms: ["guardrail-metrics-experiment", "simpsons-paradox", "label-noise-confident-learning", "offline-online-metric-disconnect"],
    promptRule: "Report per-slice metrics with counts for predefined critical slices and block releases on worst-slice regressions.",
    promptAvoid: "shipping on aggregate metrics alone.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Model v2 gains 0.6 points of overall recall, but mobile Safari recall falls from 81% to 55% on 9% of traffic. Drag the recall floor to dim every slice that falls below it.",
      rowLabels: ["All traffic", "Chrome desktop", "Mobile Safari", "New users (< 7 days)", "Top value tier"],
      colLabels: ["Recall v1", "Recall v2"],
      colorScale: "sequential",
      slider: { id: "recallFloor", label: "Recall floor", min: 50, max: 90, step: 1, defaultValue: 75, unit: "%" },
      modes: [
        {
          id: "recall",
          label: "Recall by slice",
          cells: [
            [{ value: 93.4, display: "93.4%", detail: "Overall recall, v1." }, { value: 94.0, display: "94.0%", detail: "Overall recall, v2: +0.6 pts." }],
            [{ value: 95.1, display: "95.1%", detail: "Largest slice, v1." }, { value: 97.2, display: "97.2%", detail: "Gains here drive the overall number." }],
            [{ value: 81.0, display: "81.0%", detail: "Mobile Safari, v1." }, { value: 55.0, display: "55.0%", detail: "A new feature is null on Safari; recall collapses.", state: "warn" }],
            [{ value: 88.2, display: "88.2%", detail: "New users, v1." }, { value: 86.9, display: "86.9%", detail: "Slight regression." }],
            [{ value: 96.3, display: "96.3%", detail: "Highest-value customers, v1." }, { value: 96.0, display: "96.0%", detail: "Flat." }]
          ],
          summaryReadout: { label: "Worst critical slice, v2", value: "Mobile Safari 55%" }
        }
      ]
    }
  },
  {
    slug: "nested-cross-validation",
    term: "Nested cross-validation",
    aka: ["nested cv", "double cross-validation", "inner and outer cv loop"],
    domain: "machine-learning-deep-learning",
    short: "Tune in an inner CV loop and score in an outer one, so the reported number is not optimistic.",
    definition: "When the same cross-validation folds are used both to pick hyperparameters and to report performance, the winning configuration's score is biased upward, because it was chosen for doing well on those folds. Nested cross-validation runs the full tuning search inside each outer training fold and scores the tuned model on an outer fold that played no part in tuning. The outer average estimates how the whole procedure, tuning included, will generalize; the final model is then refit with the same search on all data.",
    voiceLineage: {
      primaryVoice: "Andrew Ng · Evaluation & Calibration",
      voiceId: "andrew-ng",
      traditionNote: "An ML evaluation discipline: any data used to make a modeling choice can no longer give an unbiased estimate of that choice."
    },
    typicalValues: [
      "5 outer × 3–5 inner folds; cost is outer × inner × configurations fits",
      "Optimism from flat CV grows with search size and shrinks with dataset size",
      "Use it when data is too small for a separate untouched test set"
    ],
    implementationNotes: [
      "Wrap GridSearchCV or RandomizedSearchCV in cross_val_score so tuning reruns inside every outer fold.",
      "Keep preprocessing inside the pipeline so it is refit per inner fold.",
      "Use group or time-aware splitters at both levels when entities or time matter.",
      "Report the outer-fold mean and spread, then refit the search on all data for the final model."
    ],
    antiPatterns: [
      "Reporting GridSearchCV.best_score_ as expected production performance.",
      "Selecting features on the full dataset before cross-validation.",
      "Running nested CV with a random splitter on grouped or temporal data.",
      "Treating the outer folds' best hyperparameters as one canonical setting."
    ],
    triggerPhrases: [
      "report cross validation score after tuning",
      "best_score_ from grid search",
      "small dataset no test set",
      "tune and evaluate with cv",
      "is my cv score optimistic"
    ],
    companionTerms: ["hyperparameter-tuning-overfit", "cross-validation-stratified-group"],
    relatedTerms: ["validation-set-overfitting", "train-val-test-split-hygiene", "temporal-entity-split-hygiene", "winner-curse-magnitude-error"],
    promptRule: "Report performance from nested CV (tuning inside each outer training fold), not from the tuning search's best score.",
    promptAvoid: "GridSearchCV.best_score_ quoted as generalization performance.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Flat CV reuses the tuning folds to report AUC 0.874; nested CV scores on outer folds the search never saw and reports 0.851, the honest number for this procedure.",
      nodes: [
        { id: "data", label: "labeled data", layer: "Source" },
        { id: "outer", label: "outer 5-fold split", layer: "Outer loop" },
        { id: "inner", label: "inner 3-fold grid search", layer: "Inner loop" },
        { id: "refit", label: "refit best on outer-train", layer: "Inner loop" },
        { id: "score", label: "score on outer-test fold", layer: "Outer loop" },
        { id: "report", label: "reported AUC", layer: "Report" }
      ],
      edges: [
        { from: "data", to: "outer" },
        { from: "outer", to: "inner" },
        { from: "inner", to: "refit" },
        { from: "refit", to: "score" },
        { from: "outer", to: "score" },
        { from: "score", to: "report" }
      ],
      scenarios: [
        {
          id: "flat",
          label: "Flat CV: tune and report on the same folds",
          nodeStates: { data: "healthy", outer: "skipped", inner: "healthy", refit: "skipped", score: "failed", report: "degraded" },
          summaryMetric: { label: "Reported AUC", value: "0.874 (optimistic)" },
          explanation: "The 240-configuration search picked the setting that happened to score best on these folds, so its score includes selection luck."
        },
        {
          id: "nested",
          label: "Nested CV",
          nodeStates: { data: "healthy", outer: "healthy", inner: "healthy", refit: "healthy", score: "healthy", report: "healthy" },
          summaryMetric: { label: "Reported AUC", value: "0.851 ± 0.012" },
          explanation: "Each outer test fold is scored by a model whose tuning never saw it, so the mean estimates the whole tune-then-train procedure."
        }
      ]
    }
  },
  {
    slug: "ranking-metrics-ndcg-map-mrr",
    term: "Ranking metrics: NDCG@K, MRR & MAP",
    aka: ["ndcg", "mean average precision", "map at k", "position-discounted metrics", "ranking evaluation metrics"],
    domain: "machine-learning-deep-learning",
    short: "Search and recs need position-weighted metrics; a hit at slot 1 beats a hit at slot 40.",
    definition: "Ranking systems are judged by where relevant items land, because users mostly look at the top few slots. NDCG@K sums graded relevance discounted by log2 of position and normalizes by the ideal ordering; MRR averages one over the rank of the first relevant result; MAP averages precision at each relevant hit. Classification accuracy or AUC over item pairs ignores the cutoff and position, so they can rise while the top of the list gets worse.",
    voiceLineage: {
      primaryVoice: "Chip Huyen · Evaluation & Calibration",
      voiceId: "huyen-husain-yan-liu",
      traditionNote: "A production recommender and search practice: offline metrics must weight positions the way users' attention does."
    },
    typicalValues: [
      "Choose K to match the visible surface: often @5 or @10 for search, @20+ for feeds",
      "DCG discount 1 / log2(rank + 1): slot 1 weight 1.0, slot 3 weight 0.5",
      "MRR for single-answer tasks; NDCG for graded relevance; Recall@K for candidate retrieval stages"
    ],
    implementationNotes: [
      "Compute metrics per query, then average; report how many queries had no relevant item.",
      "Match the metric to the stage: Recall@1000 for retrieval, NDCG@10 for the final ranker.",
      "Use graded labels (purchase > add-to-cart > click) when available.",
      "Correct click-based labels for position bias before computing offline metrics."
    ],
    antiPatterns: [
      "Evaluating a recommender with accuracy on clicked vs. not-clicked pairs.",
      "Averaging NDCG over all impressions instead of per query.",
      "Using NDCG@100 for a surface that shows five items.",
      "Comparing NDCG across query sets with different numbers of relevant items."
    ],
    triggerPhrases: [
      "evaluate search results",
      "measure recommendation quality",
      "how good is the ranking",
      "top results are wrong",
      "offline metric for recommender"
    ],
    companionTerms: ["position-bias-propensity-debias", "two-tower-retrieval-vs-ranker"],
    relatedTerms: ["cross-encoder-reranking", "reciprocal-rank-fusion-rrf", "champion-challenger-interleaving", "offline-online-metric-disconnect"],
    promptRule: "Evaluate rankers with per-query NDCG@K, MRR or MAP at the surface's visible K, and Recall@K for retrieval stages.",
    promptAvoid: "classification accuracy or AUC as the ranking metric.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Attention falls off sharply down the list, which is what position discounts encode. Drag the drop-off to see how little weight slot 10 gets compared with slot 1.",
      xLabel: "Rank position",
      yLabel: "Relative attention weight (%)",
      xRange: [1, 20],
      yRange: [0, 100],
      formulaId: "sigmoid-response",
      sliders: [
        { id: "midpoint", label: "Rank where attention halves", min: 2, max: 10, step: 0.5, defaultValue: 4 },
        { id: "steepness", label: "Drop-off steepness", min: -1.5, max: -0.2, step: 0.1, defaultValue: -0.8 }
      ],
      presets: [
        { label: "Mobile search (5 visible)", values: { midpoint: 3, steepness: -1.2 } },
        { label: "Infinite feed", values: { midpoint: 8, steepness: -0.4 } }
      ],
      readouts: [
        { id: "atMid", label: "Weight at the half-attention rank", unit: "%" },
        { id: "slopeAtMid", label: "Weight lost per rank at that point", unit: "pp" }
      ]
    }
  },
  {
    slug: "offline-online-metric-disconnect",
    term: "Offline-online gap",
    aka: ["offline online gap", "offline metric does not predict online", "proxy metric mismatch", "auc vs revenue"],
    domain: "machine-learning-deep-learning",
    short: "A +0.01 offline AUC often moves online revenue by nothing; only an online test settles it.",
    definition: "Offline metrics score a model on logged data that the previous model shaped, so they inherit position bias and feedback loops and ignore latency, user adaptation and whether the improved predictions change any decision. A gain concentrated in items or users that never reach the decision boundary moves AUC but not revenue. Treat offline metrics as a filter for which candidates deserve an online test, track how well offline deltas have predicted online deltas historically, and decide launches on the online result.",
    voiceLineage: {
      primaryVoice: "Chip Huyen · Evaluation & Calibration",
      voiceId: "huyen-husain-yan-liu",
      traditionNote: "A production ML lesson repeated in industry retrospectives: model quality gains and business value are different quantities that must be measured separately."
    },
    typicalValues: [
      "Keep a log of offline delta vs. online delta per launch; a weak correlation means the offline metric is a poor proxy",
      "Budget the latency of a new model; added serving delay can cancel a small relevance gain",
      "Promote to online testing only candidates that clear an offline bar and every guardrail"
    ],
    implementationNotes: [
      "Define the online decision metric before training and pick an offline metric that tracks it.",
      "Use counterfactual or IPS-weighted offline evaluation to reduce logging-policy bias.",
      "Run interleaving or A/B tests for the final decision, with latency and guardrail metrics.",
      "Review past launches to calibrate how much offline gain is needed to expect online lift."
    ],
    antiPatterns: [
      "Announcing revenue impact from an offline AUC improvement.",
      "Optimizing offline log-loss on clicks the old ranker chose to show.",
      "Shipping a heavier model whose relevance gain is smaller than its latency cost.",
      "Killing a model that won online because its offline AUC was flat."
    ],
    triggerPhrases: [
      "auc improved but revenue did not",
      "offline metrics look great",
      "will this model increase revenue",
      "model won offline lost online",
      "should we launch the new model"
    ],
    companionTerms: ["champion-challenger-interleaving", "position-bias-propensity-debias"],
    relatedTerms: ["overall-evaluation-criterion", "feedback-loop-selection-bias", "shadow-deployment-canary-ml", "goodhart-surrogate-metric-drift"],
    promptRule: "Use offline metrics only to shortlist candidates; decide launches on online tests with latency and guardrails.",
    promptAvoid: "projecting business lift from offline AUC deltas.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Four ways to decide whether a ranker ships. Offline AUC alone is cheap and fast but weakly tied to revenue; counterfactual replay, interleaving and A/B tests buy confidence at rising cost.",
      axes: ["Speed to decision", "Confidence in business lift", "Low traffic cost", "Captures latency and UX effects"],
      options: [
        { id: "offline-auc", label: "Offline AUC on logged data", scores: [95, 20, 100, 5], bestFor: "Filtering obviously worse candidates.", avoidWhen: "Making launch or revenue claims." },
        { id: "counterfactual", label: "IPS / counterfactual replay", scores: [85, 45, 100, 10], bestFor: "Ranking candidates with logged propensities before going live.", avoidWhen: "Logging propensities are missing or the new policy differs wildly." },
        { id: "interleave", label: "Interleaving test", scores: [70, 65, 80, 40], bestFor: "Quickly picking the better of two rankers with little traffic.", avoidWhen: "You need the absolute revenue effect." },
        { id: "ab", label: "Full A/B test", scores: [30, 95, 40, 95], bestFor: "Final launch decisions with business and guardrail metrics.", avoidWhen: "Traffic is too thin to detect the expected lift." }
      ],
      presets: [
        { id: "shortlist", label: "Shortlist 12 candidates", recommendedOptionId: "counterfactual", rationale: "Cheap offline replay with propensities beats raw AUC for choosing what to test." },
        { id: "two-rankers", label: "Pick between two rankers fast", recommendedOptionId: "interleave", rationale: "Interleaving reaches a preference with far less traffic than an A/B split." },
        { id: "launch", label: "Launch decision", recommendedOptionId: "ab", rationale: "Only an online A/B measures revenue, latency and guardrails together." }
      ]
    }
  },
  {
    slug: "label-noise-confident-learning",
    term: "Confident learning",
    aka: ["label errors", "noisy labels", "cleanlab", "mislabeled examples"],
    domain: "machine-learning-deep-learning",
    short: "Find mislabeled rows with out-of-fold probabilities and fix them before trying a bigger model.",
    definition: "Confident learning estimates which examples are probably mislabeled by comparing each row's given label with out-of-fold predicted probabilities and per-class confidence thresholds, producing a joint table of given versus likely true labels. Rows where a confident model disagrees with the label go to human review, ranked by how strong the disagreement is. Audits of widely used benchmark test sets have found label errors in the low single-digit percent, enough to reorder model rankings, so cleaning the eval set often matters more than another architecture search.",
    voiceLineage: {
      primaryVoice: "Andrew Ng · Evaluation & Calibration",
      voiceId: "andrew-ng",
      traditionNote: "Data-centric AI in practice: systematically improve label consistency, starting with the evaluation set, before iterating on the model."
    },
    typicalValues: [
      "Out-of-fold probabilities from 5-fold cross-validation as input",
      "Review the top-ranked suspects first; in many business datasets 1–10% of labels are wrong",
      "Clean the test set before comparing models that differ by less than the estimated noise rate"
    ],
    implementationNotes: [
      "Generate out-of-fold predicted probabilities with any reasonable model.",
      "Run cleanlab's find_label_issues or an equivalent per-class threshold method to rank suspects.",
      "Send ranked suspects to reviewers with clear labeling guidelines and track agreement.",
      "Retrain on corrected labels and re-score on a cleaned test set."
    ],
    antiPatterns: [
      "Auto-deleting every flagged row without review, which also deletes rare but correct cases.",
      "Using in-sample probabilities, which agree with the noisy labels the model memorized.",
      "Cleaning training labels but leaving the test set noisy.",
      "Adding model capacity to chase accuracy the noisy labels cap."
    ],
    triggerPhrases: [
      "labels might be wrong",
      "model stuck at the same accuracy",
      "annotators disagree",
      "find mislabeled data",
      "clean the training labels"
    ],
    companionTerms: ["data-centric-ai", "systematic-error-analysis"],
    relatedTerms: ["weak-supervision-programmatic", "active-learning-uncertainty", "slice-based-error-evaluation", "golden-dataset-eval-curation"],
    promptRule: "Rank likely label errors with out-of-fold probabilities (confident learning), review them, and clean the eval set first.",
    promptAvoid: "auto-deleting flagged rows or scaling the model before auditing labels.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Rows are given ticket labels, columns are the labels a confident out-of-fold model infers. Off-diagonal cells are suspected label errors: 4.1% of rows before review, 0.9% after.",
      rowLabels: ["given: billing", "given: bug", "given: feature request"],
      colLabels: ["likely billing", "likely bug", "likely feature request"],
      colorScale: "sequential",
      modes: [
        {
          id: "before",
          label: "Confident joint before review",
          cells: [
            [{ value: 3120, display: "3,120", detail: "Agree: billing." }, { value: 41, display: "41", detail: "Refund-failed tickets that describe a payment bug.", state: "warn" }, { value: 12, display: "12", detail: "Pricing-plan requests filed as billing.", state: "warn" }],
            [{ value: 58, display: "58", detail: "Bug tickets about invoices.", state: "warn" }, { value: 2480, display: "2,480", detail: "Agree: bug." }, { value: 96, display: "96", detail: "Missing features reported as bugs.", state: "warn" }],
            [{ value: 9, display: "9", detail: "Feature requests about billing settings.", state: "warn" }, { value: 77, display: "77", detail: "Real defects filed as requests.", state: "warn" }, { value: 1400, display: "1,400", detail: "Agree: feature request." }]
          ],
          summaryReadout: { label: "Suspected label errors", value: "293 rows (4.1%)" }
        },
        {
          id: "after",
          label: "After reviewing the top suspects",
          cells: [
            [{ value: 3150, display: "3,150", detail: "Agree: billing." }, { value: 9, display: "9", detail: "Remaining genuine ambiguity." }, { value: 3, display: "3", detail: "Remaining." }],
            [{ value: 14, display: "14", detail: "Remaining." }, { value: 2595, display: "2,595", detail: "Agree: bug." }, { value: 21, display: "21", detail: "Remaining." }],
            [{ value: 2, display: "2", detail: "Remaining." }, { value: 15, display: "15", detail: "Remaining." }, { value: 1484, display: "1,484", detail: "Agree: feature request." }]
          ],
          summaryReadout: { label: "Suspected label errors", value: "64 rows (0.9%)" }
        }
      ]
    }
  },
  {
    slug: "conformal-classification-prediction-sets",
    term: "Conformal prediction sets (abstention / deferral)",
    aka: ["conformal prediction sets", "prediction sets", "abstain and defer", "selective classification", "split conformal classification"],
    domain: "machine-learning-deep-learning",
    short: "Output a set of plausible labels with guaranteed coverage, and route big sets to a human.",
    definition: "Split conformal prediction computes a nonconformity score, such as one minus the probability of the true class, on a held-out calibration set of size n and takes the ⌈(n+1)(1−α)⌉-th smallest score as the cutoff. Use +∞ if that rank exceeds n. At prediction time every label scoring at or below the cutoff joins the set, which contains the true label with probability at least 1−α on average, whatever the underlying model. Large or empty sets signal uncertainty and can trigger deferral to a reviewer; the guarantee assumes calibration and test data are exchangeable, so it breaks under drift.",
    voiceLineage: {
      primaryVoice: "Chip Huyen · Evaluation & Calibration",
      voiceId: "huyen-husain-yan-liu",
      traditionNote: "A production ML pattern: systems should know when they do not know and hand those cases to people with a measurable error budget."
    },
    typicalValues: [
      "α of 0.05–0.10 for 90–95% marginal coverage",
      "Calibration set of 500–2,000 labeled rows held out from training",
      "Defer to review when the set size exceeds 1, or by a set-size budget the review team can absorb"
    ],
    implementationNotes: [
      "Hold out a calibration split the model never trained on; compute nonconformity scores there.",
      "Use MAPIE, crepes or a few lines of numpy for the quantile; APS or RAPS scores give more adaptive sets.",
      "Check coverage per slice; marginal coverage can hide under-coverage on hard subgroups.",
      "Monitor calibration-vs-live score drift and recalibrate when it shifts."
    ],
    antiPatterns: [
      "Calibrating on training data, which shrinks sets and voids the guarantee.",
      "Claiming per-example or per-class coverage from a marginal guarantee.",
      "Keeping an old calibration set after the input distribution moved.",
      "Treating the top-1 probability as a confidence guarantee instead."
    ],
    triggerPhrases: [
      "when should the model abstain",
      "send uncertain cases to a human",
      "confidence guarantee for classifier",
      "model should say i dont know",
      "route low confidence predictions"
    ],
    companionTerms: ["conformal-prediction-intervals", "calibration-curve", "human-in-the-loop-approval"],
    relatedTerms: ["covariate-vs-label-vs-concept-drift", "slice-based-error-evaluation", "deterministic-guardrails"],
    promptRule: "Use split conformal prediction sets on a held-out calibration split to guarantee 1−α marginal coverage and defer empty or large sets to review.",
    promptAvoid: "treating top-1 softmax probability as a coverage guarantee.",
    demoConfig: {
      archetype: "distribution-drift-lab",
      caption: "Calibration-set nonconformity scores set the 90% cutoff. Coverage holds only while live scores look like these; shift them and the KS distance crosses the alert line, meaning recalibrate.",
      metricLabel: "Nonconformity score (1 − p of true class)",
      baselineBins: [410, 220, 120, 80, 55, 40, 30, 22, 14, 9],
      binLabels: ["0–0.1", "0.1–0.2", "0.2–0.3", "0.3–0.4", "0.4–0.5", "0.5–0.6", "0.6–0.7", "0.7–0.8", "0.8–0.9", "0.9–1.0"],
      sliders: [
        { id: "meanShift", label: "Live data shift (harder inputs)", min: 0, max: 3, step: 0.25, defaultValue: 0 },
        { id: "tailInflate", label: "Extra hard cases", min: 0, max: 1, step: 0.1, defaultValue: 0 }
      ],
      toggles: [{ id: "showReference", label: "Show calibration scores", defaultChecked: true }],
      statLabel: "KS",
      alertThreshold: 0.1
    }
  },
  {
    slug: "data-augmentation-invariance-check",
    term: "Label-preserving augmentation invariance",
    aka: ["label-preserving augmentation", "augmentation invariance", "destructive augmentation", "augmentation sanity check"],
    domain: "machine-learning-deep-learning",
    short: "Only augment with transforms that keep the label true; rotating a 6 makes it a 9.",
    definition: "Data augmentation teaches a model invariances by training on transformed copies of examples, which works only when the transform cannot change the correct label. Rotating digits, flipping text images, mirroring medical scans with left-right meaning, cropping out the object of interest or shifting a time series past its anomaly window all silently create mislabeled training data. Each augmentation should be justified as a real invariance of the task and spot-checked on rendered samples before it enters the pipeline.",
    voiceLineage: {
      primaryVoice: "Andrew Ng · Evaluation & Calibration",
      voiceId: "andrew-ng",
      traditionNote: "A data-centric AI principle: synthetic or augmented data is only useful when it stays consistent with the label definition."
    },
    typicalValues: [
      "Render and review a few dozen augmented samples per transform before training",
      "Track validation accuracy with each transform ablated; a gain from removing one flags it",
      "Bound transform strength (rotation ±15°, crop keeping ≥80% of the object) per task"
    ],
    implementationNotes: [
      "Write down the invariance each transform assumes and check it against the label definition.",
      "Exclude transforms that interact with label semantics (flips for text and laterality, large rotations for digits).",
      "Visually review augmented batches and log transform parameters with samples.",
      "Ablate transforms one at a time on a fixed validation set."
    ],
    antiPatterns: [
      "Copying an ImageNet augmentation recipe with horizontal flips into a road-sign or OCR task.",
      "Random 180° rotation on handwritten digits.",
      "Time-shifting sensor windows so the labeled anomaly falls outside the window.",
      "Augmenting the validation or test set."
    ],
    triggerPhrases: [
      "add data augmentation",
      "augment the images",
      "more training data from transforms",
      "augmentation made accuracy worse",
      "random flips and rotations"
    ],
    companionTerms: ["data-centric-ai", "label-noise-confident-learning"],
    relatedTerms: ["synthetic-data-distillation", "regularization-l1-l2-dropout", "self-supervised-pretraining", "systematic-error-analysis"],
    promptRule: "Use only augmentations that are true invariances of the label, and review rendered samples before training.",
    promptAvoid: "generic flip/rotate recipes on tasks where orientation defines the label.",
    demoConfig: {
      archetype: "eval-rubric-grader",
      caption: "Three augmentations checked by a reviewer who knows the task and by an automated pipeline check that only confirms the transform ran. The pipeline passes all three; two corrupt labels.",
      cases: [
        {
          id: "digits-rot180",
          prompt: "Handwritten digit '6', augmentation: random rotation up to 180°.",
          outputExcerpt: "Sample 4411 rotated 176°, still labeled 6; it now reads as 9.",
          rubricChecks: [
            { criterion: "Transform applied without error", humanPass: true, judgePass: true },
            { criterion: "Label still correct after transform", humanPass: false, judgePass: true, failureMode: "6 and 9 flip" },
            { criterion: "Transform is a real invariance of the task", humanPass: false, judgePass: true, failureMode: "orientation defines the digit" }
          ]
        },
        {
          id: "sensor-shift",
          prompt: "Anomaly window labeled positive, augmentation: random time shift ±30 s.",
          outputExcerpt: "Window shifted 24 s; the spike now sits outside the 20 s labeled window.",
          rubricChecks: [
            { criterion: "Transform applied without error", humanPass: true, judgePass: true },
            { criterion: "Label still correct after transform", humanPass: false, judgePass: true, failureMode: "anomaly shifted out of window" },
            { criterion: "Transform is a real invariance of the task", humanPass: false, judgePass: true, failureMode: "shift exceeds the label window" }
          ]
        },
        {
          id: "product-crop",
          prompt: "Product photo labeled 'sneaker', augmentation: random crop keeping ≥ 80% area, brightness ±20%.",
          outputExcerpt: "Crop keeps the whole shoe; lighting changes only.",
          rubricChecks: [
            { criterion: "Transform applied without error", humanPass: true, judgePass: true },
            { criterion: "Label still correct after transform", humanPass: true, judgePass: true },
            { criterion: "Transform is a real invariance of the task", humanPass: true, judgePass: true }
          ]
        }
      ],
      strictModeToggleLabel: "Strict: block any transform whose rendered samples have not been reviewed"
    }
  },
  {
    slug: "mixed-precision-bf16-fp16-loss-scale",
    term: "Mixed precision (BF16 vs. FP16 & loss scaling)",
    aka: ["mixed precision training", "bf16 vs fp16", "loss scaling", "automatic mixed precision", "gradscaler"],
    domain: "machine-learning-deep-learning",
    short: "Prefer BF16 where supported; FP16 needs loss scaling to avoid underflow and NaN blowups.",
    definition: "Mixed precision runs most matrix math in 16-bit floats while keeping master weights and sensitive reductions in FP32, roughly halving activation memory and using tensor cores. FP16 has a 5-bit exponent, so small gradients underflow to zero and large activations overflow past 65,504, which is why it needs dynamic loss scaling. BF16 keeps FP32's 8-bit exponent with less mantissa, so it rarely overflows or underflows and usually trains without a scaler on hardware that supports it, such as NVIDIA Ampere-generation and newer GPUs and TPUs.",
    voiceLineage: {
      primaryVoice: "Andrej Karpathy · Training Dynamics",
      voiceId: "andrej-karpathy",
      traditionNote: "A first-principles training habit: know what each number format can represent, because numerics failures look like modeling failures."
    },
    typicalValues: [
      "BF16: 8-bit exponent, 7-bit mantissa; FP16: 5-bit exponent, 10-bit mantissa, max ≈ 65,504",
      "Activation memory roughly halves vs. FP32; matmul throughput rises several-fold on tensor cores",
      "FP16 with GradScaler: scale starts large and halves on every inf/NaN step"
    ],
    implementationNotes: [
      "Use torch.autocast(device_type='cuda', dtype=torch.bfloat16) where supported; no GradScaler needed.",
      "On GPUs without BF16 (e.g. V100, T4), use FP16 autocast with torch.amp.GradScaler.",
      "Keep losses, softmax and normalization statistics in FP32 (autocast does this for listed ops).",
      "Log the loss-scale value and the count of skipped steps; frequent skips signal overflow."
    ],
    antiPatterns: [
      "Casting the whole model to .half() and training without a scaler.",
      "Clipping gradients before scaler.unscale_(), so the clip threshold applies to scaled values.",
      "Running BF16 on hardware that emulates it slowly, then blaming the model for slow training.",
      "Comparing FP32 and mixed-precision runs that also differ in batch size or seed."
    ],
    triggerPhrases: [
      "loss becomes nan with fp16",
      "speed up training on gpu",
      "out of memory during training",
      "should i use bf16",
      "enable mixed precision"
    ],
    companionTerms: ["gradient-clipping-norm", "activation-checkpointing-memory"],
    relatedTerms: ["quantization-fp8-int4", "vanishing-exploding-gradients", "gradient-accumulation-effective-batch", "floating-point-vs-numeric-money"],
    promptRule: "Train with BF16 autocast where supported; use FP16 only with dynamic loss scaling and keep master weights in FP32.",
    promptAvoid: "model.half() without a scaler or clipping scaled gradients.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Pick the hardware and goal: Ampere-class pretraining favors BF16, older GPUs without BF16 need FP16 with a scaler, and numerics debugging falls back to FP32.",
      axes: ["Memory saving", "Throughput", "Numerical headroom", "Setup simplicity", "Hardware coverage"],
      options: [
        { id: "fp32", label: "FP32 (or TF32 matmuls)", scores: [10, 30, 100, 100, 100], bestFor: "Debugging numerics and small models.", avoidWhen: "Memory or throughput limits training." },
        { id: "fp16", label: "FP16 + dynamic loss scaling", scores: [80, 85, 45, 55, 90], bestFor: "GPUs without BF16 support.", avoidWhen: "BF16 hardware is available; overflow and scaler tuning add risk." },
        { id: "bf16", label: "BF16 autocast", scores: [80, 85, 90, 90, 65], bestFor: "Transformer training on Ampere-class or newer GPUs and TPUs.", avoidWhen: "The hardware lacks native BF16." },
        { id: "fp8", label: "FP8 with per-tensor scaling", scores: [92, 98, 35, 30, 25], bestFor: "Large-scale training on the newest accelerators with mature kernels.", avoidWhen: "The stack lacks tested FP8 recipes or the team cannot monitor scaling." }
      ],
      presets: [
        { id: "ampere", label: "Transformer pretraining on A100/H100-class GPUs", recommendedOptionId: "bf16", rationale: "FP32 range with 16-bit cost and no scaler to tune." },
        { id: "older", label: "Fine-tuning on V100 or T4", recommendedOptionId: "fp16", rationale: "No native BF16, so FP16 with a GradScaler is the fast option." },
        { id: "debug", label: "Chasing a loss blow-up at step 3k", recommendedOptionId: "fp32", rationale: "Remove numerics as a suspect before blaming data or architecture." }
      ]
    }
  },
  {
    slug: "gradient-accumulation-effective-batch",
    term: "Gradient accumulation & effective batch size",
    aka: ["gradient accumulation", "effective batch size", "accumulation steps", "micro-batching"],
    domain: "machine-learning-deep-learning",
    short: "Sum gradients over micro-batches to train a large batch on a small GPU; BatchNorm won't see it.",
    definition: "Gradient accumulation runs several forward and backward passes on small micro-batches, adds up their gradients and takes one optimizer step, so the effective batch equals micro-batch size times accumulation steps times data-parallel workers. The update matches a large-batch step only if the loss is normalized over the whole effective batch; averaging per micro-batch over variable-length sequences mis-weights tokens. BatchNorm still computes statistics per micro-batch, so small micro-batches give noisy normalization that accumulation does not fix.",
    voiceLineage: {
      primaryVoice: "Andrej Karpathy · Training Dynamics",
      voiceId: "andrej-karpathy",
      traditionNote: "A from-scratch training perspective: the optimizer sees one gradient per step, so reason about exactly which examples and weights produced it."
    },
    typicalValues: [
      "Effective batch = micro_batch × accum_steps × world_size",
      "Divide the summed token loss by total tokens across all accumulated micro-batches",
      "When the effective batch grows k×, retune the learning rate (often scaled up with warmup) instead of reusing it"
    ],
    implementationNotes: [
      "Scale each micro-batch loss so the accumulated gradient equals the full-batch mean.",
      "Under DDP, wrap non-final micro-steps in model.no_sync() to skip redundant all-reduces.",
      "Step the optimizer, scheduler and zero_grad once per effective batch, and count scheduler steps in optimizer steps.",
      "Prefer LayerNorm or GroupNorm, or SyncBatchNorm, when micro-batches are tiny."
    ],
    antiPatterns: [
      "Calling optimizer.step() every micro-batch while logging the larger effective batch size.",
      "Averaging loss per micro-batch on padded sequences, over-weighting short batches.",
      "Stepping the LR scheduler per micro-batch, finishing warmup and decay too early.",
      "Expecting accumulation to fix BatchNorm instability from batch size 2."
    ],
    triggerPhrases: [
      "batch size does not fit in memory",
      "simulate a larger batch",
      "gradient accumulation steps",
      "cuda out of memory",
      "effective batch size"
    ],
    companionTerms: ["batch-norm-vs-layer-norm", "cosine-decay-warmup-schedule"],
    relatedTerms: ["mixed-precision-bf16-fp16-loss-scale", "activation-checkpointing-memory", "gradient-descent-lr-schedule", "chinchilla-scaling-laws"],
    promptRule: "Accumulate gradients with loss normalized over the full effective batch, step optimizer and scheduler once per effective batch.",
    promptAvoid: "per-micro-batch scheduler steps or relying on accumulation to fix BatchNorm.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Loss after a fixed number of optimizer steps vs. tokens per step (log2). Accumulation reaches the right side on small GPUs, but past the critical batch each doubling buys less.",
      xLabel: "Tokens per optimizer step (log2)",
      yLabel: "Validation loss after 10k steps",
      xRange: [15, 22],
      yRange: [1.5, 5],
      formulaId: "scaling-law",
      sliders: [
        { id: "alpha", label: "Return per doubling", min: 0.05, max: 0.2, step: 0.01, defaultValue: 0.12 },
        { id: "irreducible", label: "Loss floor", min: 1.6, max: 2.4, step: 0.05, defaultValue: 1.9 },
        { id: "amplitude", label: "Reducible loss scale", min: 0.4, max: 1.2, step: 0.1, defaultValue: 0.8 }
      ],
      presets: [
        { label: "Small model, saturates early", values: { alpha: 0.16, irreducible: 2.2 } },
        { label: "Large model, keeps gaining", values: { alpha: 0.08, irreducible: 1.7 } }
      ],
      readouts: [
        { id: "lossAtEnd", label: "Loss at 2^22 tokens per step" },
        { id: "gainLastDecade", label: "Loss gained by the last doubling" }
      ]
    }
  },
  {
    slug: "gradient-clipping-norm",
    term: "Gradient norm clipping",
    aka: ["gradient clipping", "clip grad norm", "max grad norm", "loss spike guard"],
    domain: "machine-learning-deep-learning",
    short: "Rescale gradients whose global norm exceeds a cap so one bad batch cannot blow up the weights.",
    definition: "Gradient norm clipping computes the L2 norm of all gradients together and, if it exceeds a threshold, scales them down to that norm before the optimizer step, keeping the direction but capping the step size. It prevents a single unusual batch, long sequence or numerical spike from throwing the weights into a region where loss jumps or turns NaN. Set the cap too low and every step is shrunk, slowing learning; set it too high and spikes pass through, so log the pre-clip norm and how often clipping fires.",
    voiceLineage: {
      primaryVoice: "Andrej Karpathy · Training Dynamics",
      voiceId: "andrej-karpathy",
      traditionNote: "A practical training habit: instrument gradient norms every step, because they warn of instability before the loss does."
    },
    typicalValues: [
      "max_norm = 1.0 is a common transformer default",
      "Clipping firing on a small fraction of steps is healthy; firing on most steps means the cap or LR is wrong",
      "Clip after unscaling when using an FP16 GradScaler"
    ],
    implementationNotes: [
      "Call torch.nn.utils.clip_grad_norm_(model.parameters(), max_norm) after backward and before optimizer.step().",
      "With a GradScaler, call scaler.unscale_(optimizer) first.",
      "Log the returned pre-clip total norm and the clip rate every step.",
      "Investigate persistent spikes (bad data shards, LR too high) instead of only tightening the cap."
    ],
    antiPatterns: [
      "Clipping each parameter's value independently when the intent is norm clipping, which changes gradient direction.",
      "Clipping scaled FP16 gradients, so the threshold is meaningless.",
      "Setting max_norm so low that every step is clipped and calling it stable training.",
      "Not logging gradient norms, then debugging a NaN with no history."
    ],
    triggerPhrases: [
      "loss suddenly spikes",
      "loss became nan",
      "training diverges after some steps",
      "exploding gradients",
      "set max grad norm"
    ],
    companionTerms: ["vanishing-exploding-gradients", "mixed-precision-bf16-fp16-loss-scale"],
    relatedTerms: ["cosine-decay-warmup-schedule", "gradient-descent-lr-schedule", "weight-decay-adamw-decoupled", "dead-neurons-initialization-scale"],
    promptRule: "Clip the global gradient norm (unscaled) before each optimizer step and log pre-clip norms and clip rate.",
    promptAvoid: "per-value clipping, clipping scaled FP16 gradients, or caps that clip every step.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Mapping the clip threshold onto bias and variance: too tight biases every update toward zero, too loose lets spike variance through. Total error bottoms out at a moderate cap.",
      xLabel: "Clip threshold (log scale, tight to loose)",
      yLabel: "Training instability / slowdown (relative)",
      xRange: [0, 10],
      yRange: [0, 1.4],
      formulaId: "bias-variance-u",
      sliders: [
        { id: "varianceScale", label: "Spike severity (long sequences, dirty shards)", min: 0.3, max: 3, step: 0.1, defaultValue: 1 },
        { id: "biasScale", label: "Cost of shrinking updates", min: 0.3, max: 2, step: 0.1, defaultValue: 1 }
      ],
      presets: [
        { label: "Clean data", values: { varianceScale: 0.4, biasScale: 1 } },
        { label: "Spiky long-context data", values: { varianceScale: 2.6, biasScale: 1 } }
      ],
      readouts: [
        { id: "optimalComplexity", label: "Best clip setting (scale position)" },
        { id: "errorAtMax", label: "Instability with no effective clipping" }
      ]
    }
  },
  {
    slug: "weight-decay-adamw-decoupled",
    term: "Decoupled weight decay (AdamW vs. L2 in Adam)",
    aka: ["adamw", "decoupled weight decay", "l2 vs weight decay", "adam l2 regularization"],
    domain: "machine-learning-deep-learning",
    short: "In Adam, L2 penalties get divided by adaptive moments; AdamW decays weights directly.",
    definition: "With plain SGD, adding an L2 penalty to the loss and shrinking weights each step are the same thing, but in Adam the L2 gradient is divided by each parameter's running gradient scale, so weights with large historical gradients get almost no regularization. AdamW, from Loshchilov and Hutter's decoupled weight decay work, applies the shrinkage directly to the weights outside the adaptive update, restoring uniform regularization. It is the default optimizer for transformers, usually with biases and normalization weights excluded from decay.",
    voiceLineage: {
      primaryVoice: "Andrej Karpathy · Training Dynamics",
      voiceId: "andrej-karpathy",
      traditionNote: "A first-principles optimizer view: write out the update rule, because two regularizers that are identical for SGD diverge under adaptive methods."
    },
    typicalValues: [
      "weight_decay ≈ 0.1 is common for LLM pretraining; 0.01 is common for fine-tuning",
      "Exclude biases, LayerNorm/RMSNorm weights and often embeddings from decay",
      "torch.optim.AdamW defaults to weight_decay = 0.01; plain Adam's weight_decay is L2-coupled"
    ],
    implementationNotes: [
      "Use torch.optim.AdamW rather than Adam(weight_decay=…) for transformers.",
      "Build two parameter groups: decayed matrices and non-decayed biases and norm weights.",
      "Retune weight decay together with learning rate; the effective shrinkage per step scales with their product.",
      "Log weight norms per layer group to confirm decay is active."
    ],
    antiPatterns: [
      "Porting an SGD L2 value into Adam(weight_decay=…) and expecting the same regularization.",
      "Decaying LayerNorm gains and biases toward zero.",
      "Changing peak LR 10× while keeping weight decay fixed without re-tuning.",
      "Adding both an explicit L2 loss term and AdamW decay."
    ],
    triggerPhrases: [
      "adam vs adamw",
      "set weight decay",
      "regularization with adam",
      "optimizer for transformer",
      "model overfits with adam"
    ],
    companionTerms: ["regularization-l1-l2-dropout", "cosine-decay-warmup-schedule"],
    relatedTerms: ["gradient-descent-lr-schedule", "batch-norm-vs-layer-norm", "transfer-learning-fine-tuning", "gradient-clipping-norm"],
    promptRule: "Use AdamW with decay on weight matrices only (no biases or norm weights) and tune it jointly with the learning rate.",
    promptAvoid: "Adam(weight_decay=…) treated as equivalent to decoupled decay.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Effective capacity stands in for how well decay is working: L2 inside Adam leaves high-gradient weights unregularized (higher capacity, wider gap); AdamW shrinks them uniformly.",
      xLabel: "Fine-tuning examples (thousands)",
      yLabel: "Error",
      xRange: [1, 10],
      yRange: [0, 1],
      formulaId: "learning-curve",
      sliders: [
        { id: "capacity", label: "Effective capacity (lower = decoupled decay working)", min: 0.4, max: 2, step: 0.1, defaultValue: 1.8 },
        { id: "noise", label: "Label noise", min: 0.02, max: 0.2, step: 0.01, defaultValue: 0.08 }
      ],
      presets: [
        { label: "Adam + L2 (coupled)", values: { capacity: 1.8 } },
        { label: "AdamW (decoupled)", values: { capacity: 1 } }
      ],
      readouts: [
        { id: "gapAtEnd", label: "Train–validation gap at 10k" },
        { id: "valAtEnd", label: "Validation error at 10k" }
      ]
    }
  },
  {
    slug: "cosine-decay-warmup-schedule",
    term: "Linear warmup + cosine LR decay",
    aka: ["warmup cosine schedule", "linear warmup", "cosine annealing", "lr warmup steps"],
    domain: "machine-learning-deep-learning",
    short: "Ramp LR up for the first steps, then cosine-decay it to a small floor matched to total steps.",
    definition: "Early in training, Adam's moment estimates are unreliable and weights are far from any good region, so a full learning rate can cause loss spikes or divergence; linear warmup ramps the rate from near zero over the first few hundred to few thousand steps. Cosine decay then lowers it smoothly to a floor, often around a tenth of the peak, so late updates settle into a minimum. The decay length must match the real training length, because a cosine cycle that ends far after the last step leaves the rate too high at the end.",
    voiceLineage: {
      primaryVoice: "Andrej Karpathy · Training Dynamics",
      voiceId: "andrej-karpathy",
      traditionNote: "A practical deep learning recipe: stabilize the start, then anneal, and treat the schedule as a hyperparameter tied to the step budget."
    },
    typicalValues: [
      "Warmup over ~1–5% of total steps, or a few thousand steps for large models",
      "Decay to ~10% of peak LR at the final step",
      "Set the cosine length equal to planned total optimizer steps"
    ],
    implementationNotes: [
      "Compute total optimizer steps (after gradient accumulation) before building the schedule.",
      "Use get_cosine_schedule_with_warmup or a LambdaLR with explicit warmup and floor.",
      "Log the learning rate every step next to loss and gradient norm.",
      "Rebuild the schedule when training length changes; do not extend a finished cosine cycle."
    ],
    antiPatterns: [
      "Starting a transformer at peak LR with no warmup.",
      "Setting cosine length to 1M steps for a 200k-step run, so LR barely decays.",
      "Stepping the scheduler per micro-batch under gradient accumulation.",
      "Restarting training from a checkpoint with the schedule reset to step 0."
    ],
    triggerPhrases: [
      "loss spikes at the start of training",
      "which learning rate schedule",
      "warmup steps",
      "learning rate decay",
      "training unstable early"
    ],
    companionTerms: ["gradient-descent-lr-schedule", "weight-decay-adamw-decoupled"],
    relatedTerms: ["gradient-accumulation-effective-batch", "gradient-clipping-norm", "chinchilla-scaling-laws", "validation-set-overfitting"],
    promptRule: "Use linear warmup then cosine decay to ~10% of peak, with the cycle length equal to total optimizer steps.",
    promptAvoid: "no warmup on transformers or cosine cycles longer than the run.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Early-step gradient noise limits how high the peak LR can go. Warmup lowers that noise, which moves the best peak LR to the right and lowers total error.",
      xLabel: "Peak learning rate (log scale, low to high)",
      yLabel: "Final loss (relative)",
      xRange: [0, 10],
      yRange: [0, 1.4],
      formulaId: "bias-variance-u",
      sliders: [
        { id: "varianceScale", label: "Early-step instability (lower with warmup)", min: 0.2, max: 3, step: 0.1, defaultValue: 2 },
        { id: "biasScale", label: "Under-training at low LR", min: 0.5, max: 2, step: 0.1, defaultValue: 1 }
      ],
      presets: [
        { label: "No warmup", values: { varianceScale: 2.4 } },
        { label: "2k-step warmup", values: { varianceScale: 0.5 } }
      ],
      readouts: [
        { id: "optimalComplexity", label: "Best peak LR (scale position)" },
        { id: "minError", label: "Loss at the best peak LR" }
      ]
    }
  },
  {
    slug: "validation-set-overfitting",
    term: "Validation set overfitting (early stopping & checkpoint selection)",
    aka: ["early stopping overfit", "validation set reuse", "best checkpoint selection bias", "model selection bias"],
    domain: "machine-learning-deep-learning",
    short: "Picking the best of dozens of early-stopped runs on one validation split overfits that split.",
    definition: "Early stopping chooses the checkpoint with the best validation score, and every extra run, seed or hyperparameter compared on the same validation split adds another chance to win by luck. After dozens of such choices, the selected run's validation score is the maximum of many noisy estimates, so it regresses when measured on fresh data. Keep an untouched test set for the final number, or use repeated or nested splits, and report how many configurations were compared.",
    voiceLineage: {
      primaryVoice: "Andrew Ng · Training Dynamics",
      voiceId: "andrew-ng",
      traditionNote: "An ML diagnostics rule: every decision made by looking at a dataset spends some of its value as an unbiased estimate."
    },
    typicalValues: [
      "Patience of 5–20 evaluations; evaluate on a fixed schedule, not whenever loss looks good",
      "Expect the selected run's test score to sit below its validation score, more so with more runs compared",
      "Validation sets of a few thousand examples or more keep selection noise small relative to real differences"
    ],
    implementationNotes: [
      "Hold out a test set that is evaluated once per project milestone, not per run.",
      "Log every configuration tried so the selection count is known.",
      "Use larger or repeated validation splits when comparing many runs.",
      "Report test performance of the selected run, alongside its validation score."
    ],
    antiPatterns: [
      "Reporting the best validation score from 60 sweeps as model performance.",
      "Using the test set as the early-stopping monitor.",
      "Tuning patience, LR and seed on the same small validation split.",
      "Re-running with new seeds until validation beats the baseline."
    ],
    triggerPhrases: [
      "best validation score across runs",
      "early stopping patience",
      "pick the best checkpoint",
      "validation better than test",
      "ran a big hyperparameter sweep"
    ],
    companionTerms: ["hyperparameter-tuning-overfit", "nested-cross-validation"],
    relatedTerms: ["train-val-test-split-hygiene", "winner-curse-magnitude-error", "regression-to-the-mean", "multiple-testing-fdr-bonferroni"],
    promptRule: "Select checkpoints on validation but report the chosen run on an untouched test set, with the number of runs compared.",
    promptAvoid: "quoting the best validation score of many runs as expected performance.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Runs selected for scoring above the cutoff on validation regress on a fresh test set; the lower the validation-test agreement, the larger the phantom gain you would have reported.",
      xLabel: "Run's validation score (z, relative to all runs)",
      yLabel: "Expected test score (z)",
      xRange: [-3, 3],
      yRange: [-3, 3],
      formulaId: "regression-to-mean",
      sliders: [
        { id: "reliability", label: "Validation–test agreement (bigger val set leads to higher)", min: 0.1, max: 1, step: 0.05, defaultValue: 0.5 },
        { id: "selectZ", label: "Selection cutoff (keep runs above)", min: 0, max: 2.5, step: 0.1, defaultValue: 1.5 }
      ],
      presets: [
        { label: "Small val set, big sweep", values: { reliability: 0.3, selectZ: 2 } },
        { label: "Large val set", values: { reliability: 0.9, selectZ: 2 } }
      ],
      readouts: [
        { id: "groupMeanAtSelection", label: "Selected runs on validation (z)" },
        { id: "groupMeanAtRetest", label: "Same runs on test (z)" },
        { id: "phantomChange", label: "Phantom gain that vanishes (z)" }
      ]
    }
  },
  {
    slug: "dead-neurons-initialization-scale",
    term: "Weight initialization & activation saturation",
    aka: ["weight initialization", "initial loss sanity check", "dead relu", "activation saturation", "kaiming initialization"],
    domain: "machine-learning-deep-learning",
    short: "Step-0 loss should be −ln(1/C); oversized init saturates activations and wastes early training.",
    definition: "A freshly initialized classifier should be maximally unsure, so its initial cross-entropy should be close to −ln(1/C) for C classes, about 2.30 for ten. A much higher starting loss means the final layer emits large confident logits, and the first stretch of training is spent undoing that instead of learning. Badly scaled hidden weights also push tanh or sigmoid units into flat saturated regions and leave ReLUs permanently off, which stalls gradients; variance-preserving schemes such as Kaiming or Xavier initialization and a small final-layer scale prevent both.",
    voiceLineage: {
      primaryVoice: "Andrej Karpathy · Training Dynamics",
      voiceId: "andrej-karpathy",
      traditionNote: "Karpathy's neural-net training recipe treats verifying the loss at initialization as one of the first sanity checks before any real training."
    },
    typicalValues: [
      "Initial loss ≈ −ln(1/C): 0.69 for 2 classes, 2.30 for 10, about 10.8 for a 50k-token vocabulary",
      "Kaiming (He) init for ReLU-family layers; Xavier (Glorot) for tanh and linear",
      "Fraction of ReLUs that never activate on a batch should be small; tanh units near ±1 indicate saturation"
    ],
    implementationNotes: [
      "Print loss on the first batch before any optimizer step and compare it with −ln(1/C).",
      "Scale down final-layer weights and set its bias to the log class prior for imbalanced targets.",
      "Plot activation histograms per layer at init and after a few hundred steps.",
      "Use torch.nn.init.kaiming_normal_ or xavier_uniform_ deliberately rather than relying on defaults for custom layers."
    ],
    antiPatterns: [
      "Launching a long run without checking the initial loss.",
      "Initializing a custom layer with standard-normal weights, multiplying activation scale every layer.",
      "Blaming the learning rate when a large share of ReLUs are dead from step 0.",
      "Leaving the output bias at zero for a 1%-positive task, so early training only learns the base rate."
    ],
    triggerPhrases: [
      "initial loss is very high",
      "loss is flat at the start",
      "dead relu",
      "network not learning",
      "how to initialize weights"
    ],
    companionTerms: ["vanishing-exploding-gradients", "overfit-single-batch-sanity-check"],
    relatedTerms: ["batch-norm-vs-layer-norm", "gradient-clipping-norm", "mixed-precision-bf16-fp16-loss-scale", "gradient-descent-lr-schedule"],
    promptRule: "Verify initial loss ≈ −ln(1/C), use Kaiming/Xavier init, and shrink the final layer before training.",
    promptAvoid: "unscaled normal init or skipping the step-0 loss check.",
    demoConfig: {
      archetype: "distribution-drift-lab",
      caption: "Histogram of tanh activations in layer 3 at step 0. Good init keeps most units in the responsive middle; raising the init scale piles them at ±1 where gradients vanish.",
      metricLabel: "tanh activation value at initialization",
      baselineBins: [10, 40, 110, 210, 260, 210, 110, 40, 10],
      binLabels: ["−1.0", "−0.75", "−0.5", "−0.25", "0", "0.25", "0.5", "0.75", "1.0"],
      sliders: [
        { id: "spread", label: "Init scale (× Xavier)", min: 0.5, max: 4, step: 0.25, defaultValue: 3 }
      ],
      toggles: [{ id: "showReference", label: "Show Xavier-scaled reference", defaultChecked: true }],
      statLabel: "KS",
      alertThreshold: 0.15
    }
  },
  {
    slug: "overfit-single-batch-sanity-check",
    term: "Overfit-one-batch sanity check",
    aka: ["overfit one batch", "single batch overfit test", "memorize a tiny batch", "training loop smoke test"],
    domain: "machine-learning-deep-learning",
    short: "Before a long GPU run, check that the model can approach the minimum loss on one tiny batch.",
    definition: "A model with enough capacity should be able to drive cross-entropy near zero on a tiny batch of distinct inputs with hard labels. Soft targets or conflicting labels on identical inputs can raise the minimum loss. If loss stalls, check the targets, model capacity, learning rate, masks, detached graphs, frozen layers and loss code. The check costs minutes and catches bugs that would otherwise surface after hours of expensive training.",
    voiceLineage: {
      primaryVoice: "Andrej Karpathy · Training Dynamics",
      voiceId: "andrej-karpathy",
      traditionNote: "Karpathy's training recipe recommends overfitting a single batch as an early check that the full loop can learn at all."
    },
    typicalValues: [
      "2–32 examples, augmentation and dropout off",
      "Check whether loss approaches its achievable minimum within ~100–500 steps",
      "Check label alignment separately. A model can memorize shuffled labels"
    ],
    implementationNotes: [
      "Fix one batch, disable augmentation and regularization, and train for a few hundred steps.",
      "Set the CI loss threshold for the chosen batch and targets.",
      "If loss plateaus, inspect label alignment, masks, requires_grad flags and loss reduction.",
      "Visualize the exact tensors entering the loss for that batch."
    ],
    antiPatterns: [
      "Starting a multi-day run with no smoke test.",
      "Calling a plateau at the class-prior loss a hard problem when targets are masked out.",
      "Running the check with heavy dropout and augmentation on.",
      "Skipping the check after refactoring the data loader."
    ],
    triggerPhrases: [
      "loss is not decreasing",
      "model does not learn anything",
      "sanity check training loop",
      "before launching training",
      "debug training code"
    ],
    companionTerms: ["dead-neurons-initialization-scale", "baseline-heuristic-first"],
    relatedTerms: ["systematic-error-analysis", "vanishing-exploding-gradients", "bias-variance-tradeoff", "gradient-clipping-norm"],
    promptRule: "Overfit one tiny batch before any full training run. If loss stalls, check the data, capacity, optimizer and code.",
    promptAvoid: "launching long runs without a single-batch memorization check.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Loss on one fixed 16-example batch. In this example, a working loop starts near ln(10) ≈ 2.3 and nears zero by about step 150; a masked-label bug leaves a weak learning signal, with loss still above 1.0 at step 400.",
      xLabel: "Steps on the same batch",
      yLabel: "Training loss",
      xRange: [0, 400],
      yRange: [0, 2.5],
      formulaId: "sigmoid-response",
      sliders: [
        { id: "steepness", label: "Learning signal (near 0 = weak)", min: -0.1, max: -0.002, step: 0.002, defaultValue: -0.05 },
        { id: "midpoint", label: "Step where loss halves", min: 40, max: 300, step: 10, defaultValue: 100 },
        { id: "ceiling", label: "Starting loss", min: 0.7, max: 2.4, step: 0.1, defaultValue: 2.3 }
      ],
      presets: [
        { label: "Healthy loop", values: { steepness: -0.05, midpoint: 100 } },
        { label: "Most labels masked out, loss averaged over all 16", values: { steepness: -0.002, midpoint: 300 } }
      ],
      readouts: [
        { id: "atMid", label: "Loss at the halving step" },
        { id: "slopeAtMid", label: "Loss change per step at the halving point" }
      ]
    }
  },
  {
    slug: "catastrophic-forgetting-replay",
    term: "Catastrophic forgetting & data replay mix",
    aka: ["catastrophic forgetting", "replay buffer mix", "capability regression after fine-tuning", "rehearsal data"],
    domain: "machine-learning-deep-learning",
    short: "Fine-tuning on a narrow task can erase general skills; mix in replay data and bound the drift.",
    definition: "Gradient updates on a narrow fine-tuning set move shared weights toward that task with nothing to hold earlier capabilities in place, so a model can gain on the new task while losing general reasoning, other languages or safety behavior. Mixing a slice of the original or general-purpose data into every batch, lowering the learning rate, training fewer steps, or penalizing divergence from the base model with a KL term all limit the damage. Parameter-efficient methods such as LoRA tend to forget less, though they also learn less.",
    voiceLineage: {
      primaryVoice: "Andrej Karpathy · Training Dynamics",
      voiceId: "andrej-karpathy",
      traditionNote: "A pretraining-to-post-training view: later stages should add behavior on top of the base model without overwriting what pretraining paid for."
    },
    typicalValues: [
      "Replay share of 5–30% general data per batch is a common starting range",
      "Fine-tuning LR roughly an order of magnitude below the pretraining peak",
      "Track a fixed general-capability eval suite before and after every fine-tune"
    ],
    implementationNotes: [
      "Build a frozen regression suite of general tasks and run it on every candidate checkpoint.",
      "Sample replay data into each batch at a fixed ratio rather than appending it at the end.",
      "Sweep replay share and LR against both the target-task and regression scores.",
      "Consider LoRA or a KL penalty to the base model when regressions persist."
    ],
    antiPatterns: [
      "Evaluating a fine-tuned model only on the target task.",
      "Fine-tuning at the pretraining learning rate for many epochs on a few thousand examples.",
      "Sequentially fine-tuning task after task with no replay.",
      "Adding replay data only in a final epoch, after the damage is done."
    ],
    triggerPhrases: [
      "model got worse at other tasks after fine tuning",
      "fine tuning broke general ability",
      "keep base model capabilities",
      "continual learning",
      "mix in original data"
    ],
    companionTerms: ["transfer-learning-fine-tuning", "lora-qlora-peft"],
    relatedTerms: ["sft-instruction-tuning", "continual-learning-retrain-cadence", "rlhf-dpo-preference-alignment", "golden-dataset-eval-curation"],
    promptRule: "Mix replay data into every fine-tuning batch, use a low LR, and gate checkpoints on a general-capability regression suite.",
    promptAvoid: "target-task-only evaluation after fine-tuning.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Share of general-benchmark score retained after fine-tuning, by replay share. Retention climbs steeply over the first few percent of replay, then saturates.",
      xLabel: "Replay share of each batch (%)",
      yLabel: "General capability retained (%)",
      xRange: [0, 40],
      yRange: [0, 100],
      formulaId: "sigmoid-response",
      sliders: [
        { id: "midpoint", label: "Replay share for half retention", min: 1, max: 15, step: 0.5, defaultValue: 5 },
        { id: "steepness", label: "Retention gain per point of replay", min: 0.1, max: 1, step: 0.05, defaultValue: 0.35 }
      ],
      presets: [
        { label: "High LR, many epochs", values: { midpoint: 12, steepness: 0.2 } },
        { label: "Low LR + LoRA", values: { midpoint: 2, steepness: 0.6 } }
      ],
      readouts: [
        { id: "x90", label: "Replay share to retain 90%", unit: "%" },
        { id: "slopeAtMid", label: "Retention per replay point at midpoint", unit: "pp" }
      ]
    }
  },
  {
    slug: "activation-checkpointing-memory",
    term: "Gradient / activation checkpointing",
    aka: ["activation checkpointing", "gradient checkpointing", "activation recomputation", "rematerialization"],
    domain: "machine-learning-deep-learning",
    short: "Recompute activations during backward to cut activation memory for about a third more compute.",
    definition: "Backpropagation needs every layer's forward activations, and storing them all dominates memory for long sequences and deep models. Activation checkpointing keeps only selected activations, typically at layer boundaries, and recomputes the rest during the backward pass, which costs about one extra forward pass, often 20–35% more step time. Selective recomputation of only the cheap but memory-heavy parts, such as attention internals, recovers most of the savings at lower cost.",
    voiceLineage: {
      primaryVoice: "Andrej Karpathy · Training Dynamics",
      voiceId: "andrej-karpathy",
      traditionNote: "A systems-aware training view: memory, compute and batch size trade against each other, and the best setting comes from measuring all three."
    },
    typicalValues: [
      "Full per-layer checkpointing: roughly one extra forward pass, ~20–35% slower steps",
      "Activation memory falls from growing with every layer to roughly one layer plus the stored boundaries",
      "Spend the freed memory on longer context or larger micro-batches, then measure throughput"
    ],
    implementationNotes: [
      "Use torch.utils.checkpoint around transformer blocks, or model.gradient_checkpointing_enable() in Hugging Face.",
      "Try selective checkpointing (attention only) before full-layer recomputation.",
      "Measure tokens per second and peak memory before and after; keep it only if the freed memory buys more throughput or context.",
      "Make random ops such as dropout reproduce identically during recomputation (the default preserve_rng_state handles this)."
    ],
    antiPatterns: [
      "Enabling checkpointing on a small model that already fits, losing throughput for nothing.",
      "Checkpointing every tiny op, so overhead dominates.",
      "Leaving use_cache=True on a Hugging Face model while training with gradient checkpointing, a combination the library warns about.",
      "Judging the change by memory alone without measuring tokens per second."
    ],
    triggerPhrases: [
      "cuda out of memory with long sequences",
      "fit a bigger model on my gpu",
      "reduce activation memory",
      "enable gradient checkpointing",
      "train longer context"
    ],
    companionTerms: ["mixed-precision-bf16-fp16-loss-scale", "gradient-accumulation-effective-batch"],
    relatedTerms: ["kv-cache-prompt-caching", "transformer-self-attention", "lora-qlora-peft", "quantization-fp8-int4"],
    promptRule: "Use selective or per-block activation checkpointing when memory-bound, and keep it only if measured throughput or context improves.",
    promptAvoid: "blanket checkpointing on models that already fit.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Four ways to fit a long-context fine-tune on one GPU. Selective checkpointing is usually the cheapest first move; full recomputation and CPU offload trade more speed for memory.",
      axes: ["Activation memory saved", "Step speed", "Implementation effort (low = good)", "Max context reachable"],
      options: [
        { id: "none", label: "No checkpointing", scores: [0, 100, 100, 25], bestFor: "Models and contexts that already fit.", avoidWhen: "Activations exceed GPU memory." },
        { id: "selective", label: "Selective (attention internals)", scores: [60, 90, 75, 65], bestFor: "Long-context transformers where attention activations dominate.", avoidWhen: "Your framework lacks a tested selective path." },
        { id: "full", label: "Full per-block recomputation", scores: [85, 72, 85, 85], bestFor: "Maximum context or micro-batch on fixed hardware.", avoidWhen: "Throughput matters more than memory." },
        { id: "offload", label: "CPU activation offload", scores: [90, 35, 50, 90], bestFor: "Extreme memory limits where slow is acceptable.", avoidWhen: "Host-device bandwidth is the bottleneck." }
      ],
      presets: [
        { id: "fits", label: "7B LoRA at 4k context, fits already", recommendedOptionId: "none", rationale: "Recomputing would cost speed for no gain." },
        { id: "long", label: "Same model at 32k context", recommendedOptionId: "selective", rationale: "Attention activations dominate; selective recompute frees most memory cheaply." },
        { id: "max", label: "Squeeze the largest micro-batch", recommendedOptionId: "full", rationale: "Per-block recompute frees the most memory at a known compute cost." }
      ]
    }
  },
  {
    slug: "covariate-vs-label-vs-concept-drift",
    term: "Covariate shift vs. label shift vs. concept drift",
    aka: ["label shift", "prior probability shift", "p(x) vs p(y|x) shift", "dataset shift types"],
    domain: "machine-learning-deep-learning",
    short: "Name which distribution moved, P(X), P(Y) or P(Y given X), before choosing a fix.",
    definition: "Covariate shift means the input mix P(X) changed while the relationship P(Y given X) held, so the model may be weak in newly common regions. Label shift means the class balance P(Y) changed while P(X given Y) held, which recalibrating priors can often fix without retraining. Concept drift means P(Y given X) itself changed, so the same inputs now deserve different predictions and input monitors alone can miss it. Label shift can also change P(Y given X), so check for it before retraining on fresh labels.",
    voiceLineage: {
      primaryVoice: "Chip Huyen · MLOps & Monitoring",
      voiceId: "huyen-husain-yan-liu",
      traditionNote: "A production ML monitoring lesson: each kind of distribution shift has a different detector and a different remedy, so diagnose before retraining."
    },
    typicalValues: [
      "Covariate shift: PSI/KS on inputs; remedy reweighting, targeted labels or retraining with recent data",
      "Label shift: watch predicted vs. observed class rates; remedy prior correction such as black-box shift estimation",
      "Concept drift: check labeled performance and rule out label shift; remedy retraining on fresh labels"
    ],
    implementationNotes: [
      "Monitor input distributions, prediction distributions and delayed labeled performance separately.",
      "When performance drops, check which monitors moved to classify the shift.",
      "For label shift, re-estimate class priors and adjust outputs before retraining.",
      "Keep a labeled sample stream to check directly for changes in P(Y given X)."
    ],
    antiPatterns: [
      "Retraining on a schedule without checking what shifted.",
      "Declaring the model healthy because input PSI is green while P(Y given X) changed.",
      "Retraining from scratch for a seasonal change in class balance without checking for label shift.",
      "Monitoring only inputs when labels arrive weekly."
    ],
    triggerPhrases: [
      "model performance dropped",
      "what kind of drift is this",
      "should we retrain",
      "inputs look the same but accuracy fell",
      "class balance changed"
    ],
    companionTerms: ["concept-drift", "psi-ks-jensen-shannon-drift", "delayed-ground-truth-monitoring"],
    relatedTerms: ["continual-learning-retrain-cadence", "calibration-curve", "distribution-anomaly-monitor", "structural-breaks-regime-shift"],
    promptRule: "Check for covariate shift, label shift and concept drift using input, prediction and labeled monitors, then apply the matching fix.",
    promptAvoid: "blind retraining or input-only monitors as proof of health.",
    demoConfig: {
      archetype: "distribution-drift-lab",
      caption: "Concept shift is on: baskets look exactly like training, PSI reads 0 and live accuracy still falls. Slide covariate shift instead and PSI fires. Input monitors only see the second case.",
      metricLabel: "Basket value at checkout ($)",
      baselineBins: [140, 260, 310, 220, 120, 60, 25],
      binLabels: ["0–20", "20–40", "40–60", "60–80", "80–100", "100–150", "150+"],
      sliders: [
        { id: "meanShift", label: "Covariate shift (customers spend more)", min: 0, max: 3, step: 0.25, defaultValue: 0 }
      ],
      toggles: [
        { id: "conceptShift", label: "Concept shift: same baskets, new fraud pattern", defaultChecked: true },
        { id: "showReference", label: "Show training distribution", defaultChecked: true }
      ],
      statLabel: "PSI",
      alertThreshold: 0.2
    }
  },
  {
    slug: "psi-ks-jensen-shannon-drift",
    term: "Data drift detection",
    aka: ["psi thresholds", "ks test drift", "jensen-shannon distance", "drift detector thresholds"],
    domain: "machine-learning-deep-learning",
    short: "On big data, KS p-values always fire; alert on effect-size distances like PSI or JS instead.",
    definition: "Drift detectors compare a reference window with a current window. The Kolmogorov-Smirnov test returns a p-value that shrinks with sample size, so on millions of rows a trivial shift is significant and alerts never stop; the KS statistic itself, PSI and Jensen-Shannon distance measure how far apart the distributions are, which is what alerting needs. Pick the distance per feature type, set thresholds from historical week-over-week variation, and alert on sustained breaches of important features rather than any single feature.",
    voiceLineage: {
      primaryVoice: "Chip Huyen · MLOps & Monitoring",
      voiceId: "huyen-husain-yan-liu",
      traditionNote: "A production monitoring principle: alerts must track meaningful change, not statistical detectability, or teams learn to ignore them."
    },
    typicalValues: [
      "PSI rule of thumb: < 0.1 stable, 0.1–0.25 moderate shift, > 0.25 significant shift",
      "Jensen-Shannon distance (base 2) lies in [0, 1]; thresholds near 0.1 are common starting points",
      "Use the KS statistic D, not its p-value, when windows hold more than ~10k rows"
    ],
    implementationNotes: [
      "Fix reference bins from training data (deciles for numeric, top-k plus other for categorical).",
      "Backtest each metric on historical windows to set thresholds that page a few times a quarter.",
      "Weight alerts by feature importance and require persistence over consecutive windows.",
      "Pair drift alerts with a check of prediction distribution and, when available, labeled performance."
    ],
    antiPatterns: [
      "Alerting on KS p < 0.05 for a feature with 5M rows a day.",
      "Recomputing bin edges from each new window, which hides the shift.",
      "Treating every drift alert as a retraining trigger.",
      "Applying one PSI threshold to sparse categorical and dense numeric features alike."
    ],
    triggerPhrases: [
      "drift alerts every day",
      "how to detect data drift",
      "psi threshold",
      "ks test p value is always significant",
      "monitor feature distributions"
    ],
    companionTerms: ["covariate-vs-label-vs-concept-drift", "concept-drift"],
    relatedTerms: ["distribution-anomaly-monitor", "volume-anomaly-detection", "p-value-vs-effect-size", "feature-null-spike-fallback"],
    promptRule: "Alert on effect-size drift distances (PSI, JS, KS statistic) with backtested thresholds and persistence, not on p-values.",
    promptAvoid: "KS p-value alerts on large windows or per-window rebinning.",
    demoConfig: {
      archetype: "distribution-drift-lab",
      caption: "A reference decile histogram for account age. A quarter-bin shift is real but harmless and stays under PSI 0.1; a full-bin shift crosses the 0.25 action line.",
      metricLabel: "Account age decile (training reference)",
      baselineBins: [10, 10, 10, 10, 10, 10, 10, 10, 10, 10],
      binLabels: ["D1", "D2", "D3", "D4", "D5", "D6", "D7", "D8", "D9", "D10"],
      sliders: [
        { id: "meanShift", label: "Shift toward newer accounts", min: -2, max: 2, step: 0.25, defaultValue: 0.25 },
        { id: "spread", label: "Spread change", min: 0.5, max: 1.5, step: 0.1, defaultValue: 1 }
      ],
      toggles: [{ id: "showReference", label: "Show reference deciles", defaultChecked: true }],
      statLabel: "PSI",
      alertThreshold: 0.25
    }
  },
  {
    slug: "delayed-ground-truth-monitoring",
    term: "Delayed labels",
    aka: ["label maturity", "label latency", "proxy metrics for delayed outcomes"],
    domain: "machine-learning-deep-learning",
    short: "When fraud or churn labels land 30–90 days late, monitor proxies and only score mature cohorts.",
    definition: "Many outcomes arrive long after the prediction: chargebacks, loan defaults and churn can take weeks or months to be known, so performance measured on recent predictions looks artificially good because most positives have not arrived yet. Monitoring has to compare cohorts at equal label maturity, use a maturity curve to know when a cohort is complete enough to score, and watch early proxies such as first-payment default, disputes opened or usage drop. Labeled performance then confirms or refutes what the proxies suggested.",
    voiceLineage: {
      primaryVoice: "Chip Huyen · MLOps & Monitoring",
      voiceId: "huyen-husain-yan-liu",
      traditionNote: "A production ML monitoring practice: label latency defines how fast you can learn about a model, so design monitoring around it."
    },
    typicalValues: [
      "Score a cohort only after its maturity curve shows ~95% of eventual positives have arrived",
      "Compare cohorts at the same age (e.g. 30-day recall for every weekly cohort)",
      "Track 1–3 early proxies with a measured correlation to the final label"
    ],
    implementationNotes: [
      "Build a label maturity curve: share of eventual positives observed by days since prediction.",
      "Report metrics per prediction cohort at fixed ages, never on everything labeled so far.",
      "Validate each proxy against matured labels before using it for alerts.",
      "Exclude immature rows from retraining labels or mark them as censored."
    ],
    antiPatterns: [
      "Computing last week's fraud precision while most chargebacks are still in flight.",
      "Training on recent rows where unlabeled means negative.",
      "Comparing a 90-day-old cohort to a 10-day-old cohort.",
      "Using a proxy that was never checked against the real outcome."
    ],
    triggerPhrases: [
      "labels arrive weeks later",
      "chargebacks take months",
      "how do we monitor a churn model",
      "recent performance looks too good",
      "no ground truth yet"
    ],
    companionTerms: ["covariate-vs-label-vs-concept-drift", "late-arriving-data"],
    relatedTerms: ["right-censoring-bias", "kaplan-meier-survival-curve", "cohort-retention", "feedback-loop-selection-bias"],
    promptRule: "Evaluate delayed-label models on cohorts past their maturity point, compared at equal age, with validated early proxies in between.",
    promptAvoid: "scoring immature cohorts or treating not-yet-labeled as negative.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Chargeback arrival treated as late data: the marker is the label-maturity cutoff. With a 30-day median delay, scoring at day 45 sees about 75% of the fraud; 95% maturity takes about 80 days.",
      xLabel: "Days since prediction",
      yLabel: "Share of eventual chargebacks arrived (%)",
      xRange: [0, 180],
      yRange: [0, 100],
      formulaId: "lateness-cdf",
      sliders: [
        { id: "medianLag", label: "Median chargeback delay", min: 5, max: 60, step: 1, defaultValue: 30, unit: "days" },
        { id: "spread", label: "Delay spread (log scale)", min: 0.3, max: 1.2, step: 0.05, defaultValue: 0.6 },
        { id: "watermark", label: "Score cohort at day", min: 7, max: 180, step: 1, defaultValue: 45 }
      ],
      presets: [
        { label: "Card fraud", values: { medianLag: 30, spread: 0.6 } },
        { label: "Subscription churn", values: { medianLag: 14, spread: 0.4 } }
      ],
      readouts: [
        { id: "completeness", label: "Labels matured at scoring day", unit: "%" },
        { id: "delayFor95", label: "Days until 95% mature", unit: "days" }
      ]
    }
  },
  {
    slug: "feature-null-spike-fallback",
    term: "Missing features at serving time",
    aka: ["feature timeout default", "silent default zeros", "missing online features", "feature fetch fallback"],
    domain: "machine-learning-deep-learning",
    short: "When a feature lookup times out and fills zeros, the model scores garbage unless you fall back.",
    definition: "Online scoring pulls features from caches and stores under tight deadlines, and when a lookup times out, many serving paths quietly substitute a default such as zero or the training mean. The model then receives vectors it rarely saw in training, for example zero purchases for a loyal customer, and returns confident but wrong scores with no error raised. Robust services track per-feature null and default rates per request, train with the same missing-value semantics used at serving time, and route requests missing critical features to a fallback rule or cached score.",
    voiceLineage: {
      primaryVoice: "Chip Huyen · MLOps & Monitoring",
      voiceId: "huyen-husain-yan-liu",
      traditionNote: "A production ML systems lesson: the most common model failures are data plumbing failures that return valid-looking numbers."
    },
    typicalValues: [
      "Per-feature default/null rate on served requests, alerting at a few times the trailing baseline",
      "Feature fetch timeouts sized from p99 store latency with headroom",
      "Define a critical-feature set; any request missing one goes to the fallback path"
    ],
    implementationNotes: [
      "Return explicit missing markers from the feature client instead of silent zeros.",
      "Log served feature vectors with a flag per defaulted feature.",
      "Use identical missing semantics in training (NaN plus indicator) and serving.",
      "Implement a deterministic fallback (rule or last good score) for requests missing critical features, and count its usage."
    ],
    antiPatterns: [
      "dict.get(feature, 0) in the serving path.",
      "Monitoring only endpoint latency and error rate, which stay green while features default.",
      "Training on complete offline features when serving often lacks them.",
      "Letting the fallback run for weeks without anyone seeing its usage climb."
    ],
    triggerPhrases: [
      "scores look strange in production",
      "feature store timeout",
      "redis returned empty",
      "model outputs all the same score",
      "fallback when features are missing"
    ],
    companionTerms: ["training-serving-skew", "model-rollback-kill-switch", "null-rate-spike-detection"],
    relatedTerms: ["feature-store-point-in-time", "missingness-indicator-mnar", "circuit-breaker-data-pipeline", "batch-precompute-vs-ondemand-p99"],
    promptRule: "Mark missing or timed-out serving features explicitly, monitor default rates per feature, and route critical gaps to a fallback.",
    promptAvoid: "silent zero or mean fills in the online feature path.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "The online feature contract vs. three failure modes. A timeout that fills zeros is breaking even though nothing errors; an explicit missing marker routed to the fallback is only a warning.",
      baselineSchema: [
        { field: "purchases_90d", type: "int", required: true, constraint: "from feature store, timeout 15 ms" },
        { field: "avg_basket_90d", type: "float", required: true, constraint: "nullable: is_missing flag" },
        { field: "account_age_days", type: "int", required: true, constraint: ">= 0" },
        { field: "device_risk", type: "float", required: false, constraint: "0–1, default null" }
      ],
      mutations: [
        {
          id: "zero-fill",
          label: "Redis timeout leads to purchases_90d = 0",
          diffSummary: "Client substitutes 0 on timeout with no flag.",
          severity: "breaking",
          failingChecks: ["purchases_90d zero-rate rises from 6% to 41%", "score distribution shifts toward the new-customer mode"],
          downstreamImpact: "Loyal customers scored as brand-new; offers and fraud holds misfire with no errors logged."
        },
        {
          id: "flagged-missing",
          label: "Timeout leads to explicit missing marker",
          diffSummary: "Feature arrives as null with is_missing = 1; request routed to fallback rule.",
          severity: "warning",
          failingChecks: ["fallback usage from 0.3% to 4.8%"],
          downstreamImpact: "Scores stay sane; on-call sees the fallback rate climb and fixes the store."
        },
        {
          id: "optional-null",
          label: "device_risk missing for app clients",
          diffSummary: "Optional feature null; model trained with native missing-value handling.",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "Handled by design; tree splits route missing values as in training."
        }
      ]
    }
  },
  {
    slug: "model-registry-lineage-repro",
    term: "Model lineage",
    aka: ["model registry", "training reproducibility", "model versioning"],
    domain: "machine-learning-deep-learning",
    short: "Tie each deployed model to its data snapshot, code SHA, lockfile and seed for instant rollback.",
    definition: "A model artifact is only reproducible and auditable if the registry records exactly what produced it: the training data snapshot or table version, the feature code commit, the dependency lockfile, hyperparameters and random seeds, plus the evaluation report it passed. With that lineage, a bad release rolls back to a known version in minutes and any prediction can be traced to the data and code behind it. Without it, retraining the same model next month is guesswork.",
    voiceLineage: {
      primaryVoice: "Chip Huyen · MLOps & Monitoring",
      voiceId: "huyen-husain-yan-liu",
      traditionNote: "A production ML systems discipline: models are build artifacts and need the same versioning, provenance and rollback as code."
    },
    typicalValues: [
      "Register: data snapshot ID, git SHA, lockfile hash, config, seeds, eval report, model signature",
      "Rollback target: previous production version restorable in minutes",
      "Retraining from registered inputs should reproduce metrics within run-to-run noise"
    ],
    implementationNotes: [
      "Train from immutable inputs: table snapshots or versioned files, never a moving latest view.",
      "Log run metadata to a registry such as MLflow and promote versions through stages with approvals.",
      "Pin seeds and enable deterministic algorithms where the cost is acceptable; record what remains nondeterministic.",
      "Store the serving container or environment digest with the model version."
    ],
    antiPatterns: [
      "Saving model.pkl to a shared bucket named final_v2_really_final.",
      "Training on SELECT * FROM features_latest with no snapshot ID.",
      "Rolling back the model but not the feature code it was trained with.",
      "Claiming reproducibility without pinning dependency versions."
    ],
    triggerPhrases: [
      "which data was this model trained on",
      "roll back the model",
      "reproduce last month's model",
      "track model versions",
      "audit a prediction"
    ],
    companionTerms: ["model-rollback-kill-switch", "audit-reproducibility-snapshot"],
    relatedTerms: ["time-travel-snapshots", "feature-store-point-in-time", "shadow-deployment-canary-ml", "continual-learning-retrain-cadence"],
    promptRule: "Register every model with data snapshot ID, code SHA, lockfile, config, seeds and eval report; train only from immutable inputs.",
    promptAvoid: "untracked pickles or training on moving latest tables.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "When v14 misbehaves, a registry with full lineage restores v13 and its exact feature code in minutes. Without the snapshot and SHA, the team cannot even rebuild v13.",
      nodes: [
        { id: "snapshot", label: "data snapshot", layer: "Inputs" },
        { id: "code", label: "feature code @ SHA", layer: "Inputs" },
        { id: "env", label: "lockfile + seed", layer: "Inputs" },
        { id: "train", label: "training run", layer: "Build" },
        { id: "registry", label: "model registry", layer: "Registry" },
        { id: "serve", label: "production endpoint", layer: "Serve" }
      ],
      edges: [
        { from: "snapshot", to: "train" },
        { from: "code", to: "train" },
        { from: "env", to: "train" },
        { from: "train", to: "registry" },
        { from: "registry", to: "serve" }
      ],
      scenarios: [
        {
          id: "untracked",
          label: "Untracked artifact",
          nodeStates: { snapshot: "failed", code: "degraded", env: "failed", train: "skipped", registry: "failed", serve: "degraded" },
          summaryMetric: { label: "Time to restore last good model", value: "days, maybe never" },
          explanation: "The last good pickle exists, but its training table was overwritten and its dependency versions are unknown, so nobody can rebuild or trust it."
        },
        {
          id: "lineage",
          label: "Registered with full lineage",
          nodeStates: { snapshot: "healthy", code: "healthy", env: "healthy", train: "replaying", registry: "healthy", serve: "healthy" },
          summaryMetric: { label: "Time to restore last good model", value: "≈ 10 minutes" },
          explanation: "Registry promotes v13 back to production with its feature SHA; a rebuild from the same snapshot reproduces its metrics."
        }
      ]
    }
  },
  {
    slug: "champion-challenger-interleaving",
    term: "Team-draft interleaving",
    aka: ["interleaving experiment", "interleaved ranking test", "ranker preference test"],
    domain: "machine-learning-deep-learning",
    short: "Interleave two rankers' results in one list per user to pick a winner with far less traffic.",
    definition: "Team-draft interleaving merges results from the champion and challenger rankers into a single list, alternating picks like team captains and remembering which model contributed each item. Clicks are credited to the contributing model, so every user compares both rankers directly, which removes between-user variance and lets a preference emerge with much less traffic than a split A/B test; published industry reports cite gains of one to two orders of magnitude in sensitivity. Interleaving says which ranker users prefer, not how much revenue changes, so the winner still graduates to an A/B test.",
    voiceLineage: {
      primaryVoice: "Chip Huyen · MLOps & Monitoring",
      voiceId: "huyen-husain-yan-liu",
      traditionNote: "A production recommender practice: use a fast, sensitive within-user test to prune candidates and reserve slow A/B tests for final decisions."
    },
    typicalValues: [
      "Credit only clicks within the top K both lists could have shown",
      "Randomize which ranker picks first on each query",
      "Use interleaving to prune many candidates, then A/B the winner for business impact"
    ],
    implementationNotes: [
      "Implement team-draft merging with per-query randomization of first pick.",
      "Log the contributing ranker for every displayed item.",
      "Compute per-user or per-query preference and test it with a sign or bootstrap test.",
      "Graduate winners to an A/B test with revenue and guardrail metrics."
    ],
    antiPatterns: [
      "Reporting an interleaving win as revenue lift.",
      "Always letting the champion pick first, biasing credit to it.",
      "Interleaving rankers whose result sets differ in length or filtering.",
      "Running a full A/B test for every ranking tweak when traffic is thin."
    ],
    triggerPhrases: [
      "compare two ranking models",
      "a b test takes too long",
      "not enough traffic to test the ranker",
      "champion challenger test",
      "test search changes faster"
    ],
    companionTerms: ["offline-online-metric-disconnect", "ranking-metrics-ndcg-map-mrr"],
    relatedTerms: ["shadow-deployment-canary-ml", "statistical-power-mde", "multi-armed-bandit", "position-bias-propensity-debias"],
    promptRule: "Use team-draft interleaving to choose between rankers quickly, then A/B test the winner for business metrics.",
    promptAvoid: "treating interleaving preference as revenue impact.",
    demoConfig: {
      archetype: "ab-stat-calculator",
      caption: "A split A/B test for a 2% relative CTR change at a 12% base rate needs far more traffic than this surface gets in 4 weeks. That gap is why interleaving prunes candidates first.",
      calculatorId: "sample-size-power",
      sliders: [
        { id: "baselineRate", label: "Search CTR", min: 2, max: 40, step: 1, defaultValue: 12, unit: "%" },
        { id: "mde", label: "Relative CTR lift to detect", min: 1, max: 20, step: 0.5, defaultValue: 2, unit: "%" },
        { id: "dailyTraffic", label: "Searchers per variant per day", min: 1000, max: 200000, step: 1000, defaultValue: 20000 },
        { id: "maxDays", label: "Days available", min: 7, max: 56, step: 7, defaultValue: 28 }
      ],
      verdictLabels: { pass: "A/B can resolve this in time", fail: "A/B too slow: interleave first, A/B the winner" }
    }
  },
  {
    slug: "position-bias-propensity-debias",
    term: "Position bias & inverse propensity scoring (IPS)",
    aka: ["position bias", "inverse propensity scoring", "unbiased learning to rank", "click propensity", "examination bias"],
    domain: "machine-learning-deep-learning",
    short: "Top slots get clicks because they are seen; reweight clicks by examination propensity first.",
    definition: "Users click higher-ranked results partly because they look at them, so click logs mix relevance with position, and a model trained on raw clicks learns to keep ranking whatever the old system put on top. Inverse propensity scoring weights each click by one over the estimated probability that its position was examined, which in expectation recovers relevance as if every slot were seen equally. Propensities come from small randomization experiments, such as swapping adjacent results, or from intervention harvesting across rankers, and weights are clipped to control variance.",
    voiceLineage: {
      primaryVoice: "Chip Huyen · MLOps & Monitoring",
      voiceId: "huyen-husain-yan-liu",
      traditionNote: "A production ranking lesson: logged feedback reflects what the previous system showed, so training data must be corrected for exposure."
    },
    typicalValues: [
      "Estimate propensities with randomized swaps on a small share of traffic",
      "Clip IPS weights (e.g. at 10–20×) and report the variance trade-off",
      "Propensity at rank 1 normalized to 1.0, falling steeply over the first several slots"
    ],
    implementationNotes: [
      "Log display position and the ranker version with every impression and click.",
      "Run a small randomized-swap experiment to estimate examination propensity by position and device.",
      "Train with clipped IPS-weighted loss, or add position as a training-only feature set to a fixed value at serving.",
      "Evaluate offline with the same propensities to reduce logging bias."
    ],
    antiPatterns: [
      "Training a ranker on raw click-through labels from the current ranker.",
      "Using unclipped IPS weights, letting a few deep-slot clicks dominate.",
      "Including position as a serving-time feature, which leaks the old ranking.",
      "Assuming one propensity curve fits mobile and desktop."
    ],
    triggerPhrases: [
      "top results get all the clicks",
      "train ranker on click data",
      "rich get richer in recommendations",
      "click bias",
      "debias implicit feedback"
    ],
    companionTerms: ["ranking-metrics-ndcg-map-mrr", "feedback-loop-selection-bias"],
    relatedTerms: ["inverse-probability-weighting-ipw", "contextual-bandit-exploration", "offline-online-metric-disconnect", "champion-challenger-interleaving"],
    promptRule: "Correct click training data for position bias with clipped IPS from randomized-swap propensities.",
    promptAvoid: "raw clicks as relevance labels or position as a serving feature.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Estimated examination propensity by slot. A click at slot 8 is worth several clicks at slot 1 once weighted by 1 / propensity; adjust the drop-off to see where clipping matters.",
      xLabel: "Display slot",
      yLabel: "Examination propensity (% of slot 1)",
      xRange: [1, 15],
      yRange: [0, 100],
      formulaId: "sigmoid-response",
      sliders: [
        { id: "midpoint", label: "Slot where examination halves", min: 2, max: 10, step: 0.5, defaultValue: 5 },
        { id: "steepness", label: "Drop-off steepness", min: -1.5, max: -0.2, step: 0.1, defaultValue: -0.6 }
      ],
      presets: [
        { label: "Mobile list", values: { midpoint: 3, steepness: -1 } },
        { label: "Desktop grid", values: { midpoint: 7, steepness: -0.4 } }
      ],
      readouts: [
        { id: "atMid", label: "Propensity at the half-examination slot", unit: "%" },
        { id: "slopeAtMid", label: "Propensity lost per slot at that point", unit: "pp" }
      ]
    }
  },
  {
    slug: "cold-start-item-user-hybrid",
    term: "Cold-start problem",
    aka: ["cold start recommendations", "new item cold start", "new user cold start", "hybrid recommender fallback"],
    domain: "machine-learning-deep-learning",
    short: "Route new users and SKUs with no history to content features or bandits, not empty ID vectors.",
    definition: "Collaborative filtering learns from interaction history, so a brand-new user or item has an untrained or empty ID embedding and gets near-random or never-shown recommendations. A hybrid system detects cold entities and routes them to signals that exist on day one, such as item text and image embeddings, category popularity, onboarding answers or context, often with a bandit that explores new items deliberately. As interactions accumulate, traffic shifts to the collaborative model on a defined threshold.",
    voiceLineage: {
      primaryVoice: "Chip Huyen · MLOps & Monitoring",
      voiceId: "huyen-husain-yan-liu",
      traditionNote: "A production recommender pattern: design explicit paths for entities the main model cannot yet represent, instead of letting them fail silently."
    },
    typicalValues: [
      "Define cold as fewer than ~5–20 interactions, tuned per surface",
      "Reserve a small exploration share of slots for new items",
      "Track new-item exposure and click rate separately from catalog-wide metrics"
    ],
    implementationNotes: [
      "Compute content embeddings for every item at creation so retrieval works before any clicks.",
      "Add a router that checks interaction counts and picks the content, popularity or collaborative path.",
      "Use ID dropout or feature-based towers so the main model degrades gracefully for sparse IDs.",
      "Monitor how long new items take to reach their first impressions and conversions."
    ],
    antiPatterns: [
      "Serving new users the global top-10 forever.",
      "Letting new SKUs get zero impressions because their ID embedding scores low.",
      "Evaluating the recommender only on warm users and items.",
      "Hard-switching from content to collaborative at one interaction."
    ],
    triggerPhrases: [
      "recommendations for new users",
      "new products never get shown",
      "no history for this customer",
      "cold start problem",
      "recommend new items"
    ],
    companionTerms: ["two-tower-retrieval-vs-ranker", "categorical-unknown-level-handling"],
    relatedTerms: ["contextual-bandit-exploration", "embedding-representation-learning", "cold-start-new-product-forecast", "feedback-loop-selection-bias"],
    promptRule: "Route cold users and items to content, popularity or bandit paths and hand off to collaborative models past an interaction threshold.",
    promptAvoid: "empty or random ID embeddings for new entities.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Which path should serve an entity depends on how much history it has. Pick a scenario to see why content features win on day one and collaborative models win later.",
      axes: ["Works with zero history", "Personalization quality", "Exploration of new items", "Serving simplicity"],
      options: [
        { id: "popularity", label: "Category popularity", scores: [100, 20, 15, 95], bestFor: "Anonymous first sessions.", avoidWhen: "Any user or item signal exists." },
        { id: "content", label: "Content embeddings (text, image, attributes)", scores: [90, 55, 50, 70], bestFor: "New items and users with onboarding signals.", avoidWhen: "Rich interaction history is available." },
        { id: "bandit", label: "Contextual bandit exploration", scores: [80, 50, 95, 45], bestFor: "Getting fair exposure for new items.", avoidWhen: "Exploration cost is high and the catalog is static." },
        { id: "collab", label: "Collaborative ID embeddings", scores: [5, 95, 20, 70], bestFor: "Warm users and items with many interactions.", avoidWhen: "The entity has little or no history." }
      ],
      presets: [
        { id: "new-sku", label: "SKU launched an hour ago", recommendedOptionId: "content", rationale: "Attributes and images exist now; interactions do not." },
        { id: "new-catalog-drop", label: "200 new items need fair exposure", recommendedOptionId: "bandit", rationale: "Deliberate exploration collects clicks without starving new items." },
        { id: "loyal", label: "Customer with 300 orders", recommendedOptionId: "collab", rationale: "History carries the strongest personal signal." }
      ]
    }
  },
  {
    slug: "batch-precompute-vs-ondemand-p99",
    term: "p99 tail-latency SLA & feature fan-out budget",
    aka: ["p99 latency budget", "tail latency", "feature fan-out", "real-time scoring sla"],
    domain: "machine-learning-deep-learning",
    short: "Synchronous multi-hop feature lookups blow a 100 ms p99; precompute or parallelize them.",
    definition: "A real-time scorer's latency is set by its slowest dependency, and every additional synchronous feature lookup multiplies the chance a request hits a slow one: if one call in a hundred is slow, a request fanning out to 100 calls hits at least one slow call about 63% of the time. Teams therefore budget the p99, not the average, across fetch, transform and inference, precompute slowly changing features in batch, run remaining lookups in parallel with timeouts and hedged requests, and leave headroom before utilization makes queues explode.",
    voiceLineage: {
      primaryVoice: "Chip Huyen · MLOps & Monitoring",
      voiceId: "huyen-husain-yan-liu",
      traditionNote: "A production ML systems principle: latency is a product requirement, and model design must fit inside the serving budget."
    },
    typicalValues: [
      "Typical real-time ranking or fraud budgets: tens of ms to ~100 ms p99 end to end",
      "P(at least one slow call) = 1 − (1 − p)^n: 1% slow calls × 100 fan-out ≈ 63%",
      "Keep serving utilization below ~70% to stay off the steep part of the queueing curve"
    ],
    implementationNotes: [
      "Write a latency budget per stage (fetch, transform, model, post-processing) at p99.",
      "Move features that change hourly or slower into batch precompute keyed by entity.",
      "Issue remaining lookups in parallel with per-call timeouts and a fallback for missing values.",
      "Load-test at peak traffic and watch p99 as utilization rises."
    ],
    antiPatterns: [
      "Chaining sequential lookups (user, orders, items, then prices) inside the request.",
      "Reporting mean latency against a p99 SLA.",
      "Computing a 90-day aggregate on the fly per request.",
      "Running scoring nodes at 90% utilization to save cost."
    ],
    triggerPhrases: [
      "model endpoint is too slow",
      "p99 latency spikes",
      "real time scoring under 100ms",
      "feature lookups add latency",
      "precompute features or compute on request"
    ],
    companionTerms: ["online-vs-batch-inference", "feature-null-spike-fallback"],
    relatedTerms: ["feature-store-point-in-time", "gpu-utilization-batching-throughput", "ttft-vs-tpot-latency", "two-tower-retrieval-vs-ranker"],
    promptRule: "Budget p99 latency per stage, precompute slow-changing features, and parallelize remaining lookups with timeouts.",
    promptAvoid: "sequential multi-hop feature fetches or mean-latency reporting against p99 SLAs.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Queueing view of a scoring node: latency stays flat until utilization nears capacity, then explodes past the 100 ms SLA. Cutting per-request fetch time buys more headroom than adding a few replicas.",
      xLabel: "Requests per second per node",
      yLabel: "End-to-end latency (ms)",
      xRange: [0, 120],
      yRange: [0, 400],
      formulaId: "queue-saturation",
      sliders: [
        { id: "inputRate", label: "Traffic per node", min: 10, max: 115, step: 5, defaultValue: 70, unit: "req/s" },
        { id: "serviceMs", label: "Per-request work (fetch + model)", min: 5, max: 60, step: 1, defaultValue: 35, unit: "ms" },
        { id: "capacity", label: "Node capacity", min: 40, max: 120, step: 5, defaultValue: 100, unit: "req/s" },
        { id: "sloMs", label: "Latency SLA", min: 50, max: 300, step: 10, defaultValue: 100, unit: "ms" }
      ],
      presets: [
        { label: "Sequential lookups", values: { serviceMs: 45 } },
        { label: "Precomputed + parallel", values: { serviceMs: 15 } }
      ],
      readouts: [
        { id: "latencyAtRate", label: "Latency at current traffic", unit: "ms" },
        { id: "utilization", label: "Utilization", unit: "%" },
        { id: "maxRateAtSlo", label: "Max traffic within SLA", unit: "req/s" }
      ]
    }
  },
  {
    slug: "continual-learning-retrain-cadence",
    term: "Scheduled vs. drift-triggered retraining",
    aka: ["retraining cadence", "drift-triggered retraining", "scheduled retraining", "continual training"],
    domain: "machine-learning-deep-learning",
    short: "Retrain on a schedule or a drift trigger, trading compute for freshness, behind an eval gate.",
    definition: "Models decay as the world changes, but retraining has costs: compute, review time and the risk of shipping a worse model or one trained on its own feedback. Scheduled retraining is simple and predictable; drift-triggered retraining reacts to measured shifts but needs trustworthy monitors; many teams combine a regular cadence with an emergency trigger. Whatever the trigger, every candidate is compared against the current champion on fresh held-out data and promoted only if it wins, and training data is checked for contamination by the model's own past decisions.",
    voiceLineage: {
      primaryVoice: "Chip Huyen · MLOps & Monitoring",
      voiceId: "huyen-husain-yan-liu",
      traditionNote: "A production ML systems view: retraining frequency is an engineering trade-off to be measured, not a fixed habit."
    },
    typicalValues: [
      "Measure freshness value by backtesting models trained on data that is 1, 7 and 30 days stale",
      "Promotion gate: challenger beats champion on the latest held-out window and passes slice and guardrail checks",
      "Keep a rollback-ready champion for every promotion"
    ],
    implementationNotes: [
      "Backtest how much performance decays per week of staleness to choose a cadence.",
      "Automate the pipeline end to end: snapshot, train, evaluate, compare, register.",
      "Add drift or performance triggers for out-of-cycle retrains, with human approval if risky.",
      "Hold out exploration or randomized traffic so retraining data is not purely the model's own choices."
    ],
    antiPatterns: [
      "Auto-promoting every nightly retrain without a champion comparison.",
      "Retraining daily when backtests show weekly is as good, burning compute.",
      "Retraining only on outcomes of items the model chose to show.",
      "Triggering retrains from noisy drift alerts with no persistence rule."
    ],
    triggerPhrases: [
      "how often should we retrain",
      "automate model retraining",
      "retrain when drift happens",
      "model gets stale",
      "continuous training pipeline"
    ],
    companionTerms: ["covariate-vs-label-vs-concept-drift", "model-registry-lineage-repro"],
    relatedTerms: ["feedback-loop-selection-bias", "structural-breaks-regime-shift", "model-rollback-kill-switch", "catastrophic-forgetting-replay"],
    promptRule: "Choose retraining cadence from measured staleness decay, add drift triggers, and promote only challengers that beat the champion.",
    promptAvoid: "auto-promoting retrains or retraining on purely self-selected feedback.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Two retraining loops. Blind nightly auto-promotion ships a model trained on its own feedback; a gated loop compares against the champion and holds the regression back.",
      nodes: [
        { id: "trigger", label: "schedule or drift trigger", layer: "Trigger" },
        { id: "snapshot", label: "fresh labeled snapshot", layer: "Data" },
        { id: "train", label: "train challenger", layer: "Train" },
        { id: "gate", label: "champion vs challenger gate", layer: "Evaluate" },
        { id: "registry", label: "register + promote", layer: "Deploy" },
        { id: "serve", label: "production", layer: "Deploy" }
      ],
      edges: [
        { from: "trigger", to: "snapshot" },
        { from: "snapshot", to: "train" },
        { from: "train", to: "gate" },
        { from: "gate", to: "registry" },
        { from: "registry", to: "serve" }
      ],
      scenarios: [
        {
          id: "blind",
          label: "Nightly retrain, auto-promote",
          nodeStates: { trigger: "healthy", snapshot: "degraded", train: "healthy", gate: "skipped", registry: "degraded", serve: "failed" },
          summaryMetric: { label: "Holdout AUC after promotion", value: "0.79 to 0.74" },
          explanation: "Training labels came only from items the previous model showed; with no gate, the narrower model went straight to production."
        },
        {
          id: "gated",
          label: "Weekly + drift trigger, gated",
          nodeStates: { trigger: "healthy", snapshot: "healthy", train: "healthy", gate: "healthy", registry: "skipped", serve: "healthy" },
          summaryMetric: { label: "Holdout AUC in production", value: "0.79 kept (challenger 0.76 rejected)" },
          explanation: "The gate compared both models on a fresh window including exploration traffic and kept the champion."
        }
      ]
    }
  },
  {
    slug: "two-tower-retrieval-vs-ranker",
    term: "Multi-stage ranking",
    aka: ["two-tower retrieval", "candidate generation", "retrieval and ranking funnel", "pre-ranking"],
    domain: "machine-learning-deep-learning",
    short: "Narrow millions of items with cheap retrieval before a heavy ranker scores a few hundred.",
    definition: "Scoring an entire catalog with a feature-rich ranking model per request is far too slow, so production recommenders and search systems use a funnel. A two-tower model embeds users and items separately so approximate nearest-neighbor search retrieves a few thousand candidates in milliseconds; a light pre-ranker trims them to a few hundred; a heavy ranker with cross features orders those; and a final pass applies business rules and diversity. Each stage is evaluated by its own metric, such as recall@K for retrieval and NDCG for ranking.",
    voiceLineage: {
      primaryVoice: "Chip Huyen · MLOps & Monitoring",
      voiceId: "huyen-husain-yan-liu",
      traditionNote: "A production recommender architecture: spend compute where it changes the outcome, so cheap models filter and expensive models decide."
    },
    typicalValues: [
      "Catalog of millions, then ~1,000–5,000 retrieved, then ~100–500 pre-ranked, then top ~10–50 shown",
      "Retrieval judged by recall@K of items the ranker would place on top",
      "Heavy ranker latency budget covers only the pre-ranked set"
    ],
    implementationNotes: [
      "Train a two-tower model and index item embeddings in an ANN index refreshed on a schedule.",
      "Measure recall@K of retrieval against the full ranker's top results on a sample.",
      "Add a light pre-ranker when the heavy ranker cannot afford the retrieved set within latency.",
      "Log each stage's output so losses can be attributed to retrieval or ranking."
    ],
    antiPatterns: [
      "Running a cross-feature GBDT over every catalog item per request.",
      "Tuning the ranker while retrieval never surfaces the items users want.",
      "Evaluating only end-to-end NDCG, hiding which stage dropped relevant items.",
      "Training retrieval on ranker-shown items only, narrowing the catalog over time."
    ],
    triggerPhrases: [
      "recommend from millions of items",
      "ranking model too slow for the catalog",
      "candidate generation",
      "two tower model",
      "design a recommender system"
    ],
    companionTerms: ["ranking-metrics-ndcg-map-mrr", "batch-precompute-vs-ondemand-p99"],
    relatedTerms: ["cross-encoder-reranking", "embedding-representation-learning", "cold-start-item-user-hybrid", "rag-chunking-hybrid-search"],
    promptRule: "Build a funnel (retrieval, pre-rank, then rank) and evaluate each stage (recall@K for retrieval, NDCG for ranking).",
    promptAvoid: "scoring the full catalog with the heavy ranker at request time.",
    demoConfig: {
      archetype: "funnel-flow-sankey",
      caption: "Item counts per stage for one request. The single-stage design asks the heavy ranker to score all 2M items; the funnel hands it 400 and still keeps 96% of the items it would have ranked top-10.",
      modes: [
        {
          id: "single-stage",
          label: "Heavy ranker on the whole catalog",
          steps: [
            { label: "Catalog", count: 2000000, pctOfStart: 100 },
            { label: "Heavy ranker scores", count: 2000000, pctOfStart: 100, dropoffNote: "≈ minutes of compute per request" },
            { label: "Shown", count: 20, pctOfStart: 0.001 }
          ],
          headlineMetric: { label: "Items scored by the heavy model", value: "2,000,000 (blows the SLA)" }
        },
        {
          id: "funnel",
          label: "Retrieve, pre-rank, then rank",
          steps: [
            { label: "Catalog", count: 2000000, pctOfStart: 100 },
            { label: "Two-tower ANN retrieval", count: 3000, pctOfStart: 0.15, dropoffNote: "recall@3000 of ranker top-10: 96%" },
            { label: "Light pre-ranker", count: 400, pctOfStart: 0.02, dropoffNote: "cheap features only" },
            { label: "Heavy ranker", count: 400, pctOfStart: 0.02, dropoffNote: "cross features, fits the budget" },
            { label: "Shown after rules and diversity", count: 20, pctOfStart: 0.001 }
          ],
          headlineMetric: { label: "Items scored by the heavy model", value: "400" }
        }
      ]
    }
  },
  {
    slug: "model-rollback-kill-switch",
    term: "Model kill switch",
    aka: ["automated rollback", "heuristic fallback", "prediction guardrail rollback"],
    domain: "machine-learning-deep-learning",
    short: "When live guardrails breach, flip to the last good model or a rule baseline automatically.",
    definition: "A deployed model can fail suddenly from bad features, a broken artifact or a shift its training never covered, and waiting for a human to notice costs money every minute. A kill-switch watches online guardrails such as prediction distribution, positive rate, fallback rate and business metrics, and when they breach thresholds it routes traffic to the previous registered model or to a deterministic rule baseline. The switch is tested regularly, its thresholds are set from normal variation, and every trip pages someone.",
    voiceLineage: {
      primaryVoice: "Chip Huyen · MLOps & Monitoring",
      voiceId: "huyen-husain-yan-liu",
      traditionNote: "A production ML reliability practice: every model needs a safe, tested way to stop trusting it."
    },
    typicalValues: [
      "Guardrails: positive rate, score mean and percentiles, null/fallback rate, latency, a downstream business metric",
      "Trip thresholds from several weeks of normal variation, with a short persistence window",
      "Fail over to the last good registry version or a rule baseline within minutes"
    ],
    implementationNotes: [
      "Keep the rule baseline or previous model deployed and warm behind a feature flag.",
      "Define guardrail thresholds and persistence windows, and automate the flip.",
      "Run game days that trip the switch on purpose and verify traffic moves.",
      "Page on every trip and require a post-incident review before re-enabling."
    ],
    antiPatterns: [
      "Having no fallback, so the only option during an incident is to keep serving the bad model.",
      "A kill-switch nobody has tested, which fails when needed.",
      "Thresholds so tight that normal weekday swings trip it.",
      "Rolling back the model but not the feature pipeline change that broke it."
    ],
    triggerPhrases: [
      "model went bad in production",
      "how to roll back a model",
      "fallback if the model fails",
      "kill switch for ml",
      "guardrails for a deployed model"
    ],
    companionTerms: ["model-registry-lineage-repro", "baseline-heuristic-first", "feature-null-spike-fallback"],
    relatedTerms: ["shadow-deployment-canary-ml", "deterministic-guardrails", "circuit-breaker-data-pipeline", "data-incident-severity-runbook"],
    promptRule: "Deploy every model with automated guardrail-triggered rollback to the last good version or a rule baseline, tested regularly.",
    promptAvoid: "deployments without a warm, tested fallback path.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "A feature bug makes v9 flag 18% of orders instead of 2%. With guardrails and a warm fallback, traffic moves to v8 within minutes; without them, the bad model runs until someone notices.",
      nodes: [
        { id: "features", label: "online features", layer: "Inputs" },
        { id: "v9", label: "model v9 (current)", layer: "Model" },
        { id: "guard", label: "guardrail monitor", layer: "Guardrails" },
        { id: "fallback", label: "v8 / rule baseline (warm)", layer: "Fallback" },
        { id: "decision", label: "order decisions", layer: "Output" }
      ],
      edges: [
        { from: "features", to: "v9" },
        { from: "v9", to: "guard" },
        { from: "guard", to: "decision" },
        { from: "features", to: "fallback" },
        { from: "fallback", to: "decision" }
      ],
      scenarios: [
        {
          id: "no-switch",
          label: "No kill-switch",
          nodeStates: { features: "degraded", v9: "failed", guard: "skipped", fallback: "skipped", decision: "failed" },
          summaryMetric: { label: "Orders wrongly held before a human reacts", value: "≈ 6 hours of 18% flag rate" },
          explanation: "Endpoint health stays green, so nothing pages; customer complaints eventually surface the problem."
        },
        {
          id: "auto-rollback",
          label: "Guardrail-triggered rollback",
          nodeStates: { features: "degraded", v9: "skipped", guard: "healthy", fallback: "healthy", decision: "healthy" },
          summaryMetric: { label: "Time to fail over", value: "≈ 4 minutes" },
          explanation: "Flag rate breached its 3× threshold for two windows, traffic flipped to the warm fallback, and on-call was paged."
        }
      ]
    }
  },
  {
    slug: "gpu-utilization-batching-throughput",
    term: "Dynamic inference batching & GPU utilization",
    aka: ["dynamic batching", "inference batching", "gpu utilization", "max queue delay", "triton dynamic batcher"],
    domain: "machine-learning-deep-learning",
    short: "Batch-size-1 serving idles the GPU; dynamic batching trades a few ms of queueing for speed.",
    definition: "GPUs are efficient when they process many inputs at once, so serving requests one at a time can leave most of the hardware idle while costs accrue. Dynamic batching holds incoming requests for a short maximum delay and runs them together, raising throughput several-fold at the price of a small added wait; LLM servers go further with continuous batching that adds and removes sequences every decoding step. The tuning knobs are maximum batch size and queue delay, chosen against the latency SLA under realistic traffic.",
    voiceLineage: {
      primaryVoice: "Chip Huyen · MLOps & Monitoring",
      voiceId: "huyen-husain-yan-liu",
      traditionNote: "A production inference practice: serving cost is driven by utilization, so batching policy is as important as model size."
    },
    typicalValues: [
      "Max queue delay of a few ms for interactive endpoints; larger for offline jobs",
      "Throughput gains of several times over batch size 1 are common on GPU models",
      "Size replicas so peak utilization leaves headroom against the p99 SLA"
    ],
    implementationNotes: [
      "Enable the server's dynamic batcher (e.g. Triton max_queue_delay_microseconds, preferred batch sizes) or continuous batching for LLMs.",
      "Load-test throughput and p99 latency across batch sizes and delays at realistic traffic shapes.",
      "Autoscale on queue depth or GPU utilization, not CPU.",
      "Consider CPU or smaller GPUs when traffic is too low to fill batches."
    ],
    antiPatterns: [
      "One request per forward pass on a large GPU at a few percent utilization.",
      "Setting max delay so long that interactive p99 breaks.",
      "Autoscaling GPU pods on CPU metrics.",
      "Benchmarking at batch size 64 but serving traffic that never fills a batch."
    ],
    triggerPhrases: [
      "gpu utilization is low",
      "inference costs too much",
      "increase model throughput",
      "batch requests on the server",
      "serve the model cheaper"
    ],
    companionTerms: ["online-vs-batch-inference", "batch-precompute-vs-ondemand-p99"],
    relatedTerms: ["ttft-vs-tpot-latency", "quantization-fp8-int4", "model-compression-distillation", "kv-cache-prompt-caching"],
    promptRule: "Enable dynamic or continuous batching with a max queue delay tuned against the p99 SLA under realistic load.",
    promptAvoid: "batch-size-1 GPU serving or autoscaling GPUs on CPU metrics.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Dynamic batching raises effective capacity per GPU. At the same 300 req/s, batch-1 serving is near saturation and blows the SLA; batching triples capacity and latency stays flat.",
      xLabel: "Requests per second per GPU",
      yLabel: "End-to-end latency (ms)",
      xRange: [0, 1000],
      yRange: [0, 300],
      formulaId: "queue-saturation",
      sliders: [
        { id: "capacity", label: "Capacity (rises with dynamic batching)", min: 200, max: 1000, step: 20, defaultValue: 320, unit: "req/s" },
        { id: "inputRate", label: "Traffic", min: 50, max: 950, step: 10, defaultValue: 300, unit: "req/s" },
        { id: "serviceMs", label: "Per-batch compute + max queue delay", min: 5, max: 40, step: 1, defaultValue: 12, unit: "ms" },
        { id: "sloMs", label: "Latency SLA", min: 50, max: 250, step: 10, defaultValue: 100, unit: "ms" }
      ],
      presets: [
        { label: "Batch size 1", values: { capacity: 320, serviceMs: 10 } },
        { label: "Dynamic batching, 5 ms delay", values: { capacity: 960, serviceMs: 15 } }
      ],
      readouts: [
        { id: "utilization", label: "GPU utilization", unit: "%" },
        { id: "latencyAtRate", label: "Latency at current traffic", unit: "ms" },
        { id: "maxRateAtSlo", label: "Max traffic within SLA", unit: "req/s" }
      ]
    }
  },
  {
    slug: "loss-function",
    term: "Loss function",
    aka: ["training loss", "cost function", "prediction loss", "loss criterion"],
    domain: "machine-learning-deep-learning",
    short: "A loss function assigns a numerical penalty to a model's predictions that training tries to minimize.",
    definition: "A loss function measures how far a model's predictions are from the desired answers. Its formula determines how much each mistake counts during training. If large misses are especially costly, squared error gives them extra weight. If each additional unit of error costs the same, absolute error matches that goal.",
    voiceLineage: {
      primaryVoice: "Andrew Ng · Loss function",
      voiceId: "andrew-ng",
      traditionNote: "Applied machine learning starts by translating the mistakes that matter in a task into a numerical objective the training algorithm can minimize."
    },
    typicalValues: [
      "Mean absolute error (MAE) averages the absolute differences between predictions and targets.",
      "Mean squared error (MSE) averages the squared differences between predictions and targets.",
      "Binary log loss penalizes a classifier according to the probability it assigns to the correct class.",
      "Doubling a prediction error doubles its absolute penalty and quadruples its squared penalty."
    ],
    implementationNotes: [
      "Identify what the model predicts and write down which kinds of mistakes matter most.",
      "Choose a loss that fits the output and the cost of those mistakes.",
      "Calculate the penalty by hand for a correct prediction, a small miss and a large miss.",
      "Specify how to combine individual penalties across the training batch, such as taking their mean.",
      "Check the trained model on held-out examples using a metric that reflects the intended use."
    ],
    antiPatterns: [
      "Choosing squared error automatically can let a few extreme observations dominate training.",
      "Using absolute error when severe misses deserve extra weight can favor a model with occasional large errors.",
      "Comparing raw MAE and MSE values as if they shared units can lead to a meaningless model ranking.",
      "Judging a model only by training loss can hide poor performance on unseen examples."
    ],
    triggerPhrases: [
      "what does loss mean in machine learning",
      "which loss function should I use",
      "MAE or MSE for regression",
      "model ignores large prediction errors",
      "outliers dominate training loss",
      "training loss goes down but predictions are bad"
    ],
    companionTerms: ["gradient-descent-lr-schedule", "brier-score-log-loss-ece"],
    relatedTerms: [
      "regularization-l1-l2-dropout",
      "systematic-error-analysis",
      "train-val-test-split-hygiene",
      "quantile-forecasting-pinball",
      "class-imbalance-pr-auc"
    ],
    promptRule: "Choose a loss that matches the prediction type and the relative cost of mistakes. Verify its penalties on small and large errors, then evaluate the intended outcome on held-out data.",
    promptAvoid: "choosing a loss by habit, comparing losses with different units, or treating low training loss as proof of success",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Two models predict delivery times of 10, 10 and 16 minutes. The team wants a 6-minute miss to cost more than two 3-minute misses. Switch losses to see which model wins.",
      rowLabels: ["Model A · 10, 10, 10", "Model B · 13, 13, 13"],
      colLabels: ["Trip 1 · actual 10", "Trip 2 · actual 10", "Trip 3 · actual 16", "Mean loss"],
      colorScale: "status",
      modes: [
        {
          id: "absolute",
          label: "Equal cost per minute (MAE)",
          cells: [
            [
              {
                value: 0,
                display: "0",
                detail: "The prediction matches 10 minutes exactly.",
                state: "active"
              },
              {
                value: 0,
                display: "0",
                detail: "The prediction matches 10 minutes exactly.",
                state: "active"
              },
              {
                value: 6,
                display: "6",
                detail: "The absolute difference between 10 and 16 is 6 minutes.",
                state: "warn"
              },
              {
                value: 2,
                display: "2 min",
                detail: "The mean absolute error is (0 + 0 + 6) / 3 = 2 minutes.",
                state: "warn"
              }
            ],
            [
              {
                value: 3,
                display: "3",
                detail: "The prediction is 3 minutes too high."
              },
              {
                value: 3,
                display: "3",
                detail: "The prediction is 3 minutes too high."
              },
              {
                value: 3,
                display: "3",
                detail: "The prediction is 3 minutes too low."
              },
              {
                value: 3,
                display: "3 min",
                detail: "The mean absolute error is (3 + 3 + 3) / 3 = 3 minutes."
              }
            ]
          ],
          summaryReadout: {
            label: "Lower MAE",
            value: "Model A, despite a 6-minute miss"
          }
        },
        {
          id: "squared",
          label: "Give large misses extra weight (MSE)",
          cells: [
            [
              {
                value: 0,
                display: "0",
                detail: "An exact prediction has zero squared error.",
                state: "active"
              },
              {
                value: 0,
                display: "0",
                detail: "An exact prediction has zero squared error.",
                state: "active"
              },
              {
                value: 36,
                display: "36",
                detail: "A 6-minute miss contributes 6² = 36 squared minutes.",
                state: "warn"
              },
              {
                value: 12,
                display: "12 min²",
                detail: "The mean squared error is (0 + 0 + 36) / 3 = 12 squared minutes.",
                state: "warn"
              }
            ],
            [
              {
                value: 9,
                display: "9",
                detail: "A 3-minute overestimate contributes 3² = 9 squared minutes.",
                state: "active"
              },
              {
                value: 9,
                display: "9",
                detail: "A 3-minute overestimate contributes 3² = 9 squared minutes.",
                state: "active"
              },
              {
                value: 9,
                display: "9",
                detail: "A 3-minute underestimate contributes 3² = 9 squared minutes.",
                state: "active"
              },
              {
                value: 9,
                display: "9 min²",
                detail: "The mean squared error is (9 + 9 + 9) / 3 = 9 squared minutes.",
                state: "active"
              }
            ]
          ],
          summaryReadout: {
            label: "Lower MSE",
            value: "Model B, with no miss over 3 minutes"
          }
        }
      ]
    }
  }
];
