import type { LexiconTerm } from '../types';

/** Machine Learning & Deep Learning (4 of 32 — Batch 1 migrates the v1 terms; new terms land in later batches). */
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
      secondaryVoice: "Chip Huyen · ML Systems",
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
    term: "Probability Calibration",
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
  }
];
