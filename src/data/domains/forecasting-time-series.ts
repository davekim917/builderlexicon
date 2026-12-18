import type { LexiconTerm } from '../types';

/** Forecasting & Time Series (2 of 32 — Batch 1 migrates the v1 terms; new terms land in later batches). */
export const FORECASTING_TIME_SERIES_TERMS: LexiconTerm[] = [
  {
    slug: "walk-forward-validation",
    term: "Walk-Forward Cross-Validation (Time-Series CV)",
    aka: [
      "rolling-origin validation",
      "time series split",
      "TimeSeriesSplit",
      "backtesting",
      "expanding window CV"
    ],
    domain: "forecasting-time-series",
    short: "Train only on the past, test on the next horizon, step forward — never shuffle time.",
    definition: "Walk-forward (rolling-origin) validation trains a time-series model only on past periods and evaluates strictly on the next future horizon, stepping forward in time instead of randomly shuffling rows. Scores are averaged across several origins, which shows both accuracy and how stable it is over time.",
    voiceLineage: {
      primaryVoice: "Rob Hyndman · Forecasting Principles",
      voiceId: "rob-hyndman",
      traditionNote: "The forecasting principle of evaluating on a rolling origin, so each test uses only information available at that point in time."
    },
    typicalValues: [
      "`TimeSeriesSplit(n_splits=5, gap=...)`",
      "Gap/embargo = label maturity window (e.g. 30 days for 30-day churn labels)",
      "Report error per fold, not just the mean"
    ],
    implementationNotes: [
      "Never use random K-Fold on time-ordered data.",
      "Use an expanding (or sliding) window with an embargo gap matching label maturity.",
      "Evaluate on the same horizon the model will forecast in production."
    ],
    antiPatterns: [
      "Defaulting to `KFold(shuffle=True)` or `train_test_split(X, y)` on forecasting and churn data.",
      "Training on December to \"predict\" October.",
      "Tuning hyperparameters on the same final fold that is reported as the backtest score."
    ],
    triggerPhrases: [
      "forecast",
      "forecasting",
      "forecast revenue",
      "forecast sales",
      "next quarter",
      "predict sales",
      "time series",
      "time-series",
      "backtest",
      "cross validation",
      "cross-validation",
      "validate the model",
      "demand planning"
    ],
    companionTerms: [
      "prediction-interval",
      "data-leakage"
    ],
    relatedTerms: [
      "data-leakage",
      "prediction-interval",
      "concept-drift",
      "eval-harness"
    ],
    promptRule: "Validate time-ordered models with walk-forward splits plus an embargo gap matching label maturity.",
    promptAvoid: "shuffled K-Fold or random train_test_split on time series.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Shuffled folds train on later months to predict earlier ones, so the backtest looks better than production ever will.",
      nodes: [
        {
          id: "hist",
          label: "history Jan–Sep",
          layer: "Data"
        },
        {
          id: "f1",
          label: "fold 1: ≤Jun → Jul",
          layer: "Fold"
        },
        {
          id: "f2",
          label: "fold 2: ≤Jul → Aug",
          layer: "Fold"
        },
        {
          id: "f3",
          label: "fold 3: ≤Aug → Sep",
          layer: "Fold"
        },
        {
          id: "score",
          label: "backtest score",
          layer: "Metric"
        }
      ],
      edges: [
        {
          from: "hist",
          to: "f1"
        },
        {
          from: "hist",
          to: "f2"
        },
        {
          from: "hist",
          to: "f3"
        },
        {
          from: "f1",
          to: "score"
        },
        {
          from: "f2",
          to: "score"
        },
        {
          from: "f3",
          to: "score"
        }
      ],
      scenarios: [
        {
          id: "shuffled",
          label: "Shuffled K-fold",
          nodeStates: {
            hist: "healthy",
            f1: "failed",
            f2: "failed",
            f3: "failed",
            score: "degraded"
          },
          summaryMetric: {
            label: "Backtest error",
            value: "optimistic (future leaks)"
          },
          explanation: "Random folds mix future rows into training, so every fold has seen the period it predicts."
        },
        {
          id: "rolling",
          label: "Rolling origin (expanding)",
          nodeStates: {
            hist: "healthy",
            f1: "healthy",
            f2: "healthy",
            f3: "healthy",
            score: "healthy"
          },
          summaryMetric: {
            label: "Backtest error",
            value: "honest, 3 origins"
          },
          explanation: "Each fold trains only on months before its test month, mirroring how the model is used in production."
        }
      ]
    }
  },
  {
    slug: "prediction-interval",
    term: "Prediction Interval vs. Point Forecast",
    aka: [
      "forecast interval",
      "quantile forecast",
      "P10/P50/P90",
      "fan chart",
      "uncertainty band",
      "conformal prediction"
    ],
    domain: "forecasting-time-series",
    short: "A point forecast is almost always wrong; a calibrated range that widens with horizon is actionable.",
    definition: "A point forecast gives one single expected number (which will almost always be slightly wrong), while a prediction interval gives a calibrated range (e.g., 80% or 95% band) that widens further into the future to quantify uncertainty. Decisions such as safety stock or staffing should be made from the interval bound that matches the cost of being wrong.",
    voiceLineage: {
      primaryVoice: "Rob Hyndman · Forecasting Principles",
      voiceId: "rob-hyndman",
      traditionNote: "Reflects the forecasting principle that a forecast is a distribution, and its uncertainty grows with the horizon."
    },
    typicalValues: [
      "Output P10 / P50 / P90 (or 80% / 95% intervals)",
      "Quantile regression, conformal prediction, or bootstrapped residuals",
      "Backtest empirical coverage (80% band contains ~80% of actuals)"
    ],
    implementationNotes: [
      "Always return quantiles alongside the point forecast.",
      "Backtest interval coverage, not only point error.",
      "Make downstream decisions (inventory, staffing) on the quantile matching the cost tradeoff."
    ],
    antiPatterns: [
      "Returning a single point estimate without uncertainty bounds.",
      "Confusing a narrow confidence interval of the mean with a prediction interval for future observations.",
      "Reporting an interval whose empirical coverage was never checked in backtests."
    ],
    triggerPhrases: [
      "forecast",
      "forecasting",
      "forecast revenue",
      "forecast sales",
      "next quarter",
      "projection",
      "projections",
      "demand",
      "inventory",
      "planning",
      "budget",
      "how much will we",
      "estimate",
      "uncertainty",
      "range"
    ],
    companionTerms: [
      "walk-forward-validation",
      "calibration-curve"
    ],
    relatedTerms: [
      "walk-forward-validation",
      "calibration-curve",
      "adstock-diminishing-returns",
      "concept-drift"
    ],
    promptRule: "Return P10/P50/P90 (or 80/95%) prediction intervals and backtest their empirical coverage.",
    promptAvoid: "single point forecasts or confidence-of-the-mean bands.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "The band widens with the horizon. Stocking to the point forecast runs out half the time; stocking to the upper bound caps that risk.",
      xLabel: "Weeks ahead",
      yLabel: "Units per week",
      xRange: [
        0,
        12
      ],
      yRange: [
        40,
        200
      ],
      formulaId: "forecast-fan-interval",
      sliders: [
        {
          id: "horizon",
          label: "Horizon",
          min: 1,
          max: 12,
          step: 1,
          defaultValue: 6,
          unit: "wks"
        },
        {
          id: "coverage",
          label: "Interval coverage",
          min: 50,
          max: 95,
          step: 5,
          defaultValue: 80,
          unit: "%"
        },
        {
          id: "sigma",
          label: "Weekly noise (σ)",
          min: 2,
          max: 16,
          step: 1,
          defaultValue: 8,
          unit: "units"
        }
      ],
      readouts: [
        {
          id: "pointAtH",
          label: "Point forecast",
          unit: "units"
        },
        {
          id: "upperAtH",
          label: "Upper bound",
          unit: "units"
        },
        {
          id: "widthAtH",
          label: "Interval width",
          unit: "units"
        },
        {
          id: "stockoutAtUpper",
          label: "Stockout risk at upper bound",
          unit: "%"
        }
      ]
    }
  }
];
