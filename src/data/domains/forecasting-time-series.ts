import type { LexiconTerm } from '../types';

/** Forecasting & Time Series terms. Order must match this domain's rows in src/data/catalog.ts (tests/data.test.ts). */
export const FORECASTING_TIME_SERIES_TERMS: LexiconTerm[] = [
  {
    slug: "walk-forward-validation",
    term: "Walk-Forward Cross-Validation (Time-Series CV)",
    aka: [
      "rolling-origin validation",
      "time series split",
      "TimeSeriesSplit",
      "backtesting",
      "expanding window CV",
      "time-series-origin-cv",
      "rolling-origin-evaluation"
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
    relatedTerms: ["concept-drift", "eval-harness", "double-descent-overparameterization"],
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
    relatedTerms: ["adstock-diminishing-returns", "concept-drift", "back-transformation-bias-adjustment"],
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
  },
  {
    slug: "time-series-decomposition",
    term: "Time-Series Decomposition (Trend, Seasonality, Residual)",
    aka: ["STL decomposition", "trend-seasonal-remainder split", "seasonally adjusted series", "classical decomposition"],
    domain: "forecasting-time-series",
    short: "Split a series into trend-cycle, seasonal and remainder parts to see which one is actually moving.",
    definition: "Decomposition separates a time series into a slowly changing trend-cycle, a repeating seasonal pattern and a remainder. Additive decomposition suits seasonal swings of constant size; when the swings grow with the level, use a multiplicative form or decompose the logged series. STL (seasonal-trend decomposition using Loess) is the robust default because it handles any seasonal period, lets the seasonal shape evolve slowly and can downweight outliers. Trend and seasonal strength, each one minus the remainder variance over the variance of that component plus remainder, tell you which features a forecasting model must capture.",
    voiceLineage: {
      primaryVoice: "Rob Hyndman · Forecasting Principles",
      voiceId: "rob-hyndman",
      traditionNote: "Grows out of official-statistics seasonal adjustment and the Loess-based STL procedure, which treat a series as a sum of components that can each be estimated, inspected and forecast separately."
    },
    typicalValues: [
      "Seasonal strength F_S = max(0, 1 − Var(R) / Var(S + R)); near 1 the season dominates the remainder, near 0 it is barely there",
      "fable STL defaults: `season(window = 11)` for a single seasonal period and `trend(window = 21)` for monthly data; windows must be odd, and `season(window = 'periodic')` fixes the seasonal shape",
      "Python: `STL(y, period=52, robust=True).fit()` from statsmodels, with the period set explicitly for weekly data",
      "Log-transform first when the seasonal swing scales with the level, then decompose additively"
    ],
    implementationNotes: [
      "Plot the components (`components(fit) |> autoplot()` in feasts or `res.plot()` in statsmodels) before choosing a model, and check that the remainder shows no leftover seasonal shape.",
      "Compute trend and seasonal strength per series with `features(data, y, feat_stl)` to triage thousands of SKUs into trend-heavy, seasonal and noise-dominated groups.",
      "Use robust fitting (`robust = TRUE` / `robust=True`) so one-off spikes such as a promo week land in the remainder instead of bending the seasonal shape.",
      "Forecast a decomposition by modelling the seasonally adjusted series with ETS or ARIMA and adding back a seasonal naive projection of the seasonal component, as fable's `decomposition_model()` does.",
      "For several seasonal periods (sub-daily data with daily and weekly cycles), use MSTL or several `season()` terms instead of nesting single-period decompositions by hand."
    ],
    antiPatterns: [
      "Running an additive decomposition on a series whose seasonal swing grows with the level, leaving seasonal pattern in the remainder.",
      "Treating the newest end of the trend line as settled, when the smoother sees only one side there and revises it as new weeks arrive.",
      "Reading a one-week bump in the seasonally adjusted series as a trend change when it is remainder noise.",
      "Hard-coding a 12-period season on weekly data because the template came from a monthly report."
    ],
    triggerPhrases: [
      "is this growth or just seasonality",
      "remove the seasonal pattern",
      "what is the underlying trend",
      "seasonally adjust our weekly sales",
      "break the series into trend and season",
      "is the dip just the usual summer slump"
    ],
    companionTerms: ["fourier-terms-multi-seasonality", "box-cox-variance-stabilization"],
    relatedTerms: ["exponential-smoothing-ets", "naive-seasonal-naive-baseline", "calendar-effects-trading-days", "anomaly-detection-time-series"],
    promptRule: "Decompose the series with robust STL (log first if swings scale with the level), report trend and seasonal strength, and check the remainder for leftover pattern.",
    promptAvoid: "additive decompositions of multiplicative seasonality and treating the newest trend values as final.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Two years of weekly sales with the trend and seasonally adjusted lines. Raise noise to 20 and seasonal strength falls to 0.27; switch to multiplicative and the week-104 swing grows from 40 to 60.8 as the level rises.",
      xLabel: "Week",
      yLabel: "Weekly units (index)",
      xRange: [0, 104],
      yRange: [30, 280],
      formulaId: "stl-decomposition",
      sliders: [
        { id: "trend", label: "Trend slope", min: 0, max: 1.5, step: 0.1, defaultValue: 0.5, unit: "per week" },
        { id: "seasonalAmp", label: "Seasonal amplitude", min: 0, max: 40, step: 1, defaultValue: 20 },
        { id: "noise", label: "Remainder noise (sd)", min: 0, max: 20, step: 1, defaultValue: 5 },
        { id: "multiplicative", label: "Multiplicative season (0 = additive)", min: 0, max: 1, step: 1, defaultValue: 0 }
      ],
      presets: [
        { label: "Seasonal, flat trend", values: { trend: 0, seasonalAmp: 30, noise: 5, multiplicative: 0 } },
        { label: "Noise-dominated", values: { trend: 0.1, seasonalAmp: 5, noise: 15, multiplicative: 0 } },
        { label: "Growth with multiplicative season", values: { trend: 1.5, seasonalAmp: 30, noise: 5, multiplicative: 1 } }
      ],
      readouts: [
        { id: "seasonalStrength", label: "Seasonal strength F_S" },
        { id: "trendStrength", label: "Trend strength F_T" },
        { id: "seasonalSwingAtEnd", label: "Peak-to-trough swing at week 104" },
        { id: "residualSd", label: "Remainder sd" }
      ]
    }
  },
  {
    slug: "stationarity-differencing",
    term: "Stationarity & Differencing (ADF / KPSS)",
    aka: ["unit root test", "augmented Dickey-Fuller", "KPSS test", "order of integration"],
    domain: "forecasting-time-series",
    short: "A stationary series has stable mean and variance; differencing removes trends and unit roots before ARIMA.",
    definition: "A series is stationary when its statistical properties do not depend on when you observe it, so it has no trend, no unit root and no changing variance, although aperiodic cycles are allowed. A random walk is the classic non-stationary case: shocks never fade, the ACF decays very slowly and the variance grows with time. Differencing once (y_t − y_{t−1}) removes a unit root and seasonal differencing (y_t − y_{t−m}) removes a seasonal one, while unit-root tests choose how many differences to take, with ADF assuming a unit root under its null and KPSS assuming stationarity under its null.",
    voiceLineage: {
      primaryVoice: "Rob Hyndman · Forecasting Principles",
      voiceId: "rob-hyndman",
      traditionNote: "Rooted in the Box-Jenkins workflow, which makes a series stationary by differencing before fitting ARMA dynamics, and in unit-root testing that decides how many differences the data need."
    },
    typicalValues: [
      "KPSS p < 0.05 rejects stationarity (difference); ADF p < 0.05 rejects a unit root (no difference needed)",
      "feasts `unitroot_nsdiffs()` suggests one seasonal difference when seasonal strength F_S ≥ 0.64, otherwise none",
      "`unitroot_ndiffs()` or `pmdarima.arima.ndiffs(y, test='kpss')` pick d by repeated KPSS tests; d above 2 is almost never needed",
      "Over-differencing white noise gives a lag-1 ACF of −0.5 in the differenced series"
    ],
    implementationNotes: [
      "Plot the series and its ACF first: a lag-1 ACF near 1 that decays slowly says difference, a quick drop says leave the level alone.",
      "Run ADF (`statsmodels.tsa.stattools.adfuller`) and KPSS (`kpss`) together and read them with their opposite nulls; when they conflict, compare the differenced and undifferenced specifications in a rolling backtest.",
      "Take the seasonal difference before the ordinary one, re-test after each step, and stop as soon as the series passes.",
      "Stabilize variance with a log or Box-Cox transform before differencing, since differencing removes level changes but not variance that grows with the level.",
      "Let `ARIMA()` or `auto_arima` choose d and D on the raw series instead of differencing by hand and then letting the search difference again."
    ],
    antiPatterns: [
      "Reading ADF p = 0.30 as proof of stationarity, when ADF's null is the unit root and a large p-value only means it was not rejected.",
      "Differencing twice by hand and then letting auto_arima difference again, ending with a lag-1 ACF near −0.5 and needlessly wide intervals.",
      "Regressing one trending level on another and reporting a high R² that is spurious.",
      "Expecting a φ = 0.98 series to revert to its mean within a quarter, when a shock's half-life is about 34 periods."
    ],
    triggerPhrases: [
      "is our data stationary",
      "adf test says not significant",
      "should i difference the series",
      "the forecast just drifts off",
      "what d should arima use",
      "random walk or mean reverting",
      "two trending metrics look correlated"
    ],
    companionTerms: ["arima-sarima", "autocorrelation-acf-pacf"],
    relatedTerms: ["box-cox-variance-stabilization", "structural-breaks-regime-shift", "time-series-decomposition", "residual-diagnostics-ljung-box"],
    promptRule: "Test stationarity with both KPSS and ADF, read their opposite nulls correctly, choose d and D by unit-root tests and check the differenced series for over-differencing.",
    promptAvoid: "reading a non-significant ADF as stationarity and stacking extra differences.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "A random walk with drift (φ = 1) wanders off with a lag-1 ACF of 0.98. Difference once and it drops to -0.06 around a stable mean; difference twice and it hits -0.57, the over-differencing signature.",
      xLabel: "Period t",
      yLabel: "Value (levels or differences)",
      xRange: [0, 120],
      yRange: [-20, 60],
      formulaId: "ar-unit-root",
      sliders: [
        { id: "phi", label: "AR coefficient φ (1 = random walk)", min: 0, max: 1, step: 0.01, defaultValue: 1 },
        { id: "drift", label: "Drift per period", min: 0, max: 0.5, step: 0.05, defaultValue: 0.2 },
        { id: "differences", label: "Times differenced (d)", min: 0, max: 2, step: 1, defaultValue: 0 }
      ],
      presets: [
        { label: "Random walk, differenced once", values: { phi: 1, drift: 0.2, differences: 1 } },
        { label: "Stationary AR(1), φ = 0.5", values: { phi: 0.5, drift: 0.2, differences: 0 } },
        { label: "Over-differenced random walk (d = 2)", values: { phi: 1, drift: 0.2, differences: 2 } }
      ],
      readouts: [
        { id: "lag1Acf", label: "Lag-1 autocorrelation" },
        { id: "varianceRatio", label: "Variance, 2nd half / 1st half", unit: "x" },
        { id: "meanDriftRatio", label: "Mean shift between halves (sd units)" },
        { id: "shockHalfLife", label: "Shock half-life", unit: "periods" }
      ]
    }
  },
  {
    slug: "autocorrelation-acf-pacf",
    term: "Autocorrelation (ACF & PACF)",
    aka: ["correlogram", "ACF plot", "partial autocorrelation", "serial correlation"],
    domain: "forecasting-time-series",
    short: "Correlation of a series with its own lags; ACF and PACF shapes reveal trend, seasonality and AR or MA order.",
    definition: "The autocorrelation function (ACF) measures the correlation between y_t and y_{t−k} at each lag k, and the partial autocorrelation function (PACF) measures it after removing the effect of the shorter lags in between. A slowly decaying ACF signals a trend or unit root, spikes at multiples of the seasonal period signal seasonality, and for white noise about 95% of sample autocorrelations fall inside ±1.96/√T. For a stationary series, an AR(p) process has a PACF that cuts off after lag p and an ACF that tails off, while an MA(q) process shows the mirror image.",
    voiceLineage: {
      primaryVoice: "Rob Hyndman · Forecasting Principles",
      voiceId: "rob-hyndman",
      traditionNote: "Inherits the Box-Jenkins identification step, where the shapes of the sample ACF and PACF of a stationary series suggest candidate AR and MA orders before models are compared on information criteria."
    },
    typicalValues: [
      "White-noise band ±1.96/√T: ±0.18 for T = 120 and ±0.09 for T = 500",
      "Plot at least two seasonal cycles of lags (24 for monthly, 104 for weekly) so seasonal spikes appear",
      "Ljung-Box on model residuals at h = 10 lags for non-seasonal data or 2m for seasonal, with h − (p + q) degrees of freedom",
      "With 20 lags inspected, about one spike outside the band is expected by chance alone"
    ],
    implementationNotes: [
      "Plot with `ACF(y, lag_max = 24) |> autoplot()` and `PACF(y, lag_max = 24)` in feasts, or `plot_acf(y, lags=24)` and `plot_pacf(y, lags=24)` in statsmodels.",
      "Make the series stationary (seasonal and ordinary differencing as needed) before reading orders; the ACF of a trending level only says difference.",
      "Use the patterns to shortlist a few candidate orders, then choose among them by AICc and residual checks instead of reading the order straight off the plot.",
      "After fitting, plot the residual ACF and run Ljung-Box; a remaining spike at lag m means the seasonal part of the model is missing."
    ],
    antiPatterns: [
      "Reading AR and MA orders from the ACF of an undifferenced, trending series.",
      "Treating one spike just outside ±1.96/√T at lag 17 as a real effect after inspecting 24 lags.",
      "Using a lag window shorter than the seasonal period, so the lag-12 or lag-52 spike never appears.",
      "Calling a series uncorrelated because lag 1 is small while lag 7 or lag 12 carries the dependence."
    ],
    triggerPhrases: [
      "how do i pick p and q",
      "what does this acf plot mean",
      "is this week correlated with last week",
      "are the residuals still autocorrelated",
      "which lags matter for the model",
      "correlogram looks strange"
    ],
    companionTerms: ["stationarity-differencing", "residual-diagnostics-ljung-box"],
    relatedTerms: ["arima-sarima", "lag-and-rolling-features", "time-series-decomposition"],
    promptRule: "Read ACF and PACF only on a stationary series, against the ±1.96/√T band, and confirm candidate orders with AICc and residual checks.",
    promptAvoid: "reading model orders from a trending series or chasing single spikes at random lags.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Theoretical ACF and PACF for six processes: AR rows tail off in the ACF and cut off in the PACF, MA(1) does the reverse. At the 0.18 bound (1.96/√120), 21 of 42 ACF cells stand out vs 7 in the PACF.",
      rowLabels: ["White noise", "AR(1), φ = 0.8", "AR(2), φ = 0.5, 0.3", "MA(1), θ = 0.6", "AR(1), φ = 0.98", "Seasonal AR, Φ = 0.6 at lag 12"],
      colLabels: ["Lag 1", "Lag 2", "Lag 3", "Lag 4", "Lag 5", "Lag 6", "Lag 12"],
      colorScale: "sequential",
      slider: { id: "bound", label: "Highlight |r| at or above", min: 0, max: 0.5, step: 0.01, defaultValue: 0.18 },
      modes: [
        {
          id: "acf",
          label: "ACF",
          cells: [
            [{ value: 0, display: "0.00", detail: "white noise: no autocorrelation at any lag, so nothing to model" }, { value: 0, display: "0.00", detail: "white noise: no autocorrelation at any lag, so nothing to model" }, { value: 0, display: "0.00", detail: "white noise: no autocorrelation at any lag, so nothing to model" }, { value: 0, display: "0.00", detail: "white noise: no autocorrelation at any lag, so nothing to model" }, { value: 0, display: "0.00", detail: "white noise: no autocorrelation at any lag, so nothing to model" }, { value: 0, display: "0.00", detail: "white noise: no autocorrelation at any lag, so nothing to model" }, { value: 0, display: "0.00", detail: "white noise: no autocorrelation at any lag, so nothing to model" }],
            [{ value: 0.8, display: "0.80", detail: "0.8^1 = 0.80: geometric tail-off, the AR signature" }, { value: 0.64, display: "0.64", detail: "0.8^2 = 0.64: geometric tail-off, the AR signature" }, { value: 0.51, display: "0.51", detail: "0.8^3 = 0.51: geometric tail-off, the AR signature" }, { value: 0.41, display: "0.41", detail: "0.8^4 = 0.41: geometric tail-off, the AR signature" }, { value: 0.33, display: "0.33", detail: "0.8^5 = 0.33: geometric tail-off, the AR signature" }, { value: 0.26, display: "0.26", detail: "0.8^6 = 0.26: geometric tail-off, the AR signature" }, { value: 0.07, display: "0.07", detail: "0.8^12 = 0.07: geometric tail-off, the AR signature" }],
            [{ value: 0.71, display: "0.71", detail: "0.71: damped tail-off from the AR(2) recursion ρk = 0.5ρk−1 + 0.3ρk−2" }, { value: 0.66, display: "0.66", detail: "0.66: damped tail-off from the AR(2) recursion ρk = 0.5ρk−1 + 0.3ρk−2" }, { value: 0.54, display: "0.54", detail: "0.54: damped tail-off from the AR(2) recursion ρk = 0.5ρk−1 + 0.3ρk−2" }, { value: 0.47, display: "0.47", detail: "0.47: damped tail-off from the AR(2) recursion ρk = 0.5ρk−1 + 0.3ρk−2" }, { value: 0.4, display: "0.40", detail: "0.40: damped tail-off from the AR(2) recursion ρk = 0.5ρk−1 + 0.3ρk−2" }, { value: 0.34, display: "0.34", detail: "0.34: damped tail-off from the AR(2) recursion ρk = 0.5ρk−1 + 0.3ρk−2" }, { value: 0.13, display: "0.13", detail: "0.13: damped tail-off from the AR(2) recursion ρk = 0.5ρk−1 + 0.3ρk−2" }],
            [{ value: 0.44, display: "0.44", detail: "θ / (1 + θ²) = 0.6 / 1.36 = 0.44: the single ACF spike that marks MA order 1" }, { value: 0, display: "0.00", detail: "zero after lag 1: ACF cut-off says MA(1)" }, { value: 0, display: "0.00", detail: "zero after lag 1: ACF cut-off says MA(1)" }, { value: 0, display: "0.00", detail: "zero after lag 1: ACF cut-off says MA(1)" }, { value: 0, display: "0.00", detail: "zero after lag 1: ACF cut-off says MA(1)" }, { value: 0, display: "0.00", detail: "zero after lag 1: ACF cut-off says MA(1)" }, { value: 0, display: "0.00", detail: "zero after lag 1: ACF cut-off says MA(1)" }],
            [{ value: 0.98, display: "0.98", detail: "0.98^1 = 0.98: barely decays; in a sample of 120 this is hard to tell from a unit root, so test before differencing" }, { value: 0.96, display: "0.96", detail: "0.98^2 = 0.96: barely decays; in a sample of 120 this is hard to tell from a unit root, so test before differencing" }, { value: 0.94, display: "0.94", detail: "0.98^3 = 0.94: barely decays; in a sample of 120 this is hard to tell from a unit root, so test before differencing" }, { value: 0.92, display: "0.92", detail: "0.98^4 = 0.92: barely decays; in a sample of 120 this is hard to tell from a unit root, so test before differencing" }, { value: 0.9, display: "0.90", detail: "0.98^5 = 0.90: barely decays; in a sample of 120 this is hard to tell from a unit root, so test before differencing" }, { value: 0.89, display: "0.89", detail: "0.98^6 = 0.89: barely decays; in a sample of 120 this is hard to tell from a unit root, so test before differencing" }, { value: 0.78, display: "0.78", detail: "0.98^12 = 0.78: barely decays; in a sample of 120 this is hard to tell from a unit root, so test before differencing" }],
            [{ value: 0, display: "0.00", detail: "zero at non-seasonal lags; plot at least 24 lags so lag 12 and 24 show" }, { value: 0, display: "0.00", detail: "zero at non-seasonal lags; plot at least 24 lags so lag 12 and 24 show" }, { value: 0, display: "0.00", detail: "zero at non-seasonal lags; plot at least 24 lags so lag 12 and 24 show" }, { value: 0, display: "0.00", detail: "zero at non-seasonal lags; plot at least 24 lags so lag 12 and 24 show" }, { value: 0, display: "0.00", detail: "zero at non-seasonal lags; plot at least 24 lags so lag 12 and 24 show" }, { value: 0, display: "0.00", detail: "zero at non-seasonal lags; plot at least 24 lags so lag 12 and 24 show" }, { value: 0.6, display: "0.60", detail: "Φ = 0.60 at the seasonal lag: a spike at lag m says seasonal dependence" }]
          ],
          summaryReadout: { label: "ACF rule", value: "MA(q) cuts off after lag q; AR tails off" }
        },
        {
          id: "pacf",
          label: "PACF",
          cells: [
            [{ value: 0, display: "0.00", detail: "white noise: no autocorrelation at any lag, so nothing to model" }, { value: 0, display: "0.00", detail: "white noise: no autocorrelation at any lag, so nothing to model" }, { value: 0, display: "0.00", detail: "white noise: no autocorrelation at any lag, so nothing to model" }, { value: 0, display: "0.00", detail: "white noise: no autocorrelation at any lag, so nothing to model" }, { value: 0, display: "0.00", detail: "white noise: no autocorrelation at any lag, so nothing to model" }, { value: 0, display: "0.00", detail: "white noise: no autocorrelation at any lag, so nothing to model" }, { value: 0, display: "0.00", detail: "white noise: no autocorrelation at any lag, so nothing to model" }],
            [{ value: 0.8, display: "0.80", detail: "equals φ = 0.80: the single PACF spike that marks AR order 1" }, { value: 0, display: "0.00", detail: "zero after lag 1: PACF cut-off says AR(1)" }, { value: 0, display: "0.00", detail: "zero after lag 1: PACF cut-off says AR(1)" }, { value: 0, display: "0.00", detail: "zero after lag 1: PACF cut-off says AR(1)" }, { value: 0, display: "0.00", detail: "zero after lag 1: PACF cut-off says AR(1)" }, { value: 0, display: "0.00", detail: "zero after lag 1: PACF cut-off says AR(1)" }, { value: 0, display: "0.00", detail: "zero after lag 1: PACF cut-off says AR(1)" }],
            [{ value: 0.71, display: "0.71", detail: "ρ1 = 0.5 / (1 − 0.3) = 0.71" }, { value: 0.3, display: "0.30", detail: "equals φ2 = 0.30: second spike marks AR order 2" }, { value: 0, display: "0.00", detail: "zero after lag 2: PACF cut-off says AR(2)" }, { value: 0, display: "0.00", detail: "zero after lag 2: PACF cut-off says AR(2)" }, { value: 0, display: "0.00", detail: "zero after lag 2: PACF cut-off says AR(2)" }, { value: 0, display: "0.00", detail: "zero after lag 2: PACF cut-off says AR(2)" }, { value: 0, display: "0.00", detail: "zero after lag 2: PACF cut-off says AR(2)" }],
            [{ value: 0.44, display: "0.44", detail: "0.44: alternating geometric tail-off, the MA signature in the PACF" }, { value: 0.24, display: "-0.24", detail: "-0.24: alternating geometric tail-off, the MA signature in the PACF" }, { value: 0.14, display: "0.14", detail: "0.14: alternating geometric tail-off, the MA signature in the PACF" }, { value: 0.08, display: "-0.08", detail: "-0.08: alternating geometric tail-off, the MA signature in the PACF" }, { value: 0.05, display: "0.05", detail: "0.05: alternating geometric tail-off, the MA signature in the PACF" }, { value: 0.03, display: "-0.03", detail: "-0.03: alternating geometric tail-off, the MA signature in the PACF" }, { value: 0, display: "0.00", detail: "0.00: alternating geometric tail-off, the MA signature in the PACF" }],
            [{ value: 0.98, display: "0.98", detail: "0.98: a lag-1 PACF near 1 is the other unit-root warning" }, { value: 0, display: "0.00", detail: "zero after lag 1; unit-root tests decide between AR(1) and a random walk" }, { value: 0, display: "0.00", detail: "zero after lag 1; unit-root tests decide between AR(1) and a random walk" }, { value: 0, display: "0.00", detail: "zero after lag 1; unit-root tests decide between AR(1) and a random walk" }, { value: 0, display: "0.00", detail: "zero after lag 1; unit-root tests decide between AR(1) and a random walk" }, { value: 0, display: "0.00", detail: "zero after lag 1; unit-root tests decide between AR(1) and a random walk" }, { value: 0, display: "0.00", detail: "zero after lag 1; unit-root tests decide between AR(1) and a random walk" }],
            [{ value: 0, display: "0.00", detail: "zero at non-seasonal lags" }, { value: 0, display: "0.00", detail: "zero at non-seasonal lags" }, { value: 0, display: "0.00", detail: "zero at non-seasonal lags" }, { value: 0, display: "0.00", detail: "zero at non-seasonal lags" }, { value: 0, display: "0.00", detail: "zero at non-seasonal lags" }, { value: 0, display: "0.00", detail: "zero at non-seasonal lags" }, { value: 0.6, display: "0.60", detail: "0.60 at lag 12 only: PACF spike at m marks a seasonal AR(1)" }]
          ],
          summaryReadout: { label: "PACF rule", value: "AR(p) cuts off after lag p; MA tails off" }
        }
      ]
    }
  },
  {
    slug: "naive-seasonal-naive-baseline",
    term: "Naive & Seasonal Naive Baselines",
    aka: ["seasonal naive forecast", "random walk forecast", "drift method", "SNAIVE benchmark"],
    domain: "forecasting-time-series",
    short: "The simplest forecasts (last value, same week last year, mean, drift) that every real model must beat out of sample.",
    definition: "Benchmark methods forecast with almost no modelling: naive repeats the last observation, seasonal naive repeats the value from the same season one cycle earlier, the mean method uses the historical average, and drift extends the line from the first to the last observation. They are cheap, hard to overfit and often surprisingly accurate, so a model earns its complexity only by beating the right benchmark on the same rolling-origin backtest. MASE builds this in by dividing out-of-sample MAE by the in-sample MAE of the one-step naive or seasonal naive forecast.",
    voiceLineage: {
      primaryVoice: "Rob Hyndman · Forecasting Principles",
      voiceId: "rob-hyndman",
      traditionNote: "Follows the forecasting practice of judging every method against simple benchmarks, an idea that runs from the forecasting competitions to scaled error measures built on the naive forecast."
    },
    typicalValues: [
      "Seasonal naive for strongly seasonal series, naive or drift for trending non-seasonal ones, mean only for noise around a stable level",
      "fable: `model(SNAIVE(y), NAIVE(y), MEAN(y), RW(y ~ drift()))` fits all four benchmarks in one call",
      "MASE below 1 means out-of-sample errors are smaller than the in-sample one-step (seasonal) naive errors; still compare against benchmarks at the same horizon"
    ],
    implementationNotes: [
      "Fit all four benchmarks next to the candidate model in the same rolling-origin backtest (`stretch_tsibble()` from tsibble) and report them in the same accuracy table.",
      "Set the seasonal naive lag to the true period: 52 for weekly retail, 7 for daily data with a weekly cycle, 12 for monthly.",
      "Report forecast value added: the error reduction of each modelling step against seasonal naive, and drop steps that add nothing.",
      "When the series trends, compare seasonal naive with a drift-adjusted variant, because plain seasonal naive lags by a full cycle of growth."
    ],
    antiPatterns: [
      "Reporting a model's accuracy with no benchmark, so a 12% error sounds good even when seasonal naive scores 9%.",
      "Beating the plain naive forecast on a seasonal series, an easy target, and claiming the model beats the baseline.",
      "Scoring the benchmark on a different holdout window or horizon than the model.",
      "Using the mean method on trending data and concluding that every simple baseline is weak."
    ],
    triggerPhrases: [
      "is our forecast model any good",
      "how much better than last year's numbers",
      "what should we compare the forecast to",
      "just use last year same week",
      "does machine learning beat a simple forecast",
      "baseline forecast for comparison"
    ],
    companionTerms: ["mape-trap-vs-mase-wape", "walk-forward-validation"],
    relatedTerms: ["forecast-value-added-fva", "time-series-decomposition", "exponential-smoothing-ets", "gbdt-trend-extrapolation-failure"],
    promptRule: "Benchmark every forecasting model against naive, seasonal naive, mean and drift on the same rolling-origin backtest and report MASE.",
    promptAvoid: "unbenchmarked accuracy numbers and comparisons against the easiest baseline only.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Last 13 weeks held out. On a seasonal series seasonal naive wins (MAE 4.50 vs 7.93 naive, 12.6 mean). Add a 0.3/week trend and it lags a year of growth (17.7 vs 6.57 naive).",
      xLabel: "Week",
      yLabel: "Weekly units",
      xRange: [0, 78],
      yRange: [50, 200],
      formulaId: "baseline-forecasts",
      sliders: [
        { id: "seasonalAmp", label: "Annual seasonal amplitude", min: 0, max: 40, step: 1, defaultValue: 20 },
        { id: "trend", label: "Trend per week", min: 0, max: 1, step: 0.05, defaultValue: 0 },
        { id: "noise", label: "Noise (sd)", min: 0, max: 15, step: 1, defaultValue: 5 },
        { id: "horizon", label: "Holdout horizon", min: 1, max: 24, step: 1, defaultValue: 13, unit: "weeks" }
      ],
      presets: [
        { label: "Mild trend, 0.3 per week", values: { seasonalAmp: 20, trend: 0.3, noise: 5, horizon: 13 } },
        { label: "Strong trend", values: { seasonalAmp: 20, trend: 1, noise: 5, horizon: 13 } },
        { label: "Noise around a flat level", values: { seasonalAmp: 0, trend: 0, noise: 10, horizon: 13 } }
      ],
      readouts: [
        { id: "maeSeasonalNaive", label: "MAE seasonal naive" },
        { id: "maeNaive", label: "MAE naive" },
        { id: "maeDrift", label: "MAE drift" },
        { id: "maeMean", label: "MAE mean" },
        { id: "maseSeasonalNaive", label: "MASE of seasonal naive" }
      ]
    }
  },
  {
    slug: "exponential-smoothing-ets",
    term: "Exponential Smoothing (ETS / Holt-Winters)",
    aka: ["Holt-Winters", "simple exponential smoothing", "Holt's linear trend", "damped trend method", "error-trend-season model"],
    domain: "forecasting-time-series",
    short: "Forecasts as weighted averages of the past with geometrically decaying weights; ETS adds trend, season and error type.",
    definition: "Exponential smoothing forecasts with weighted averages whose weights decay geometrically into the past, controlled by smoothing parameters such as α for the level, β for the trend and γ for the season. The ETS framework writes each method as a state space model labelled by its Error, Trend and Seasonal components, for example ETS(A,Ad,M), which gives likelihoods, AICc model selection and proper prediction intervals. A high α reacts quickly to level shifts but chases noise while a low α is smooth but slow, and a damped trend usually forecasts better than a straight-line trend projected indefinitely.",
    voiceLineage: {
      primaryVoice: "Rob Hyndman · Forecasting Principles",
      voiceId: "rob-hyndman",
      traditionNote: "Extends the mid-century smoothing methods of Brown, Holt and Winters into innovations state space models, which put the classic recursions on a likelihood footing with model selection and intervals."
    },
    typicalValues: [
      "α near 0 averages far into the past and α near 1 approaches the naive forecast; the average age of the data in the level is about 1/α periods",
      "Damping parameter φ is restricted to 0.8–0.98 in fable's `ETS()`",
      "Multiplicative season (M) when swings scale with the level; multiplicative errors need strictly positive data",
      "statsmodels: `ETSModel(y, error='add', trend='add', damped_trend=True, seasonal='mul', seasonal_periods=12)`"
    ],
    implementationNotes: [
      "Let `ETS(y)` choose error, trend and season types by AICc, then inspect the chosen components instead of forcing Holt-Winters by habit.",
      "Prefer a damped trend for horizons beyond a few periods unless the growth path is contractually fixed.",
      "Re-estimate on a schedule and watch the fitted α: a jump toward 1 usually means a level shift that deserves its own investigation.",
      "Backtest at the planning horizon with rolling origins and compare against seasonal naive before shipping."
    ],
    antiPatterns: [
      "Hand-tuning α to minimize in-sample one-step error until the forecast chases every blip.",
      "Projecting an undamped Holt trend 18 months ahead from a few strong weeks.",
      "Fitting multiplicative seasonality or multiplicative errors to a series with zero weeks.",
      "Fitting additive Holt-Winters to a series whose seasonal swing doubles as volume grows."
    ],
    triggerPhrases: [
      "smooth out the noise in our forecast",
      "holt winters setup",
      "forecast reacts too slowly to changes",
      "forecast is too jumpy",
      "what alpha should we use",
      "simple forecast with trend and seasonality"
    ],
    companionTerms: ["time-series-decomposition", "naive-seasonal-naive-baseline"],
    relatedTerms: ["arima-sarima", "structural-breaks-regime-shift", "intermittent-demand-croston", "prediction-interval"],
    promptRule: "Fit ETS with components chosen by AICc, prefer a damped trend for longer horizons, and backtest against seasonal naive.",
    promptAvoid: "hand-tuned smoothing constants and undamped trends projected far ahead.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "A +15 level shift hits at t = 30. At α = 0.3 the forecast needs 7 periods to settle within 10% of it; α = 0.1 needs 22, α = 0.9 needs 1 but chases noise, and a Holt trend (β = 0.3) overshoots and needs 12.",
      xLabel: "Period t",
      yLabel: "Units",
      xRange: [0, 60],
      yRange: [60, 150],
      formulaId: "ses-holt",
      sliders: [
        { id: "alpha", label: "Level smoothing α", min: 0.05, max: 1, step: 0.05, defaultValue: 0.3 },
        { id: "beta", label: "Trend smoothing β (0 = SES)", min: 0, max: 0.5, step: 0.05, defaultValue: 0 },
        { id: "noise", label: "Noise (sd)", min: 0, max: 10, step: 1, defaultValue: 3 },
        { id: "shift", label: "Level shift at t = 30", min: -30, max: 30, step: 1, defaultValue: 15 }
      ],
      presets: [
        { label: "Sluggish, α = 0.1", values: { alpha: 0.1, beta: 0 } },
        { label: "Twitchy, α = 0.9", values: { alpha: 0.9, beta: 0 } },
        { label: "Holt trend, β = 0.3", values: { alpha: 0.3, beta: 0.3 } }
      ],
      readouts: [
        { id: "maeBeforeShift", label: "MAE before the shift" },
        { id: "maeAfterShift", label: "MAE after the shift" },
        { id: "periodsToAdapt", label: "Periods to adapt", unit: "periods" },
        { id: "averageAge", label: "Average age of data (1/α)", unit: "periods" }
      ]
    }
  },
  {
    slug: "arima-sarima",
    term: "ARIMA & Seasonal ARIMA (SARIMA)",
    aka: ["Box-Jenkins model", "ARIMA(p,d,q)", "seasonal ARIMA (P,D,Q)m", "auto.arima"],
    domain: "forecasting-time-series",
    short: "Models a differenced series with its own lags (AR) and past forecast errors (MA), plus seasonal counterparts.",
    definition: "ARIMA(p,d,q) differences a series d times to make it stationary, then models it with p autoregressive lags and q moving-average terms on past forecast errors, and SARIMA adds seasonal terms (P,D,Q)m at multiples of the period m. The differencing order governs long-horizon behaviour: with d = 0 forecasts revert to the mean and intervals settle at a fixed width, while with d = 1 forecasts stay at the last level or follow the drift and intervals widen without bound. Orders are usually chosen by unit-root tests for d and D and by AICc for the rest, then checked with residual diagnostics and a rolling backtest.",
    voiceLineage: {
      primaryVoice: "Rob Hyndman · Forecasting Principles",
      voiceId: "rob-hyndman",
      traditionNote: "Comes from the Box-Jenkins cycle of identification, estimation and diagnostic checking, automated in stepwise searches that choose differencing by unit-root tests and the remaining orders by AICc."
    },
    typicalValues: [
      "Default search ranges in fable `ARIMA()` and pmdarima `auto_arima`: p, q ≤ 5, P, Q ≤ 2, d ≤ 2, D ≤ 1",
      "Compare AICc only between models with the same d and D; differencing changes the data the likelihood is computed on",
      "Ljung-Box on residuals at h = 10 (2m if seasonal) with h − (p + q + P + Q) degrees of freedom",
      "AR(1) shock half-life = ln 0.5 / ln φ: about 1.9 periods at φ = 0.7 and 13.5 at φ = 0.95"
    ],
    implementationNotes: [
      "Stabilize variance first (log or Box-Cox), then let `ARIMA(y)` or `pmdarima.auto_arima(y, seasonal=True, m=12)` choose d and D by unit-root tests and the other orders by AICc.",
      "Widen the search (`stepwise = FALSE` in fable, `stepwise=False` in pmdarima) for important series where compute is cheap.",
      "Check residuals with `gg_tsresiduals()` or `plot_diagnostics()` plus a Ljung-Box test before trusting the intervals.",
      "Include a constant deliberately: with d = 1 it adds drift, and with d = 2 it implies a quadratic trend that is rarely sensible.",
      "For long periods such as 52 weeks, replace seasonal ARIMA terms with Fourier regressors and non-seasonal ARIMA errors."
    ],
    antiPatterns: [
      "Comparing AICc across models with different differencing orders and picking the smallest.",
      "Reading the flat line of a random-walk forecast as a promise that nothing will change, ignoring intervals that widen with the square root of the horizon.",
      "Fitting seasonal ARIMA with m = 52 or 365 directly, which is slow, often fails to converge and is usually beaten by Fourier terms.",
      "Shipping the model after a good in-sample fit without checking residual autocorrelation."
    ],
    triggerPhrases: [
      "what arima parameters should we use",
      "auto arima picked weird orders",
      "what p d q should i use",
      "forecast flatlines after a few weeks",
      "why does the forecast go back to the average",
      "seasonal arima on weekly data"
    ],
    companionTerms: ["stationarity-differencing", "autocorrelation-acf-pacf"],
    relatedTerms: ["residual-diagnostics-ljung-box", "exponential-smoothing-ets", "exogenous-regressors-arimax", "fourier-terms-multi-seasonality", "prediction-interval"],
    promptRule: "Fit ARIMA with d and D from unit-root tests and other orders from AICc, compare AICc only at equal differencing, and check residuals with Ljung-Box.",
    promptAvoid: "AICc comparisons across differencing orders and direct seasonal ARIMA on 52-week periods.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Starting 20 above the mean, AR(1) with φ = 0.7 forecasts 102 at h = 6 and its 95% width levels off at 27.4. Set d = 1 (random walk): the forecast stays at 120 and the width, 48.0 at h = 6, never stops growing.",
      xLabel: "Forecast horizon (periods ahead)",
      yLabel: "Forecast value",
      xRange: [0, 24],
      yRange: [40, 180],
      formulaId: "arima-forecast",
      sliders: [
        { id: "phi", label: "AR coefficient φ", min: 0, max: 0.95, step: 0.05, defaultValue: 0.7 },
        { id: "d", label: "Differencing d (0 = AR(1), 1 = random walk)", min: 0, max: 1, step: 1, defaultValue: 0 },
        { id: "sigma", label: "Innovation sd σ", min: 1, max: 10, step: 1, defaultValue: 5 },
        { id: "horizon", label: "Readout horizon h", min: 1, max: 24, step: 1, defaultValue: 6 }
      ],
      presets: [
        { label: "Random walk, ARIMA(0,1,0)", values: { d: 1 } },
        { label: "Persistent AR(1), φ = 0.95", values: { phi: 0.95, d: 0 } },
        { label: "Weak memory, φ = 0.3", values: { phi: 0.3, d: 0 } }
      ],
      readouts: [
        { id: "pointAtH", label: "Point forecast at h" },
        { id: "widthAtH", label: "95% interval width at h" },
        { id: "longRunWidth", label: "Long-run 95% width" },
        { id: "shockHalfLife", label: "Shock half-life", unit: "periods" }
      ]
    }
  },
  {
    slug: "hierarchical-reconciliation",
    term: "Hierarchical Forecast Reconciliation (MinT)",
    aka: ["MinT", "coherent forecasts", "minimum trace reconciliation", "optimal combination forecasting"],
    domain: "forecasting-time-series",
    short: "Adjusts independent forecasts at every level of a hierarchy so they add up, using information from all levels.",
    definition: "Hierarchical series such as total, region and store, or category and SKU, need coherent forecasts in which every parent equals the sum of its children, but forecasts fitted independently at each level almost never add up. Reconciliation maps all base forecasts ŷ to coherent ones with ỹ = S G ŷ, where S is the summing matrix and G combines information from every level. MinT chooses G to minimize the trace of the reconciled forecast-error covariance given an estimate W of the base-forecast error covariance: OLS sets W to the identity, WLS keeps only its diagonal, and the shrinkage estimator is the usual robust default.",
    voiceLineage: {
      primaryVoice: "Rob Hyndman · Hierarchical Forecasting",
      voiceId: "rob-hyndman",
      traditionNote: "Builds on hierarchical forecasting research that replaced picking one level, bottom-up or top-down, with an optimal combination of forecasts from every level under a coherence constraint."
    },
    typicalValues: [
      "fable: `reconcile(bu = bottom_up(base), ols = min_trace(base, method = 'ols'), mint = min_trace(base, method = 'mint_shrink'))`",
      "Nixtla hierarchicalforecast: `HierarchicalReconciliation(reconcilers=[BottomUp(), MinTrace(method='mint_shrink')])`",
      "Use `wls_struct` (variance proportional to the number of bottom series under each node) when histories are too short to estimate residual variances"
    ],
    implementationNotes: [
      "Build the hierarchy once (`aggregate_key(region / store, units = sum(units))` in fable) so every node is a real series with its own base forecast.",
      "Fit base models at every node, keep their in-sample residuals, and reconcile with `mint_shrink`; fall back to `wls_struct` for short histories.",
      "Evaluate reconciled forecasts at every level in a rolling backtest, since the gains differ by level and some levels can get slightly worse.",
      "Use non-negative reconciliation (`MinTrace(method='mint_shrink', nonnegative=True)`) when store or SKU counts must not go below zero.",
      "Reconcile the full forecast distribution (sample paths or reconciled covariances), not only the point forecasts."
    ],
    antiPatterns: [
      "Publishing store forecasts that sum to 1,115 next to a company forecast of 1,000 and letting each team pick its number.",
      "Forcing coherence by pro-rating the gap across children, which ignores which level forecasts best.",
      "Estimating the full sample covariance (`mint_cov`) from a few dozen residuals across hundreds of series, giving an unstable W.",
      "Reconciling point forecasts but leaving the prediction intervals from the base models untouched."
    ],
    triggerPhrases: [
      "store forecasts don't add up to the total",
      "regional numbers don't match the company forecast",
      "make forecasts consistent across levels",
      "finance and supply chain forecasts disagree",
      "sku forecasts vs category forecast",
      "roll up forecasts that match"
    ],
    companionTerms: ["bottom-up-vs-top-down-forecast", "walk-forward-validation"],
    relatedTerms: ["prediction-interval", "temporal-aggregation-mta", "global-vs-local-forecast-models", "conformed-dimension"],
    promptRule: "Forecast every level of the hierarchy, reconcile with MinT (shrinkage covariance), and evaluate coherent forecasts at every level in a rolling backtest.",
    promptAvoid: "independently published level forecasts that do not add up and ad hoc pro-rating of the gap.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "Next week's forecast for a company, its two regions and four stores. Base forecasts disagree (regions 1,065 and stores 1,115 vs a 1,000 total); bottom-up, OLS and MinT each make every level add up, at 1,115, 1,035 and 1,073.",
      modes: [
        {
          id: "base",
          label: "Base (incoherent)",
          root: {
            label: "Total company, next week",
            value: "1,000 units",
            children: [
              { label: "East region", value: "600", badge: "stores sum to 640 ≠ 600", children: [{ label: "Store E1", value: "340" }, { label: "Store E2", value: "300" }] },
              { label: "West region", value: "465", badge: "stores sum to 475 ≠ 465", children: [{ label: "Store W1", value: "250" }, { label: "Store W2", value: "225" }] }
            ]
          },
          reconciliationNote: "Each of the seven series was forecast on its own: the regions sum to 1,065 against a total of 1,000, and the four stores sum to 1,115, so planning, finance and replenishment each read a different number."
        },
        {
          id: "bottom-up",
          label: "Bottom-up",
          root: {
            label: "Total company, next week",
            value: "1,115 units",
            children: [
              { label: "East region", value: "640", badge: "coherent: 340 + 300", children: [{ label: "Store E1", value: "340" }, { label: "Store E2", value: "300" }] },
              { label: "West region", value: "475", badge: "coherent: 250 + 225", children: [{ label: "Store W1", value: "250" }, { label: "Store W2", value: "225" }] }
            ]
          },
          reconciliationNote: "Only the four store forecasts are used and summed upward, so the total and regional models are thrown away and every store-level error flows straight to the top."
        },
        {
          id: "ols",
          label: "OLS",
          root: {
            label: "Total company, next week",
            value: "1,035 units",
            children: [
              { label: "East region", value: "590", badge: "coherent: 315 + 275", children: [{ label: "Store E1", value: "315" }, { label: "Store E2", value: "275" }] },
              { label: "West region", value: "445", badge: "coherent: 235 + 210", children: [{ label: "Store W1", value: "235" }, { label: "Store W2", value: "210" }] }
            ]
          },
          reconciliationNote: "OLS (W = identity) projects all seven base forecasts onto the coherent space with equal weight, so the 1,000 total and the 1,115 store sum meet at 1,035."
        },
        {
          id: "mint",
          label: "MinT (diagonal W)",
          root: {
            label: "Total company, next week",
            value: "1,073 units",
            children: [
              { label: "East region", value: "611", badge: "coherent: 324 + 287", children: [{ label: "Store E1", value: "324" }, { label: "Store E2", value: "287" }] },
              { label: "West region", value: "462", badge: "coherent: 243 + 219", children: [{ label: "Store W1", value: "243" }, { label: "Store W2", value: "219" }] }
            ]
          },
          reconciliationNote: "MinT with a diagonal W (WLS variance scaling), assuming residual sds of 30 for the total, 20 and 18 for the regions and 12, 11, 10 and 9 for the stores: the noisy total moves most (+73) and the result leans toward the precise store models. Rounded to whole units."
        }
      ]
    }
  },
  {
    slug: "bottom-up-vs-top-down-forecast",
    term: "Bottom-Up vs. Top-Down vs. Middle-Out Forecasting",
    aka: ["bottom-up forecasting", "top-down forecasting", "middle-out forecasting", "proportional disaggregation"],
    domain: "forecasting-time-series",
    short: "Forecast one level of a hierarchy and derive the rest: sum the leaves, split the total, or start in the middle.",
    definition: "Single-level approaches make a hierarchy coherent by forecasting only one level and deriving the others. Bottom-up forecasts the most granular series and sums them, keeping local signal but inheriting noisy and sparse leaves; top-down forecasts the total and splits it by historical or forecast proportions, which is stable but erases leaf-level changes and gives biased lower-level forecasts even when the total is unbiased; middle-out forecasts an intermediate level, sums up and splits down. Each uses one level's information only, which is why reconciliation that combines all levels, such as MinT, is the usual default to test against.",
    voiceLineage: {
      primaryVoice: "Rob Hyndman · Hierarchical Forecasting",
      voiceId: "rob-hyndman",
      traditionNote: "Comes from the operational habit of forecasting at a single planning level, which hierarchical forecasting research later framed as special cases of reconciliation with a fixed combination matrix."
    },
    typicalValues: [
      "Bottom-up when leaf series are long and dense; top-down or middle-out when leaves are short, sparse or intermittent",
      "Top-down with forecast proportions beats fixed historical proportions when the mix is shifting",
      "Middle-out at the level planners own (region or category), where data are dense enough to model",
      "fable: `reconcile(bu = bottom_up(base), td = top_down(base, method = 'forecast_proportions'), mo = middle_out(base, split = 1))`"
    ],
    implementationNotes: [
      "Forecast every level in a backtest and compare bottom-up, top-down and middle-out against MinT at each level before committing to one approach.",
      "For top-down, compute proportions from a recent window (for example the last 52 weeks) or forecast them, and refresh them when stores open, close or are remodelled.",
      "Flag leaves with structural changes such as new stores or delisted SKUs, because historical proportions misallocate them.",
      "Match the derived level to the decision: replenishment needs store and SKU, finance needs region and month."
    ],
    antiPatterns: [
      "Splitting a company total by two-year average shares to a store that has been growing fast, starving it of allocation.",
      "Summing thousands of mostly-zero SKU forecasts bottom-up and trusting that noisy total over a direct aggregate model.",
      "Choosing top-down for convenience and then reporting store-level accuracy as if store dynamics were modelled.",
      "Letting one team use middle-out region numbers while another sums store forecasts, so two region totals circulate."
    ],
    triggerPhrases: [
      "should we forecast at sku level or category level",
      "split the total forecast down to stores",
      "just sum the store forecasts",
      "allocate the regional forecast",
      "which level should we forecast at",
      "proportions to disaggregate the forecast"
    ],
    companionTerms: ["hierarchical-reconciliation", "intermittent-demand-croston"],
    relatedTerms: ["global-vs-local-forecast-models", "cold-start-new-product-forecast", "temporal-aggregation-mta", "table-grain"],
    promptRule: "Compare bottom-up, top-down and middle-out against MinT reconciliation at every level of the hierarchy before choosing a single forecasting level.",
    promptAvoid: "fixed historical split shares applied to leaves whose mix is changing.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "Same hierarchy, three ways to make it add up: bottom-up sums stores to 1,115, top-down splits the 1,000 total by historical shares, middle-out keeps the regions at 1,065. Watch store E2 move from 300 to 220.",
      modes: [
        {
          id: "base",
          label: "Base (incoherent)",
          root: {
            label: "Total company, next week",
            value: "1,000 units",
            children: [
              { label: "East region", value: "600", badge: "stores sum to 640 ≠ 600", children: [{ label: "Store E1", value: "340" }, { label: "Store E2 (growing)", value: "300" }] },
              { label: "West region", value: "465", badge: "stores sum to 475 ≠ 465", children: [{ label: "Store W1", value: "250" }, { label: "Store W2", value: "225" }] }
            ]
          },
          reconciliationNote: "Seven independent forecasts: the regions sum to 1,065 against a total of 1,000 and the stores sum to 1,115, so each level tells a different story."
        },
        {
          id: "bottom-up",
          label: "Bottom-up",
          root: {
            label: "Total company, next week",
            value: "1,115 units",
            children: [
              { label: "East region", value: "640", badge: "coherent: 340 + 300", children: [{ label: "Store E1", value: "340" }, { label: "Store E2 (growing)", value: "300" }] },
              { label: "West region", value: "475", badge: "coherent: 250 + 225", children: [{ label: "Store W1", value: "250" }, { label: "Store W2", value: "225" }] }
            ]
          },
          reconciliationNote: "Store forecasts are kept and summed, so E2's growth survives but the total inherits every store's noise and lands at 1,115."
        },
        {
          id: "top-down",
          label: "Top-down",
          root: {
            label: "Total company, next week",
            value: "1,000 units",
            children: [
              { label: "East region", value: "550", badge: "coherent: 55% share", children: [{ label: "Store E1 (33%)", value: "330" }, { label: "Store E2 (22%)", value: "220" }] },
              { label: "West region", value: "450", badge: "coherent: 45% share", children: [{ label: "Store W1 (27%)", value: "270" }, { label: "Store W2 (18%)", value: "180" }] }
            ]
          },
          reconciliationNote: "Only the total model is kept and split by two-year average shares of 33, 22, 27 and 18%, so E2 drops from its own forecast of 300 to 220 because its history predates its growth."
        },
        {
          id: "middle-out",
          label: "Middle-out",
          root: {
            label: "Total company, next week",
            value: "1,065 units",
            children: [
              { label: "East region", value: "600", badge: "coherent: region model kept", children: [{ label: "Store E1 (60%)", value: "360" }, { label: "Store E2 (40%)", value: "240" }] },
              { label: "West region", value: "465", badge: "coherent: region model kept", children: [{ label: "Store W1 (60%)", value: "279" }, { label: "Store W2 (40%)", value: "186" }] }
            ]
          },
          reconciliationNote: "Region models are kept, summed up to 1,065 and split down by the same historical within-region shares (60/40), so regional signal survives but E2 still gets a stale 240."
        }
      ]
    }
  },
  {
    slug: "conformal-prediction-intervals",
    term: "Conformal Prediction Intervals for Time Series",
    aka: ["split conformal intervals", "conformalized forecast intervals", "adaptive conformal inference", "distribution-free intervals"],
    domain: "forecasting-time-series",
    short: "Intervals sized from ranked calibration errors instead of a normal assumption, with a finite-sample coverage guarantee.",
    definition: "Split conformal prediction holds out a calibration set, computes nonconformity scores such as absolute forecast errors, and sets the interval half-width at the ⌈(n+1)(1−α)⌉-th smallest score, which guarantees at least 1−α coverage when calibration and future errors are exchangeable. The guarantee is marginal, averaged over all forecasts, and says nothing about coverage for any particular week, store or horizon. Time series break exchangeability through autocorrelation and drift, so practitioners calibrate per horizon on recent rolling windows or use adaptive conformal inference, which adjusts the working level after each miss.",
    voiceLineage: {
      primaryVoice: "Rob Hyndman · Probabilistic Forecasting",
      voiceId: "rob-hyndman",
      traditionNote: "Comes from distribution-free predictive inference, which turns any point forecaster into an interval forecaster by ranking held-out errors, and from adaptive variants built for data that drift over time."
    },
    typicalValues: [
      "Calibration rank k = ⌈(n+1)(1−α)⌉: with n = 200 and a 90% target the half-width is the 181st smallest absolute error",
      "If k exceeds n the interval is unbounded: a 95% target needs n ≥ 19 and a 99% target needs n ≥ 99",
      "Adaptive conformal inference: α_{t+1} = α_t + γ(α − err_t) with a small step such as γ = 0.005",
      "Calibrate each forecast horizon separately, on errors from a rolling-origin backtest"
    ],
    implementationNotes: [
      "Generate out-of-sample errors per horizon from a rolling-origin backtest; never use in-sample fitted residuals as the calibration set.",
      "Publish ŷ ± the ⌈(n+1)(1−α)⌉-th smallest absolute error per horizon. Five errors are too few for a finite guaranteed 90% or 95% interval, so calibrate on more windows.",
      "Recalibrate on a sliding window (for example the last 26 weeks of errors) so the width tracks the current error regime.",
      "Monitor realized coverage by horizon and segment, because marginal coverage can hide badly under-covered promo weeks or small stores."
    ],
    antiPatterns: [
      "Calibrating on in-sample residuals, which are smaller than genuine forecast errors, so the intervals under-cover.",
      "Claiming the 90% guarantee holds for each store or each week, when it holds only on average over exchangeable cases.",
      "Using one calibration set for every horizon, so h = 1 intervals are too wide and h = 12 intervals too narrow.",
      "Assuming exchangeability across a level shift and never recalibrating."
    ],
    triggerPhrases: [
      "our 90% intervals miss too often",
      "prediction interval without assuming normal errors",
      "uncertainty bands for an ml forecast",
      "calibrate forecast intervals",
      "error bars for a gradient boosting forecast",
      "intervals too narrow in backtest"
    ],
    companionTerms: ["prediction-interval", "walk-forward-validation"],
    relatedTerms: ["quantile-forecasting-pinball", "crps-probabilistic-scoring", "calibration-curve", "residual-diagnostics-ljung-box"],
    promptRule: "Build forecast intervals by split conformal calibration on rolling-origin errors per horizon, recalibrate on a sliding window and monitor realized coverage.",
    promptAvoid: "in-sample residual intervals and per-segment coverage claims from a marginal guarantee.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "With 10% of errors from a 4× more volatile regime, a normal ±zσ band covers 94.0% at a 90% target but 96.9% at 99%; split conformal guarantees 90.0% and 99.0%. With only 50 calibration errors, 99% is unbounded.",
      xLabel: "Nominal coverage (%)",
      yLabel: "Actual coverage (%)",
      xRange: [50, 99],
      yRange: [40, 100],
      formulaId: "conformal-coverage",
      sliders: [
        { id: "contamination", label: "Errors from a volatile regime", min: 0, max: 30, step: 1, defaultValue: 10, unit: "%" },
        { id: "tailScale", label: "Volatile-regime sd multiple", min: 1, max: 8, step: 0.5, defaultValue: 4 },
        { id: "calibN", label: "Calibration errors n", min: 10, max: 500, step: 10, defaultValue: 200 },
        { id: "nominal", label: "Target coverage", min: 50, max: 99, step: 1, defaultValue: 90, unit: "%" }
      ],
      presets: [
        { label: "Clean normal errors", values: { contamination: 0, nominal: 90 } },
        { label: "Heavy tails, 99% target", values: { contamination: 10, tailScale: 4, nominal: 99 } },
        { label: "Too few calibration errors", values: { calibN: 50, nominal: 99 } }
      ],
      readouts: [
        { id: "gaussianCoverage", label: "Normal ±zσ coverage", unit: "%" },
        { id: "conformalCoverage", label: "Conformal guaranteed coverage", unit: "%" },
        { id: "gaussianWidth", label: "Normal width (σ units)" },
        { id: "conformalWidth", label: "Conformal width (σ units)" }
      ]
    }
  },
  {
    slug: "quantile-forecasting-pinball",
    term: "Quantile Forecasting & Pinball Loss",
    aka: ["pinball loss", "quantile loss", "newsvendor quantile", "check loss"],
    domain: "forecasting-time-series",
    short: "Forecast the demand level you need to cover, such as the 90th percentile, and score it with asymmetric pinball loss.",
    definition: "A quantile forecast predicts the value the outcome falls below with probability τ, so a 0.9 quantile forecast should be exceeded only about 10% of the time. Pinball loss scores it asymmetrically, charging τ times the shortfall when the actual exceeds the forecast and 1 − τ times the excess when it falls below, and its expected value is minimized exactly at the true τ-quantile. In inventory terms τ is the newsvendor critical ratio, underage cost over underage plus overage cost, so the business cost structure chooses the quantile.",
    voiceLineage: {
      primaryVoice: "Rob Hyndman · Probabilistic Forecasting",
      voiceId: "rob-hyndman",
      traditionNote: "Joins quantile regression, where the asymmetric check loss identifies conditional quantiles, with inventory theory, where the newsvendor critical ratio says which quantile of demand to stock."
    },
    typicalValues: [
      "L_τ(y, q) = τ(y − q) when y ≥ q, otherwise (1 − τ)(q − y); at τ = 0.5 it is half the absolute error",
      "Critical ratio τ = c_u / (c_u + c_o): a stockout costing 9 times the holding cost gives τ = 0.9",
      "A dense grid of quantiles approximates CRPS as twice the average pinball loss",
      "Backtest calibration: the share of actuals at or below the 0.9 quantile forecast should be close to 90%"
    ],
    implementationNotes: [
      "Train quantile models directly, for example LightGBM with `objective='quantile', alpha=0.9` or neuralforecast models with `MQLoss(level=[80, 90])`.",
      "Sort the predicted quantiles per row after fitting them separately, so no 0.9 forecast falls below the 0.5 forecast.",
      "Choose τ per item from its own cost ratio instead of applying one global percentile.",
      "Evaluate with mean pinball loss per τ and empirical coverage per quantile on a rolling-origin backtest."
    ],
    antiPatterns: [
      "Stocking to the mean forecast when a stockout costs far more than a leftover unit.",
      "Scoring a 0.9 quantile forecast with MAPE or RMSE, which rewards pulling it back toward the middle.",
      "Building the upper and lower bounds as the mean plus or minus a fixed percentage instead of estimating the quantiles.",
      "Publishing quantiles that cross, with the 0.9 forecast below the median in some weeks."
    ],
    triggerPhrases: [
      "how much stock should we hold",
      "forecast for a 95% service level",
      "upside demand scenario",
      "underforecasting costs more than overforecasting",
      "asymmetric forecast error",
      "train a model to predict the 90th percentile"
    ],
    companionTerms: ["prediction-interval", "crps-probabilistic-scoring"],
    relatedTerms: ["conformal-prediction-intervals", "stockout-censored-demand", "intermittent-demand-croston", "forecast-bias-tracking-signal"],
    promptRule: "Set the forecast quantile from the cost ratio of under- versus over-forecasting, train for that quantile and score it with pinball loss and coverage.",
    promptAvoid: "mean forecasts for asymmetric-cost decisions and quantiles scored with symmetric error metrics.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Demand is normal with mean 100 and sd 20. At τ = 0.9 the expected loss bottoms out at 3.51 near 126 units; forecasting the median (100) costs 7.98 and covers only 50% of outcomes. Slide τ to your cost ratio.",
      xLabel: "Forecast (units)",
      yLabel: "Expected pinball loss",
      xRange: [40, 160],
      yRange: [0, 60],
      formulaId: "pinball-quantile",
      sliders: [
        { id: "tau", label: "Target quantile τ", min: 0.05, max: 0.99, step: 0.01, defaultValue: 0.9 },
        { id: "forecast", label: "Your forecast", min: 40, max: 160, step: 1, defaultValue: 100, unit: "units" },
        { id: "sigma", label: "Demand sd", min: 5, max: 40, step: 1, defaultValue: 20, unit: "units" }
      ],
      presets: [
        { label: "Forecast at the 0.9 quantile", values: { tau: 0.9, forecast: 126 } },
        { label: "Median forecast", values: { tau: 0.5, forecast: 100 } },
        { label: "Cheap stockouts, τ = 0.2", values: { tau: 0.2, forecast: 83 } }
      ],
      readouts: [
        { id: "optimalForecast", label: "Loss-minimizing forecast", unit: "units" },
        { id: "lossAtForecast", label: "Expected loss at your forecast" },
        { id: "lossAtOptimal", label: "Expected loss at the optimum" },
        { id: "serviceLevel", label: "Demand covered by your forecast", unit: "%" }
      ]
    }
  },
  {
    slug: "mape-trap-vs-mase-wape",
    term: "MAPE Pitfalls vs. WAPE & MASE",
    aka: ["MAPE", "WAPE", "MASE", "weighted absolute percentage error", "mean absolute scaled error"],
    domain: "forecasting-time-series",
    short: "MAPE explodes on low-volume items and breaks at zero; WAPE and MASE give stable, comparable accuracy.",
    definition: "MAPE averages |error| / actual across items or periods, so a 3-unit miss on an item selling 2 counts as 150% while an 80-unit miss on a 1,000-unit item counts as 8%, and any zero actual makes it undefined. WAPE divides total absolute error by total actual volume, so items count in proportion to their volume, which matches most supply and revenue decisions. MASE divides out-of-sample MAE by the in-sample MAE of the one-step naive or seasonal naive forecast, which makes it scale-free, defined at zero actuals and directly readable against a benchmark.",
    voiceLineage: {
      primaryVoice: "Rob Hyndman · Forecast Accuracy",
      voiceId: "rob-hyndman",
      traditionNote: "Follows forecast-accuracy research that exposed the instability and asymmetry of percentage errors and proposed scaling errors by a naive benchmark so series of any size can be compared."
    },
    typicalValues: [
      "WAPE = Σ|y − ŷ| / Σ|y|; MASE = MAE / mean |y_t − y_{t−m}| over the training data (m = 1 if non-seasonal)",
      "MASE below 1 means smaller errors than the in-sample one-step (seasonal) naive forecast",
      "Avoid MAPE whenever actuals can be zero or near zero; symmetric MAPE does not fix this and adds its own asymmetry"
    ],
    implementationNotes: [
      "Compute WAPE in SQL as `SUM(ABS(actual - forecast)) / NULLIF(SUM(ABS(actual)), 0)` over the evaluation grain.",
      "Compute MASE per series with the training window's (seasonal) naive MAE as the denominator, then average across series.",
      "Report bias (mean error) next to WAPE or MASE, since absolute metrics hide systematic over- or under-forecasting.",
      "Break accuracy out by volume tier so a few large items and many tiny ones both stay visible."
    ],
    antiPatterns: [
      "Averaging MAPE across SKUs so near-zero sellers dominate the headline number.",
      "Dropping zero-actual rows to make MAPE computable, silently excluding intermittent items.",
      "Optimizing a model for MAPE, which penalizes over-forecasts more than under-forecasts and pushes forecasts low.",
      "Comparing MAPE across business units with very different volumes."
    ],
    triggerPhrases: [
      "our mape is over 100%",
      "accuracy metric for low volume skus",
      "mape is undefined because of zeros",
      "which forecast accuracy metric should we report",
      "weighted forecast error",
      "compare forecast accuracy across products"
    ],
    companionTerms: ["naive-seasonal-naive-baseline", "forecast-bias-tracking-signal"],
    relatedTerms: ["intermittent-demand-croston", "forecast-value-added-fva", "crps-probabilistic-scoring", "walk-forward-validation"],
    promptRule: "Report WAPE and MASE (with bias) instead of MAPE, and use MASE against the seasonal naive benchmark to compare series of different scale.",
    promptAvoid: "item-averaged MAPE on low-volume or zero-heavy data.",
    demoConfig: {
      archetype: "ab-stat-calculator",
      caption: "Three SKUs: 1,000 units with an 8% miss, 100 with a 10% miss, and a slow SKU selling 2 with a 3-unit miss. MAPE reads 56.0%, 89% of it from the slow SKU; WAPE reads 8.4% and MASE 1.30.",
      calculatorId: "forecast-accuracy-metrics",
      sliders: [
        { id: "highErrorPct", label: "Error on the 1,000-unit SKU", min: 1, max: 30, step: 1, defaultValue: 8, unit: "%" },
        { id: "lowActual", label: "Units sold by the slow SKU", min: 0.5, max: 20, step: 0.5, defaultValue: 2 },
        { id: "lowAbsError", label: "Absolute miss on the slow SKU", min: 0, max: 10, step: 0.5, defaultValue: 3, unit: "units" }
      ],
      toggles: [{ id: "useWape", label: "Report WAPE instead of MAPE", defaultChecked: false }],
      verdictLabels: { pass: "Headline reflects volume", fail: "Slow SKU hijacks the headline" }
    }
  },
  {
    slug: "crps-probabilistic-scoring",
    term: "CRPS (Continuous Ranked Probability Score)",
    aka: ["CRPS", "continuous ranked probability score", "ranked probability score", "distributional forecast score"],
    domain: "forecasting-time-series",
    short: "One proper score for a whole forecast distribution that rewards calibration and sharpness, in the units of the data.",
    definition: "CRPS compares the forecast's cumulative distribution F with the realized value y by integrating the squared gap between F and the step function at y, so it reduces to absolute error for a point forecast and is zero only for a perfect, certain forecast. It is a proper scoring rule: the expected score is minimized by forecasting the true distribution, so it penalizes bias and both over- and under-dispersion instead of rewarding wide or narrow bands for their own sake. Because it is in the units of the data, compare models with a skill score against a benchmark such as seasonal naive, or scale it before averaging across series.",
    voiceLineage: {
      primaryVoice: "Rob Hyndman · Probabilistic Forecasting",
      voiceId: "rob-hyndman",
      traditionNote: "Comes from probabilistic weather verification, where proper scoring rules reward forecasters for stating their true beliefs, and serves in forecasting practice as the distributional counterpart of MAE."
    },
    typicalValues: [
      "For an ensemble or sample paths: CRPS = E|X − y| − ½ E|X − X′|; for a point forecast it equals the absolute error",
      "Skill score = 1 − CRPS_model / CRPS_benchmark; positive means better than the benchmark",
      "fable: `accuracy(fc, test, list(crps = CRPS, skill = skill_score(CRPS)))`",
      "Approximated by twice the average pinball loss over a dense grid of quantiles"
    ],
    implementationNotes: [
      "Score sample-path forecasts with `properscoring.crps_ensemble(observations, samples)` or fable's `accuracy()` with `CRPS` in the measure list.",
      "Report CRPS per horizon and as a skill score against seasonal naive so stakeholders see the gain, not a raw number in units.",
      "Pair CRPS with a calibration check (PIT histogram or interval coverage) to see whether a poor score comes from bias or from width.",
      "Scale CRPS by each series' naive MAE before averaging across series of very different volume."
    ],
    antiPatterns: [
      "Judging probabilistic forecasts by point MAE alone, which ignores the width entirely.",
      "Celebrating narrow intervals without checking that they still cover, when CRPS would punish the overconfidence.",
      "Averaging raw CRPS over SKUs selling from 2 to 20,000 units, so the biggest items decide the score.",
      "Judging distributions by interval coverage alone, which a needlessly wide band passes easily."
    ],
    triggerPhrases: [
      "how do we score a probabilistic forecast",
      "compare forecast distributions",
      "evaluate all the quantiles together",
      "are our intervals too wide or too narrow",
      "metric for forecast uncertainty",
      "crps vs mae"
    ],
    companionTerms: ["quantile-forecasting-pinball", "prediction-interval"],
    relatedTerms: ["conformal-prediction-intervals", "mape-trap-vs-mase-wape", "calibration-curve", "naive-seasonal-naive-baseline"],
    promptRule: "Score probabilistic forecasts with CRPS per horizon, report a skill score against seasonal naive, and pair it with a calibration check.",
    promptAvoid: "point-only error metrics or coverage-only checks for distribution forecasts.",
    demoConfig: {
      archetype: "distribution-drift-lab",
      caption: "Grey bars are realized outcomes. A calibrated forecast scores the CRPS floor of 0.877 (10-unit bins); bias it one bin (1.054), make it too sharp (spread 0.3: 1.017) or too wide (spread 2: 1.042) and it crosses 0.95.",
      metricLabel: "Weekly units: realized outcomes (grey) vs forecast distribution, CRPS in 10-unit bins",
      baselineBins: [1, 4, 12, 22, 24, 20, 11, 5, 1],
      binLabels: ["60–70", "70–80", "80–90", "90–100", "100–110", "110–120", "120–130", "130–140", "140–150"],
      sliders: [
        { id: "meanShift", label: "Forecast bias (bins)", min: -3, max: 3, step: 0.25, defaultValue: 0 },
        { id: "spread", label: "Forecast spread (1 = calibrated)", min: 0.3, max: 2.5, step: 0.1, defaultValue: 1 }
      ],
      toggles: [{ id: "showReference", label: "Show realized outcome distribution", defaultChecked: true }],
      statLabel: "CRPS",
      alertThreshold: 0.95
    }
  },
  {
    slug: "exogenous-regressors-arimax",
    term: "Exogenous Regressors (Promos, Holidays, Price)",
    aka: ["ARIMAX", "dynamic regression", "regression with ARIMA errors", "external demand drivers"],
    domain: "forecasting-time-series",
    short: "Adds known drivers such as promotions, holidays and price so the model stops mistaking them for noise or level.",
    definition: "Dynamic regression models a series as a linear function of exogenous regressors plus an error that follows an ARIMA process, so known drivers explain their share and the ARIMA errors absorb the remaining autocorrelation. Without a promo regressor, a univariate model folds promotion spikes into its level, overstating normal weeks and still missing promo weeks. Every regressor needs known or separately forecast future values across the horizon, and delayed effects such as post-promo dips or pantry loading need their own lagged terms.",
    voiceLineage: {
      primaryVoice: "Rob Hyndman · Dynamic Regression",
      voiceId: "rob-hyndman",
      traditionNote: "Comes from dynamic regression, which keeps the interpretability of regression on known drivers while letting ARIMA errors carry the autocorrelation that ordinary regression assumes away."
    },
    typicalValues: [
      "fable: `ARIMA(units ~ promo + log(price) + holiday)`; statsmodels: `SARIMAX(y, exog=X, order=(1, 0, 1))`, which fits regression with ARMA errors",
      "Prefer regression with ARIMA errors over a literal ARMAX, whose coefficients lose their usual regression meaning",
      "With d = 1 the response and every regressor are differenced together",
      "Add lead and lag dummies (week before, week after) where demand shifts around the event"
    ],
    implementationNotes: [
      "Build a promo calendar table keyed by item and week that includes planned future promos, so regressors exist for the full horizon.",
      "Encode promos as a dummy or discount depth and holidays as dummies aligned to the selling week, with lead and lag terms where demand moves.",
      "Confirm each regressor's future values are known at forecast time; a model that needs next month's weather inherits the weather forecast's error.",
      "Backtest against the univariate model using only regressor values that were available at each forecast origin."
    ],
    antiPatterns: [
      "Training on realized promo flags but forecasting without a future promo calendar, so the regressor is silently zero.",
      "Using realized price or store traffic as a regressor when only a plan or a forecast will exist at prediction time.",
      "Fitting ordinary least squares to weekly sales and trusting its standard errors despite autocorrelated residuals.",
      "Letting promo weeks inflate the baseline level, then forecasting every normal week too high."
    ],
    triggerPhrases: [
      "forecast ignores promotions",
      "add holidays to the forecast",
      "include price in the demand model",
      "forecast misses promo spikes",
      "external factors in a time series model",
      "add the marketing calendar to the forecast"
    ],
    companionTerms: ["calendar-effects-trading-days", "arima-sarima"],
    relatedTerms: ["fourier-terms-multi-seasonality", "data-leakage", "lag-and-rolling-features", "stockout-censored-demand"],
    promptRule: "Model known drivers as regressors with ARIMA errors, supply their future values for the whole horizon and backtest with only information available at each origin.",
    promptAvoid: "univariate models that absorb promotions into the level and regressors with no future values.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Promos every 6 weeks lift sales 40%. A univariate level overstates normal weeks by 5.90% and under-forecasts promo weeks by 23.8%; adding the promo regressor cuts MAE from 10.3 to 4.08.",
      xLabel: "Week",
      yLabel: "Weekly units",
      xRange: [0, 52],
      yRange: [60, 220],
      formulaId: "promo-regressor",
      sliders: [
        { id: "promoLift", label: "Promo lift", min: 0, max: 100, step: 5, defaultValue: 40, unit: "%" },
        { id: "promoEvery", label: "Promo every n weeks", min: 2, max: 13, step: 1, defaultValue: 6, unit: "weeks" },
        { id: "noise", label: "Noise (sd)", min: 0, max: 15, step: 1, defaultValue: 5 }
      ],
      presets: [
        { label: "Frequent deep promos", values: { promoLift: 80, promoEvery: 3 } },
        { label: "Quarterly promo", values: { promoLift: 40, promoEvery: 13 } },
        { label: "No promotions", values: { promoLift: 0 } }
      ],
      readouts: [
        { id: "maeWithout", label: "MAE, univariate level" },
        { id: "maeWith", label: "MAE, with promo regressor" },
        { id: "baselineInflation", label: "Normal weeks overstated by", unit: "%" },
        { id: "promoWeekMiss", label: "Promo weeks under-forecast by", unit: "%" }
      ]
    }
  },
  {
    slug: "fourier-terms-multi-seasonality",
    term: "Fourier Terms for Multiple Seasonalities",
    aka: ["harmonic regression", "Fourier seasonal regressors", "sine-cosine seasonal features", "complex seasonality"],
    domain: "forecasting-time-series",
    short: "Model long or multiple seasonal cycles with a few sine and cosine pairs instead of dozens of seasonal dummies.",
    definition: "Fourier terms represent a seasonal pattern of period m with K pairs of sin(2πkt/m) and cos(2πkt/m), so the regressor count is 2K whatever the period length, and m can be fractional, such as 52.18 weeks in a year. Small K gives a smooth seasonal shape and larger K captures sharp peaks at the cost of more parameters, so K is chosen by AICc or backtest error. Data with several cycles, such as daily data with weekly and annual patterns, get one Fourier set per period, usually combined with ARIMA errors and holiday dummies.",
    voiceLineage: {
      primaryVoice: "Rob Hyndman · Dynamic Regression",
      voiceId: "rob-hyndman",
      traditionNote: "Uses classical harmonic analysis inside dynamic regression, turning seasonality into a few smooth regressors that scale to long, fractional and multiple periods where seasonal ARIMA struggles."
    },
    typicalValues: [
      "K can go up to m/2; choose it per period by minimizing AICc over K = 1, 2, … instead of fixing it",
      "fable: `ARIMA(y ~ PDQ(0, 0, 0) + fourier(period = 'week', K = 3) + fourier(period = 'year', K = 10))`",
      "Annual period of 365.25 days or 52.18 weeks in daily or weekly data",
      "Python: `statsmodels.tsa.deterministic.Fourier(period=52.18, order=10)` inside a `DeterministicProcess`"
    ],
    implementationNotes: [
      "Generate the Fourier columns from a date spine so training and future rows share the same time index and period.",
      "Search K per seasonal period by AICc or backtest error, starting small and stopping when the gain flattens.",
      "Let the Fourier terms carry the season and switch off seasonal ARIMA terms, leaving non-seasonal ARIMA errors for short-run dynamics.",
      "Add holiday dummies on top, because moving holidays are not periodic and Fourier terms cannot represent them."
    ],
    antiPatterns: [
      "Using 51 weekly dummies on two years of history, overfitting and breaking in 53-week years.",
      "Fitting seasonal ARIMA with m = 52 or 365, which is slow and often fails to converge.",
      "Setting a large K by default so the seasonal curve reproduces last year's noise.",
      "Expecting Fourier terms to capture Easter or other moving holidays."
    ],
    triggerPhrases: [
      "weekly and yearly seasonality in daily data",
      "seasonality with 52 weeks",
      "model multiple seasonal patterns",
      "call center volume with daily and weekly cycles",
      "too many seasonal dummy variables",
      "smooth seasonal curve for the model"
    ],
    companionTerms: ["time-series-decomposition", "exogenous-regressors-arimax"],
    relatedTerms: ["arima-sarima", "calendar-effects-trading-days", "lag-and-rolling-features", "mmm-endogeneity-spend-seasonality"],
    promptRule: "Model long or multiple seasonal periods with Fourier terms per period, choose K by AICc, and add holiday dummies for moving events.",
    promptAvoid: "dozens of seasonal dummies and seasonal ARIMA with very long periods.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "A 13-week peak season fitted with K sine-cosine pairs: K = 2 uses 4 regressors instead of 51 dummies and captures 81.1% of the seasonal variance. A short holiday peak gets 40.9% at K = 2 and 89.2% at K = 10.",
      xLabel: "Week of year",
      yLabel: "Seasonal effect (units vs average)",
      xRange: [0, 52],
      yRange: [-40, 60],
      formulaId: "fourier-harmonics",
      sliders: [
        { id: "K", label: "Harmonic pairs K", min: 1, max: 12, step: 1, defaultValue: 2 },
        { id: "duty", label: "Peak season share of the year", min: 0.05, max: 0.5, step: 0.05, defaultValue: 0.25 }
      ],
      presets: [
        { label: "Smooth season, K = 1", values: { K: 1, duty: 0.5 } },
        { label: "Short holiday peak, K = 2", values: { K: 2, duty: 0.1 } },
        { label: "Short holiday peak, K = 10", values: { K: 10, duty: 0.1 } }
      ],
      readouts: [
        { id: "varianceExplained", label: "Seasonal variance captured", unit: "%" },
        { id: "regressors", label: "Fourier regressors (2K)" },
        { id: "dummyRegressors", label: "Seasonal dummies needed instead" },
        { id: "residualRmse", label: "Residual RMSE" }
      ]
    }
  },
  {
    slug: "intermittent-demand-croston",
    term: "Intermittent Demand Forecasting (Croston / SBA)",
    aka: ["Croston's method", "Syntetos-Boylan approximation", "lumpy demand", "TSB method", "slow-moving item forecasting"],
    domain: "forecasting-time-series",
    short: "Forecast items that sell in sporadic bursts by smoothing demand size and interval separately, then taking the ratio.",
    definition: "Intermittent series have many zero periods, so ordinary exponential smoothing decays toward zero after every gap and jumps after every sale. Croston's method smooths the non-zero demand sizes and the intervals between them separately and forecasts the per-period rate as size divided by interval, updating only when demand occurs. That ratio is biased upward, so the Syntetos-Boylan approximation multiplies it by 1 − α/2, and the TSB method instead multiplies size by a demand probability that keeps decaying when an item stops selling.",
    voiceLineage: {
      primaryVoice: "Rob Hyndman · Demand Forecasting",
      voiceId: "rob-hyndman",
      traditionNote: "Comes from spare-parts inventory research that separated how often demand occurs from how large it is, and from later work correcting the bias of the original ratio estimator."
    },
    typicalValues: [
      "Classify with average inter-demand interval ADI and squared coefficient of variation CV² of non-zero sizes: ADI > 1.32 with CV² < 0.49 is intermittent, ADI > 1.32 with CV² ≥ 0.49 is lumpy",
      "Smoothing constants are kept small, commonly 0.05–0.2; the SBA factor is 1 − α/2",
      "statsforecast: `CrostonClassic()`, `CrostonSBA()`, `TSB(alpha_d=0.1, alpha_p=0.1)`, `ADIDA()`, `IMAPA()`",
      "Use RMSSE for mean demand rates and scaled pinball loss for quantiles. Avoid MAPE because actuals can be zero"
    ],
    implementationNotes: [
      "Densify sales to one row per item and period with explicit zeros from a date spine; otherwise the gaps vanish and the interval is understated.",
      "Classify every SKU by ADI and CV² before choosing a method, routing smooth items to ETS and intermittent ones to SBA or TSB.",
      "Treat the output as a demand rate to sum over the replenishment lead time, not as a prediction of which week the sale happens.",
      "Use TSB for items at risk of obsolescence, because Croston keeps forecasting the last rate indefinitely after demand stops.",
      "Set safety stock from a count distribution (negative binomial or compound Poisson) or bootstrapped lead-time demand instead of a normal approximation."
    ],
    antiPatterns: [
      "Averaging only the weeks that had sales and calling it the weekly forecast, which overstates demand by a factor equal to the average interval.",
      "Scoring intermittent forecasts with MAPE after dropping the zero weeks.",
      "Forecasting from a sales table that stores only non-zero rows without densifying the zero weeks.",
      "Setting normal-distribution safety stock on counts that are usually 0 and occasionally 5."
    ],
    triggerPhrases: [
      "most weeks we sell zero",
      "forecast for slow moving parts",
      "spare parts demand forecast",
      "sporadic customer orders",
      "forecast keeps dropping to zero",
      "how to forecast items that rarely sell"
    ],
    companionTerms: ["mape-trap-vs-mase-wape", "date-spine-gap-filling"],
    relatedTerms: ["stockout-censored-demand", "quantile-forecasting-pinball", "exponential-smoothing-ets", "cold-start-new-product-forecast"],
    promptRule: "Densify zero periods, classify items by ADI and CV², and forecast intermittent ones with SBA or TSB as a rate over the lead time.",
    promptAvoid: "averaging only non-zero periods and MAPE on zero-heavy series.",
    demoConfig: {
      archetype: "distribution-drift-lab",
      caption: "52 weeks of one spare part: 33 zero weeks and 40 units in total, a true rate of 0.77 a week. Drop the zero weeks and the average becomes 2.11, a 2.7× overstatement, and the mean-shift alert fires.",
      metricLabel: "Units sold per week, one spare part over 52 weeks",
      baselineBins: [33, 8, 5, 3, 2, 1],
      binLabels: ["0", "1", "2", "3", "4", "5"],
      sliders: [
        { id: "truncateBelow", label: "Drop zero weeks (1 = non-zero only)", min: 0, max: 1, step: 1, defaultValue: 0 },
        { id: "tailInflate", label: "Lumpier order sizes", min: 0, max: 2, step: 0.1, defaultValue: 0 }
      ],
      toggles: [{ id: "showReference", label: "Show all 52 weeks", defaultChecked: true }],
      statLabel: "Mean Shift %",
      alertThreshold: 25
    }
  },
  {
    slug: "direct-vs-recursive-multi-step",
    term: "Direct vs. Recursive Multi-Step Forecasting",
    aka: ["recursive forecasting", "iterated multi-step forecasting", "direct multi-horizon models", "MIMO forecasting", "DirRec strategy"],
    domain: "forecasting-time-series",
    short: "Recursive feeds one-step predictions back in; direct fits a model per horizon; multi-output predicts all steps at once.",
    definition: "A model trained to predict the next period can reach horizon h in two basic ways. The recursive (iterated) strategy trains one model on next-period targets and feeds its own predictions back in as lag features, so errors and any misspecification compound with the horizon. The direct strategy trains a separate model for each horizon on targets shifted h steps ahead, which avoids the feedback loop but multiplies training cost, leaves fewer rows at long horizons and can give jagged paths because each step is modelled independently. Multi-output (MIMO) models and hybrids such as DirRec sit between the two, predicting the whole horizon vector jointly or chaining direct models.",
    voiceLineage: {
      primaryVoice: "Rob Hyndman · Forecasting Principles",
      voiceId: "rob-hyndman",
      traditionNote: "Comes from research on multi-step-ahead strategies that compared iterating a one-step model with fitting horizon-specific models, later extended with multi-output and hybrid schemes for machine-learning forecasters."
    },
    typicalValues: [
      "Recursive is the default in most ML forecasting libraries; mlforecast switches to direct with `fit(df, max_horizon=h)`, or `horizons=[7, 14]` for selected steps only",
      "A direct model for horizon h may only use lags of at least h, because nothing later is known at the forecast origin",
      "Direct cost grows with the horizon: a 13-week horizon means 13 models, and the model for step h loses h rows of training data per series",
      "sktime: `make_reduction(regressor, strategy='recursive')`, with `'direct'`, `'multioutput'` and `'dirrec'` as the alternatives"
    ],
    implementationNotes: [
      "Backtest each strategy on rolling origins and report accuracy per horizon step, since recursive often wins the first steps and direct the later ones.",
      "For direct models, rebuild the feature table per horizon so the target is y(t+h) and every lag is at least h; a lag-1 feature in a 4-step model is leakage.",
      "For recursive models with exogenous drivers (price, promotion, calendar), supply planned future values or forecast them; never let the loop read actuals from the test period.",
      "If planners consume the whole curve, use a multi-output model or smooth the direct-strategy path so adjacent weeks do not jump against each other."
    ],
    antiPatterns: [
      "Scoring a recursive model with true lags fed in at every test step and reporting that one-step error as 13-week accuracy.",
      "Training a direct 8-week-ahead model with lag-1 to lag-7 features that will not exist at the forecast origin.",
      "Choosing direct for a 52-step horizon on two years of history, leaving the long-horizon models with almost no training rows.",
      "Averaging error over the whole horizon and hiding that the recursive model drifts badly after week 6."
    ],
    triggerPhrases: [
      "forecast 13 weeks out with xgboost",
      "accuracy falls apart further out",
      "one model per horizon or one model",
      "how do i predict multiple steps ahead",
      "feeding predictions back into the model",
      "lightgbm multi step forecast"
    ],
    companionTerms: ["lag-and-rolling-features", "walk-forward-validation"],
    relatedTerms: ["data-leakage", "global-vs-local-forecast-models", "prediction-interval", "arima-sarima"],
    promptRule: "Choose recursive, direct or multi-output by backtesting accuracy per horizon step, and build direct models only from features known h steps before the target.",
    promptAvoid: "one-step test errors reported as multi-step accuracy and short lags inside long-horizon direct models.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Three multi-step strategies scored on four axes. Equal weights favor recursive; weight only long-horizon accuracy and direct leads, weight only path smoothness and multi-output leads.",
      axes: ["Long-horizon accuracy", "Low training and ops cost", "Smooth path across horizons", "Works on short histories"],
      options: [
        {
          id: "recursive",
          label: "Recursive (one model, iterated)",
          scores: [40, 95, 75, 85],
          bestFor: "Short horizons and limited history, where one cheap model trained on every row is enough",
          avoidWhen: "The horizon is long and small biases would compound step after step"
        },
        {
          id: "direct",
          label: "Direct (one model per step)",
          scores: [85, 25, 35, 45],
          bestFor: "Long horizons with plenty of history and compute for one model per step",
          avoidWhen: "History is short, the horizon has dozens of steps, or planners need a smooth week-to-week curve"
        },
        {
          id: "mimo",
          label: "Multi-output (whole horizon at once)",
          scores: [80, 70, 90, 40],
          bestFor: "Planning curves where adjacent horizons must move together without compounding",
          avoidWhen: "Series are short or few, so a model that predicts a whole vector cannot be trained reliably"
        }
      ],
      presets: [
        {
          id: "short-horizon",
          label: "1–4 week horizon, two years of history",
          recommendedOptionId: "recursive",
          rationale: "With few steps there is little room for errors to compound, and one model keeps training and monitoring cheap."
        },
        {
          id: "long-horizon",
          label: "26-week horizon, long rich history",
          recommendedOptionId: "direct",
          rationale: "Compounding dominates at long horizons, and a long history leaves enough rows to train a separate model per step."
        },
        {
          id: "smooth-plan",
          label: "Planners consume the full 13-week curve",
          recommendedOptionId: "mimo",
          rationale: "Predicting the horizon jointly avoids compounding and the jagged jumps of independently trained direct models."
        }
      ]
    }
  },
  {
    slug: "global-vs-local-forecast-models",
    term: "Global vs. Local Time-Series Models",
    aka: ["global forecasting model", "cross-learning", "one model for all series", "local per-series models", "pooled time-series regression"],
    domain: "forecasting-time-series",
    short: "Fit one model per series (local) or one model across thousands of series (global) that learns shared patterns.",
    definition: "Local models such as ETS or ARIMA estimate separate parameters for every series, so they capture each series' own dynamics but learn nothing from related series and struggle on short or new histories. Global models fit one function across many series, typically gradient-boosted trees or neural networks on lag, calendar and item-attribute features, so sparse series borrow strength from dense ones and new items can be forecast from their first week. Global models need per-series scaling and features that let them specialize, otherwise they average away distinctive behaviour, which is why an ensemble of global and local forecasts is a common robust default.",
    voiceLineage: {
      primaryVoice: "Rob Hyndman · Forecasting Principles",
      secondaryVoice: "Andrew Ng · Machine Learning Practice",
      voiceId: "rob-hyndman",
      traditionNote: "Joins the statistical habit of giving each series its own model with the machine-learning practice of training one model on many examples, a pairing that large retail forecasting competitions made mainstream."
    },
    typicalValues: [
      "Scale each series before pooling (divide by its mean or recent 52-week level, or model log1p units) so the biggest SKUs do not dominate the loss",
      "Give the global model series identifiers or static attributes (category, brand, store format) so it can specialize",
      "Global: one `MLForecast(models=[LGBMRegressor()], freq='W', lags=[1, 52])` fitted over every `unique_id`; local: `StatsForecast(models=[AutoETS(season_length=52)], freq='W')`, which fits each series separately",
      "Local seasonal models want at least two full seasonal cycles of history per series"
    ],
    implementationNotes: [
      "Backtest local models, a pooled global model and their simple average on the same rolling origins, and compare MASE by segment: new, intermittent and mature series.",
      "Scale targets per series before training the global model, invert the scaling after prediction, and add the scale as a feature when level matters.",
      "Split very different populations, for example wholesale and retail channels, into separate global models when one model underfits both.",
      "Keep a local fallback for long, distinctive series whose backtest error is worse under the global model."
    ],
    antiPatterns: [
      "Training a global model on raw units so the five biggest SKUs drive the loss and the long tail gets a near-constant forecast.",
      "Fitting 50,000 AutoARIMA models to series with eight weeks of history and trusting the parameters.",
      "Splitting pooled rows randomly into train and test, so the model learns from the future of related series.",
      "Assuming the global model wins everywhere without checking error on mature, highly distinctive series."
    ],
    triggerPhrases: [
      "one model for all skus or one per sku",
      "we have 50,000 series to forecast",
      "can lightgbm replace arima for all products",
      "too many forecasting models to maintain",
      "learn across stores and products",
      "our short series forecast badly"
    ],
    companionTerms: ["lag-and-rolling-features", "cold-start-new-product-forecast"],
    relatedTerms: ["exponential-smoothing-ets", "hierarchical-reconciliation", "mape-trap-vs-mase-wape", "direct-vs-recursive-multi-step"],
    promptRule: "Benchmark a scaled global model, per-series local models and their ensemble on rolling origins, and report error by segment such as new, intermittent and mature series.",
    promptAvoid: "unscaled pooled training and per-series models fitted to a few weeks of history.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Local, global and ensemble approaches for a large SKU catalog. Equal weights favor the global model; weight only explainability and local leads, weight only robust accuracy and the ensemble leads.",
      axes: ["Short and new series", "Explainability per series", "Low ops cost at 50k series", "Robust accuracy"],
      options: [
        {
          id: "local",
          label: "Local (ETS or ARIMA per series)",
          scores: [20, 90, 30, 60],
          bestFor: "A modest number of long, distinctive series that planners review one by one",
          avoidWhen: "Most series are short, sparse or new, or there are tens of thousands to fit and monitor"
        },
        {
          id: "global",
          label: "Global (one pooled ML model)",
          scores: [85, 40, 85, 75],
          bestFor: "Large catalogs with many short or related series that can borrow strength from each other",
          avoidWhen: "A few series behave unlike the rest and must be explained parameter by parameter"
        },
        {
          id: "ensemble",
          label: "Ensemble (global + local average)",
          scores: [75, 60, 45, 85],
          bestFor: "Accuracy-critical forecasts where the team can run and monitor both pipelines",
          avoidWhen: "Operational capacity is thin and two pipelines would double the failure points"
        }
      ],
      presets: [
        {
          id: "big-catalog",
          label: "50k SKUs, many short histories",
          recommendedOptionId: "global",
          rationale: "Pooling lets short and new series learn from thousands of related ones, and one model is far easier to retrain and monitor."
        },
        {
          id: "few-long",
          label: "A few long, distinctive series",
          recommendedOptionId: "local",
          rationale: "Each series has enough history to estimate its own dynamics, and planners can read the fitted level, trend and season."
        },
        {
          id: "accuracy-critical",
          label: "Accuracy-critical, team can run both",
          recommendedOptionId: "ensemble",
          rationale: "Averaging global and local forecasts hedges each approach's blind spots and is a robust default when both are maintained."
        }
      ]
    }
  },
  {
    slug: "lag-and-rolling-features",
    term: "Lag, Rolling & Expanding Window Features",
    aka: ["lag features", "rolling window features", "expanding mean feature", "autoregressive features", "shifted window aggregates"],
    domain: "forecasting-time-series",
    short: "Turn past values into model inputs (lags, rolling and expanding stats), shifted so they use only data known at the origin.",
    definition: "Machine-learning forecasters see time only through features, so the target's history becomes columns: lags such as y at t−1, t−7 and t−52, rolling statistics over a fixed trailing window, and expanding statistics over all history to date. Every such feature must be computed per series and shifted so it uses only values available at the forecast origin, which for an h-step direct model means lags of at least h. A rolling mean whose window includes the current row leaks the target into its own predictor and produces backtests that look far better than production.",
    voiceLineage: {
      primaryVoice: "Rob Hyndman · ML for Time Series",
      voiceId: "rob-hyndman",
      traditionNote: "Translates autoregressive modelling into tabular machine learning, where past values of a series become engineered columns that gradient-boosted trees and neural networks can learn from."
    },
    typicalValues: [
      "Weekly retail, one-step model: lags 1–4 and 52 plus rolling means over 4, 13 and 52 weeks; for an h-step direct model, start every lag and window at h",
      "Leak-free SQL frame: `ROWS BETWEEN 7 PRECEDING AND 1 PRECEDING`, never `AND CURRENT ROW`",
      "mlforecast: `lag_transforms={1: [ExpandingMean()], 7: [RollingMean(window_size=28)]}`, where each key is the lag applied before the window",
      "pandas: `df.groupby('sku')['units'].transform(lambda s: s.shift(1).rolling(7).mean())`"
    ],
    implementationNotes: [
      "Densify to one row per series and period with a date spine before computing windows, so ROWS frames count periods rather than only the days with sales.",
      "Always PARTITION BY the series key (or `groupby('sku')`) and shift before rolling; assert that the first row of every series is NULL for each lag feature.",
      "For an h-step direct model, build features from lag h onward; for recursive models, recompute the features from predictions at each step.",
      "Add a test that recomputes one feature by hand for a sample row at the forecast origin and fails if it reads the target period."
    ],
    antiPatterns: [
      "Using `rolling(7).mean()` without `shift(1)`, so the feature contains the value it is meant to predict.",
      "Computing lags over the whole table without partitioning by SKU, so the first row of one series inherits the last value of another.",
      "Feeding lag-1 features to a model that forecasts four weeks ahead, when last week is unknown at the forecast origin.",
      "Filling warm-up NULLs with zeros, which teaches the model that new series start with zero demand."
    ],
    triggerPhrases: [
      "add rolling averages as features",
      "lag features for xgboost",
      "backtest looks too good to be true",
      "model works in testing but not in production",
      "moving average feature for the demand model",
      "how many lags should i use"
    ],
    companionTerms: ["data-leakage", "direct-vs-recursive-multi-step"],
    relatedTerms: ["window-function-framing", "date-spine-gap-filling", "walk-forward-validation", "global-vs-local-forecast-models"],
    promptRule: "Compute lag, rolling and expanding features per series on a densified calendar, shifted by at least the forecast horizon so no feature reads the target period.",
    promptAvoid: "rolling windows that include the current row and lags computed across series.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Two SKUs, four days each. Without PARTITION BY, B-200's first lag inherits A-100's 21; a frame ending at CURRENT ROW puts every target in its own feature; the shifted version leaves honest NULL warm-up rows.",
      leftTable: {
        name: "daily_sales",
        columns: ["sku", "sale_date", "units"],
        rows: [
          ["A-100", "2026-03-02", 12],
          ["A-100", "2026-03-03", 16],
          ["A-100", "2026-03-04", 9],
          ["A-100", "2026-03-05", 21],
          ["B-200", "2026-03-02", 40],
          ["B-200", "2026-03-03", 34],
          ["B-200", "2026-03-04", 44],
          ["B-200", "2026-03-05", 38]
        ]
      },
      modes: [
        {
          id: "no-partition",
          label: "Lag without PARTITION BY",
          sqlSnippet: "SELECT sku, sale_date, units,\n  LAG(units) OVER (ORDER BY sku, sale_date) AS units_lag1\nFROM daily_sales ORDER BY sku, sale_date;",
          outputColumns: ["sku", "sale_date", "units", "units_lag1"],
          outputRows: [
            ["A-100", "2026-03-02", 12, "NULL"],
            ["A-100", "2026-03-03", 16, 12],
            ["A-100", "2026-03-04", 9, 16],
            ["A-100", "2026-03-05", 21, 9],
            ["B-200", "2026-03-02", 40, 21],
            ["B-200", "2026-03-03", 34, 40],
            ["B-200", "2026-03-04", 44, 34],
            ["B-200", "2026-03-05", 38, 44]
          ],
          status: "error",
          metricReadout: { label: "Rows lagging another SKU", value: "1 of 8", delta: "B-200 on 2026-03-02 gets A-100's 21" },
          highlightRows: [4]
        },
        {
          id: "includes-current",
          label: "Rolling mean includes today",
          sqlSnippet: "SELECT sku, sale_date, units,\n  ROUND(AVG(units) OVER (PARTITION BY sku ORDER BY sale_date\n    ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 2) AS roll3_mean\nFROM daily_sales ORDER BY sku, sale_date;",
          outputColumns: ["sku", "sale_date", "units", "roll3_mean"],
          outputRows: [
            ["A-100", "2026-03-02", 12, 12],
            ["A-100", "2026-03-03", 16, 14],
            ["A-100", "2026-03-04", 9, 12.33],
            ["A-100", "2026-03-05", 21, 15.33],
            ["B-200", "2026-03-02", 40, 40],
            ["B-200", "2026-03-03", 34, 37],
            ["B-200", "2026-03-04", 44, 39.33],
            ["B-200", "2026-03-05", 38, 38.67]
          ],
          status: "error",
          metricReadout: { label: "Rows whose feature contains the target", value: "8 of 8", delta: "every window ends on the row being predicted" },
          highlightRows: [0, 1, 2, 3, 4, 5, 6, 7]
        },
        {
          id: "shifted",
          label: "Partitioned and shifted",
          sqlSnippet: "SELECT sku, sale_date, units,\n  LAG(units, 1) OVER (PARTITION BY sku ORDER BY sale_date) AS lag_1,\n  ROUND(AVG(units) OVER (PARTITION BY sku ORDER BY sale_date\n    ROWS BETWEEN 2 PRECEDING AND 1 PRECEDING), 2) AS roll2_prior,\n  ROUND(AVG(units) OVER (PARTITION BY sku ORDER BY sale_date\n    ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING), 2) AS expanding_prior\nFROM daily_sales ORDER BY sku, sale_date;",
          outputColumns: ["sku", "sale_date", "units", "lag_1", "roll2_prior", "expanding_prior"],
          outputRows: [
            ["A-100", "2026-03-02", 12, "NULL", "NULL", "NULL"],
            ["A-100", "2026-03-03", 16, 12, 12, 12],
            ["A-100", "2026-03-04", 9, 16, 14, 14],
            ["A-100", "2026-03-05", 21, 9, 12.5, 12.33],
            ["B-200", "2026-03-02", 40, "NULL", "NULL", "NULL"],
            ["B-200", "2026-03-03", 34, 40, 40, 40],
            ["B-200", "2026-03-04", 44, 34, 37, 37],
            ["B-200", "2026-03-05", 38, 44, 39, 39.33]
          ],
          status: "ok",
          metricReadout: { label: "Leak-free warm-up rows", value: "2 NULL rows", delta: "first day of each SKU, left NULL rather than zero" },
          highlightRows: [0, 4]
        }
      ]
    }
  },
  {
    slug: "forecast-bias-tracking-signal",
    term: "Systematic Forecast Bias & Tracking Signal",
    aka: ["tracking signal", "forecast bias", "cumulative forecast error", "mean forecast error", "running sum of errors"],
    domain: "forecasting-time-series",
    short: "Bias is forecast error that keeps the same sign; the tracking signal, cumulative error over MAD, flags it.",
    definition: "Forecast bias is a persistent tendency to over- or under-forecast, measured by the signed mean error, which absolute metrics such as MAE and MAPE cannot show. The tracking signal divides the running sum of errors by the mean absolute deviation, so it stays near zero for an unbiased forecast and climbs steadily when errors share a sign; crossing a control limit such as ±4 triggers a review. Bias matters more than its size suggests because it compounds through safety stock, replenishment and financial plans, and a small persistent bias is invisible on an accuracy dashboard.",
    voiceLineage: {
      primaryVoice: "Rob Hyndman · Forecast Diagnostics",
      voiceId: "rob-hyndman",
      traditionNote: "Comes from inventory-control practice that borrowed control-chart logic to monitor forecasts, treating a run of same-signed errors as evidence that the forecasting process has drifted."
    },
    typicalValues: [
      "Tracking signal = Σ(actual − forecast) / MAD; control limits are commonly set between ±4 and ±6",
      "For unbiased normal errors, MAD ≈ 0.8σ",
      "Report signed bias, for example Σ(forecast − actual) / Σ actual, next to WAPE or MASE, with the sign convention stated",
      "A smoothed tracking signal (exponentially weighted errors over a smoothed MAD) lets old errors fade instead of accumulating forever"
    ],
    implementationNotes: [
      "Store signed error per series and period in the forecast-accuracy table, with the sign convention (actual − forecast) documented next to the column.",
      "Track a smoothed tracking signal per SKU and alert when it stays beyond the limit for two consecutive periods, skipping the first few periods of a new series.",
      "Break bias out by planner override, promotion flag and lead-time bucket to find where it enters the process.",
      "Fix the source (model, override habit or stockout-censored history) instead of adding a manual offset that hides the next drift."
    ],
    antiPatterns: [
      "Reporting only MAPE or MAE, so a forecast that is always 8% high looks as good as one that misses both ways.",
      "Netting over- and under-forecasts across SKUs and declaring the portfolio unbiased.",
      "Letting the cumulative sum run for years, so one old disaster keeps the signal tripped.",
      "Acting on a trip three periods into a new item, when early tracking signals swing widely by construction."
    ],
    triggerPhrases: [
      "we always over forecast",
      "the forecast is consistently too low",
      "is our forecast biased",
      "planners keep padding the numbers",
      "errors keep going the same direction",
      "how do we monitor forecast drift"
    ],
    companionTerms: ["mape-trap-vs-mase-wape", "forecast-value-added-fva"],
    relatedTerms: ["residual-diagnostics-ljung-box", "stockout-censored-demand", "structural-breaks-regime-shift", "changepoint-detection"],
    promptRule: "Report signed bias next to an absolute error metric and monitor a smoothed tracking signal per series against explicit control limits.",
    promptAvoid: "absolute-only accuracy reporting and portfolio bias that nets out opposite errors.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "A 5-unit under-forecast hidden in noise of σ 15: the expected tracking signal crosses +4 after 11 periods. Set the bias to 0 and this run still breaches at period 5, an early false alarm typical of short histories.",
      xLabel: "Period",
      yLabel: "Tracking signal (cumulative error / MAD)",
      xRange: [0, 52],
      yRange: [-12, 24],
      formulaId: "tracking-signal",
      sliders: [
        { id: "bias", label: "Mean error, actual − forecast", min: -10, max: 10, step: 1, defaultValue: 5, unit: "units" },
        { id: "sigma", label: "Error noise (sd)", min: 5, max: 30, step: 1, defaultValue: 15, unit: "units" },
        { id: "limit", label: "Control limit (±)", min: 3, max: 6, step: 0.5, defaultValue: 4 }
      ],
      presets: [
        { label: "Unbiased forecast", values: { bias: 0, sigma: 15, limit: 4 } },
        { label: "Under-forecasting by 10", values: { bias: 10, sigma: 15, limit: 4 } },
        { label: "Noisy item (σ 30)", values: { bias: 5, sigma: 30, limit: 4 } },
        { label: "Wider limit ±6", values: { bias: 5, sigma: 15, limit: 6 } }
      ],
      readouts: [
        { id: "periodsToTrip", label: "Expected periods to trip", unit: "periods" },
        { id: "tsAtEnd", label: "Expected signal at period 52" },
        { id: "mad", label: "MAD", unit: "units" },
        { id: "realizedTrip", label: "First breach in this run (period)" }
      ]
    }
  },
  {
    slug: "residual-diagnostics-ljung-box",
    term: "Residual Diagnostics & White Noise (Ljung-Box)",
    aka: ["Ljung-Box test", "portmanteau test", "white noise residuals", "residual autocorrelation check", "Box-Pierce test"],
    domain: "forecasting-time-series",
    short: "Good residuals are uncorrelated with zero mean; Ljung-Box tests the first h residual autocorrelations jointly.",
    definition: "Residuals are what the model failed to explain, so any structure left in them is information the model did not use. The essential properties are no autocorrelation and a zero mean, while constant variance and approximate normality matter for the usual prediction intervals rather than for the point forecasts. The Ljung-Box test checks the first h residual autocorrelations jointly against white noise, comparing Q* = T(T+2) Σ r_k² / (T − k) with a χ² distribution on h − K degrees of freedom, where K is the number of estimated ARMA parameters.",
    voiceLineage: {
      primaryVoice: "Rob Hyndman · Forecast Diagnostics",
      voiceId: "rob-hyndman",
      traditionNote: "Comes from the Box-Jenkins model-checking stage, which judges a fitted model by whether its residuals look like white noise before its forecasts are trusted."
    },
    typicalValues: [
      "Lag h = 10 for non-seasonal data and h = 2m for seasonal data (m = seasonal period), capped at T/5",
      "fable: `augment(fit) |> features(.innov, ljung_box, lag = 24, dof = 2)` for monthly data and a model with two ARMA parameters",
      "statsmodels: `acorr_ljungbox(resid, lags=[10], model_df=p + q)`; p > 0.05 means no evidence of remaining autocorrelation",
      "The residual mean should be near zero relative to its standard error; a clearly non-zero mean is a bias to model or remove"
    ],
    implementationNotes: [
      "Plot residuals over time, their ACF and their histogram together (`gg_tsresiduals(fit)` in feasts) before reading any p-value.",
      "Test innovation residuals on the transformed scale when the model uses a Box-Cox or log transform.",
      "When Ljung-Box rejects, look at which lags spike: a spike at the seasonal lag calls for seasonal terms, one at lag 1 for more AR or MA order.",
      "When residual variance grows with the level or the tails are heavy, keep the point forecasts but build intervals from bootstrapped residuals or after a transformation."
    ],
    antiPatterns: [
      "Running Ljung-Box with dof = 0 on a fitted ARIMA model, which overstates the degrees of freedom and makes the test too lenient.",
      "Treating a non-significant Ljung-Box result as proof the model is good while the residual mean is clearly non-zero.",
      "Testing at lag 100 on 120 observations, far beyond the T/5 cap, where the test's size and power are poor.",
      "Rejecting a model because residuals fail a normality test, when only the interval method depends on normality."
    ],
    triggerPhrases: [
      "is my model good enough",
      "check the forecast residuals",
      "ljung box p value",
      "is there pattern left in the errors",
      "are the residuals white noise",
      "how do i validate an arima model"
    ],
    companionTerms: ["autocorrelation-acf-pacf", "arima-sarima"],
    relatedTerms: ["prediction-interval", "forecast-bias-tracking-signal", "box-cox-variance-stabilization", "exponential-smoothing-ets"],
    promptRule: "Check residuals with Ljung-Box at lag 10 or 2m (capped at T/5) with dof set to the model's ARMA parameters, and separately check their mean, variance and distribution.",
    promptAvoid: "dof = 0 on fitted ARMA models and a passed test read as proof the model is adequate.",
    demoConfig: {
      archetype: "distribution-drift-lab",
      caption: "Residuals vs a zero-mean reference; KS is the largest gap between their CDFs. A half-bin bias gives 0.140 and an alert, spread 1.5 gives 0.110. Ljung-Box tests autocorrelation across lags, which this panel does not.",
      metricLabel: "Share of one-step residuals by size (actual − fitted, units)",
      baselineBins: [1, 4, 11, 20, 28, 20, 11, 4, 1],
      binLabels: ["−40", "−30", "−20", "−10", "0", "+10", "+20", "+30", "+40"],
      sliders: [
        { id: "meanShift", label: "Bias (bins; 1 bin = 10 units)", min: -2, max: 2, step: 0.25, defaultValue: 0 },
        { id: "tailInflate", label: "Large positive residuals (unmodelled spikes)", min: 0, max: 2, step: 0.1, defaultValue: 0 },
        { id: "spread", label: "Residual spread (1 = reference)", min: 0.5, max: 2, step: 0.1, defaultValue: 1 }
      ],
      toggles: [{ id: "showReference", label: "Show zero-mean reference", defaultChecked: true }],
      statLabel: "KS",
      alertThreshold: 0.1
    }
  },
  {
    slug: "structural-breaks-regime-shift",
    term: "Structural Breaks & Regime Shifts",
    aka: ["regime change", "structural break test", "Chow test", "Bai-Perron breakpoints", "break dummy"],
    domain: "forecasting-time-series",
    short: "A lasting change in level, trend or season makes pre-break history misleading unless you model it or drop it.",
    definition: "A structural break is a point after which the process generating the data changes for good: a step in level, a new trend slope, a different seasonal shape or a change in volatility, caused by events such as a price change, a channel launch or a competitor exit. Models that weight all history equally keep forecasting a blend of the old and new regimes, and the error persists until the old data age out of the training window. The fixes are to shorten or reweight the window, add a step or trend-change dummy at a known date, or detect the break statistically and model each regime explicitly.",
    voiceLineage: {
      primaryVoice: "Rob Hyndman · Forecasting Principles",
      voiceId: "rob-hyndman",
      traditionNote: "Draws on econometric tests for parameter stability and on the forecasting view that a model is only as reliable as the stability of the process behind its training data."
    },
    typicalValues: [
      "Known break date: add a step dummy `as.integer(t >= break_week)` or a piecewise trend, for example `TSLM(y ~ trend(knots = ...) + season())` in fable",
      "Unknown date: `strucchange::breakpoints(y ~ 1)` for Bai-Perron multiple breaks, or a Chow test at a candidate date",
      "Keep full history plus a step dummy when seasonality must still be estimated; a 12-week post-break window cannot carry an annual season"
    ],
    implementationNotes: [
      "Log known business events (price changes, store openings, channel launches, range resets) in a calendar table and join them as candidate break dates.",
      "Plot rolling-origin errors over time; a sustained run of same-signed errors starting on one date is the signature of a break, not noise.",
      "When the break date is known, add a step or slope dummy and keep the full history so seasonality is still estimated from several years.",
      "When the old regime is irrelevant and seasonality is weak, shorten the window and confirm in a backtest that variance rises less than bias falls.",
      "Re-estimate interval widths too, since residual variance from the old regime misstates uncertainty after a volatility break."
    ],
    antiPatterns: [
      "Training on five years of history through a channel change and treating the persistent over-forecast as noise.",
      "Treating a single promotion spike as a regime change and refitting the model around it.",
      "Cutting history to the 12 weeks since the break and losing the annual seasonal pattern entirely.",
      "Adding a break dummy at a guessed date without checking the residuals around it."
    ],
    triggerPhrases: [
      "forecast keeps overshooting since the price change",
      "things changed after the reorg",
      "should we throw away old data",
      "the model is stuck on last year's level",
      "demand shifted permanently",
      "is this a new normal"
    ],
    companionTerms: ["changepoint-detection", "expanding-vs-sliding-window"],
    relatedTerms: ["stationarity-differencing", "exogenous-regressors-arimax", "concept-drift", "forecast-bias-tracking-signal"],
    promptRule: "Check for structural breaks before fitting, and handle a confirmed one with a step or slope dummy or a shorter window chosen by backtest.",
    promptAvoid: "persistent post-break error treated as noise and seasonality-bearing history discarded without a test.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "A −30% level shift at week 80. Training on all 104 weeks leaves 76.0% of the window in the old regime and the forecast 32.6% too high; a 24-week window cuts that to 1.68%, a break dummy to 1.60%.",
      xLabel: "Week",
      yLabel: "Weekly units (index)",
      xRange: [0, 104],
      yRange: [40, 130],
      formulaId: "level-shift-window",
      sliders: [
        { id: "breakSize", label: "Level shift at the break", min: -50, max: 30, step: 5, defaultValue: -30, unit: "%" },
        { id: "breakWeek", label: "Break week", min: 52, max: 96, step: 4, defaultValue: 80 },
        { id: "window", label: "Training window", min: 8, max: 104, step: 4, defaultValue: 104, unit: "weeks" },
        { id: "breakDummy", label: "Break dummy (0 = off, 1 = on)", min: 0, max: 1, step: 1, defaultValue: 0 }
      ],
      presets: [
        { label: "52-week window", values: { breakSize: -30, breakWeek: 80, window: 52, breakDummy: 0 } },
        { label: "24-week window", values: { breakSize: -30, breakWeek: 80, window: 24, breakDummy: 0 } },
        { label: "Full history + break dummy", values: { breakSize: -30, breakWeek: 80, window: 104, breakDummy: 1 } }
      ],
      readouts: [
        { id: "forecastErrorPct", label: "Forecast error vs new level", unit: "%" },
        { id: "postBreakWeeks", label: "Weeks since the break", unit: "weeks" },
        { id: "staleShare", label: "Window from the old regime", unit: "%" }
      ]
    }
  },
  {
    slug: "changepoint-detection",
    term: "Changepoint Detection",
    aka: ["PELT", "binary segmentation", "CUSUM chart", "Bayesian online changepoint detection", "online change detection"],
    domain: "forecasting-time-series",
    short: "Algorithms that locate when a series' mean, variance or trend changed, offline over history or online as data arrive.",
    definition: "Changepoint detection finds the times at which the statistical properties of a series change. Offline methods such as PELT and binary segmentation search a full history for the segmentation that minimizes a fit cost plus a penalty per changepoint, so the penalty, for example BIC or MBIC, decides how many changes are reported. Online methods such as CUSUM and Bayesian online changepoint detection update with each new point and trade detection delay against the false-alarm rate, summarized by the in-control average run length ARL₀.",
    voiceLineage: {
      primaryVoice: "Rob Hyndman · Time Series",
      voiceId: "rob-hyndman",
      traditionNote: "Descends from industrial quality control, where cumulative-sum charts flagged drifting processes, and from statistical segmentation methods that fit piecewise models with a penalty on the number of changes."
    },
    typicalValues: [
      "CUSUM reference value k = half the shift worth detecting (in σ units) and threshold h about 4–5; a one-sided chart with k = 0.5 and h = 5 has an ARL₀ of roughly 900–950 periods",
      "Python ruptures: `rpt.Pelt(model='l2', min_size=4).fit(signal).predict(pen=penalty)`; R: `changepoint::cpt.mean(x, method = 'PELT', penalty = 'MBIC')`",
      "Set a minimum segment length (for example 4–8 periods) so one outlier cannot become its own segment"
    ],
    implementationNotes: [
      "Detect on deseasonalized data or model residuals (for example the STL remainder); otherwise every seasonal peak looks like a change.",
      "Choose the penalty on labelled history: replay known past events and pick the penalty that recovers them without extra changepoints.",
      "For monitoring, run a two-sided CUSUM on standardized residuals, reset it after each alarm, and route alarms to a person before refitting.",
      "Store detected changepoints with date, size and direction in a table so forecast models can use them as step dummies."
    ],
    antiPatterns: [
      "Running PELT on raw seasonal sales and reporting every Q4 peak as a changepoint.",
      "Lowering the penalty until the method finds the change a stakeholder expects.",
      "Tuning CUSUM for fast detection and ignoring that ARL₀ fell to a false alarm every few months.",
      "Presenting detected changepoints as causal explanations without checking what happened on those dates."
    ],
    triggerPhrases: [
      "when did the trend change",
      "detect a shift in the metric automatically",
      "find the date demand changed",
      "alert me when the level changes",
      "split the series into regimes",
      "was there a break in the data"
    ],
    companionTerms: ["structural-breaks-regime-shift", "anomaly-detection-time-series"],
    relatedTerms: ["time-series-decomposition", "sequential-testing-always-valid", "forecast-bias-tracking-signal", "volume-anomaly-detection"],
    promptRule: "Detect changepoints on deseasonalized residuals with a penalty or threshold tuned on known past events, and report detection delay together with the false-alarm rate.",
    promptAvoid: "changepoint searches on raw seasonal data and penalties tuned to find an expected answer.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "One-sided CUSUM on a series whose mean rises 1σ at t = 50. With k 0.5 and h 5 the expected delay is 10 periods and ARL₀ is 938. Drop h to 3: ARL₀ falls to 119 and this run alarms at t = 43, before the change.",
      xLabel: "Period t",
      yLabel: "CUSUM statistic",
      xRange: [0, 100],
      yRange: [0, 35],
      formulaId: "cusum-detector",
      sliders: [
        { id: "shift", label: "Mean shift at t = 50 (σ)", min: 0, max: 3, step: 0.25, defaultValue: 1 },
        { id: "k", label: "Reference value k (σ)", min: 0.25, max: 1.5, step: 0.25, defaultValue: 0.5 },
        { id: "h", label: "Decision threshold h", min: 2, max: 10, step: 0.5, defaultValue: 5 }
      ],
      presets: [
        { label: "No change (in control)", values: { shift: 0, k: 0.5, h: 5 } },
        { label: "Tight threshold h = 3", values: { shift: 1, k: 0.5, h: 3 } },
        { label: "Large 2σ shift", values: { shift: 2, k: 0.5, h: 5 } }
      ],
      readouts: [
        { id: "detectionDelay", label: "Expected detection delay", unit: "periods" },
        { id: "arl0", label: "In-control ARL₀", unit: "periods" },
        { id: "realizedAlarm", label: "First alarm in this run (t)" }
      ]
    }
  },
  {
    slug: "cold-start-new-product-forecast",
    term: "New-Product (Cold-Start) Demand Forecasting",
    aka: ["new product forecasting", "analog forecasting", "like-for-like product method", "launch curve forecasting", "zero-history forecasting"],
    domain: "forecasting-time-series",
    short: "Forecast items with no sales history by borrowing from analog products, attributes and launch curves, then update fast.",
    definition: "A new SKU has no history for a time-series model, so its forecast must borrow information: from analog products chosen for similar attributes, price point and channel, from a global model that maps product attributes to demand, or from a category plan split by expected share. Analog sales should be normalized for distribution breadth and launch timing, and the shape of the launch curve (spike, ramp or slow build) matters as much as the total. Uncertainty is far wider than for mature items, so the forecast should carry wide intervals and be re-estimated as the first weeks of actual sales arrive.",
    voiceLineage: {
      primaryVoice: "Rob Hyndman · Demand Forecasting",
      voiceId: "rob-hyndman",
      traditionNote: "Combines structured-analogy judgement from demand planning with diffusion-style thinking about launch curves and with global models that learn demand from product attributes."
    },
    typicalValues: [
      "Use three to five analogs weighted by attribute similarity rather than one hand-picked bestseller",
      "Normalize analog sales per store carrying the item per week before comparing launches of different breadth",
      "Shift weight from the analog forecast to the item's own sales over the first 4–8 weeks after launch",
      "Size the launch buy from a high quantile of the analog-based distribution plus a planned reorder, not from the point forecast"
    ],
    implementationNotes: [
      "Maintain a product attribute table (category, price band, brand, channel, season) so analogs are selected by query, not by memory.",
      "Score candidate analogs by attribute similarity, keep the top three to five, and rescale each one's first 13 weeks to the new item's store count.",
      "Derive the launch-curve shape as each analog's weekly share of its first 13 weeks and apply the averaged shape to the new total.",
      "Backtest the method on past launches: treat each as new, forecast it from its analogs, and measure error by week since launch.",
      "Re-forecast weekly after launch, blending the analog forecast with the item's own sales as actuals accumulate."
    ],
    antiPatterns: [
      "Copying last year's breakout hit as the only analog, which builds survivorship into every launch plan.",
      "Comparing a 120-store launch with a 400-store analog without normalizing for distribution.",
      "Giving a new item a zero or category-average forecast because the model found no history.",
      "Publishing one point forecast for a launch with no interval, then reading the miss as a model failure."
    ],
    triggerPhrases: [
      "forecast a product we have never sold",
      "no history for the new sku",
      "how much should we buy for the launch",
      "pick similar products to forecast from",
      "predict demand for next season's new styles",
      "new item forecast is zero"
    ],
    companionTerms: ["global-vs-local-forecast-models", "quantile-forecasting-pinball"],
    relatedTerms: ["survivorship-bias", "bottom-up-vs-top-down-forecast", "intermittent-demand-croston", "stockout-censored-demand"],
    promptRule: "Forecast new items from several attribute-matched, distribution-normalized analogs or an attribute-aware global model, with wide intervals and weekly re-forecasting after launch.",
    promptAvoid: "a single hit analog and point-only launch forecasts.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "A new trail shoe's first 13 weeks. Copying last year's hit says 5,200 units; three similarity-weighted analogs give 3,060; the launch-curve view phases that total 45/30/25% over weeks 1–4, 5–8 and 9–13.",
      modes: [
        {
          id: "one-hit",
          label: "One hit analog",
          root: {
            label: "Trail Runner 3, weeks 1–13",
            value: "5,200 units",
            children: [
              { label: "Analog: Trail Runner 2 (last year's hit)", value: "5,200 units", badge: "only analog, full weight" }
            ]
          },
          reconciliationNote: "One hand-picked analog becomes the whole forecast, so the new shoe inherits a breakout season that was itself an outlier, with no check on price band or channel."
        },
        {
          id: "weighted",
          label: "Weighted analogs",
          root: {
            label: "Trail Runner 3, weeks 1–13",
            value: "3,060 units",
            children: [
              { label: "Trail Runner 2 (sold 5,200)", value: "1,560 units", badge: "similarity weight 0.3" },
              { label: "Ridge Hiker (sold 2,400)", value: "960 units", badge: "similarity weight 0.4" },
              { label: "City Trainer (sold 1,800)", value: "540 units", badge: "similarity weight 0.3" }
            ]
          },
          reconciliationNote: "Three analogs scored on category, price band and channel, each with first-13-week sales already rescaled to the new shoe's store count; each contributes weight × sales, so the hit counts for 30% instead of 100%."
        },
        {
          id: "phased",
          label: "Launch curve",
          root: {
            label: "Trail Runner 3, weeks 1–13",
            value: "3,060 units",
            children: [
              { label: "Weeks 1–4 (launch spike)", value: "1,377 units", badge: "45% of the analog curve" },
              { label: "Weeks 5–8", value: "918 units", badge: "30% of the analog curve" },
              { label: "Weeks 9–13", value: "765 units", badge: "25% of the analog curve" }
            ]
          },
          reconciliationNote: "The averaged analog launch curve puts 45% of the 13-week total in the first four weeks, which sets the opening allocation and the first reorder point."
        }
      ]
    }
  },
  {
    slug: "stockout-censored-demand",
    term: "Stockout-Censored Demand Uncensoring",
    aka: ["demand uncensoring", "lost sales estimation", "unconstrained demand", "censored demand", "out-of-stock adjustment"],
    domain: "forecasting-time-series",
    short: "Sales cap at stock on hand, so stockout periods understate demand; uncensor them before training a forecast.",
    definition: "Recorded sales equal the smaller of demand and available stock, so every stockout period hides how much customers would have bought. Training a forecast on raw sales biases it low, which lowers the next order, causes more stockouts and lowers recorded sales again, a self-reinforcing loop. Uncensoring treats stockout periods as censored observations, through masking and imputation, a censored-likelihood (Tobit-style) model or an expectation-maximization estimate, and it needs inventory or availability data to know which periods were censored.",
    voiceLineage: {
      primaryVoice: "Rob Hyndman · Retail Forecasting",
      voiceId: "rob-hyndman",
      traditionNote: "Comes from inventory theory and airline revenue management, where unconstraining sales and bookings recorded under capacity limits is a standard step before estimating true demand."
    },
    typicalValues: [
      "Flag a period as censored when closing on-hand reaches zero or the item was in stock for only part of the trading hours",
      "Treat sales in a censored period as a lower bound: true demand ≥ recorded sales",
      "With normal demand of mean μ and sd σ and stock S, expected sales = μ − σ·L((S − μ)/σ), where L is the standard normal loss function",
      "Track substitution separately: part of the lost demand moves to sister SKUs and must not be added back twice"
    ],
    implementationNotes: [
      "Join daily inventory snapshots to sales and add `is_censored` (on-hand reached zero) and `in_stock_share` columns before any forecasting.",
      "Simplest fix: mask censored periods and impute them from in-stock periods with the same weekday and season, then train on the imputed series.",
      "Better: fit a model with a censored likelihood (for example a right-censored Poisson or negative binomial) so stockout periods count as at least their sales.",
      "Without inventory data, flag zero runs for items that normally sell every day and treat them as unknown, not as zero demand.",
      "Measure forecast accuracy only on uncensored periods, since a censored actual is not the demand the forecast was trying to predict."
    ],
    antiPatterns: [
      "Training on raw sales so every stockout lowers the next forecast, the next order and the next recorded sales.",
      "Treating zero sales during an out-of-stock as zero demand in an intermittent-demand model.",
      "Adding all lost sales back to the stocked-out SKU while also counting the substitute's uplift.",
      "Scoring the forecast against censored actuals and rewarding a model that predicted the shortage."
    ],
    triggerPhrases: [
      "we sold out so sales look low",
      "forecast keeps dropping after stockouts",
      "how much would we have sold",
      "true demand vs sales",
      "lost sales from out of stocks",
      "our sales data is capped by inventory"
    ],
    companionTerms: ["intermittent-demand-croston", "quantile-forecasting-pinball"],
    relatedTerms: ["selection-bias-truncation", "forecast-bias-tracking-signal", "survivorship-bias", "cold-start-new-product-forecast"],
    promptRule: "Join inventory availability to sales, mark stockout periods as censored, and train and evaluate on uncensored demand rather than raw sales.",
    promptAvoid: "raw capped sales used as demand and accuracy scored on stocked-out periods.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Mean demand 100, cv 30%. With 110 on hand, 36.9% of periods stock out and recorded sales average 92.4, understating demand by 7.63%. Cut stock to 80 and the gap reaches 24.5%, which a model trained on sales would learn.",
      xLabel: "Stock on hand (units)",
      yLabel: "Units per period",
      xRange: [40, 200],
      yRange: [30, 120],
      formulaId: "censored-sales",
      sliders: [
        { id: "stock", label: "Stock on hand", min: 40, max: 200, step: 5, defaultValue: 110, unit: "units" },
        { id: "cv", label: "Demand variability (cv)", min: 10, max: 60, step: 5, defaultValue: 30, unit: "%" }
      ],
      presets: [
        { label: "Tight stock (80)", values: { stock: 80, cv: 30 } },
        { label: "Stock at mean demand (100)", values: { stock: 100, cv: 30 } },
        { label: "Deep stock (140)", values: { stock: 140, cv: 30 } }
      ],
      readouts: [
        { id: "expectedSales", label: "Expected recorded sales", unit: "units" },
        { id: "censoringBias", label: "Sales understate demand by", unit: "%" },
        { id: "stockoutRate", label: "Periods that stock out", unit: "%" },
        { id: "lostSales", label: "Lost sales per period", unit: "units" }
      ]
    }
  },
  {
    slug: "forecast-value-added-fva",
    term: "Forecast Value Added (FVA)",
    aka: ["FVA analysis", "stairstep report", "override value analysis", "forecast process benchmarking", "naive benchmark comparison"],
    domain: "forecasting-time-series",
    short: "Score each step of the forecasting process against the one before it to see whether overrides add or destroy accuracy.",
    definition: "Forecast Value Added measures the change in forecast error contributed by each step of the planning process, from a naive benchmark through the statistical model, planner overrides, consensus meetings and executive adjustments. A step's FVA is the error before it minus the error after it, so a negative value means that step made the forecast worse. Research on planner adjustments has found that small, frequent tweaks tend to reduce accuracy while larger adjustments based on specific information more often help, which is why FVA reviews usually end with overrides restricted to reason-coded cases.",
    voiceLineage: {
      primaryVoice: "Rob Hyndman · Forecast Governance",
      voiceId: "rob-hyndman",
      traditionNote: "Grew out of demand-planning practice that benchmarks every touchpoint in the forecasting process against a naive forecast, treating each human or system step as something that must earn its cost."
    },
    typicalValues: [
      "FVA of a step = error before the step − error after it, using one metric (WAPE or MASE) on the same items and periods",
      "Always include a naive or seasonal naive step as the baseline; a process that cannot beat it has negative value overall",
      "Keep every version (naive, statistical, override, consensus, final) with a timestamp and author so FVA can be computed once actuals arrive",
      "Judge FVA by override reason, size and planner over at least a quarter of forecast cycles before changing the process"
    ],
    implementationNotes: [
      "Snapshot each forecast version when it is locked into a `forecast_versions` table keyed by item, period, process step and forecast lag.",
      "After actuals land, compute absolute error per step and aggregate to WAPE by step, item segment and planner.",
      "Publish the stairstep (naive → statistical → override → consensus) every month and flag steps whose FVA is negative in most segments.",
      "Restrict overrides to cases with a reason code (promotion, new listing, known supply event) and review their FVA separately."
    ],
    antiPatterns: [
      "Comparing only the final forecast with actuals, so no one knows which step added or removed accuracy.",
      "Letting planners overwrite the statistical forecast in place, so the pre-override version is lost and FVA cannot be computed.",
      "Using MAPE for FVA on low-volume items, where a few tiny actuals dominate the comparison.",
      "Judging overrides by a handful of memorable wins instead of the full error ledger."
    ],
    triggerPhrases: [
      "are planner overrides helping",
      "is our consensus process worth it",
      "does sales input improve the forecast",
      "why is the final forecast worse than the model",
      "measure the value of our demand planning",
      "should we stop manual adjustments"
    ],
    companionTerms: ["naive-seasonal-naive-baseline", "mape-trap-vs-mase-wape"],
    relatedTerms: ["forecast-bias-tracking-signal", "walk-forward-validation", "idempotent-snapshot-capture", "hierarchical-reconciliation"],
    promptRule: "Snapshot every forecast version, compute error per process step against a naive baseline on the same items, and report the value each step adds or removes.",
    promptAvoid: "final-only accuracy reporting and overrides that overwrite the statistical version.",
    demoConfig: {
      archetype: "funnel-flow-sankey",
      caption: "Absolute error (units) left after each planning step, against 50,000 units of actual demand. Free-form overrides and consensus push WAPE from 22% to 25.2%; reason-coded overrides cut it to 20.8%.",
      modes: [
        {
          id: "free-form",
          label: "Free-form overrides",
          steps: [
            { label: "Abs. error: naive", count: 15000, pctOfStart: 100 },
            { label: "Abs. error: statistical", count: 11000, pctOfStart: 73.3, dropoffNote: "model adds value, WAPE 30% → 22%" },
            { label: "Abs. error: after overrides", count: 11800, pctOfStart: 78.7, dropoffNote: "+800 units of error, WAPE 23.6%" },
            { label: "Abs. error: final consensus", count: 12600, pctOfStart: 84, dropoffNote: "+800 more from consensus edits, WAPE 25.2%" }
          ],
          headlineMetric: { label: "FVA of overrides + consensus", value: "−3.2 pp WAPE" }
        },
        {
          id: "reason-coded",
          label: "Reason-coded overrides only",
          steps: [
            { label: "Abs. error: naive", count: 15000, pctOfStart: 100 },
            { label: "Abs. error: statistical", count: 11000, pctOfStart: 73.3, dropoffNote: "model adds value, WAPE 30% → 22%" },
            { label: "Abs. error: after overrides", count: 10400, pctOfStart: 69.3, dropoffNote: "promotion and new-listing overrides remove 600 units of error" },
            { label: "Abs. error: final consensus", count: 10400, pctOfStart: 69.3, dropoffNote: "consensus signs off without edits, WAPE 20.8%" }
          ],
          headlineMetric: { label: "FVA of overrides + consensus", value: "+1.2 pp WAPE" }
        }
      ]
    }
  },
  {
    slug: "expanding-vs-sliding-window",
    term: "Expanding vs. Sliding Training Windows",
    aka: ["sliding window training", "fixed-length training window", "growing training window", "training window length", "time-decay sample weights"],
    domain: "forecasting-time-series",
    short: "Retrain on all history so far (expanding) or only the latest N periods (sliding); choose by stability versus recency.",
    definition: "Each time a forecasting model is retrained, its training window either grows to include all history (expanding) or keeps a fixed length and drops the oldest periods (sliding). Expanding windows give the most data and the most seasonal cycles, which lowers parameter variance when the process is stable, while sliding windows forget old regimes faster at the cost of noisier estimates. The window must still cover enough seasonal cycles for the model's seasonal terms, time-decay weights offer a middle ground, and the choice should come from backtesting the options on the same rolling origins rather than from habit.",
    voiceLineage: {
      primaryVoice: "Rob Hyndman · Forecasting Principles",
      voiceId: "rob-hyndman",
      traditionNote: "Follows the rolling-origin evaluation tradition, which treats the training window as a modelling choice that trades estimation variance against adaptation to change."
    },
    typicalValues: [
      "A sliding window of at least two full seasonal cycles when seasonal terms are estimated, for example 104 weeks for weekly data with an annual season",
      "scikit-learn: `TimeSeriesSplit(n_splits=5, max_train_size=104)` turns the default expanding split into a sliding one",
      "sktime: `ExpandingWindowSplitter` vs `SlidingWindowSplitter(window_length=104, fh=list(range(1, 14)))`",
      "Exponential sample weights with a half-life of about one seasonal cycle keep old seasonality while favouring recent levels"
    ],
    implementationNotes: [
      "Backtest an expanding window and two or three sliding lengths on identical origins and horizons, comparing mean error and error after known regime changes.",
      "Make the window an explicit pipeline parameter recorded with each model version, not a side effect of the source table's retention.",
      "When a sliding window would be too short for the seasonal pattern, keep the long window and add a break dummy or decay weights instead.",
      "Revisit the choice after structural breaks: an expanding window that won historically can lose for a year after a regime change."
    ],
    antiPatterns: [
      "Keeping an expanding window through a channel shift, so the model keeps averaging in a regime that no longer exists.",
      "Sliding a 26-week window over weekly data and still asking the model for a 52-week seasonal pattern.",
      "Comparing expanding and sliding models on different forecast origins, which makes the comparison meaningless.",
      "Letting a warehouse retention policy silently cut the training history to 13 months."
    ],
    triggerPhrases: [
      "how much history should we train on",
      "should we drop old data from training",
      "retrain on the last two years only",
      "use all history or recent history",
      "the model is slow to adapt",
      "what training window should the forecast use"
    ],
    companionTerms: ["walk-forward-validation", "structural-breaks-regime-shift"],
    relatedTerms: ["data-retention-lifecycle", "concept-drift", "fourier-terms-multi-seasonality", "exponential-smoothing-ets"],
    promptRule: "Treat the training window as a tuned parameter: backtest expanding, sliding and decay-weighted windows on the same rolling origins, keeping at least two seasonal cycles.",
    promptAvoid: "default expanding windows through regime changes and sliding windows shorter than the seasonal cycles being estimated.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Weekly demand shifted down in early 2024. Compare four training windows: expanding keeps three stale years (MASE 1.12), sliding 104 weeks drops them (0.81), and 26 weeks is too short to fit the annual season.",
      nodes: [
        { id: "old_history", label: "History 2021-23", layer: "source" },
        { id: "recent_history", label: "History 2024-26", layer: "source" },
        { id: "train_window", label: "Training window", layer: "select" },
        { id: "weekly_refit", label: "Weekly refit", layer: "model" },
        { id: "backtest", label: "Rolling backtest", layer: "evaluate" },
        { id: "forecast", label: "13-wk forecast", layer: "serve" }
      ],
      edges: [
        { from: "old_history", to: "train_window" },
        { from: "recent_history", to: "train_window" },
        { from: "train_window", to: "weekly_refit" },
        { from: "weekly_refit", to: "backtest" },
        { from: "weekly_refit", to: "forecast" }
      ],
      scenarios: [
        {
          id: "expanding",
          label: "Expanding (all history)",
          nodeStates: { old_history: "degraded", recent_history: "healthy", train_window: "degraded", weekly_refit: "degraded", backtest: "degraded", forecast: "degraded" },
          summaryMetric: { label: "Backtest MASE since the shift", value: "1.12" },
          explanation: "Demand stepped down in early 2024 when wholesale moved online; the expanding window still holds three pre-shift years, so each refit averages two regimes and the forecast runs high."
        },
        {
          id: "sliding-104",
          label: "Sliding 104 weeks",
          nodeStates: { old_history: "skipped", recent_history: "healthy", train_window: "healthy", weekly_refit: "healthy", backtest: "healthy", forecast: "healthy" },
          summaryMetric: { label: "Backtest MASE since the shift", value: "0.81" },
          explanation: "Only the latest two years are used: two full annual cycles for the seasonal terms and no pre-shift weeks."
        },
        {
          id: "sliding-26",
          label: "Sliding 26 weeks",
          nodeStates: { old_history: "skipped", recent_history: "healthy", train_window: "degraded", weekly_refit: "failed", backtest: "skipped", forecast: "failed" },
          summaryMetric: { label: "Seasonal refit", value: "fails: under one season" },
          explanation: "Half a year cannot identify a 52-week seasonal pattern, so the seasonal model will not fit and a non-seasonal fallback would miss the Q4 peak."
        },
        {
          id: "decay-weights",
          label: "Expanding with decay weights",
          nodeStates: { old_history: "healthy", recent_history: "healthy", train_window: "healthy", weekly_refit: "healthy", backtest: "healthy", forecast: "healthy" },
          summaryMetric: { label: "Backtest MASE since the shift", value: "0.84" },
          explanation: "All history stays in, but sample weights halve every 52 weeks, so old seasonal shape still informs the fit while the pre-shift level barely counts."
        }
      ]
    }
  },
  {
    slug: "temporal-aggregation-mta",
    term: "Temporal Aggregation (Daily ↔ Weekly ↔ Monthly)",
    aka: ["temporal hierarchies", "multiple temporal aggregation", "MAPA", "temporal reconciliation", "THieF"],
    domain: "forecasting-time-series",
    short: "Forecast one series at daily, weekly and monthly grains and reconcile them so finer forecasts add up to coarser ones.",
    definition: "Aggregating a series over time changes what a model can see: daily data show day-of-week patterns and noise, weekly data smooth out noise and intermittency, and monthly data expose trend and annual seasonality most clearly. Multiple temporal aggregation forecasts the series at several grains and combines them, and temporal hierarchies (THieF) reconcile those forecasts so that seven daily values sum to the weekly one, using the same machinery as cross-sectional reconciliation. The reconciled forecasts are coherent across planning horizons and are often more accurate than any single grain, because each level contributes the signal it estimates best.",
    voiceLineage: {
      primaryVoice: "Rob Hyndman · Hierarchical Forecasting",
      voiceId: "rob-hyndman",
      traditionNote: "Extends hierarchical reconciliation from product and geography hierarchies to the time dimension, where one series observed at several frequencies forms its own aggregation tree."
    },
    typicalValues: [
      "R: `thief::thief(y, usemodel = 'ets', comb = 'struc')` builds every aggregation level whose length divides the seasonal period and reconciles them",
      "Structural scaling assumes a level's forecast-error variance grows with the number of base periods it sums, so a week counts as seven days",
      "Weeks do not nest in calendar months; reconcile weekly with daily, and monthly with daily or a 4-4-5 retail calendar",
      "MAPA (multiple aggregation prediction algorithm) combines exponential smoothing components fitted at each aggregation level"
    ],
    implementationNotes: [
      "Build every aggregation level from one daily fact table (day, ISO week, fiscal month) so all levels sum the same transactions.",
      "Fit a model at each level, then reconcile with structural or variance scaling so the daily forecasts sum exactly to the weekly ones.",
      "Serve each consumer its grain from the reconciled set: stores read daily, replenishment weekly, finance monthly.",
      "Backtest the reconciled forecasts against each single-level model at every grain before switching."
    ],
    antiPatterns: [
      "Running independent daily and weekly models, so the store plan and the DC plan disagree by 8% for the same week.",
      "Splitting a monthly forecast into weeks by dividing by 4.33, ignoring partial weeks and day-of-week mix.",
      "Summing noisy daily forecasts for slow movers when a weekly model of the same series is far more stable.",
      "Assigning ISO weeks to calendar months by the week's start date, which shifts volume between months."
    ],
    triggerPhrases: [
      "daily and weekly forecasts don't match",
      "forecast weekly then split to days",
      "monthly finance plan vs weekly supply plan",
      "which time grain should we forecast at",
      "sum of daily forecasts doesn't equal the weekly",
      "reconcile forecasts across time"
    ],
    companionTerms: ["hierarchical-reconciliation", "date-spine-gap-filling"],
    relatedTerms: ["bottom-up-vs-top-down-forecast", "intermittent-demand-croston", "calendar-effects-trading-days", "table-grain"],
    promptRule: "Forecast at each time grain that consumers need and reconcile them as a temporal hierarchy, so daily forecasts sum to weekly and monthly ones.",
    promptAvoid: "independent per-grain forecasts that disagree and flat divide-by-4.33 splits.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "One store's week: the weekly model says 1,400 units, the daily model's days sum to 1,512. Bottom-up keeps 1,512, top-down splits 1,400 by day profile, and temporal reconciliation meets at 1,456 with every day coherent.",
      modes: [
        {
          id: "base",
          label: "Base (incoherent)",
          root: {
            label: "Week starting Mon 9 Mar, weekly model",
            value: "1,400 units",
            children: [
              { label: "Day 1", value: "180" },
              { label: "Day 2", value: "170" },
              { label: "Day 3", value: "175" },
              { label: "Day 4", value: "190" },
              { label: "Day 5", value: "240" },
              { label: "Day 6", value: "305", badge: "weekend" },
              { label: "Day 7", value: "252", badge: "weekend" }
            ]
          },
          reconciliationNote: "Separate weekly and daily models: the seven daily forecasts sum to 1,512, 8% above the weekly model's 1,400, so the store's staffing plan and the DC's replenishment plan disagree."
        },
        {
          id: "bottom-up",
          label: "Bottom-up (sum of days)",
          root: {
            label: "Week starting Mon 9 Mar",
            value: "1,512 units",
            children: [
              { label: "Day 1", value: "180" },
              { label: "Day 2", value: "170" },
              { label: "Day 3", value: "175" },
              { label: "Day 4", value: "190" },
              { label: "Day 5", value: "240" },
              { label: "Day 6", value: "305", badge: "weekend" },
              { label: "Day 7", value: "252", badge: "weekend" }
            ]
          },
          reconciliationNote: "The daily forecasts are kept and summed, so the day-of-week shape survives but the week inherits all the daily noise and the weekly model is thrown away."
        },
        {
          id: "top-down",
          label: "Top-down (day profile)",
          root: {
            label: "Week starting Mon 9 Mar",
            value: "1,400 units",
            children: [
              { label: "Day 1", value: "168", badge: "12% share" },
              { label: "Day 2", value: "154", badge: "11% share" },
              { label: "Day 3", value: "161", badge: "11.5% share" },
              { label: "Day 4", value: "175", badge: "12.5% share" },
              { label: "Day 5", value: "224", badge: "16% share" },
              { label: "Day 6", value: "280", badge: "20% share, weekend" },
              { label: "Day 7", value: "238", badge: "17% share, weekend" }
            ]
          },
          reconciliationNote: "Only the weekly model is kept and split by a historical day-of-week profile, so the total is stable but any day-specific signal in the daily model, such as a local event, is lost."
        },
        {
          id: "reconciled",
          label: "Temporal reconciliation",
          root: {
            label: "Week starting Mon 9 Mar",
            value: "1,456 units",
            children: [
              { label: "Day 1", value: "172" },
              { label: "Day 2", value: "162" },
              { label: "Day 3", value: "167" },
              { label: "Day 4", value: "182" },
              { label: "Day 5", value: "232" },
              { label: "Day 6", value: "297", badge: "weekend" },
              { label: "Day 7", value: "244", badge: "weekend" }
            ]
          },
          reconciliationNote: "Structural scaling treats the weekly forecast's error variance as seven times one day's, so the 112-unit gap is shared evenly: each day drops 8 units and the week meets at 1,456, halfway between the two models."
        }
      ]
    }
  },
  {
    slug: "box-cox-variance-stabilization",
    term: "Box-Cox & Log Variance Stabilization",
    aka: ["Box-Cox transformation", "log transform", "variance-stabilizing transformation", "Guerrero lambda", "bias-adjusted back-transform"],
    domain: "forecasting-time-series",
    short: "Power transforms (log at λ = 0) keep variance steady across levels; back-transform with bias adjustment to get means.",
    definition: "When a series' variation grows with its level, a Box-Cox transformation w = (y^λ − 1)/λ, or log(y) when λ = 0, makes the variance roughly constant so additive models and normal intervals behave. λ can be chosen by the Guerrero method, which picks the value that makes variation most similar across seasonal subseries, and a λ near 0 means a log is appropriate. Forecasts are made on the transformed scale and back-transformed, which returns the median rather than the mean, so forecasts that must add up across stores or SKUs need a bias adjustment that grows with the forecast variance.",
    voiceLineage: {
      primaryVoice: "Rob Hyndman · Forecasting Principles",
      voiceId: "rob-hyndman",
      traditionNote: "Comes from the statistical tradition of choosing a power transformation so that a model's assumptions of constant variance and additivity hold, then mapping its forecasts back to the original units."
    },
    typicalValues: [
      "fable: `features(y, guerrero)` chooses λ, then `ETS(box_cox(y, lambda))`; the `.mean` column is bias-adjusted automatically and `median()` gives the plain back-transform",
      "λ = 1 leaves the shape unchanged, λ = 0.5 is close to a square root, λ = 0 is the natural log",
      "A log needs strictly positive data; with zeros use λ > 0 or log(y + 1) and check the effect on small values",
      "Python: `scipy.stats.boxcox(y)` returns the transformed series and a maximum-likelihood λ; `scipy.special.inv_boxcox(w, lmbda)` back-transforms to the median"
    ],
    implementationNotes: [
      "Plot the series and check whether seasonal swings or noise scale with the level before transforming anything.",
      "Choose λ on training data only, round it to a simple value such as 0, 0.5 or 1 when the difference is small, and keep it fixed across backtest folds.",
      "Back-transform with bias adjustment whenever forecasts are summed, for example store forecasts rolled up to a region.",
      "Compare transformed and untransformed models in a backtest on the original scale; transformations often change the intervals more than the point forecasts."
    ],
    antiPatterns: [
      "Summing back-transformed log forecasts across 200 stores, which adds up medians and under-forecasts the region.",
      "Fitting λ on the full history including the test period.",
      "Taking log(y) of a series with zero weeks and silently dropping them or coding them as missing.",
      "Reporting accuracy on the log scale, which shrinks the errors on high-volume items."
    ],
    triggerPhrases: [
      "variance grows as sales grow",
      "should i log transform sales",
      "forecast intervals too narrow at the peaks",
      "seasonal swings get bigger every year",
      "what box cox lambda should i use",
      "log model totals come out low"
    ],
    companionTerms: ["time-series-decomposition", "prediction-interval"],
    relatedTerms: ["mean-vs-median-skewed", "stationarity-differencing", "exponential-smoothing-ets", "residual-diagnostics-ljung-box"],
    promptRule: "Transform when variation scales with the level, choose λ on training data, and bias-adjust back-transformed forecasts whenever they are summed or reported as means.",
    promptAvoid: "summed median back-transforms and log transforms of series that contain zeros.",
    demoConfig: {
      archetype: "distribution-drift-lab",
      caption: "Right-skewed store-week sales: the long tail drags the mean above the median. Slide left to pull in the tail as a log does; at −2.5 the mean bin falls 25.0%, to the median bin, the gap a log forecast keeps unless bias-adjusted.",
      metricLabel: "Units sold per store-week, one SKU across 100 store-weeks",
      baselineBins: [8, 22, 20, 15, 11, 8, 6, 4, 3, 3],
      binLabels: ["0–19", "20–39", "40–59", "60–79", "80–99", "100–119", "120–139", "140–159", "160–179", "180+"],
      sliders: [
        { id: "skew", label: "Pull in the right tail, toward log (left = stronger)", min: -3, max: 0, step: 0.5, defaultValue: 0 }
      ],
      toggles: [{ id: "showReference", label: "Show raw distribution", defaultChecked: true }],
      statLabel: "Mean Shift %",
      alertThreshold: 10
    }
  },
  {
    slug: "anomaly-detection-time-series",
    term: "Seasonal Time-Series Anomaly Detection",
    aka: ["seasonal anomaly detection", "STL residual anomalies", "seasonal hybrid ESD", "residual z-score alerting", "forecast-band outliers"],
    domain: "forecasting-time-series",
    short: "Flag points that break the expected seasonal pattern by testing residuals, not raw values, against a robust band.",
    definition: "A seasonal series swings by design, so a single threshold on raw values must be wide enough to cover every normal peak and trough, and it misses drops that are abnormal only for that weekday or hour. Seasonal anomaly detection first removes the expected pattern, using STL, a forecast model or day-of-week baselines, and then tests each residual against a band scaled by a robust spread estimate such as the MAD. The band multiplier sets the trade-off between false alarms and missed incidents, and confirmed anomalies should be excluded or down-weighted before the next model refit.",
    voiceLineage: {
      primaryVoice: "Rob Hyndman · Time Series",
      voiceId: "rob-hyndman",
      traditionNote: "Combines classical seasonal decomposition with robust outlier statistics, as in seasonal-hybrid tests that apply a generalized extreme studentized deviate test to residuals after removing a median-based seasonal pattern."
    },
    typicalValues: [
      "Band of ±3 robust σ on residuals, with σ estimated as 1.4826 × MAD so a single outlier cannot inflate it",
      "Daily data with a weekly cycle: decompose with `STL(y, period=7, robust=True)` and test the remainder",
      "For normal residuals, ±3σ flags about 0.27% of points by chance and ±2σ about 4.6%; set k from the alert budget",
      "Wait for at least two or three full seasonal cycles of history before trusting the seasonal baseline"
    ],
    implementationNotes: [
      "Fit a seasonal baseline per series (STL remainder or a one-step-ahead forecast) and compute a residual for every new point.",
      "Estimate spread with the MAD over a trailing window and alert when |residual| exceeds k × 1.4826 × MAD.",
      "Exclude confirmed anomalies from the next refit, or fit robustly, so incidents do not distort the seasonal shape.",
      "Label past alerts as true or false and tune k per metric against that history."
    ],
    antiPatterns: [
      "Alerting on raw values with one global threshold that must span the weekly swing, so a 20% drop on a busy day never fires.",
      "Estimating the band from the standard deviation of a window that contains the anomaly itself.",
      "Refitting the seasonal model on data that include last week's outage, which teaches it the outage as normal.",
      "Tightening k after every missed incident until on-call is flooded with false alarms."
    ],
    triggerPhrases: [
      "alert when sales look abnormal",
      "the dashboard threshold misses real drops",
      "too many false alarms on weekends",
      "detect anomalies in a seasonal metric",
      "is today's dip unusual for this weekday",
      "flag outliers in daily orders"
    ],
    companionTerms: ["time-series-decomposition", "changepoint-detection"],
    relatedTerms: ["volume-anomaly-detection", "distribution-anomaly-monitor", "residual-diagnostics-ljung-box", "structural-breaks-regime-shift"],
    promptRule: "Detect anomalies on residuals after removing seasonality, using a robust MAD-based band whose multiplier is tuned to the alert budget.",
    promptAvoid: "global thresholds on raw seasonal values and bands estimated from windows that contain the anomaly.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Daily orders with a 25% weekly swing and a −20% drop on day 42. The seasonal residual band (±12.0% of the mean) catches it 97.7% of the time; a raw global threshold must span ±54.4% and catches it 0.00% of the time.",
      xLabel: "Day",
      yLabel: "Daily orders (index, mean 100)",
      xRange: [0, 56],
      yRange: [40, 160],
      formulaId: "seasonal-anomaly-band",
      sliders: [
        { id: "seasonalBand", label: "Band (0 = raw global, 1 = seasonal residual)", min: 0, max: 1, step: 1, defaultValue: 1 },
        { id: "k", label: "Band width k (σ)", min: 2, max: 5, step: 0.5, defaultValue: 3 },
        { id: "noise", label: "Residual noise (sd)", min: 2, max: 12, step: 1, defaultValue: 4, unit: "%" },
        { id: "incidentSize", label: "Day-42 incident", min: -50, max: 50, step: 5, defaultValue: -20, unit: "%" }
      ],
      presets: [
        { label: "Raw global threshold", values: { seasonalBand: 0, k: 3, noise: 4, incidentSize: -20 } },
        { label: "Residual band at k = 2", values: { seasonalBand: 1, k: 2, noise: 4, incidentSize: -20 } },
        { label: "Noisier series (sd 8%)", values: { seasonalBand: 1, k: 3, noise: 8, incidentSize: -20 } }
      ],
      readouts: [
        { id: "detectionPct", label: "Chance the day-42 incident is flagged", unit: "%" },
        { id: "falseAlarmsPer30d", label: "Expected false alarms per 30 days" },
        { id: "bandHalfWidthPct", label: "Band half-width (% of mean)", unit: "%" },
        { id: "flaggedDays", label: "Days flagged in this window" }
      ]
    }
  },
  {
    slug: "calendar-effects-trading-days",
    term: "Calendar & Trading-Day Adjustments",
    aka: ["trading-day adjustment", "working-day adjustment", "days-in-month effect", "moving holiday effect", "calendar adjustment"],
    domain: "forecasting-time-series",
    short: "Months differ in weekdays, weekend days and holidays; adjust for those counts before reading growth or fitting models.",
    definition: "Calendar effects are differences between periods that come from the calendar rather than from demand: months with more weekdays ship more in a weekday business, months with five weekends sell more for a weekend-heavy retailer, and moving holidays such as Easter shift volume between months or weeks. The simplest adjustment divides by the number of relevant days to get sales per trading day; better models add day-count regressors (weekdays, weekend days, holiday flags) so the model estimates how much each day type is worth. Without either, month-over-month growth and seasonal factors absorb calendar noise, and forecasts for months with unusual calendars miss in predictable ways.",
    voiceLineage: {
      primaryVoice: "Rob Hyndman · Forecasting Principles",
      voiceId: "rob-hyndman",
      traditionNote: "Comes from official-statistics seasonal adjustment, where trading-day and moving-holiday regressors are estimated alongside seasonality so that published growth reflects activity rather than the calendar."
    },
    typicalValues: [
      "Sales per trading day = units / trading days in the period; restate totals to an average month of about 21.75 weekdays",
      "X-13ARIMA-SEATS: `regression { variables = (td easter[8]) }` estimates trading-day weights and an Easter effect over the 8 days before Easter",
      "Regression form: counts of weekdays and weekend days per period plus holiday dummies as model regressors",
      "The same month can differ by one or two weekdays between years, so year-over-year comparisons need the same adjustment"
    ],
    implementationNotes: [
      "Build a calendar dimension with per-day flags (is_weekend, is_holiday, holiday_name, fiscal_period) and aggregate it to the reporting grain.",
      "Join day counts to the fact table and report growth on sales per trading day next to raw totals.",
      "Add day-count and holiday regressors to the forecast model, for example `TSLM(y ~ trend() + season() + weekdays)` in fable, when weekday and weekend sales differ.",
      "Model moving holidays as dummies on the affected days or weeks so Easter does not distort the March or April seasonal factor."
    ],
    antiPatterns: [
      "Reporting March as 7.8% growth when the whole increase comes from two extra weekdays.",
      "Comparing monthly totals year over year without checking that the months have the same weekday and weekend counts.",
      "Baking Easter into the April seasonal factor, which breaks in years when Easter falls in March.",
      "Dividing by calendar days for a business that ships only on weekdays."
    ],
    triggerPhrases: [
      "march was up but was it real",
      "february always looks bad",
      "adjust for working days",
      "sales per business day",
      "easter moved and the numbers look weird",
      "month over month growth is noisy"
    ],
    companionTerms: ["date-spine-gap-filling", "exogenous-regressors-arimax"],
    relatedTerms: ["time-series-decomposition", "temporal-aggregation-mta", "fourier-terms-multi-seasonality", "semi-additive-facts"],
    promptRule: "Adjust period comparisons and forecasts for trading-day counts and moving holidays, using sales per trading day or day-count regressors.",
    promptAvoid: "raw month-over-month growth across months with different day counts.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Four months of weekday-only B2B shipments. Raw totals say March grew 7.8% on February; per weekday it fell 2.0%, because February had 20 weekdays and March 22. Restating to 21.75 weekdays keeps months comparable.",
      leftTable: {
        name: "monthly_shipments",
        columns: ["month", "units", "weekdays"],
        rows: [
          ["2026-01", 11000, 22],
          ["2026-02", 10100, 20],
          ["2026-03", 10890, 22],
          ["2026-04", 11176, 22]
        ]
      },
      modes: [
        {
          id: "raw-mom",
          label: "Raw month-over-month",
          sqlSnippet: "SELECT month, units, weekdays,\n  ROUND(100.0 * (units - LAG(units) OVER (ORDER BY month))\n    / LAG(units) OVER (ORDER BY month), 1) AS mom_pct\nFROM monthly_shipments ORDER BY month;",
          outputColumns: ["month", "units", "weekdays", "mom_pct"],
          outputRows: [
            ["2026-01", 11000, 22, "NULL"],
            ["2026-02", 10100, 20, -8.2],
            ["2026-03", 10890, 22, 7.8],
            ["2026-04", 11176, 22, 2.6]
          ],
          status: "warn",
          metricReadout: { label: "March growth", value: "+7.8%", delta: "February had 20 weekdays, March 22" },
          highlightRows: [1, 2]
        },
        {
          id: "per-weekday",
          label: "Per weekday",
          sqlSnippet: "WITH r AS (\n  SELECT month, weekdays, units * 1.0 / weekdays AS per_weekday FROM monthly_shipments)\nSELECT month, weekdays, ROUND(per_weekday, 1) AS units_per_weekday,\n  ROUND(100 * (per_weekday / LAG(per_weekday) OVER (ORDER BY month) - 1), 1) AS mom_pct\nFROM r ORDER BY month;",
          outputColumns: ["month", "weekdays", "units_per_weekday", "mom_pct"],
          outputRows: [
            ["2026-01", 22, 500, "NULL"],
            ["2026-02", 20, 505, 1],
            ["2026-03", 22, 495, -2],
            ["2026-04", 22, 508, 2.6]
          ],
          status: "ok",
          metricReadout: { label: "March growth per weekday", value: "−2.0%", delta: "the raw +7.8% was the calendar" },
          highlightRows: [2]
        },
        {
          id: "standardized",
          label: "Restated to 21.75 weekdays",
          sqlSnippet: "SELECT month, units, weekdays,\n  ROUND(units * 21.75 / weekdays) AS units_adj\nFROM monthly_shipments ORDER BY month;",
          outputColumns: ["month", "units", "weekdays", "units_adj"],
          outputRows: [
            ["2026-01", 11000, 22, 10875],
            ["2026-02", 10100, 20, 10984],
            ["2026-03", 10890, 22, 10766],
            ["2026-04", 11176, 22, 11049]
          ],
          status: "ok",
          metricReadout: { label: "March vs February, adjusted", value: "10,766 vs 10,984", delta: "−2.0%, same story as per weekday" },
          highlightRows: [1, 2]
        }
      ]
    }
  },
  {
    slug: "future-exogenous-leakage",
    term: "Future-Known vs. Unknown Exogenous Regressors",
    aka: [
      "future-known covariates",
      "known future regressors",
      "exogenous leakage",
      "past-observed covariates",
      "regressor availability at origin"
    ],
    domain: "forecasting-time-series",
    short: "Use only regressors known at the forecast origin; realized weather or traffic leaks the future.",
    definition: "An exogenous regressor can be used at horizon h only if its value for t+h is known when the forecast is made at origin t. Planned prices, promo calendars and holidays are known in advance; realized weather, web traffic and promo redemptions are not, so production must substitute a forecast of them or drop them. Backtests that feed realized actuals for these unknown-future drivers report accuracy the live system can never reach.",
    voiceLineage: {
      primaryVoice: "Rob Hyndman · Leakage & Validation",
      voiceId: "rob-hyndman",
      traditionNote: "Forecasting practice that treats every predictor as either known in advance or itself forecast, and evaluates scenarios accordingly."
    },
    typicalValues: [
      "Known in future: calendar, holidays, planned price, approved promo plan, store opening dates",
      "Unknown in future: realized weather, web traffic, competitor price, redemptions, macro releases",
      "Weather drivers: use the forecast issued at origin t (or climatology beyond its useful range), never the realized value"
    ],
    implementationNotes: [
      "Tag every regressor in the feature registry as known-future, past-only or forecast-required.",
      "For past-only drivers, use lags of at least h periods so the value exists at origin t.",
      "For forecast-required drivers, backtest with the archived forecast as it was issued at each origin.",
      "Run the backtest twice, once with actuals and once with origin-time inputs, and report the gap as the cost of not knowing the driver."
    ],
    antiPatterns: [
      "Training a demand model on realized daily temperature and reporting the backtest as production accuracy.",
      "Using same-week web sessions or promo redemptions as features for a 4-week-ahead forecast.",
      "Joining the latest competitor price table to historical rows without an as-of filter.",
      "Treating a promo calendar as known 13 weeks out when promotions are approved only two weeks ahead."
    ],
    triggerPhrases: [
      "add weather to the forecast",
      "use web traffic as a feature",
      "forecast with external drivers",
      "regressors for the demand model",
      "backtest looks too good with weather",
      "covariates for forecasting"
    ],
    companionTerms: [
      "exogenous-regressors-arimax",
      "data-leakage",
      "walk-forward-validation"
    ],
    relatedTerms: [
      "feature-store-point-in-time",
      "vintage-data-point-in-time-ts",
      "lag-and-rolling-features",
      "direct-vs-recursive-multi-step"
    ],
    promptRule: "Classify each regressor as known-future, past-only or forecast-required, and backtest with the values available at each forecast origin.",
    promptAvoid: "realized weather, traffic or redemptions as features for future horizons.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "A weekly demand model fed realized weather and web sessions scores well in backtest, then cannot be served, because those values do not exist yet at the forecast origin.",
      nodes: [
        {
          id: "plan",
          label: "promo calendar + price plan",
          layer: "Known at t"
        },
        {
          id: "wxf",
          label: "weather forecast issued at t",
          layer: "Known at t"
        },
        {
          id: "wxa",
          label: "realized weather (t+h)",
          layer: "Future actuals"
        },
        {
          id: "web",
          label: "realized web sessions (t+h)",
          layer: "Future actuals"
        },
        {
          id: "feat",
          label: "feature matrix at origin t",
          layer: "Features"
        },
        {
          id: "model",
          label: "demand model",
          layer: "Model"
        },
        {
          id: "score",
          label: "backtest score",
          layer: "Metric"
        }
      ],
      edges: [
        {
          from: "plan",
          to: "feat"
        },
        {
          from: "wxf",
          to: "feat"
        },
        {
          from: "wxa",
          to: "feat"
        },
        {
          from: "web",
          to: "feat"
        },
        {
          from: "feat",
          to: "model"
        },
        {
          from: "model",
          to: "score"
        }
      ],
      scenarios: [
        {
          id: "leaky",
          label: "Backtest with realized actuals",
          nodeStates: {
            plan: "healthy",
            wxf: "skipped",
            wxa: "failed",
            web: "failed",
            feat: "degraded",
            model: "degraded",
            score: "degraded"
          },
          summaryMetric: {
            label: "Backtest error",
            value: "optimistic (uses t+h actuals)"
          },
          explanation: "Realized weather and traffic for the forecast week enter the features, so the backtest scores a forecast that could never have been made."
        },
        {
          id: "origin",
          label: "Origin-time inputs only",
          nodeStates: {
            plan: "healthy",
            wxf: "healthy",
            wxa: "skipped",
            web: "skipped",
            feat: "healthy",
            model: "healthy",
            score: "healthy"
          },
          summaryMetric: {
            label: "Backtest error",
            value: "honest (same inputs as production)"
          },
          explanation: "Only the plan, the calendar and the weather forecast as issued at t feed the model, which are exactly the inputs production will have."
        },
        {
          id: "serve",
          label: "Serving the leaky model",
          nodeStates: {
            plan: "healthy",
            wxf: "skipped",
            wxa: "failed",
            web: "failed",
            feat: "failed",
            model: "failed",
            score: "skipped"
          },
          summaryMetric: {
            label: "Live forecast",
            value: "cannot run: t+h actuals do not exist"
          },
          explanation: "At serving time the realized values are missing, so the pipeline either fails or silently fills them, and live accuracy falls below the backtest."
        }
      ]
    }
  },
  {
    slug: "target-scaling-leakage-ts",
    term: "Global Scaler / Normalization Leakage in Time Series",
    aka: [
      "scaler leakage",
      "normalization leakage",
      "fit_transform before split",
      "full-series standardization",
      "decomposition leakage"
    ],
    domain: "forecasting-time-series",
    short: "Fit scalers, decompositions and imputers on training periods only, never on the full series.",
    definition: "Scaling, normalization, seasonal decomposition and imputation all estimate parameters from data, so fitting them on the whole series before the train/test split copies information from the test period into the training rows. A mean or standard deviation that includes a later surge shifts every training value, and a centered moving average or an STL fit uses future observations to set the trend at the split point. Fit each transform on the training window of each fold, then apply it unchanged to the test window.",
    voiceLineage: {
      primaryVoice: "Rob Hyndman · Leakage & Validation",
      voiceId: "rob-hyndman",
      traditionNote: "Time-series cross-validation practice that refits every data-dependent step, transforms included, inside each training window."
    },
    typicalValues: [
      "`scaler.fit(train)` then `scaler.transform(test)`; never `fit_transform` on the full series",
      "Centered moving averages and two-sided filters need future points at the split; use trailing versions for features",
      "Per-series mean scaling in global models: compute the scale from the context window only"
    ],
    implementationNotes: [
      "Wrap scaling, imputation and decomposition in a pipeline object that is refit inside every walk-forward fold.",
      "Use causal (trailing) windows for any rolling statistic used as a feature.",
      "Recompute seasonal indices or STL components from training data only at each origin.",
      "Add a test that perturbs the test window and asserts that the training features do not change."
    ],
    antiPatterns: [
      "`StandardScaler().fit_transform(df)` on the full history, followed by `TimeSeriesSplit`.",
      "Running STL on the entire series and using its seasonal component as a feature in a backtest.",
      "Imputing missing weeks with the global series mean, which includes the test period.",
      "Min-max scaling with the all-time maximum, so training rows encode how high the future will go."
    ],
    triggerPhrases: [
      "normalize the time series",
      "scale features before training",
      "standardize the data then split",
      "deseasonalize the series first",
      "preprocess the whole dataset",
      "fit_transform on time series"
    ],
    companionTerms: [
      "walk-forward-validation",
      "data-leakage"
    ],
    relatedTerms: [
      "time-series-decomposition",
      "lag-and-rolling-features",
      "future-exogenous-leakage",
      "train-val-test-split-hygiene"
    ],
    promptRule: "Fit every scaler, imputer and decomposition on the training window of each fold and apply it unchanged to the test window.",
    promptAvoid: "fit_transform or STL on the full series before the train/test split.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Mean-scaling eight weeks of sales. Fit on the full series, the scale mean is 112.5 because test weeks 7–8 surged, so every training row is rescaled with future information; fit on weeks 1–6 it is 101.7.",
      leftTable: {
        name: "weekly_units",
        columns: [
          "week",
          "units",
          "split"
        ],
        rows: [
          [
            1,
            100,
            "train"
          ],
          [
            2,
            104,
            "train"
          ],
          [
            3,
            98,
            "train"
          ],
          [
            4,
            102,
            "train"
          ],
          [
            5,
            106,
            "train"
          ],
          [
            6,
            100,
            "train"
          ],
          [
            7,
            140,
            "test"
          ],
          [
            8,
            150,
            "test"
          ]
        ]
      },
      modes: [
        {
          id: "full-series",
          label: "Scaler fit on the full series",
          sqlSnippet: "SELECT week, split, units,\n  AVG(units) OVER () AS scale_mean,\n  ROUND(units / AVG(units) OVER (), 3) AS units_scaled\nFROM weekly_units ORDER BY week;",
          outputColumns: [
            "week",
            "split",
            "units",
            "scale_mean",
            "units_scaled"
          ],
          outputRows: [
            [
              1,
              "train",
              100,
              112.5,
              0.889
            ],
            [
              2,
              "train",
              104,
              112.5,
              0.924
            ],
            [
              3,
              "train",
              98,
              112.5,
              0.871
            ],
            [
              4,
              "train",
              102,
              112.5,
              0.907
            ],
            [
              5,
              "train",
              106,
              112.5,
              0.942
            ],
            [
              6,
              "train",
              100,
              112.5,
              0.889
            ],
            [
              7,
              "test",
              140,
              112.5,
              1.244
            ],
            [
              8,
              "test",
              150,
              112.5,
              1.333
            ]
          ],
          status: "error",
          metricReadout: {
            label: "Scale mean",
            value: "112.5",
            delta: "+10.7% over the train-only mean, set by test weeks 7–8"
          },
          highlightRows: [
            6,
            7
          ]
        },
        {
          id: "train-only",
          label: "Scaler fit on train weeks only",
          sqlSnippet: "SELECT week, split, units,\n  AVG(units) FILTER (WHERE split = 'train') OVER () AS scale_mean,\n  ROUND(units / AVG(units) FILTER (WHERE split = 'train') OVER (), 3) AS units_scaled\nFROM weekly_units ORDER BY week;",
          outputColumns: [
            "week",
            "split",
            "units",
            "scale_mean",
            "units_scaled"
          ],
          outputRows: [
            [
              1,
              "train",
              100,
              101.7,
              0.984
            ],
            [
              2,
              "train",
              104,
              101.7,
              1.023
            ],
            [
              3,
              "train",
              98,
              101.7,
              0.964
            ],
            [
              4,
              "train",
              102,
              101.7,
              1.003
            ],
            [
              5,
              "train",
              106,
              101.7,
              1.043
            ],
            [
              6,
              "train",
              100,
              101.7,
              0.984
            ],
            [
              7,
              "test",
              140,
              101.7,
              1.377
            ],
            [
              8,
              "test",
              150,
              101.7,
              1.475
            ]
          ],
          status: "ok",
          metricReadout: {
            label: "Scale mean",
            value: "101.7",
            delta: "weeks 1–6 only; the surge stays out of training"
          },
          highlightRows: [
            6,
            7
          ]
        }
      ]
    }
  },
  {
    slug: "horizon-specific-error-curve",
    term: "Horizon-Specific Error Decay Curve",
    aka: [
      "error by horizon",
      "horizon-wise accuracy",
      "forecast error decay",
      "accuracy by lead time",
      "per-horizon backtest"
    ],
    domain: "forecasting-time-series",
    short: "Report accuracy per horizon (h = 1, 7, 14, 28); one averaged number hides how fast error grows.",
    definition: "Forecast error grows with the horizon because each step ahead adds uncertainty that history cannot resolve. Averaging errors across h = 1 to 28 into one MAE or WAPE blends the easy short horizons with the hard long ones, so the headline flatters decisions made far ahead and understates the accuracy of near-term ones. Evaluate and report error as a curve over the horizon, aligned to the lead time at which each business decision is actually made.",
    voiceLineage: {
      primaryVoice: "Rob Hyndman · Leakage & Validation",
      voiceId: "rob-hyndman",
      traditionNote: "Forecast evaluation practice that computes accuracy separately for each horizon from rolling-origin test sets."
    },
    typicalValues: [
      "Report h = 1, 7, 14, 28 for daily models and h = 1, 4, 13 for weekly ones",
      "Stationary series plateau: interval width approaches the unconditional spread",
      "Random-walk-like series: width keeps growing, roughly with √h"
    ],
    implementationNotes: [
      "Store backtest errors keyed by (origin, horizon, series), not only by (date, series).",
      "Plot error against h with a band across origins, and compare each model with the seasonal naive curve at every horizon.",
      "Choose models per decision lead time: replenishment at h = 7 may favor a different model than budgeting at h = 13 weeks.",
      "Weight the headline metric by the horizons the business actually acts on."
    ],
    antiPatterns: [
      "Reporting one WAPE averaged over a 28-day horizon and calling the model accurate for 4-week planning.",
      "Comparing models that were scored on different horizon mixes.",
      "Evaluating only one-step-ahead fits and deploying a 13-week forecast.",
      "Assuming error is flat across horizons when sizing safety stock for long lead times."
    ],
    triggerPhrases: [
      "how accurate is the forecast",
      "forecast accuracy over time",
      "is the 4 week forecast reliable",
      "accuracy for next month",
      "how far out can we forecast",
      "forecast horizon accuracy"
    ],
    companionTerms: [
      "walk-forward-validation",
      "prediction-interval"
    ],
    relatedTerms: [
      "direct-vs-recursive-multi-step",
      "naive-seasonal-naive-baseline",
      "arima-sarima",
      "mape-trap-vs-mase-wape"
    ],
    promptRule: "Report forecast error separately at each decision-relevant horizon (for example h = 1, 7, 14, 28) instead of one averaged figure.",
    promptAvoid: "a single accuracy number averaged across all horizons.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "An AR(1) with φ = 0.9 and σ = 5: the 95% interval is 19.6 wide at h = 1, 39.5 at h = 7 and 44.9 at h = 28, where it levels off. Set d = 1 and it reaches 103.7 at h = 28 and keeps growing.",
      xLabel: "Horizon h (days ahead)",
      yLabel: "Daily units",
      xRange: [
        1,
        28
      ],
      yRange: [
        0,
        240
      ],
      formulaId: "arima-forecast",
      sliders: [
        {
          id: "horizon",
          label: "Horizon h",
          min: 1,
          max: 28,
          step: 1,
          defaultValue: 7,
          unit: "days"
        },
        {
          id: "phi",
          label: "AR coefficient φ",
          min: 0,
          max: 0.98,
          step: 0.01,
          defaultValue: 0.9
        },
        {
          id: "d",
          label: "Differencing d (1 = random walk)",
          min: 0,
          max: 1,
          step: 1,
          defaultValue: 0
        },
        {
          id: "sigma",
          label: "One-step error sd σ",
          min: 2,
          max: 12,
          step: 1,
          defaultValue: 5
        }
      ],
      presets: [
        {
          label: "h = 1",
          values: {
            horizon: 1
          }
        },
        {
          label: "h = 28, stationary",
          values: {
            horizon: 28,
            d: 0
          }
        },
        {
          label: "h = 28, random walk",
          values: {
            horizon: 28,
            d: 1
          }
        }
      ],
      readouts: [
        {
          id: "widthAtH",
          label: "95% interval width at h",
          unit: "units"
        },
        {
          id: "longRunWidth",
          label: "Width it levels off at",
          unit: "units"
        },
        {
          id: "pointAtH",
          label: "Point forecast at h",
          unit: "units"
        },
        {
          id: "shockHalfLife",
          label: "Shock half-life",
          unit: "days"
        }
      ]
    }
  },
  {
    slug: "asymmetric-loss-under-vs-over",
    term: "Asymmetric Forecast Loss (Stockout vs. Overstock)",
    aka: [
      "newsvendor critical ratio",
      "asymmetric cost of error",
      "underforecast vs overforecast cost",
      "cost-weighted forecast",
      "critical fractile"
    ],
    domain: "forecasting-time-series",
    short: "When stockouts cost more than overstock, forecast the quantile c_u/(c_u+c_o), not the mean.",
    definition: "When under-forecasting costs c_u per unit (lost margin, lost customers) and over-forecasting costs c_o per unit (holding, markdown, waste), the cost-minimizing forecast is the quantile q = c_u / (c_u + c_o) of the demand distribution, the newsvendor critical ratio. Symmetric losses such as RMSE and MAE target the mean and the median, which are optimal only when the two costs are equal. Translate business costs into a target quantile, train or post-process for that quantile with pinball loss, and evaluate with the same asymmetric cost.",
    voiceLineage: {
      primaryVoice: "Rob Hyndman · Leakage & Validation",
      voiceId: "rob-hyndman",
      traditionNote: "Decision-focused forecasting practice that derives the point forecast to act on from the loss function rather than defaulting to the mean."
    },
    typicalValues: [
      "c_u = 4 and c_o = 1 per unit gives q = 4 / 5 = 0.80",
      "When waste costs more than a lost sale (c_o > c_u), q falls below 0.5, as for many perishables",
      "High-margin items with costly stockouts: q of 0.9 or higher"
    ],
    implementationNotes: [
      "Get c_u and c_o per unit from finance, including lost future sales and markdown costs, not just purchase price.",
      "Compute q = c_u / (c_u + c_o) per category and store it with the forecast configuration.",
      "Train a quantile model at q, or read q from a calibrated predictive distribution.",
      "Score models on expected cost or pinball loss at q, not on RMSE."
    ],
    antiPatterns: [
      "Ordering the mean forecast for a product where a stockout costs four times an unsold unit.",
      "Selecting the model with the lowest RMSE and then adding an arbitrary 20% buffer.",
      "Using one global service level for perishables and long-life goods alike.",
      "Flagging forecast bias as a defect when the forecast deliberately targets q = 0.8."
    ],
    triggerPhrases: [
      "stockouts cost more than overstock",
      "how much should we order",
      "forecast for inventory decisions",
      "cost of under forecasting",
      "we keep running out of stock",
      "optimize the forecast for cost"
    ],
    companionTerms: [
      "quantile-forecasting-pinball",
      "safety-stock-reorder-point"
    ],
    relatedTerms: [
      "prediction-interval",
      "stockout-censored-demand",
      "lead-time-demand-distribution",
      "forecast-bias-tracking-signal"
    ],
    promptRule: "Derive the target quantile q = c_u / (c_u + c_o) from per-unit shortage and excess costs, forecast that quantile, and evaluate with the same cost.",
    promptAvoid: "acting on the mean forecast when shortage and excess costs differ.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Demand is normal(100, 20) with c_u = 4 and c_o = 1, so q = 0.8. Forecasting the mean covers 50% of outcomes at expected pinball loss 7.98; the optimum is 116.8 units at 5.60, covering 80%.",
      xLabel: "Forecast (units)",
      yLabel: "Expected pinball loss",
      xRange: [
        40,
        160
      ],
      yRange: [
        0,
        60
      ],
      formulaId: "pinball-quantile",
      sliders: [
        {
          id: "tau",
          label: "Critical ratio q = c_u / (c_u + c_o)",
          min: 0.05,
          max: 0.95,
          step: 0.05,
          defaultValue: 0.8
        },
        {
          id: "forecast",
          label: "Your forecast",
          min: 40,
          max: 160,
          step: 1,
          defaultValue: 100,
          unit: "units"
        },
        {
          id: "sigma",
          label: "Demand sd",
          min: 5,
          max: 40,
          step: 1,
          defaultValue: 20,
          unit: "units"
        }
      ],
      presets: [
        {
          label: "Equal costs (q = 0.5)",
          values: {
            tau: 0.5,
            forecast: 100
          }
        },
        {
          label: "Stockout 4× overstock (q = 0.8)",
          values: {
            tau: 0.8,
            forecast: 117
          }
        },
        {
          label: "Waste-heavy perishable (q = 0.3)",
          values: {
            tau: 0.3,
            forecast: 90
          }
        }
      ],
      readouts: [
        {
          id: "optimalForecast",
          label: "Cost-minimizing forecast",
          unit: "units"
        },
        {
          id: "lossAtForecast",
          label: "Expected loss at your forecast"
        },
        {
          id: "lossAtOptimal",
          label: "Expected loss at the optimum"
        },
        {
          id: "serviceLevel",
          label: "Chance demand is covered",
          unit: "%"
        }
      ]
    }
  },
  {
    slug: "vintage-data-point-in-time-ts",
    term: "Vintage Data (As-Known-At-Forecast-Time)",
    aka: [
      "real-time data vintages",
      "as-of data",
      "first-release values",
      "revision-aware backtest",
      "data vintage"
    ],
    domain: "forecasting-time-series",
    short: "Backtest on data as it was known at each forecast origin, not on later revised or restated values.",
    definition: "Many forecasting inputs are revised after first publication: macroeconomic releases, ERP sales restated after returns and credits, late-posted orders and reclassified accounts. A backtest that reads today's revised table gives each historical origin cleaner and later information than the live forecast had, so measured accuracy is too optimistic. Store every value with its publication timestamp and rebuild the training data as of each origin before refitting.",
    voiceLineage: {
      primaryVoice: "Rob Hyndman · Leakage & Validation",
      voiceId: "rob-hyndman",
      traditionNote: "Real-time forecasting practice that evaluates models on the data vintages actually available at each forecast date."
    },
    typicalValues: [
      "Macro releases: advance, second and third estimates, then annual and benchmark revisions",
      "ERP sales: returns, credits and late postings can restate recent months for weeks after close",
      "Keep `published_at` (or `valid_from`) on every fact used as a forecast input"
    ],
    implementationNotes: [
      "Snapshot or bitemporally version input tables with a publication or load timestamp.",
      "In the backtest, filter each origin's training data to rows with `published_at <= origin`, keeping the latest such version.",
      "Compare first-release and latest-vintage accuracy; the gap shows how much revisions flatter the backtest.",
      "If only the latest values exist, start archiving vintages now and caveat historical backtests."
    ],
    antiPatterns: [
      "Backtesting a monthly revenue forecast on the current, fully restated revenue table.",
      "Training on the final revised GDP series while production consumes the advance estimate.",
      "Overwriting fact rows in place on restatement, which erases what was known when.",
      "Joining the latest exchange-rate table to history without an as-of condition."
    ],
    triggerPhrases: [
      "backtest the forecast on history",
      "numbers were restated",
      "data gets revised later",
      "use the latest data for the backtest",
      "as of date backtest",
      "first release vs revised"
    ],
    companionTerms: [
      "walk-forward-validation",
      "time-travel-snapshots"
    ],
    relatedTerms: [
      "feature-store-point-in-time",
      "future-exogenous-leakage",
      "data-leakage",
      "late-arriving-data"
    ],
    promptRule: "Rebuild each backtest origin's training data from values published on or before that origin, keeping vintage timestamps on all inputs.",
    promptAvoid: "backtesting on the latest revised or restated history.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Revenue months are revised after first release. A backtest at origin 2026-06-06 that reads the latest vintage sees April at 1,065 and May at 1,050, values published after that date; as of the origin they were 1,010 and 1,020.",
      leftTable: {
        name: "revenue_vintages",
        columns: [
          "month",
          "published_at",
          "revenue_k"
        ],
        rows: [
          [
            "2026-03",
            "2026-04-05",
            980
          ],
          [
            "2026-03",
            "2026-05-10",
            1040
          ],
          [
            "2026-04",
            "2026-05-05",
            1010
          ],
          [
            "2026-04",
            "2026-06-08",
            1065
          ],
          [
            "2026-05",
            "2026-06-05",
            1020
          ],
          [
            "2026-05",
            "2026-07-07",
            1050
          ]
        ]
      },
      modes: [
        {
          id: "latest",
          label: "Latest vintage",
          sqlSnippet: "SELECT month, published_at, revenue_k\nFROM revenue_vintages\nQUALIFY ROW_NUMBER() OVER (PARTITION BY month ORDER BY published_at DESC) = 1\nORDER BY month;",
          outputColumns: [
            "month",
            "published_at",
            "revenue_k"
          ],
          outputRows: [
            [
              "2026-03",
              "2026-05-10",
              1040
            ],
            [
              "2026-04",
              "2026-06-08",
              1065
            ],
            [
              "2026-05",
              "2026-07-07",
              1050
            ]
          ],
          status: "warn",
          metricReadout: {
            label: "3-month mean fed to the 2026-06-06 origin",
            value: "1,051.7",
            delta: "+2.8% vs what was known then"
          },
          highlightRows: [
            1,
            2
          ]
        },
        {
          id: "as-of",
          label: "As of the forecast origin",
          sqlSnippet: "SELECT month, published_at, revenue_k\nFROM revenue_vintages\nWHERE published_at <= DATE '2026-06-06'\nQUALIFY ROW_NUMBER() OVER (PARTITION BY month ORDER BY published_at DESC) = 1\nORDER BY month;",
          outputColumns: [
            "month",
            "published_at",
            "revenue_k"
          ],
          outputRows: [
            [
              "2026-03",
              "2026-05-10",
              1040
            ],
            [
              "2026-04",
              "2026-05-05",
              1010
            ],
            [
              "2026-05",
              "2026-06-05",
              1020
            ]
          ],
          status: "ok",
          metricReadout: {
            label: "3-month mean fed to the 2026-06-06 origin",
            value: "1,023.3",
            delta: "matches the inputs the live forecast had"
          },
          highlightRows: [
            1,
            2
          ]
        }
      ]
    }
  },
  {
    slug: "purged-embargo-time-cv",
    term: "Purged & Embargoed Time-Series CV",
    aka: [
      "purged cross-validation",
      "embargo period",
      "purged k-fold",
      "label overlap leakage",
      "combinatorial purged CV"
    ],
    domain: "forecasting-time-series",
    short: "Drop training rows whose labels overlap the test window, plus a gap after it, so folds don't leak.",
    definition: "When a row's label spans several future periods, such as a 2-week-ahead target or a 30-day return, training rows just before the test block have labels that overlap it, so the model trains on outcomes it is then scored on. Purging removes those training rows, and an embargo also removes a gap of rows right after the test block, whose lagged features were computed from test-period values. Both matter most in blocked k-fold or combinatorial CV, where training data sits on both sides of the test block, and the purge length should equal the label horizon.",
    voiceLineage: {
      primaryVoice: "Rob Hyndman · Leakage & Validation",
      voiceId: "rob-hyndman",
      traditionNote: "Backtesting practice, popularized in financial machine learning, of purging and embargoing training samples adjacent to each test block."
    },
    typicalValues: [
      "Purge length = label horizon (a 2-week target means purging 2 weeks before each test block)",
      "Embargo of roughly the longest lag or rolling window used in features, placed after the test block",
      "Walk-forward splits need only the pre-test gap; blocked k-fold needs both purge and embargo"
    ],
    implementationNotes: [
      "Record each row's label window [t+1, t+h] and drop training rows whose window intersects the test block.",
      "Drop an embargo of rows after the test block equal to the longest feature lag or rolling window.",
      "In scikit-learn walk-forward splits, set `TimeSeriesSplit(gap=h)` to purge before each test fold.",
      "Report how many training rows were purged so the cost of the safeguard is visible."
    ],
    antiPatterns: [
      "Using blocked k-fold on overlapping 30-day labels with no purge.",
      "Setting `gap=0` when the target is a 4-week-ahead sum.",
      "Purging before the test block but training on the week right after it, whose lag features read test values.",
      "Shuffled k-fold on daily rows with multi-day labels."
    ],
    triggerPhrases: [
      "cross validate time series with overlapping labels",
      "blocked k fold for time series",
      "my backtest leaks across folds",
      "embargo between train and test",
      "label horizon overlap",
      "purge training data"
    ],
    companionTerms: [
      "walk-forward-validation",
      "data-leakage"
    ],
    relatedTerms: [
      "expanding-vs-sliding-window",
      "train-val-test-split-hygiene",
      "lag-and-rolling-features",
      "cross-validation-stratified-group"
    ],
    promptRule: "Purge training rows whose label windows overlap each test block and embargo rows after it whose features read test-period values.",
    promptAvoid: "adjacent train and test folds when labels span multiple periods.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Three blocked folds over 12 weeks with a 2-week-ahead label. Without purging, 8 of 30 training weeks overlap or read a test block; purging 2 weeks before and embargoing 1 week after removes them.",
      rowLabels: [
        "Fold A (test W3–W4)",
        "Fold B (test W7–W8)",
        "Fold C (test W11–W12)"
      ],
      colLabels: [
        "W1",
        "W2",
        "W3",
        "W4",
        "W5",
        "W6",
        "W7",
        "W8",
        "W9",
        "W10",
        "W11",
        "W12"
      ],
      colorScale: "status",
      modes: [
        {
          id: "naive",
          label: "Blocked k-fold, no purge",
          cells: [
            [
              {
                value: 3,
                display: "leak",
                detail: "W1's 2-week label window (W2–W3) overlaps the test block: the model trains on outcomes it is scored on",
                state: "warn"
              },
              {
                value: 3,
                display: "leak",
                detail: "W2's 2-week label window (W3–W4) overlaps the test block: the model trains on outcomes it is scored on",
                state: "warn"
              },
              {
                value: 2,
                display: "test",
                detail: "Fold A: week 3 is in the test block (W3–W4)"
              },
              {
                value: 2,
                display: "test",
                detail: "Fold A: week 4 is in the test block (W3–W4)"
              },
              {
                value: 3,
                display: "leak",
                detail: "W5 sits right after the test block; its 1-week lag features read test-period values",
                state: "warn"
              },
              {
                value: 1,
                display: "train",
                detail: "Fold A: week 6 is clean training data"
              },
              {
                value: 1,
                display: "train",
                detail: "Fold A: week 7 is clean training data"
              },
              {
                value: 1,
                display: "train",
                detail: "Fold A: week 8 is clean training data"
              },
              {
                value: 1,
                display: "train",
                detail: "Fold A: week 9 is clean training data"
              },
              {
                value: 1,
                display: "train",
                detail: "Fold A: week 10 is clean training data"
              },
              {
                value: 1,
                display: "train",
                detail: "Fold A: week 11 is clean training data"
              },
              {
                value: 1,
                display: "train",
                detail: "Fold A: week 12 is clean training data"
              }
            ],
            [
              {
                value: 1,
                display: "train",
                detail: "Fold B: week 1 is clean training data"
              },
              {
                value: 1,
                display: "train",
                detail: "Fold B: week 2 is clean training data"
              },
              {
                value: 1,
                display: "train",
                detail: "Fold B: week 3 is clean training data"
              },
              {
                value: 1,
                display: "train",
                detail: "Fold B: week 4 is clean training data"
              },
              {
                value: 3,
                display: "leak",
                detail: "W5's 2-week label window (W6–W7) overlaps the test block: the model trains on outcomes it is scored on",
                state: "warn"
              },
              {
                value: 3,
                display: "leak",
                detail: "W6's 2-week label window (W7–W8) overlaps the test block: the model trains on outcomes it is scored on",
                state: "warn"
              },
              {
                value: 2,
                display: "test",
                detail: "Fold B: week 7 is in the test block (W7–W8)"
              },
              {
                value: 2,
                display: "test",
                detail: "Fold B: week 8 is in the test block (W7–W8)"
              },
              {
                value: 3,
                display: "leak",
                detail: "W9 sits right after the test block; its 1-week lag features read test-period values",
                state: "warn"
              },
              {
                value: 1,
                display: "train",
                detail: "Fold B: week 10 is clean training data"
              },
              {
                value: 1,
                display: "train",
                detail: "Fold B: week 11 is clean training data"
              },
              {
                value: 1,
                display: "train",
                detail: "Fold B: week 12 is clean training data"
              }
            ],
            [
              {
                value: 1,
                display: "train",
                detail: "Fold C: week 1 is clean training data"
              },
              {
                value: 1,
                display: "train",
                detail: "Fold C: week 2 is clean training data"
              },
              {
                value: 1,
                display: "train",
                detail: "Fold C: week 3 is clean training data"
              },
              {
                value: 1,
                display: "train",
                detail: "Fold C: week 4 is clean training data"
              },
              {
                value: 1,
                display: "train",
                detail: "Fold C: week 5 is clean training data"
              },
              {
                value: 1,
                display: "train",
                detail: "Fold C: week 6 is clean training data"
              },
              {
                value: 1,
                display: "train",
                detail: "Fold C: week 7 is clean training data"
              },
              {
                value: 1,
                display: "train",
                detail: "Fold C: week 8 is clean training data"
              },
              {
                value: 3,
                display: "leak",
                detail: "W9's 2-week label window (W10–W11) overlaps the test block: the model trains on outcomes it is scored on",
                state: "warn"
              },
              {
                value: 3,
                display: "leak",
                detail: "W10's 2-week label window (W11–W12) overlaps the test block: the model trains on outcomes it is scored on",
                state: "warn"
              },
              {
                value: 2,
                display: "test",
                detail: "Fold C: week 11 is in the test block (W11–W12)"
              },
              {
                value: 2,
                display: "test",
                detail: "Fold C: week 12 is in the test block (W11–W12)"
              }
            ]
          ],
          summaryReadout: {
            label: "Training weeks touching a test block",
            value: "8 of 30"
          }
        },
        {
          id: "purged",
          label: "Purged (h = 2) + 1-week embargo",
          cells: [
            [
              {
                value: 0,
                display: "purged",
                detail: "W1's 2-week label window (W2–W3) overlaps the test block, so the row is removed",
                state: "pruned"
              },
              {
                value: 0,
                display: "purged",
                detail: "W2's 2-week label window (W3–W4) overlaps the test block, so the row is removed",
                state: "pruned"
              },
              {
                value: 2,
                display: "test",
                detail: "Fold A: week 3 is in the test block (W3–W4)"
              },
              {
                value: 2,
                display: "test",
                detail: "Fold A: week 4 is in the test block (W3–W4)"
              },
              {
                value: 0,
                display: "embargo",
                detail: "W5 sits right after the test block; its lag features read test weeks, so it is embargoed",
                state: "pruned"
              },
              {
                value: 1,
                display: "train",
                detail: "Fold A: week 6 is clean training data"
              },
              {
                value: 1,
                display: "train",
                detail: "Fold A: week 7 is clean training data"
              },
              {
                value: 1,
                display: "train",
                detail: "Fold A: week 8 is clean training data"
              },
              {
                value: 1,
                display: "train",
                detail: "Fold A: week 9 is clean training data"
              },
              {
                value: 1,
                display: "train",
                detail: "Fold A: week 10 is clean training data"
              },
              {
                value: 1,
                display: "train",
                detail: "Fold A: week 11 is clean training data"
              },
              {
                value: 1,
                display: "train",
                detail: "Fold A: week 12 is clean training data"
              }
            ],
            [
              {
                value: 1,
                display: "train",
                detail: "Fold B: week 1 is clean training data"
              },
              {
                value: 1,
                display: "train",
                detail: "Fold B: week 2 is clean training data"
              },
              {
                value: 1,
                display: "train",
                detail: "Fold B: week 3 is clean training data"
              },
              {
                value: 1,
                display: "train",
                detail: "Fold B: week 4 is clean training data"
              },
              {
                value: 0,
                display: "purged",
                detail: "W5's 2-week label window (W6–W7) overlaps the test block, so the row is removed",
                state: "pruned"
              },
              {
                value: 0,
                display: "purged",
                detail: "W6's 2-week label window (W7–W8) overlaps the test block, so the row is removed",
                state: "pruned"
              },
              {
                value: 2,
                display: "test",
                detail: "Fold B: week 7 is in the test block (W7–W8)"
              },
              {
                value: 2,
                display: "test",
                detail: "Fold B: week 8 is in the test block (W7–W8)"
              },
              {
                value: 0,
                display: "embargo",
                detail: "W9 sits right after the test block; its lag features read test weeks, so it is embargoed",
                state: "pruned"
              },
              {
                value: 1,
                display: "train",
                detail: "Fold B: week 10 is clean training data"
              },
              {
                value: 1,
                display: "train",
                detail: "Fold B: week 11 is clean training data"
              },
              {
                value: 1,
                display: "train",
                detail: "Fold B: week 12 is clean training data"
              }
            ],
            [
              {
                value: 1,
                display: "train",
                detail: "Fold C: week 1 is clean training data"
              },
              {
                value: 1,
                display: "train",
                detail: "Fold C: week 2 is clean training data"
              },
              {
                value: 1,
                display: "train",
                detail: "Fold C: week 3 is clean training data"
              },
              {
                value: 1,
                display: "train",
                detail: "Fold C: week 4 is clean training data"
              },
              {
                value: 1,
                display: "train",
                detail: "Fold C: week 5 is clean training data"
              },
              {
                value: 1,
                display: "train",
                detail: "Fold C: week 6 is clean training data"
              },
              {
                value: 1,
                display: "train",
                detail: "Fold C: week 7 is clean training data"
              },
              {
                value: 1,
                display: "train",
                detail: "Fold C: week 8 is clean training data"
              },
              {
                value: 0,
                display: "purged",
                detail: "W9's 2-week label window (W10–W11) overlaps the test block, so the row is removed",
                state: "pruned"
              },
              {
                value: 0,
                display: "purged",
                detail: "W10's 2-week label window (W11–W12) overlaps the test block, so the row is removed",
                state: "pruned"
              },
              {
                value: 2,
                display: "test",
                detail: "Fold C: week 11 is in the test block (W11–W12)"
              },
              {
                value: 2,
                display: "test",
                detail: "Fold C: week 12 is in the test block (W11–W12)"
              }
            ]
          ],
          summaryReadout: {
            label: "Clean training weeks kept",
            value: "22 of 30 (8 removed)"
          }
        }
      ]
    }
  },
  {
    slug: "promotional-pantry-loading",
    term: "Promotional Pull-Forward (Pantry Loading)",
    aka: [
      "pantry loading",
      "promotional pull-forward",
      "post-promotion dip",
      "stockpiling effect",
      "promo lead-lag effects"
    ],
    domain: "forecasting-time-series",
    short: "Promos pull demand forward; flag post-promo weeks so the dip isn't read as a demand collapse.",
    definition: "Deep or frequent promotions on storable goods lead customers to stockpile, so part of the promo lift is borrowed from the following weeks rather than new demand. Sales then dip below baseline for a few weeks after the promotion, and a model without lead and lag promo indicators either absorbs the spike into its baseline or reads the dip as a real decline. Encode pre-promo, promo and post-promo windows as separate regressors and measure net lift over the whole window.",
    voiceLineage: {
      primaryVoice: "Rob Hyndman · Demand & Supply Edge Cases",
      voiceId: "rob-hyndman",
      traditionNote: "Dynamic-regression forecasting practice that models promotions with leading and lagged indicators so effects before and after the event are estimated explicitly."
    },
    typicalValues: [
      "Post-promo dips often last 1–4 weeks on storable categories",
      "Net incremental lift = promo-window lift minus the pre-promo and post-promo dips",
      "Perishables show little pull-forward; storables such as detergent, paper and drinks show the most"
    ],
    implementationNotes: [
      "Add indicator columns promo_pre_1, promo_on and promo_post_1 to promo_post_k, choosing k from the observed dip length.",
      "Include promo depth (discount %) and frequency, since deeper and more frequent promotions cause more stockpiling.",
      "Report net lift across the pre, during and post window, not promo-week lift alone.",
      "Flag promo weeks before fitting the baseline model so the spike does not inflate it."
    ],
    antiPatterns: [
      "Training a univariate model through promo spikes, inflating the baseline for normal weeks.",
      "Flagging only promo weeks and attributing the post-promo dip to a demand decline.",
      "Reporting promo ROI on promo-week units without subtracting the pull-forward dip.",
      "Cutting a reorder after a post-promo dip that was predictable from the calendar."
    ],
    triggerPhrases: [
      "sales dropped after the promotion",
      "promo forecasting",
      "post promo dip",
      "forecast sales during promotions",
      "is the promo incremental",
      "demand fell after the sale"
    ],
    companionTerms: [
      "exogenous-regressors-arimax",
      "halo-effect-cannibalization"
    ],
    relatedTerms: [
      "holiday-moving-event-windows",
      "sku-cannibalization-cross-effect",
      "forecast-value-added-fva",
      "price-elasticity-of-demand"
    ],
    promptRule: "Model promotions with pre-promo, promo and post-promo indicators and report net lift across the full window.",
    promptAvoid: "promo-week-only flags that read the post-promo dip as organic decline.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "A 60% promo every 4 weeks. Without promo flags the fitted level overstates normal weeks by 15.0% and misses promo weeks by 28.7% (MAE 22.9 vs 4.03 with flags). Post-promo dip flags apply the same fix to the weeks after.",
      xLabel: "Week",
      yLabel: "Weekly units",
      xRange: [
        0,
        52
      ],
      yRange: [
        60,
        240
      ],
      formulaId: "promo-regressor",
      sliders: [
        {
          id: "promoLift",
          label: "Promo lift",
          min: 0,
          max: 100,
          step: 5,
          defaultValue: 60,
          unit: "%"
        },
        {
          id: "promoEvery",
          label: "Promo every n weeks",
          min: 2,
          max: 13,
          step: 1,
          defaultValue: 4,
          unit: "weeks"
        },
        {
          id: "noise",
          label: "Noise (sd)",
          min: 0,
          max: 15,
          step: 1,
          defaultValue: 5
        }
      ],
      presets: [
        {
          label: "Deep promo every 3 weeks",
          values: {
            promoLift: 90,
            promoEvery: 3
          }
        },
        {
          label: "Quarterly promo",
          values: {
            promoLift: 40,
            promoEvery: 13
          }
        },
        {
          label: "No promotions",
          values: {
            promoLift: 0
          }
        }
      ],
      readouts: [
        {
          id: "maeWithout",
          label: "MAE, no promo flags"
        },
        {
          id: "maeWith",
          label: "MAE, with promo flags"
        },
        {
          id: "baselineInflation",
          label: "Normal weeks overstated by",
          unit: "%"
        },
        {
          id: "promoWeekMiss",
          label: "Promo weeks under-forecast by",
          unit: "%"
        }
      ]
    }
  },
  {
    slug: "lead-time-demand-distribution",
    term: "Lead-Time Demand Uncertainty",
    aka: [
      "lead-time variability",
      "demand during lead time",
      "stochastic lead time",
      "supplier lead-time variance",
      "lead-time demand variance"
    ],
    domain: "forecasting-time-series",
    short: "Size safety stock on demand over a variable lead time: both demand and supplier delay vary.",
    definition: "Demand during the replenishment lead time is a sum of daily demands over a lead time that itself varies, so its variance has two parts: L·σ_d² from demand noise and d̄²·σ_L² from lead-time noise. Treating the lead time as a fixed number of days drops the second term, which often dominates for imported or single-source items, and the resulting safety stock is too small. Estimate the lead-time distribution from purchase-order receipts and size buffers on the combined lead-time demand distribution or on simulated demand paths.",
    voiceLineage: {
      primaryVoice: "Rob Hyndman · Demand & Supply Edge Cases",
      voiceId: "rob-hyndman",
      traditionNote: "Inventory-forecasting practice that treats lead time as a random variable and forecasts the full lead-time demand distribution."
    },
    typicalValues: [
      "σ_LTD = √(L̄·σ_d² + d̄²·σ_L²) for independent demand and lead time",
      "d̄ = 20 a day, σ_d = 6, L̄ = 10 days, σ_L = 3 days: σ_LTD = √(360 + 3,600) ≈ 63, against 19 with a fixed lead time",
      "Safety stock = z × σ_LTD, with z = 1.65 for a 95% cycle service level"
    ],
    implementationNotes: [
      "Measure lead time from PO creation to receipt per supplier and lane, and keep the full distribution, not just the mean.",
      "Combine demand and lead-time variance analytically, or simulate demand paths over sampled lead times.",
      "Use the forecast-error distribution, not raw demand variance, for σ_d.",
      "Recompute buffers when a supplier, lane or port changes."
    ],
    antiPatterns: [
      "Plugging the supplier's quoted lead time into a safety-stock formula as a constant.",
      "Using the demand standard deviation instead of the forecast-error standard deviation.",
      "Assuming normal lead-time demand for intermittent items with long, skewed delays.",
      "Averaging lead times across suppliers with very different reliability."
    ],
    triggerPhrases: [
      "how much safety stock",
      "supplier lead times vary",
      "we stock out when shipments are late",
      "lead time uncertainty",
      "reorder point calculation",
      "safety stock with variable lead time"
    ],
    companionTerms: [
      "safety-stock-reorder-point",
      "prediction-interval"
    ],
    relatedTerms: [
      "asymmetric-loss-under-vs-over",
      "bullwhip-effect-amplification",
      "quantile-forecasting-pinball",
      "intermittent-demand-croston"
    ],
    promptRule: "Size safety stock on lead-time demand that combines forecast-error variance with measured lead-time variance.",
    promptAvoid: "a fixed deterministic lead time in the safety-stock formula.",
    demoConfig: {
      archetype: "distribution-drift-lab",
      caption: "Lead-time demand with a fixed 10-day lead time (reference) versus a variable one. Lead-time variability of 1.8 moves KS to 0.202 with the mean almost unchanged, so a buffer sized on the reference covers far fewer cycles.",
      metricLabel: "Units demanded during one replenishment lead time",
      baselineBins: [
        2,
        10,
        24,
        28,
        22,
        10,
        3,
        1
      ],
      binLabels: [
        "<150",
        "150–170",
        "170–190",
        "190–210",
        "210–230",
        "230–250",
        "250–270",
        "270+"
      ],
      sliders: [
        {
          id: "spread",
          label: "Lead-time variability (1 = fixed lead time)",
          min: 1,
          max: 2.5,
          step: 0.1,
          defaultValue: 1
        },
        {
          id: "tailInflate",
          label: "Late-shipment tail",
          min: 0,
          max: 1,
          step: 0.1,
          defaultValue: 0
        }
      ],
      toggles: [
        {
          id: "showReference",
          label: "Show fixed-lead-time distribution",
          defaultChecked: true
        }
      ],
      statLabel: "KS",
      alertThreshold: 0.1
    }
  },
  {
    slug: "tweedie-zero-inflated-loss",
    term: "Tweedie / Zero-Inflated Loss for Sparse Demand",
    aka: [
      "Tweedie objective",
      "zero-inflated negative binomial",
      "Poisson loss for counts",
      "sparse demand loss",
      "hurdle model"
    ],
    domain: "forecasting-time-series",
    short: "Sparse SKU-store sales need Tweedie or zero-inflated losses, not MSE that ignores the zeros.",
    definition: "Daily SKU-store sales are counts with many zeros and a long right tail, which a Gaussian or MSE-trained model treats as symmetric noise around a mean. That model spreads probability over negative and fractional values, underweights the zero mass and blurs occasional large orders, so its quantiles and intervals are badly calibrated. Count-aware objectives such as Poisson, negative binomial, Tweedie (variance power between 1 and 2) or zero-inflated and hurdle models put the right mass at zero and scale the variance with the mean.",
    voiceLineage: {
      primaryVoice: "Rob Hyndman · Demand & Supply Edge Cases",
      voiceId: "rob-hyndman",
      traditionNote: "Probabilistic forecasting practice that matches the predictive distribution to the data type, using count distributions for sparse sales."
    },
    typicalValues: [
      "LightGBM `objective='tweedie'` with `tweedie_variance_power` around 1.1–1.5 is a common start for sparse retail sales",
      "Zero shares above 50% at SKU-store-day grain are common in long-tail retail",
      "Clip forecasts at 0 only as a guard, not as the fix"
    ],
    implementationNotes: [
      "Check the zero share and variance-to-mean ratio per series before choosing a loss.",
      "Use a Tweedie or Poisson objective in gradient boosting, or a negative binomial likelihood in probabilistic models.",
      "When extra zeros come from availability gaps, model the zero process separately (hurdle) or mask unavailable days.",
      "Evaluate with CRPS, pinball loss or scaled errors, not RMSE alone."
    ],
    antiPatterns: [
      "Training an MSE regressor on 70%-zero daily series and clipping negatives to zero afterward.",
      "Building Gaussian prediction intervals that dip below zero for count data.",
      "Dropping zero days to make the data look continuous.",
      "Treating stockout zeros and true no-demand zeros as the same thing."
    ],
    triggerPhrases: [
      "model predicts negative sales",
      "lots of zeros in the sales data",
      "forecast slow moving SKUs",
      "sparse daily store sales",
      "which loss for count data",
      "forecasts are fractional for low sellers"
    ],
    companionTerms: [
      "intermittent-demand-croston",
      "crps-probabilistic-scoring"
    ],
    relatedTerms: [
      "demand-intermittency-adi-cv2",
      "gradient-boosted-trees-gbdt",
      "stockout-censored-demand",
      "quantile-forecasting-pinball"
    ],
    promptRule: "Use a count-aware objective (Poisson, negative binomial, Tweedie or zero-inflated) for sparse sales and evaluate with CRPS or pinball loss.",
    promptAvoid: "MSE or a Gaussian likelihood on zero-heavy count series.",
    demoConfig: {
      archetype: "distribution-drift-lab",
      caption: "70% of days sell zero. A forecast distribution that matches the data scores CRPS 0.513, the floor; remove its zero mass, as a Gaussian MSE model effectively does, and CRPS more than doubles to 1.205.",
      metricLabel: "Daily units, one SKU in one store (forecast vs actual distribution)",
      baselineBins: [
        70,
        14,
        7,
        4,
        2,
        2,
        1
      ],
      binLabels: [
        "0",
        "1",
        "2",
        "3",
        "4",
        "5",
        "6+"
      ],
      sliders: [
        {
          id: "truncateBelow",
          label: "Remove zero mass (1 = never forecasts 0)",
          min: 0,
          max: 1,
          step: 1,
          defaultValue: 0
        },
        {
          id: "meanShift",
          label: "Forecast bias (units)",
          min: 0,
          max: 2,
          step: 0.5,
          defaultValue: 0
        },
        {
          id: "spread",
          label: "Forecast spread (1 = matches actuals)",
          min: 0.5,
          max: 2,
          step: 0.1,
          defaultValue: 1
        }
      ],
      toggles: [
        {
          id: "showReference",
          label: "Show actual distribution",
          defaultChecked: true
        }
      ],
      statLabel: "CRPS",
      alertThreshold: 0.6
    }
  },
  {
    slug: "demand-intermittency-adi-cv2",
    term: "Syntetos-Boylan Demand Classification (ADI / CV²)",
    aka: [
      "ADI CV2 classification",
      "Syntetos-Boylan-Croston classification",
      "demand pattern classification",
      "average demand interval",
      "squared coefficient of variation"
    ],
    domain: "forecasting-time-series",
    short: "Classify SKUs by ADI and CV² as smooth, erratic, intermittent or lumpy, then route each to a method.",
    definition: "The Syntetos–Boylan–Croston scheme classifies each series by its average demand interval (ADI, the mean number of periods between non-zero demands) and the squared coefficient of variation of non-zero demand sizes (CV²). With cut-offs of ADI = 1.32 and CV² = 0.49, series are smooth (regular, stable sizes), erratic (regular, volatile sizes), intermittent (sporadic, stable sizes) or lumpy (sporadic and volatile). Routing each class to a suitable method, such as ETS for smooth series and Croston-type or SBA methods for intermittent ones, beats forcing one method on the whole catalog.",
    voiceLineage: {
      primaryVoice: "Rob Hyndman · Demand & Supply Edge Cases",
      voiceId: "rob-hyndman",
      traditionNote: "Demand-categorization practice from the intermittent-demand literature that selects forecasting methods by series regularity and size variability."
    },
    typicalValues: [
      "ADI = periods / non-zero periods; CV² = (sd / mean)² of non-zero sizes",
      "Cut-offs: ADI 1.32 and CV² 0.49",
      "Recompute classes quarterly; SKUs migrate between classes as they age or are delisted"
    ],
    implementationNotes: [
      "Compute ADI and CV² per series at the grain you forecast (SKU-store-week, not SKU-month).",
      "Route smooth series to ETS, ARIMA or a global model, intermittent ones to Croston, SBA or TSB, and lumpy ones to SBA, aggregation or a stocking rule.",
      "Exclude stockout and unavailable periods before computing ADI so censored zeros do not inflate it.",
      "Evaluate each class with scaled or cost-based metrics; MAPE is unusable on intermittent and lumpy series."
    ],
    antiPatterns: [
      "Running one ARIMA configuration over every SKU, including ones that sell twice a quarter.",
      "Classifying at monthly grain and forecasting weekly.",
      "Counting stockout weeks as zero-demand weeks when computing ADI.",
      "Computing CV² over all periods, zeros included, instead of over non-zero sizes."
    ],
    triggerPhrases: [
      "which forecasting method for each SKU",
      "classify our SKUs",
      "some products sell rarely",
      "forecast method selection",
      "lumpy demand items",
      "segment SKUs for forecasting"
    ],
    companionTerms: [
      "intermittent-demand-croston",
      "abc-xyz-sku-classification"
    ],
    relatedTerms: [
      "tweedie-zero-inflated-loss",
      "global-vs-local-forecast-models",
      "mape-trap-vs-mase-wape",
      "stockout-censored-demand"
    ],
    promptRule: "Classify each series by ADI and CV² (cut-offs 1.32 and 0.49) and route smooth, erratic, intermittent and lumpy classes to suitable methods.",
    promptAvoid: "one forecasting method for every SKU regardless of demand pattern.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "The four Syntetos–Boylan–Croston classes. Switch modes to see the method each class routes to, an example SKU in each, and the class mix of an illustrative 2,000-SKU catalog.",
      rowLabels: [
        "CV² < 0.49 (stable sizes)",
        "CV² ≥ 0.49 (volatile sizes)"
      ],
      colLabels: [
        "ADI < 1.32 (demand most weeks)",
        "ADI ≥ 1.32 (many zero weeks)"
      ],
      colorScale: "sequential",
      modes: [
        {
          id: "route",
          label: "Class and method",
          cells: [
            [
              {
                value: 1,
                display: "Smooth → ETS / ARIMA",
                detail: "Regular demand with stable sizes; standard smoothing, ARIMA or a global model work well"
              },
              {
                value: 2,
                display: "Intermittent → Croston / SBA",
                detail: "Sporadic demand with stable sizes; forecast size and interval separately (Croston, SBA, TSB)"
              }
            ],
            [
              {
                value: 3,
                display: "Erratic → ETS + wide intervals",
                detail: "Demand most weeks but volatile sizes; point forecasts are usable, intervals must be wide"
              },
              {
                value: 4,
                display: "Lumpy → SBA / TSB or stocking rule",
                detail: "Sporadic and volatile; the hardest class, consider aggregation or a min-max stocking rule"
              }
            ]
          ],
          summaryReadout: {
            label: "Cut-offs",
            value: "ADI 1.32 · CV² 0.49"
          }
        },
        {
          id: "example",
          label: "Example SKU per class",
          cells: [
            [
              {
                value: 1.04,
                display: "ADI 1.04 · CV² 0.18",
                detail: "Sells in 48 of 50 weeks, 8–14 units each time"
              },
              {
                value: 2.6,
                display: "ADI 2.60 · CV² 0.21",
                detail: "Sells in 20 of 52 weeks, usually 2–4 units"
              }
            ],
            [
              {
                value: 1.11,
                display: "ADI 1.11 · CV² 0.85",
                detail: "Sells in 47 of 52 weeks, from 1 to 40 units"
              },
              {
                value: 3.4,
                display: "ADI 3.40 · CV² 1.20",
                detail: "Sells in 15 of 51 weeks, from 1 to 60 units"
              }
            ]
          ],
          summaryReadout: {
            label: "Weeks with demand, lumpy example",
            value: "15 of 51"
          }
        },
        {
          id: "share",
          label: "Illustrative 2,000-SKU catalog",
          cells: [
            [
              {
                value: 520,
                display: "520 SKUs (26%)",
                detail: "Smooth: 520 of 2,000 SKUs in this illustrative catalog"
              },
              {
                value: 780,
                display: "780 SKUs (39%)",
                detail: "Intermittent: 780 of 2,000 SKUs in this illustrative catalog"
              }
            ],
            [
              {
                value: 260,
                display: "260 SKUs (13%)",
                detail: "Erratic: 260 of 2,000 SKUs in this illustrative catalog"
              },
              {
                value: 440,
                display: "440 SKUs (22%)",
                detail: "Lumpy: 440 of 2,000 SKUs in this illustrative catalog"
              }
            ]
          ],
          summaryReadout: {
            label: "SKUs needing intermittent methods",
            value: "1,220 of 2,000 (61%)"
          }
        }
      ]
    }
  },
  {
    slug: "sku-cannibalization-cross-effect",
    term: "Cross-SKU Substitution & Cannibalization",
    aka: [
      "cross-price elasticity",
      "demand transference",
      "substitution on stockout",
      "sibling SKU cannibalization",
      "cross-SKU effects"
    ],
    domain: "forecasting-time-series",
    short: "SKUs steal demand from siblings on price cuts and absorb it on stockouts; forecast them jointly.",
    definition: "Products in the same category share demand: a price cut on one SKU lifts it partly by taking sales from its siblings, and a stockout on one SKU pushes part of its demand to substitutes. Forecasting every SKU independently double-counts promo lift at category level and misreads substitutes' stockout-driven spikes as organic growth. Include sibling prices, promotions and availability as regressors, or model category demand and share jointly, so forecasts add up to a believable category total.",
    voiceLineage: {
      primaryVoice: "Rob Hyndman · Demand & Supply Edge Cases",
      voiceId: "rob-hyndman",
      traditionNote: "Retail demand-forecasting practice that models cross-effects between related products instead of treating each series as independent."
    },
    typicalValues: [
      "Cross-price elasticities between close substitutes are usually a fraction of the own-price elasticity",
      "Stockout recapture varies widely: high in commodity categories, low for brand-loyal ones",
      "Check: summed SKU promo lift should exceed category lift by the cannibalized volume"
    ],
    implementationNotes: [
      "Define substitute groups from the category hierarchy, product attributes or basket and switching data.",
      "Add a sibling price index, sibling promo flags and sibling availability as features.",
      "Forecast category volume and SKU share separately, or reconcile SKU forecasts to a category forecast.",
      "Measure net category lift for promotions, not just own-SKU lift."
    ],
    antiPatterns: [
      "Summing independent SKU promo forecasts and reporting the total as incremental category volume.",
      "Training a substitute's model on weeks when the leader was out of stock, without an availability flag.",
      "Delisting a SKU and assuming all of its volume disappears, or that all of it transfers.",
      "Ignoring store-brand price moves when forecasting national-brand SKUs."
    ],
    triggerPhrases: [
      "promo on one product hurt the others",
      "forecast each SKU separately",
      "demand shifted to other products",
      "substitute products",
      "cannibalization between SKUs",
      "what happens if we delist this item"
    ],
    companionTerms: [
      "halo-effect-cannibalization",
      "price-elasticity-of-demand"
    ],
    relatedTerms: [
      "promotional-pantry-loading",
      "stockout-censored-demand",
      "hierarchical-reconciliation",
      "global-vs-local-forecast-models"
    ],
    promptRule: "Model sibling prices, promotions and availability as cross-effects, and check that SKU forecasts sum to a credible category total.",
    promptAvoid: "forecasting every SKU in a category independently.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Illustrative cross-effects for four cola SKUs. A 20% cut on the 12-pack lifts it by 350 units but the category by only 113; when it stocks out, 65% of its demand moves to siblings and shows up as their spike.",
      rowLabels: [
        "Cola 12-pack (event)",
        "Cola 2L (event)",
        "Diet cola 12-pack (event)",
        "Store-brand 12-pack (event)"
      ],
      colLabels: [
        "Cola 12-pack",
        "Cola 2L",
        "Diet cola 12-pack",
        "Store-brand 12-pack"
      ],
      colorScale: "diverging",
      modes: [
        {
          id: "price-cut",
          label: "20% price cut on row SKU",
          cells: [
            [
              {
                value: 35,
                display: "+35%",
                detail: "20% price cut on Cola 12-pack: own lift +350 units on a base of 1,000"
              },
              {
                value: -12,
                display: "−12%",
                detail: "20% price cut on Cola 12-pack: Cola 2L −96 units of 800"
              },
              {
                value: -6,
                display: "−6%",
                detail: "20% price cut on Cola 12-pack: Diet cola 12-pack −36 units of 600"
              },
              {
                value: -15,
                display: "−15%",
                detail: "20% price cut on Cola 12-pack: Store-brand 12-pack −105 units of 700"
              }
            ],
            [
              {
                value: -8,
                display: "−8%",
                detail: "20% price cut on Cola 2L: Cola 12-pack −80 units of 1,000"
              },
              {
                value: 30,
                display: "+30%",
                detail: "20% price cut on Cola 2L: own lift +240 units on a base of 800"
              },
              {
                value: -3,
                display: "−3%",
                detail: "20% price cut on Cola 2L: Diet cola 12-pack −18 units of 600"
              },
              {
                value: -10,
                display: "−10%",
                detail: "20% price cut on Cola 2L: Store-brand 12-pack −70 units of 700"
              }
            ],
            [
              {
                value: -5,
                display: "−5%",
                detail: "20% price cut on Diet cola 12-pack: Cola 12-pack −50 units of 1,000"
              },
              {
                value: -3,
                display: "−3%",
                detail: "20% price cut on Diet cola 12-pack: Cola 2L −24 units of 800"
              },
              {
                value: 25,
                display: "+25%",
                detail: "20% price cut on Diet cola 12-pack: own lift +150 units on a base of 600"
              },
              {
                value: -4,
                display: "−4%",
                detail: "20% price cut on Diet cola 12-pack: Store-brand 12-pack −28 units of 700"
              }
            ],
            [
              {
                value: -12,
                display: "−12%",
                detail: "20% price cut on Store-brand 12-pack: Cola 12-pack −120 units of 1,000"
              },
              {
                value: -10,
                display: "−10%",
                detail: "20% price cut on Store-brand 12-pack: Cola 2L −80 units of 800"
              },
              {
                value: -3,
                display: "−3%",
                detail: "20% price cut on Store-brand 12-pack: Diet cola 12-pack −18 units of 600"
              },
              {
                value: 40,
                display: "+40%",
                detail: "20% price cut on Store-brand 12-pack: own lift +280 units on a base of 700"
              }
            ]
          ],
          summaryReadout: {
            label: "12-pack cut: own vs category lift",
            value: "+350 vs +113 units"
          }
        },
        {
          id: "stockout",
          label: "Row SKU out of stock",
          cells: [
            [
              {
                value: -100,
                display: "out of stock",
                detail: "Cola 12-pack out of stock: 1,000 units of weekly demand displaced; 65% recaptured by siblings, 35% lost",
                state: "warn"
              },
              {
                value: 30,
                display: "30% of lost",
                detail: "30% of Cola 12-pack's displaced demand (300 units) buys Cola 2L instead"
              },
              {
                value: 10,
                display: "10% of lost",
                detail: "10% of Cola 12-pack's displaced demand (100 units) buys Diet cola 12-pack instead"
              },
              {
                value: 25,
                display: "25% of lost",
                detail: "25% of Cola 12-pack's displaced demand (250 units) buys Store-brand 12-pack instead"
              }
            ],
            [
              {
                value: 45,
                display: "45% of lost",
                detail: "45% of Cola 2L's displaced demand (360 units) buys Cola 12-pack instead"
              },
              {
                value: -100,
                display: "out of stock",
                detail: "Cola 2L out of stock: 800 units of weekly demand displaced; 70% recaptured by siblings, 30% lost",
                state: "warn"
              },
              {
                value: 5,
                display: "5% of lost",
                detail: "5% of Cola 2L's displaced demand (40 units) buys Diet cola 12-pack instead"
              },
              {
                value: 20,
                display: "20% of lost",
                detail: "20% of Cola 2L's displaced demand (160 units) buys Store-brand 12-pack instead"
              }
            ],
            [
              {
                value: 15,
                display: "15% of lost",
                detail: "15% of Diet cola 12-pack's displaced demand (90 units) buys Cola 12-pack instead"
              },
              {
                value: 5,
                display: "5% of lost",
                detail: "5% of Diet cola 12-pack's displaced demand (30 units) buys Cola 2L instead"
              },
              {
                value: -100,
                display: "out of stock",
                detail: "Diet cola 12-pack out of stock: 600 units of weekly demand displaced; 30% recaptured by siblings, 70% lost",
                state: "warn"
              },
              {
                value: 10,
                display: "10% of lost",
                detail: "10% of Diet cola 12-pack's displaced demand (60 units) buys Store-brand 12-pack instead"
              }
            ],
            [
              {
                value: 35,
                display: "35% of lost",
                detail: "35% of Store-brand 12-pack's displaced demand (245 units) buys Cola 12-pack instead"
              },
              {
                value: 20,
                display: "20% of lost",
                detail: "20% of Store-brand 12-pack's displaced demand (140 units) buys Cola 2L instead"
              },
              {
                value: 5,
                display: "5% of lost",
                detail: "5% of Store-brand 12-pack's displaced demand (35 units) buys Diet cola 12-pack instead"
              },
              {
                value: -100,
                display: "out of stock",
                detail: "Store-brand 12-pack out of stock: 700 units of weekly demand displaced; 60% recaptured by siblings, 40% lost",
                state: "warn"
              }
            ]
          ],
          summaryReadout: {
            label: "12-pack stockout: demand recaptured",
            value: "65% (35% lost)"
          }
        }
      ]
    }
  },
  {
    slug: "holiday-moving-event-windows",
    term: "Moving-Holiday & Pre/Post Event Windows",
    aka: [
      "moving holidays",
      "event lead-lag windows",
      "holiday regressors",
      "pre-holiday ramp",
      "floating holiday effects"
    ],
    domain: "forecasting-time-series",
    short: "Model Easter, Lunar New Year and Black Friday with dated lead/lag windows, not fixed day-of-year.",
    definition: "Holidays such as Easter, Lunar New Year, Diwali, Ramadan and Black Friday move across calendar weeks from year to year, and their effects usually start days before and linger after the date itself. Smooth seasonal terms and week-of-year dummies tie effects to fixed positions, so they smear a short spike across neighboring weeks and miss it when the date moves. Build indicator windows relative to each event's actual date (for example 7 days before through 2 days after) and let the model estimate each lead and lag effect.",
    voiceLineage: {
      primaryVoice: "Rob Hyndman · Demand & Supply Edge Cases",
      voiceId: "rob-hyndman",
      traditionNote: "Forecasting practice that represents moving holidays with event-relative dummy windows derived from a holiday calendar."
    },
    typicalValues: [
      "Windows such as d−7 to d+2 for gifting holidays and d−3 to d+1 for single-day events",
      "Western Easter falls between 22 March and 25 April",
      "One regressor per lead/lag day, or a few grouped windows to limit parameters"
    ],
    implementationNotes: [
      "Generate event dates per country from a holiday library plus a maintained internal events table.",
      "Create days-to-event features or lead/lag dummies relative to each actual date.",
      "Keep separate regressors for events that can coincide, such as Easter and a school break, so their effects are not conflated.",
      "Check backtest errors inside event windows separately from the overall error."
    ],
    antiPatterns: [
      "Encoding Easter as a fixed April effect, which breaks in years when it falls in March.",
      "Using a single holiday dummy on the day itself and missing the pre-event ramp.",
      "Relying on 52-week seasonality to capture Black Friday, which shifts between ISO weeks 47 and 48.",
      "Forgetting country-specific dates in a multi-market model."
    ],
    triggerPhrases: [
      "easter moved this year",
      "holiday spike forecast",
      "black friday forecast",
      "lunar new year sales",
      "forecast around holidays",
      "holiday effects in the model"
    ],
    companionTerms: [
      "calendar-effects-trading-days",
      "exogenous-regressors-arimax"
    ],
    relatedTerms: [
      "fourier-terms-multi-seasonality",
      "promotional-pantry-loading",
      "anomaly-detection-time-series",
      "cyclical-sin-cos-encoding"
    ],
    promptRule: "Model moving holidays with lead and lag indicator windows tied to each year's actual event date.",
    promptAvoid: "fixed day-of-year or week-of-year effects for moving holidays.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "A 2-week holiday spike (4% of the year). Two smooth harmonic pairs capture 16.4% of it and even 10 pairs reach only 68.6%. An indicator window on the actual dates captures the shape directly and moves with the holiday.",
      xLabel: "Week of year",
      yLabel: "Seasonal effect (units)",
      xRange: [
        0,
        52
      ],
      yRange: [
        -30,
        60
      ],
      formulaId: "fourier-harmonics",
      sliders: [
        {
          id: "K",
          label: "Smooth seasonal harmonic pairs K",
          min: 1,
          max: 26,
          step: 1,
          defaultValue: 2
        },
        {
          id: "duty",
          label: "Event width (share of year; 0.04 ≈ 2 weeks)",
          min: 0.02,
          max: 0.5,
          step: 0.02,
          defaultValue: 0.04
        }
      ],
      presets: [
        {
          label: "2-week event, K = 2",
          values: {
            K: 2,
            duty: 0.04
          }
        },
        {
          label: "2-week event, K = 10",
          values: {
            K: 10,
            duty: 0.04
          }
        },
        {
          label: "Broad 6-month season, K = 2",
          values: {
            K: 2,
            duty: 0.5
          }
        }
      ],
      readouts: [
        {
          id: "varianceExplained",
          label: "Event pattern captured",
          unit: "%"
        },
        {
          id: "residualRmse",
          label: "Unexplained spike (RMSE)",
          unit: "units"
        },
        {
          id: "regressors",
          label: "Smooth seasonal regressors"
        }
      ]
    }
  },
  {
    slug: "bullwhip-effect-amplification",
    term: "Bullwhip Effect (Order vs. POS Demand)",
    aka: [
      "bullwhip effect",
      "order variance amplification",
      "sell-in vs sell-through",
      "Forrester effect",
      "shipment vs POS demand"
    ],
    domain: "forecasting-time-series",
    short: "Forecast consumer demand from POS sell-through, not orders; order variance amplifies upstream.",
    definition: "Each tier of a supply chain batches orders, reacts to its own forecasts and buffers against shortages, so the variance of the orders it sends upstream exceeds the variance of the demand it sees. A model trained on wholesale shipments or retailer orders learns that amplified, lumpy signal rather than end-consumer demand, which produces wider intervals and more chasing of noise. Forecast from point-of-sale sell-through where available, and translate it to orders with explicit inventory and order-policy logic.",
    voiceLineage: {
      primaryVoice: "Rob Hyndman · Demand & Supply Edge Cases",
      voiceId: "rob-hyndman",
      traditionNote: "Supply-chain forecasting practice that separates consumer demand from order and shipment signals distorted by inventory policies."
    },
    typicalValues: [
      "Bullwhip ratio = Var(orders) / Var(demand); above 1 means amplification",
      "Common causes: order batching, forecast updating, price promotions and shortage gaming",
      "Prefer POS or sell-through feeds; fall back to shipments only with inventory adjustments"
    ],
    implementationNotes: [
      "Obtain retailer POS or sell-through data, and model shipments as demand plus inventory change.",
      "Measure the bullwhip ratio per tier to see where amplification happens.",
      "Forecast consumer demand first, then derive orders from inventory targets and the order policy.",
      "Dampen amplification by smoothing order-up-to policies or sharing forecasts upstream."
    ],
    antiPatterns: [
      "Training a consumer-demand model on distributor shipment history.",
      "Reading a channel-fill spike at launch as consumer adoption.",
      "Setting safety stock from order variance instead of demand-forecast error.",
      "Treating quarter-end trade loading as seasonality."
    ],
    triggerPhrases: [
      "shipments are very lumpy",
      "forecast from order data",
      "sell in vs sell through",
      "distributor orders swing a lot",
      "use shipment history to forecast demand",
      "orders don't match consumer demand"
    ],
    companionTerms: [
      "safety-stock-reorder-point",
      "sell-through-rate-weeks-supply"
    ],
    relatedTerms: [
      "lead-time-demand-distribution",
      "forecast-stability-nervousness",
      "promotional-pantry-loading",
      "prediction-interval"
    ],
    promptRule: "Forecast end-consumer demand from POS or sell-through data and derive orders through explicit inventory and order-policy logic.",
    promptAvoid: "training demand models on wholesale shipments or order history.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Same mean demand, two signals. From POS (noise 8 a week) the 95% interval is 62.7 units wide at 4 weeks; from orders with 3× the noise it is 188.2, and the upper planning bound rises from 139 to 202.",
      xLabel: "Weeks ahead",
      yLabel: "Weekly units",
      xRange: [
        0,
        8
      ],
      yRange: [
        0,
        240
      ],
      formulaId: "forecast-fan-interval",
      sliders: [
        {
          id: "sigma",
          label: "Signal noise (POS ≈ 8, orders ≈ 24)",
          min: 4,
          max: 32,
          step: 2,
          defaultValue: 8,
          unit: "units"
        },
        {
          id: "coverage",
          label: "Interval coverage",
          min: 80,
          max: 99,
          step: 1,
          defaultValue: 95,
          unit: "%"
        },
        {
          id: "horizon",
          label: "Horizon",
          min: 1,
          max: 8,
          step: 1,
          defaultValue: 4,
          unit: "weeks"
        }
      ],
      presets: [
        {
          label: "POS sell-through",
          values: {
            sigma: 8
          }
        },
        {
          label: "Distributor orders (3× noise)",
          values: {
            sigma: 24
          }
        }
      ],
      readouts: [
        {
          id: "widthAtH",
          label: "Interval width at h",
          unit: "units"
        },
        {
          id: "upperAtH",
          label: "Upper planning bound",
          unit: "units"
        },
        {
          id: "pointAtH",
          label: "Point forecast",
          unit: "units"
        }
      ]
    }
  },
  {
    slug: "mint-optimal-reconciliation",
    term: "MinT (Minimum Trace) Optimal Reconciliation",
    aka: [
      "MinT shrink",
      "trace minimization reconciliation",
      "GLS forecast reconciliation",
      "WLS reconciliation",
      "optimal reconciliation"
    ],
    domain: "forecasting-time-series",
    short: "Reconcile hierarchies with MinT, weighting levels by forecast-error covariance, not bottom-up.",
    definition: "MinT reconciles base forecasts from every level of a hierarchy into coherent ones with a generalized least-squares projection, ỹ = S(SᵀW⁻¹S)⁻¹SᵀW⁻¹ŷ, where W is the covariance matrix of the base forecast errors. Levels whose models are relatively accurate pull the reconciled numbers toward their forecasts and correlated errors are accounted for, which minimizes total error variance among unbiased linear reconciliations. In practice W is estimated from in-sample one-step errors with shrinkage (MinT-shrink), and WLS with variance scaling is a robust fallback.",
    voiceLineage: {
      primaryVoice: "Rob Hyndman · Modeling & Reconciliation",
      voiceId: "rob-hyndman",
      traditionNote: "Hierarchical forecasting practice that reconciles all levels jointly by minimizing the trace of the reconciled forecast error covariance."
    },
    typicalValues: [
      "MinT-shrink shrinks the sample covariance toward its diagonal; needed when series outnumber error observations",
      "WLS with variance scaling (W = diagonal of error variances) is a strong, cheap fallback",
      "OLS reconciliation ignores scale differences between levels"
    ],
    implementationNotes: [
      "Produce base forecasts for every node with whatever model suits each level.",
      "Estimate W from in-sample one-step residuals, using shrinkage or diagonal WLS for large hierarchies.",
      "Apply the projection with a library such as fable `min_trace(method = 'mint_shrink')` or hierarchicalforecast `MinTrace(method='mint_shrink')`.",
      "Backtest reconciled forecasts against base and bottom-up ones at every level, not just the total."
    ],
    antiPatterns: [
      "Defaulting to bottom-up because it is coherent, discarding accurate upper-level models.",
      "Estimating a full sample covariance for 10,000 series from 100 residuals without shrinkage.",
      "Reconciling only the total and letting lower levels drift.",
      "Evaluating reconciliation at the top level alone."
    ],
    triggerPhrases: [
      "forecasts don't add up across levels",
      "reconcile store and region forecasts",
      "optimal reconciliation",
      "make the hierarchy coherent",
      "which reconciliation method",
      "mint vs bottom up"
    ],
    companionTerms: [
      "hierarchical-reconciliation",
      "bottom-up-vs-top-down-forecast"
    ],
    relatedTerms: [
      "probabilistic-reconciliation-samples",
      "temporal-aggregation-mta",
      "forecast-ensembling-stacking",
      "global-vs-local-forecast-models"
    ],
    promptRule: "Reconcile hierarchical forecasts with MinT using a shrinkage estimate of the base-forecast error covariance, and evaluate every level.",
    promptAvoid: "bottom-up by default when upper-level models are more accurate.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "A snacks and beverages hierarchy with an illustrative error covariance. Base forecasts disagree (items sum to 2,060, total says 2,000); bottom-up gives 2,060, variance-scaled WLS 2,036 and MinT 2,009.",
      modes: [
        {
          id: "base",
          label: "Base (incoherent)",
          root: {
            label: "Total, next week",
            value: "2,000 units",
            children: [
              {
                label: "Snacks",
                value: "1,150",
                badge: "items sum to 1,120 ≠ 1,150",
                children: [
                  {
                    label: "Chips",
                    value: "700"
                  },
                  {
                    label: "Nuts",
                    value: "420"
                  }
                ]
              },
              {
                label: "Beverages",
                value: "900",
                badge: "items sum to 940 ≠ 900",
                children: [
                  {
                    label: "Soda",
                    value: "560"
                  },
                  {
                    label: "Water",
                    value: "380"
                  }
                ]
              }
            ]
          },
          reconciliationNote: "Seven separately fitted forecasts: the categories sum to 2,050 and the items to 2,060, against a total forecast of 2,000."
        },
        {
          id: "bottom-up",
          label: "Bottom-up",
          root: {
            label: "Total, next week",
            value: "2,060 units",
            children: [
              {
                label: "Snacks",
                value: "1,120",
                badge: "coherent: 700 + 420",
                children: [
                  {
                    label: "Chips",
                    value: "700"
                  },
                  {
                    label: "Nuts",
                    value: "420"
                  }
                ]
              },
              {
                label: "Beverages",
                value: "940",
                badge: "coherent: 560 + 380",
                children: [
                  {
                    label: "Soda",
                    value: "560"
                  },
                  {
                    label: "Water",
                    value: "380"
                  }
                ]
              }
            ]
          },
          reconciliationNote: "Item forecasts are summed upward, so the total model, the most accurate relative to its level, is thrown away."
        },
        {
          id: "wls",
          label: "WLS (variance scaling)",
          root: {
            label: "Total, next week",
            value: "2,036 units",
            children: [
              {
                label: "Snacks",
                value: "1,126",
                badge: "coherent: 704 + 422",
                children: [
                  {
                    label: "Chips",
                    value: "704"
                  },
                  {
                    label: "Nuts",
                    value: "422"
                  }
                ]
              },
              {
                label: "Beverages",
                value: "910",
                badge: "coherent: 538 + 372",
                children: [
                  {
                    label: "Soda",
                    value: "538"
                  },
                  {
                    label: "Water",
                    value: "372"
                  }
                ]
              }
            ]
          },
          reconciliationNote: "Each node is weighted by its own error variance, but correlations between errors are ignored. Items rounded, then summed."
        },
        {
          id: "mint",
          label: "MinT (full covariance)",
          root: {
            label: "Total, next week",
            value: "2,009 units",
            children: [
              {
                label: "Snacks",
                value: "1,117",
                badge: "coherent: 698 + 419",
                children: [
                  {
                    label: "Chips",
                    value: "698"
                  },
                  {
                    label: "Nuts",
                    value: "419"
                  }
                ]
              },
              {
                label: "Beverages",
                value: "892",
                badge: "coherent: 521 + 371",
                children: [
                  {
                    label: "Soda",
                    value: "521"
                  },
                  {
                    label: "Water",
                    value: "371"
                  }
                ]
              }
            ]
          },
          reconciliationNote: "The full error covariance lets the accurate total model and the correlated item errors pull the reconciled total close to 2,000. Items rounded, then summed."
        }
      ]
    }
  },
  {
    slug: "probabilistic-reconciliation-samples",
    term: "Coherent Probabilistic Forecast Reconciliation",
    aka: [
      "coherent probabilistic forecasts",
      "sample path reconciliation",
      "quantile coherence",
      "probabilistic hierarchical forecasting",
      "joint predictive distribution"
    ],
    domain: "forecasting-time-series",
    short: "Quantiles don't add: reconcile sample paths, not P90s, so intervals stay coherent across levels.",
    definition: "Means add up a hierarchy but quantiles do not: a region's P90 equals the sum of its stores' P90s only if store errors are perfectly correlated. Summing independently produced quantiles overstates upper quantiles and understates lower ones, so P10/P50/P90 plans disagree between store, category and region. Coherent probabilistic reconciliation draws joint sample paths for the bottom level that preserve their correlation, reconciles or sums each path, and reads every node's quantiles from the same set of paths.",
    voiceLineage: {
      primaryVoice: "Rob Hyndman · Modeling & Reconciliation",
      voiceId: "rob-hyndman",
      traditionNote: "Probabilistic hierarchical forecasting practice that reconciles full predictive distributions, typically through reconciled joint sample paths."
    },
    typicalValues: [
      "Summed P90s equal the aggregate P90 only when the correlation is 1",
      "Independent stores: the aggregate spread grows with √n, not n",
      "1,000–10,000 sample paths per series is common for stable quantile estimates"
    ],
    implementationNotes: [
      "Generate joint bottom-level samples that keep cross-series correlation, for example by bootstrapping residual blocks across all series at once or with a copula.",
      "Reconcile each sample path (bottom-up or MinT) to get coherent paths at every level.",
      "Read P10/P50/P90 for any node from the reconciled paths, never by adding quantiles.",
      "Evaluate with CRPS or the energy score at each level."
    ],
    antiPatterns: [
      "Adding store P90s to get a regional P90 for capacity planning.",
      "Sampling each store independently when demand is driven by shared weather or promotions.",
      "Reconciling the P50 and applying the same adjustment to every quantile.",
      "Reporting coherent means alongside incoherent intervals in the same plan."
    ],
    triggerPhrases: [
      "sum of p90 forecasts",
      "prediction intervals across the hierarchy",
      "regional p90 from stores",
      "probabilistic forecasts don't add up",
      "coherent quantile forecasts",
      "aggregate quantile forecasts"
    ],
    companionTerms: [
      "hierarchical-reconciliation",
      "prediction-interval"
    ],
    relatedTerms: [
      "mint-optimal-reconciliation",
      "crps-probabilistic-scoring",
      "quantile-forecasting-pinball",
      "conformal-prediction-intervals"
    ],
    promptRule: "Reconcile hierarchical probabilistic forecasts through joint sample paths and read every node's quantiles from the reconciled paths.",
    promptAvoid: "adding lower-level quantiles to get aggregate quantiles.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "Four stores with correlated normal demand (ρ = 0.3). Summing store P90s gives a total P90 of 1,256; reconciled joint paths give 1,177; paths that wrongly assume independent stores give 1,129.",
      modes: [
        {
          id: "summed",
          label: "Summed store quantiles",
          root: {
            label: "Total, next week",
            value: "P10 744 · P50 1,000 · P90 1,256",
            children: [
              {
                label: "East",
                value: "P10 409 · P50 550 · P90 691",
                badge: "P90 overstated by 27",
                children: [
                  {
                    label: "Store E1",
                    value: "P10 186 · P90 314"
                  },
                  {
                    label: "Store E2",
                    value: "P10 223 · P90 377"
                  }
                ]
              },
              {
                label: "West",
                value: "P10 335 · P50 450 · P90 565",
                badge: "P90 overstated by 22",
                children: [
                  {
                    label: "Store W1",
                    value: "P10 149 · P90 251"
                  },
                  {
                    label: "Store W2",
                    value: "P10 186 · P90 314"
                  }
                ]
              }
            ]
          },
          reconciliationNote: "Adding store P90s assumes every store hits its 90th percentile in the same week, so the total P90 of 1,256 overstates the true 1,177."
        },
        {
          id: "paths",
          label: "Reconciled joint paths",
          root: {
            label: "Total, next week",
            value: "P10 823 · P50 1,000 · P90 1,177",
            children: [
              {
                label: "East",
                value: "P10 436 · P50 550 · P90 664",
                badge: "read from the same paths",
                children: [
                  {
                    label: "Store E1",
                    value: "P10 186 · P90 314"
                  },
                  {
                    label: "Store E2",
                    value: "P10 223 · P90 377"
                  }
                ]
              },
              {
                label: "West",
                value: "P10 357 · P50 450 · P90 543",
                badge: "read from the same paths",
                children: [
                  {
                    label: "Store W1",
                    value: "P10 149 · P90 251"
                  },
                  {
                    label: "Store W2",
                    value: "P10 186 · P90 314"
                  }
                ]
              }
            ]
          },
          reconciliationNote: "Joint store paths with correlation 0.3 are summed path by path, so every node's quantiles come from one coherent set of outcomes."
        },
        {
          id: "independent",
          label: "Paths assuming independence",
          root: {
            label: "Total, next week",
            value: "P10 871 · P50 1,000 · P90 1,129",
            children: [
              {
                label: "East",
                value: "P10 450 · P50 550 · P90 650",
                badge: "P90 understated by 14",
                children: [
                  {
                    label: "Store E1",
                    value: "P10 186 · P90 314"
                  },
                  {
                    label: "Store E2",
                    value: "P10 223 · P90 377"
                  }
                ]
              },
              {
                label: "West",
                value: "P10 368 · P50 450 · P90 532",
                badge: "P90 understated by 11",
                children: [
                  {
                    label: "Store W1",
                    value: "P10 149 · P90 251"
                  },
                  {
                    label: "Store W2",
                    value: "P10 186 · P90 314"
                  }
                ]
              }
            ]
          },
          reconciliationNote: "Coherent, but sampling stores independently ignores the shared driver, so the total P90 of 1,129 understates the true 1,177."
        }
      ]
    }
  },
  {
    slug: "foundation-time-series-zero-shot",
    term: "Zero-Shot Time-Series Foundation Models (Chronos/TimesFM)",
    aka: [
      "time-series foundation model",
      "Chronos",
      "TimesFM",
      "zero-shot forecasting",
      "pretrained forecasting model"
    ],
    domain: "forecasting-time-series",
    short: "Zero-shot TS foundation models help cold-start and short series; covariate-rich GBDTs win elsewhere.",
    definition: "Time-series foundation models such as Chronos, TimesFM, Moirai and Lag-Llama are pretrained on large collections of series and forecast a new series zero-shot from its recent context, without fitting per-series parameters. They are strongest where local models struggle, on short histories, cold starts and many heterogeneous series, and they return probabilistic forecasts with little setup. When demand depends on known drivers such as price, promotions and availability, a global gradient-boosting model with those covariates or a fine-tuned foundation model often serves better, so benchmark zero-shot output against seasonal naive and a tuned baseline on your own backtest.",
    voiceLineage: {
      primaryVoice: "Rob Hyndman · Modeling & Reconciliation",
      voiceId: "rob-hyndman",
      traditionNote: "Forecasting practice of benchmarking any new model family, pretrained or not, against simple baselines on rolling-origin evaluation."
    },
    typicalValues: [
      "Context windows are limited (hundreds to a few thousand points), so older history is truncated",
      "Covariate support varies by model and version; check before assuming promotions and prices are used",
      "Always include seasonal naive and a tuned ETS or GBDT model in the comparison"
    ],
    implementationNotes: [
      "Run a rolling-origin backtest of the zero-shot model against seasonal naive, ETS and a covariate GBDT on your own series.",
      "Segment results by history length and demand class; the foundation model may win only on short or new series.",
      "Check inference cost and latency at your series count and horizon before production.",
      "Fine-tune, or route by segment, when zero-shot loses on series with strong known drivers."
    ],
    antiPatterns: [
      "Replacing a promo-aware demand model with a zero-shot model that never sees the promo calendar.",
      "Treating published benchmark results as proof of accuracy on your data.",
      "Feeding a context window that cuts off the last full seasonal cycle.",
      "Skipping the seasonal naive baseline because the model is pretrained."
    ],
    triggerPhrases: [
      "use a foundation model for forecasting",
      "chronos or timesfm",
      "zero shot forecasting",
      "llm for time series",
      "pretrained model for demand forecasting",
      "forecast without training a model"
    ],
    companionTerms: [
      "naive-seasonal-naive-baseline",
      "global-vs-local-forecast-models",
      "walk-forward-validation"
    ],
    relatedTerms: [
      "cold-start-new-product-forecast",
      "transfer-learning-fine-tuning",
      "gradient-boosted-trees-gbdt",
      "forecast-ensembling-stacking"
    ],
    promptRule: "Benchmark zero-shot time-series foundation models against seasonal naive, ETS and a covariate GBDT on a rolling-origin backtest, segmented by history length.",
    promptAvoid: "adopting a pretrained forecaster on published benchmarks alone.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Four approaches scored on five axes (practitioner judgment, not benchmark results). Zero-shot models lead on cold-start and setup effort; covariate GBDTs lead when known drivers matter.",
      axes: [
        "Short and cold-start series",
        "Uses known drivers (price, promo)",
        "Low setup and tuning effort",
        "Low inference cost at scale",
        "Accuracy on long, stable series"
      ],
      options: [
        {
          id: "zero-shot",
          label: "Zero-shot foundation model",
          scores: [
            85,
            35,
            90,
            30,
            60
          ],
          bestFor: "New products, short histories and many heterogeneous series where fitting per-series models is impractical",
          avoidWhen: "Demand is driven by price, promotions or availability that the model cannot see"
        },
        {
          id: "local",
          label: "Local ETS / ARIMA",
          scores: [
            20,
            30,
            70,
            90,
            75
          ],
          bestFor: "A modest number of long, regular series that planners inspect one by one",
          avoidWhen: "Most series are short, new or intermittent"
        },
        {
          id: "gbdt",
          label: "Global GBDT with covariates",
          scores: [
            55,
            90,
            40,
            75,
            75
          ],
          bestFor: "Promotion- and price-driven retail with rich known-future features",
          avoidWhen: "There is no feature pipeline, or the series share little structure"
        },
        {
          id: "fine-tuned",
          label: "Fine-tuned foundation model",
          scores: [
            80,
            60,
            25,
            25,
            75
          ],
          bestFor: "Large catalogs with enough history to adapt a pretrained model, and a team that can run GPU training",
          avoidWhen: "Compute budget or MLOps capacity is thin"
        }
      ],
      presets: [
        {
          id: "launch",
          label: "New-product launch, 6 weeks of history",
          recommendedOptionId: "zero-shot",
          rationale: "Too little history to fit a local model; a pretrained model borrows patterns from many series with no training."
        },
        {
          id: "promo-grocery",
          label: "Promo-driven grocery with price and calendar features",
          recommendedOptionId: "gbdt",
          rationale: "Known-future drivers explain most of the variance, and a global GBDT uses them directly."
        },
        {
          id: "stable",
          label: "40 long, stable monthly series",
          recommendedOptionId: "local",
          rationale: "Each series has enough history for its own model, and planners can read the fitted components."
        },
        {
          id: "large-mixed",
          label: "100k SKUs, GPU team, mixed history",
          recommendedOptionId: "fine-tuned",
          rationale: "Fine-tuning adapts the pretrained model to the catalog's own patterns while keeping cold-start strength."
        }
      ]
    }
  },
  {
    slug: "gbdt-trend-extrapolation-failure",
    term: "Tree-Model Trend Extrapolation Failure",
    aka: [
      "tree extrapolation failure",
      "GBDT flat-lining",
      "XGBoost trend forecasting",
      "LightGBM extrapolation",
      "detrending for tree models"
    ],
    domain: "forecasting-time-series",
    short: "Tree models can't predict beyond the training target range; detrend or forecast differences first.",
    definition: "Decision trees predict averages of training targets in each leaf, so a gradient-boosted model can never forecast a value above the largest (or below the smallest) target it saw. On a trending series it flat-lines near the recent level, and the error grows with every period the trend continues. Remove the trend before fitting by modeling first differences, ratios to a rolling level or residuals from a linear or ETS trend, then add it back, or use a model with a linear component such as linear trees or a hybrid.",
    voiceLineage: {
      primaryVoice: "Rob Hyndman · Modeling & Reconciliation",
      voiceId: "rob-hyndman",
      traditionNote: "Forecasting practice of handling trend explicitly, through differencing or a trend model, before applying flexible learners."
    },
    typicalValues: [
      "Prediction range of a tree model = [min, max] of the training targets",
      "Target transforms: y_t − y_{t−1}, y_t / rolling_mean_28, or the residual from a trend fit",
      "LightGBM `linear_tree=True` fits linear models in leaves, which allows mild extrapolation"
    ],
    implementationNotes: [
      "Plot GBDT forecasts against the training maximum; a ceiling at that value is the signature.",
      "Train on differenced or level-normalized targets and invert the transform at prediction time.",
      "Compare against a drift or ETS baseline on trending series in the backtest.",
      "Do not expect a raw time-index feature to help trees extrapolate; detrend first."
    ],
    antiPatterns: [
      "Training XGBoost on raw sales of a growing product and forecasting next year.",
      "Adding a `year` or `time_index` feature and expecting the model to extend the trend.",
      "Diagnosing the flat forecast as underfitting and adding more trees.",
      "Normalizing by the full-series mean to fix the level, which also leaks the future."
    ],
    triggerPhrases: [
      "xgboost forecast is flat",
      "model can't predict growth",
      "lightgbm for time series",
      "forecast stays below the peak",
      "ml forecast misses the trend",
      "gradient boosting forecasting"
    ],
    companionTerms: [
      "gradient-boosted-trees-gbdt",
      "stationarity-differencing"
    ],
    relatedTerms: [
      "naive-seasonal-naive-baseline",
      "global-vs-local-forecast-models",
      "target-scaling-leakage-ts",
      "lag-and-rolling-features"
    ],
    promptRule: "Detrend or difference the target before fitting tree-based forecasters and invert the transform at prediction time.",
    promptAvoid: "raw-level targets for GBDT forecasts of trending series.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "104 weeks with a 0.6-unit weekly trend, forecasting 26 weeks. Staying at the last training level, as a tree model does, gives MAE 15.8; extending the trend (drift) cuts it to 8.54. Set the trend to 0 and the flat forecast stops losing.",
      xLabel: "Week",
      yLabel: "Weekly units",
      xRange: [
        0,
        104
      ],
      yRange: [
        60,
        200
      ],
      formulaId: "baseline-forecasts",
      sliders: [
        {
          id: "trend",
          label: "Trend (units added each week)",
          min: 0,
          max: 1,
          step: 0.1,
          defaultValue: 0.6
        },
        {
          id: "seasonalAmp",
          label: "Seasonal amplitude",
          min: 0,
          max: 20,
          step: 1,
          defaultValue: 0
        },
        {
          id: "horizon",
          label: "Forecast horizon",
          min: 4,
          max: 52,
          step: 1,
          defaultValue: 26,
          unit: "weeks"
        },
        {
          id: "noise",
          label: "Noise (sd)",
          min: 0,
          max: 10,
          step: 1,
          defaultValue: 5
        }
      ],
      presets: [
        {
          label: "Growing product",
          values: {
            trend: 0.6,
            seasonalAmp: 0
          }
        },
        {
          label: "Flat demand",
          values: {
            trend: 0
          }
        },
        {
          label: "Fast growth, 52-week horizon",
          values: {
            trend: 1,
            horizon: 52
          }
        }
      ],
      readouts: [
        {
          id: "maeNaive",
          label: "MAE, flat at last level (tree-like)"
        },
        {
          id: "maeDrift",
          label: "MAE, trend extended (drift)"
        },
        {
          id: "maeMean",
          label: "MAE, historical mean"
        }
      ]
    }
  },
  {
    slug: "stl-vs-mstl-multi-seasonality",
    term: "MSTL (Multiple Seasonal-Trend Decomposition)",
    aka: [
      "MSTL",
      "multiple seasonal decomposition",
      "multi-seasonal STL",
      "daily and weekly seasonality",
      "hourly series decomposition"
    ],
    domain: "forecasting-time-series",
    short: "Use MSTL to peel off daily, weekly and annual cycles in turn instead of one giant SARIMA.",
    definition: "Hourly and daily series often carry several seasonal cycles at once, such as 24-hour, 168-hour and annual patterns, which a single STL or SARIMA seasonal period cannot represent. MSTL applies STL iteratively, extracting one seasonal component per period from shortest to longest and refining each against the others, and returns a trend, several seasonal components and a remainder. The components feed seasonal adjustment, anomaly detection or a forecast that projects each seasonal pattern and models the adjusted series with ETS or ARIMA.",
    voiceLineage: {
      primaryVoice: "Rob Hyndman · Modeling & Reconciliation",
      voiceId: "rob-hyndman",
      traditionNote: "Decomposition practice extending STL to several seasonal periods so that complex seasonality is separated before modeling."
    },
    typicalValues: [
      "Hourly data: periods 24 and 168, plus 8,766 for annual when several years exist",
      "Daily data: periods 7 and 365.25",
      "Each seasonal period needs at least two full cycles of history"
    ],
    implementationNotes: [
      "Use statsmodels `MSTL(y, periods=[24, 168])` or feasts `STL(y ~ season(period = 24) + season(period = 168))`.",
      "Order periods from shortest to longest and check that each component looks stable.",
      "Forecast the seasonally adjusted series with ETS or ARIMA and add back the projected seasonal components (the statsforecast `MSTL` model does this).",
      "Inspect the remainder for leftover structure before using it for anomaly detection."
    ],
    antiPatterns: [
      "Fitting SARIMA with m = 168 to hourly data, which is slow and unstable.",
      "Decomposing hourly load with a single daily period and leaving the weekly cycle in the remainder.",
      "Forcing an annual period with less than two years of data.",
      "Using MSTL's two-sided components as features in a backtest, which leaks the future."
    ],
    triggerPhrases: [
      "hourly data with daily and weekly patterns",
      "multiple seasonality",
      "decompose hourly series",
      "sarima too slow for hourly data",
      "weekly and yearly seasonality",
      "electricity load forecasting"
    ],
    companionTerms: [
      "time-series-decomposition",
      "fourier-terms-multi-seasonality"
    ],
    relatedTerms: [
      "arima-sarima",
      "anomaly-detection-time-series",
      "target-scaling-leakage-ts",
      "cyclical-sin-cos-encoding"
    ],
    promptRule: "Decompose multi-seasonal series with MSTL using every seasonal period, then model the adjusted series and project each seasonal component.",
    promptAvoid: "a single seasonal period or a high-order SARIMA for hourly data.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "One STL pass on two years of weekly data separates the trend and a single annual cycle (seasonal strength 0.89). MSTL repeats this pass for each period, such as 24 and 168 on hourly data, so no cycle is left in the remainder.",
      xLabel: "Week",
      yLabel: "Units",
      xRange: [
        0,
        104
      ],
      yRange: [
        40,
        200
      ],
      formulaId: "stl-decomposition",
      sliders: [
        {
          id: "seasonalAmp",
          label: "Seasonal amplitude",
          min: 0,
          max: 40,
          step: 1,
          defaultValue: 20
        },
        {
          id: "trend",
          label: "Trend (units per period)",
          min: 0,
          max: 1,
          step: 0.1,
          defaultValue: 0.5
        },
        {
          id: "noise",
          label: "Noise (sd)",
          min: 0,
          max: 15,
          step: 1,
          defaultValue: 5
        },
        {
          id: "multiplicative",
          label: "Multiplicative seasonality (1 = on)",
          min: 0,
          max: 1,
          step: 1,
          defaultValue: 0
        }
      ],
      presets: [
        {
          label: "Strong seasonality",
          values: {
            seasonalAmp: 30,
            noise: 3
          }
        },
        {
          label: "Noise-dominated",
          values: {
            seasonalAmp: 5,
            noise: 15
          }
        }
      ],
      readouts: [
        {
          id: "seasonalStrength",
          label: "Seasonal strength (0–1)"
        },
        {
          id: "trendStrength",
          label: "Trend strength (0–1)"
        },
        {
          id: "residualSd",
          label: "Remainder sd"
        }
      ]
    }
  },
  {
    slug: "forecast-ensembling-stacking",
    term: "Forecast Combination / Equal-Weight Ensembling",
    aka: [
      "forecast combination",
      "equal-weight ensemble",
      "model averaging",
      "forecast combination puzzle",
      "stacking forecasts"
    ],
    domain: "forecasting-time-series",
    short: "Averaging forecasts from diverse model families reliably beats picking a single 'best' model.",
    definition: "Combining forecasts from different model families, for example the simple average of ETS, ARIMA and a gradient-boosting model, usually reduces error because their mistakes are partly uncorrelated and cancel. Simple equal weights are hard to beat in practice, a finding known as the forecast combination puzzle, because estimated weights add noise and overfit the validation period. Stacking with learned weights pays off only with many validation origins and stable relative performance, and combinations should mix genuinely different methods rather than near-duplicates.",
    voiceLineage: {
      primaryVoice: "Rob Hyndman · Modeling & Reconciliation",
      voiceId: "rob-hyndman",
      traditionNote: "Forecasting practice, reinforced by repeated forecasting competitions, of combining diverse methods rather than selecting one."
    },
    typicalValues: [
      "Start with 3–5 diverse members, such as ETS, ARIMA or Theta and a GBDT or global model, with seasonal naive as a check",
      "Equal-weight mean or median as the default; learned weights only with many rolling origins",
      "Members with highly correlated errors add little; check pairwise error correlation"
    ],
    implementationNotes: [
      "Backtest every member on the same rolling origins and keep their forecasts per origin and horizon.",
      "Compare the equal-weight mean and median combinations with the best single model at each horizon.",
      "If you learn weights, fit them on earlier origins, evaluate on later ones, and constrain them to be non-negative and sum to 1.",
      "For intervals, averaging quantiles (Vincentization) gives narrower bands than mixing the distributions (linear pooling); check coverage either way."
    ],
    antiPatterns: [
      "Selecting the model with the best score on one validation split and discarding the rest.",
      "Ensembling five near-identical LightGBM seeds and calling it diversity.",
      "Fitting stacking weights on the same period used to report accuracy.",
      "Averaging forecasts made at different scales or horizons."
    ],
    triggerPhrases: [
      "which forecasting model is best",
      "combine forecasts",
      "ensemble forecasting models",
      "average several models",
      "pick the best model",
      "stacking time series models"
    ],
    companionTerms: [
      "walk-forward-validation",
      "naive-seasonal-naive-baseline"
    ],
    relatedTerms: [
      "global-vs-local-forecast-models",
      "bias-variance-tradeoff",
      "foundation-time-series-zero-shot",
      "mint-optimal-reconciliation"
    ],
    promptRule: "Combine forecasts from diverse model families with equal weights by default, and evaluate the combination against the best single model on rolling origins.",
    promptAvoid: "picking a single winner from one validation split.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Averaging k members with uncorrelated errors cuts the variance term to about 1/k; correlated errors cut it less. At 0.33× variance the lowest total error falls from 0.247 to 0.153, and richer members become safe to use.",
      xLabel: "Member model complexity",
      yLabel: "Expected error",
      xRange: [
        0,
        10
      ],
      yRange: [
        0,
        1.2
      ],
      formulaId: "bias-variance-u",
      sliders: [
        {
          id: "varianceScale",
          label: "Variance multiplier (1 = single model, ≈ 1/k for k independent members)",
          min: 0.2,
          max: 1,
          step: 0.01,
          defaultValue: 1
        },
        {
          id: "noise",
          label: "Irreducible noise",
          min: 0,
          max: 0.3,
          step: 0.01,
          defaultValue: 0.05
        }
      ],
      presets: [
        {
          label: "Single model",
          values: {
            varianceScale: 1
          }
        },
        {
          label: "Average of 2 independent members",
          values: {
            varianceScale: 0.5
          }
        },
        {
          label: "Average of 3 independent members",
          values: {
            varianceScale: 0.33
          }
        }
      ],
      readouts: [
        {
          id: "minError",
          label: "Lowest total error"
        },
        {
          id: "optimalComplexity",
          label: "Best complexity"
        },
        {
          id: "errorAtMax",
          label: "Error at maximum complexity"
        }
      ]
    }
  },
  {
    slug: "state-space-kalman-filter",
    term: "State-Space & Kalman Filter Updating",
    aka: [
      "Kalman filter",
      "state-space model",
      "local level model",
      "structural time-series model",
      "online state updating"
    ],
    domain: "forecasting-time-series",
    short: "State-space models update level, trend and season with each new observation and skip gaps natively.",
    definition: "A state-space model describes a series through hidden states, such as level, trend and seasonal terms, that evolve over time, plus an observation equation linking them to what is measured. The Kalman filter alternates a predict step, which projects the states and their uncertainty forward, with an update step that blends the prediction and the new observation using the Kalman gain, the share of total uncertainty that sits in the prediction. When an observation is missing the update is skipped and uncertainty simply grows, so gaps, irregular timing and real-time updating are handled without imputation.",
    voiceLineage: {
      primaryVoice: "Rob Hyndman · Modeling & Reconciliation",
      voiceId: "rob-hyndman",
      traditionNote: "Forecasting practice in which ETS and ARIMA models are written in state-space form so that likelihoods, missing values and intervals follow from the Kalman filter."
    },
    typicalValues: [
      "Kalman gain K = P / (P + R): near 1 trusts the new observation, near 0 trusts the prediction",
      "Local level model: y_t = ℓ_t + ε_t and ℓ_t = ℓ_{t−1} + η_t, with signal-to-noise ratio q = σ_η² / σ_ε²",
      "Every ETS model has an equivalent innovations state-space form"
    ],
    implementationNotes: [
      "Fit with statsmodels `UnobservedComponents` or `SARIMAX`, which run the Kalman filter and accept NaN for missing periods.",
      "Leave missing observations as NaN instead of imputing; the filter widens uncertainty through the gap.",
      "Use filtered states for real-time nowcasts and smoothed states for historical analysis only.",
      "Check standardized one-step innovations for autocorrelation and outliers."
    ],
    antiPatterns: [
      "Forward-filling a sensor outage before fitting, which tells the filter the gap was observed.",
      "Using smoothed (two-sided) states as features in a backtest.",
      "Fixing noise variances by hand instead of estimating them by maximum likelihood.",
      "Refitting the full model on every new observation when a filter update is all that is needed."
    ],
    triggerPhrases: [
      "update the forecast as new data arrives",
      "handle missing data in time series",
      "kalman filter forecasting",
      "real time forecast updating",
      "irregular time series model",
      "online forecasting"
    ],
    companionTerms: [
      "exponential-smoothing-ets",
      "missing-timestamp-imputation-ts"
    ],
    relatedTerms: [
      "arima-sarima",
      "changepoint-detection",
      "prediction-interval",
      "vector-autoregression-granger"
    ],
    promptRule: "Use a state-space model with Kalman filtering for online updates and missing observations, leaving gaps missing rather than imputed.",
    promptAvoid: "imputing gaps before fitting, or using smoothed states as backtest features.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "One Kalman filter step for a local level model. Normal, missing and noisy observations change only the gain: the filter trusts y_t in proportion to how uncertain its own prediction is.",
      nodes: [
        {
          id: "prior",
          label: "state at t−1 (level, trend)",
          layer: "State"
        },
        {
          id: "predict",
          label: "predict: project state, variance P = 4",
          layer: "Predict"
        },
        {
          id: "obs",
          label: "observation y_t",
          layer: "Data"
        },
        {
          id: "update",
          label: "update: gain K = P / (P + R)",
          layer: "Update"
        },
        {
          id: "post",
          label: "state at t",
          layer: "State"
        },
        {
          id: "fc",
          label: "forecast t+1 … t+h",
          layer: "Output"
        }
      ],
      edges: [
        {
          from: "prior",
          to: "predict"
        },
        {
          from: "predict",
          to: "update"
        },
        {
          from: "obs",
          to: "update"
        },
        {
          from: "update",
          to: "post"
        },
        {
          from: "post",
          to: "fc"
        }
      ],
      scenarios: [
        {
          id: "normal",
          label: "Observation arrives (R = 4)",
          nodeStates: {
            prior: "healthy",
            predict: "healthy",
            obs: "healthy",
            update: "healthy",
            post: "healthy",
            fc: "healthy"
          },
          summaryMetric: {
            label: "Gain / posterior variance",
            value: "K = 0.5, P = 2"
          },
          explanation: "Prediction and observation are equally uncertain (P = R = 4), so the state moves halfway toward y_t and its variance halves to 2."
        },
        {
          id: "missing",
          label: "Missing period (feed outage)",
          nodeStates: {
            prior: "healthy",
            predict: "healthy",
            obs: "skipped",
            update: "skipped",
            post: "degraded",
            fc: "degraded"
          },
          summaryMetric: {
            label: "Gain / posterior variance",
            value: "K = 0, P = 4 and growing"
          },
          explanation: "With no observation the update is skipped: the state is the prediction and its variance carries forward, widening the next intervals instead of pretending the gap was seen."
        },
        {
          id: "noisy",
          label: "Noisy reading (R = 36)",
          nodeStates: {
            prior: "healthy",
            predict: "healthy",
            obs: "degraded",
            update: "healthy",
            post: "healthy",
            fc: "healthy"
          },
          summaryMetric: {
            label: "Gain / posterior variance",
            value: "K = 0.1, P = 3.6"
          },
          explanation: "A larger observation noise lowers the gain to 4 / 40, so a single wild reading moves the state only 10% of the way."
        }
      ]
    }
  },
  {
    slug: "vector-autoregression-granger",
    term: "VAR & Granger Predictive Causality",
    aka: [
      "Granger causality",
      "vector autoregression",
      "VAR model",
      "predictive causality",
      "lead-lag analysis"
    ],
    domain: "forecasting-time-series",
    short: "Granger causality means X's past improves forecasts of Y, not that X causes Y.",
    definition: "A vector autoregression models several series jointly, regressing each on lags of itself and of the others, which captures feedback and lead-lag structure for forecasting. A Granger causality test asks whether lags of X significantly improve the forecast of Y beyond Y's own lags; a significant result means predictive precedence, not a structural cause. Shared drivers such as seasonality, holidays or a common trend, omitted variables and non-stationary levels all produce Granger causality without any causal link, so causal claims need an experiment or an identified causal design.",
    voiceLineage: {
      primaryVoice: "Rob Hyndman · Modeling & Reconciliation",
      voiceId: "rob-hyndman",
      traditionNote: "Multivariate forecasting practice that uses Granger tests to choose predictors while reserving causal claims for identification strategies."
    },
    typicalValues: [
      "Choose the VAR lag order by AIC or BIC, then test residuals for remaining autocorrelation",
      "Difference the series, or use a VECM, when they are non-stationary or cointegrated",
      "Parameters grow as k² × p, so keep the number of series k small"
    ],
    implementationNotes: [
      "Check each series for stationarity, and difference or fit a VECM if they are cointegrated.",
      "Fit the VAR with statsmodels `VAR(df).fit(maxlags=8, ic='aic')` and inspect residual diagnostics.",
      "Run Granger tests in both directions and control for seasonality and holiday regressors.",
      "Report results as forecasting value; test causal effects with an experiment, difference-in-differences or another causal design."
    ],
    antiPatterns: [
      "Concluding that ad spend causes web sessions because spend Granger-causes sessions.",
      "Running Granger tests on trending levels, which produces spurious significance.",
      "Leaving out a shared seasonal driver that moves both series.",
      "Fitting a 20-series VAR with 12 lags on three years of monthly data."
    ],
    triggerPhrases: [
      "does x cause y in the time series",
      "granger causality test",
      "which series leads the other",
      "lead lag relationship",
      "model multiple time series together",
      "does ad spend drive traffic"
    ],
    companionTerms: [
      "causal-dag-structural",
      "stationarity-differencing"
    ],
    relatedTerms: [
      "confounding-backdoor-criterion",
      "exogenous-regressors-arimax",
      "state-space-kalman-filter",
      "incrementality-geo-lift"
    ],
    promptRule: "Treat Granger causality as predictive precedence only, control for shared seasonal drivers, and use a causal design for causal claims.",
    promptAvoid: "reading a Granger test as proof of cause and effect.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Ad spend and web sessions share a holiday calendar. The Granger test supports a forecasting claim; read as causation, or run on trending levels, it supports nothing.",
      nodes: [
        {
          id: "season",
          label: "holiday and seasonal calendar",
          layer: "Shared driver"
        },
        {
          id: "spend",
          label: "ad spend (weekly)",
          layer: "Series"
        },
        {
          id: "sessions",
          label: "web sessions (weekly)",
          layer: "Series"
        },
        {
          id: "diff",
          label: "stationarity check and differencing",
          layer: "Prep"
        },
        {
          id: "var",
          label: "VAR(p) on lags of both",
          layer: "Model"
        },
        {
          id: "granger",
          label: "Granger test: spend → sessions",
          layer: "Test"
        },
        {
          id: "claim",
          label: "conclusion",
          layer: "Decision"
        }
      ],
      edges: [
        {
          from: "season",
          to: "spend"
        },
        {
          from: "season",
          to: "sessions"
        },
        {
          from: "spend",
          to: "diff"
        },
        {
          from: "sessions",
          to: "diff"
        },
        {
          from: "diff",
          to: "var"
        },
        {
          from: "var",
          to: "granger"
        },
        {
          from: "granger",
          to: "claim"
        }
      ],
      scenarios: [
        {
          id: "forecast",
          label: "Used for forecasting",
          nodeStates: {
            season: "healthy",
            spend: "healthy",
            sessions: "healthy",
            diff: "healthy",
            var: "healthy",
            granger: "healthy",
            claim: "healthy"
          },
          summaryMetric: {
            label: "Supported conclusion",
            value: "spend lags improve the session forecast"
          },
          explanation: "Lags of spend improve the session forecast beyond its own lags, which is useful predictive information and nothing more."
        },
        {
          id: "causal",
          label: "Read as causation",
          nodeStates: {
            season: "degraded",
            spend: "healthy",
            sessions: "healthy",
            diff: "healthy",
            var: "healthy",
            granger: "healthy",
            claim: "failed"
          },
          summaryMetric: {
            label: "Supported conclusion",
            value: "none: the shared calendar drives both"
          },
          explanation: "Spend is planned ahead of the holiday peak that also lifts sessions, so spend leads sessions without causing them."
        },
        {
          id: "levels",
          label: "Test on trending levels",
          nodeStates: {
            season: "healthy",
            spend: "healthy",
            sessions: "healthy",
            diff: "skipped",
            var: "degraded",
            granger: "failed",
            claim: "failed"
          },
          summaryMetric: {
            label: "Granger p-value",
            value: "spuriously small"
          },
          explanation: "Two trending series regressed in levels look related even when independent; difference them or fit a VECM first."
        }
      ]
    }
  },
  {
    slug: "back-transformation-bias-adjustment",
    term: "Log / Box-Cox Back-Transformation Bias Adjustment",
    aka: [
      "log back-transformation bias",
      "retransformation bias",
      "smearing estimator",
      "median vs mean forecast",
      "Box-Cox bias adjustment"
    ],
    domain: "forecasting-time-series",
    short: "exp() of a log-scale forecast is the median, not the mean; bias-adjust before summing or planning.",
    definition: "When a model is fitted to log or Box-Cox transformed data, back-transforming the point forecast with exp(ŷ) returns the median of the forecast distribution on the original scale, not its mean. For a log-normal forecast with log-scale variance σ², the mean is exp(ŷ + σ²/2), so the unadjusted forecast is biased low, and the gap grows with uncertainty and therefore with the horizon. Use the bias-adjusted mean when forecasts will be summed, budgeted or aggregated up a hierarchy, and the median when the decision rewards absolute error.",
    voiceLineage: {
      primaryVoice: "Rob Hyndman · Modeling & Reconciliation",
      voiceId: "rob-hyndman",
      traditionNote: "Forecasting practice that distinguishes median and mean forecasts after transformation and applies a variance-based bias adjustment when means are required."
    },
    typicalValues: [
      "Log scale: mean = exp(ŷ) × exp(σ²/2)",
      "σ = 0.3 gives +4.6%, σ = 0.5 gives +13.3% and σ = 1.0 gives +64.9%",
      "Box-Cox with λ ≠ 0 has an analogous adjustment based on the forecast variance"
    ],
    implementationNotes: [
      "Estimate σ² on the transformed scale from residuals, or from the forecast variance at each horizon.",
      "Report exp(ŷ + σ²/2) as the mean forecast, or a smearing estimate when residuals are not normal.",
      "Use the median exp(ŷ) for MAE-optimal point forecasts and the mean for totals, budgets and reconciliation.",
      "Check whether your library's back-transformed point forecast is the median or the mean."
    ],
    antiPatterns: [
      "Summing exp(ŷ) across 5,000 SKUs and presenting the total as expected revenue.",
      "Reconciling median forecasts in a hierarchy, which does not preserve means.",
      "Applying one constant adjustment at every horizon although σ² grows with h.",
      "Calling a persistent negative bias a model defect when it is the median-mean gap."
    ],
    triggerPhrases: [
      "log transformed forecast is too low",
      "forecast total is below actuals",
      "back transform log predictions",
      "exp of predicted log sales",
      "model trained on log sales",
      "forecasts are consistently under"
    ],
    companionTerms: [
      "box-cox-variance-stabilization",
      "mean-vs-median-skewed"
    ],
    relatedTerms: [
      "prediction-interval",
      "hierarchical-reconciliation",
      "forecast-bias-tracking-signal",
      "quantile-forecasting-pinball"
    ],
    promptRule: "After log or Box-Cox modeling, report the bias-adjusted mean exp(ŷ + σ²/2) whenever forecasts are summed, budgeted or reconciled.",
    promptAvoid: "treating exp(ŷ) as the mean forecast.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "exp(ŷ) from a log model lands on the median, the τ = 0.5 point, covering 50% of outcomes. A log-normal mean sits higher, at the Φ(σ/2) quantile (0.60 for σ = 0.5); at τ = 0.6 the loss-minimizing forecast here is 107.6, not 100.",
      xLabel: "Forecast (units)",
      yLabel: "Expected pinball loss",
      xRange: [
        40,
        200
      ],
      yRange: [
        0,
        60
      ],
      formulaId: "pinball-quantile",
      sliders: [
        {
          id: "tau",
          label: "Quantile the plan needs (0.5 = median)",
          min: 0.5,
          max: 0.8,
          step: 0.01,
          defaultValue: 0.6
        },
        {
          id: "forecast",
          label: "Your forecast (exp(ŷ) = 100)",
          min: 40,
          max: 200,
          step: 1,
          defaultValue: 100,
          unit: "units"
        },
        {
          id: "sigma",
          label: "Forecast spread",
          min: 10,
          max: 50,
          step: 1,
          defaultValue: 30,
          unit: "units"
        }
      ],
      presets: [
        {
          label: "Median: exp(ŷ)",
          values: {
            tau: 0.5,
            forecast: 100
          }
        },
        {
          label: "Mean of a log-normal, σ = 0.5 (τ ≈ 0.60)",
          values: {
            tau: 0.6,
            forecast: 108
          }
        },
        {
          label: "Mean of a log-normal, σ = 1.0 (τ ≈ 0.69)",
          values: {
            tau: 0.69,
            forecast: 115
          }
        }
      ],
      readouts: [
        {
          id: "optimalForecast",
          label: "Loss-minimizing forecast at τ",
          unit: "units"
        },
        {
          id: "serviceLevel",
          label: "Outcomes covered by your forecast",
          unit: "%"
        },
        {
          id: "lossAtForecast",
          label: "Expected loss at your forecast"
        },
        {
          id: "lossAtOptimal",
          label: "Expected loss at the optimum"
        }
      ]
    }
  },
  {
    slug: "forecast-value-added-waterfall",
    term: "FVA Stepwise Process Waterfall",
    aka: [
      "FVA waterfall",
      "forecast process waterfall",
      "step-by-step forecast accuracy",
      "planner override audit",
      "consensus adjustment value"
    ],
    domain: "forecasting-time-series",
    short: "Chart error after each step (naive, model, planner, exec) to catch edits that destroy value.",
    definition: "An FVA waterfall measures forecast error after every step of the planning process, typically naive benchmark, statistical model, enriched model, planner override and consensus or executive adjustment, on the same items and periods. Each step's value added is the error it removes compared with the step before, so steps that make the forecast worse show up as negative value instead of hiding inside a final accuracy figure. Track it by step, by override direction and by planner, and remove or restrict steps that consistently destroy value.",
    voiceLineage: {
      primaryVoice: "Rob Hyndman · Monitoring & Ops",
      voiceId: "rob-hyndman",
      traditionNote: "Forecast-process practice that evaluates every human and statistical touchpoint against the previous step and a naive benchmark."
    },
    typicalValues: [
      "Steps: naive → statistical → enriched model → planner override → consensus or executive adjustment",
      "Report absolute error in units (or WAPE) per step on identical item-periods",
      "Small, frequent overrides rarely add value; large, reason-coded ones are worth reviewing"
    ],
    implementationNotes: [
      "Snapshot the forecast after every step with the same item, location and period keys.",
      "Compute error per step against actuals and the change versus the previous step.",
      "Break FVA down by override direction (up versus down), override size and planner.",
      "Require a reason code for overrides, and drop steps whose FVA stays negative over several cycles."
    ],
    antiPatterns: [
      "Reporting only final forecast accuracy, so a harmful consensus step stays invisible.",
      "Comparing steps on different item sets or periods.",
      "Letting executive targets overwrite the demand forecast instead of living in a separate plan.",
      "Judging planners by override count rather than value added."
    ],
    triggerPhrases: [
      "are planner overrides helping",
      "forecast accuracy by process step",
      "consensus forecast is worse",
      "should we keep manual adjustments",
      "measure forecast process value",
      "who is changing the forecast"
    ],
    companionTerms: [
      "forecast-value-added-fva",
      "naive-seasonal-naive-baseline"
    ],
    relatedTerms: [
      "forecast-bias-tracking-signal",
      "mape-trap-vs-mase-wape",
      "forecast-stability-nervousness",
      "promotional-pantry-loading"
    ],
    promptRule: "Measure error after every forecasting step against the same items and periods, and flag steps whose value added is negative.",
    promptAvoid: "reporting only final accuracy without stepwise value added.",
    demoConfig: {
      archetype: "funnel-flow-sankey",
      caption: "Absolute error after each step against 80,000 units of demand. Models cut WAPE from 25% to 15.5%; free-form overrides and an executive adjustment push it back to 17.8%. Reason-coded overrides alone reach 14.9%.",
      modes: [
        {
          id: "free-form",
          label: "Free-form overrides + exec step",
          steps: [
            {
              label: "Abs. error: naive",
              count: 20000,
              pctOfStart: 100
            },
            {
              label: "Abs. error: statistical model",
              count: 14000,
              pctOfStart: 70,
              dropoffNote: "−6,000 units of error, WAPE 25% → 17.5%"
            },
            {
              label: "Abs. error: ML with promo features",
              count: 12400,
              pctOfStart: 62,
              dropoffNote: "−1,600, WAPE 15.5%"
            },
            {
              label: "Abs. error: planner overrides",
              count: 13100,
              pctOfStart: 65.5,
              dropoffNote: "+700 units of error, WAPE 16.4%"
            },
            {
              label: "Abs. error: executive adjustment",
              count: 14200,
              pctOfStart: 71,
              dropoffNote: "+1,100 more, WAPE 17.8%"
            }
          ],
          headlineMetric: {
            label: "FVA of the human steps",
            value: "−2.3 pp WAPE"
          }
        },
        {
          id: "reason-coded",
          label: "Reason-coded overrides, no exec step",
          steps: [
            {
              label: "Abs. error: naive",
              count: 20000,
              pctOfStart: 100
            },
            {
              label: "Abs. error: statistical model",
              count: 14000,
              pctOfStart: 70,
              dropoffNote: "−6,000 units of error, WAPE 25% → 17.5%"
            },
            {
              label: "Abs. error: ML with promo features",
              count: 12400,
              pctOfStart: 62,
              dropoffNote: "−1,600, WAPE 15.5%"
            },
            {
              label: "Abs. error: planner overrides",
              count: 11900,
              pctOfStart: 59.5,
              dropoffNote: "−500: promotion and listing overrides only, WAPE 14.9%"
            },
            {
              label: "Abs. error: executive adjustment",
              count: 11900,
              pctOfStart: 59.5,
              dropoffNote: "step removed; targets kept in a separate plan"
            }
          ],
          headlineMetric: {
            label: "FVA of the human steps",
            value: "+0.6 pp WAPE"
          }
        }
      ]
    }
  },
  {
    slug: "forecast-stability-nervousness",
    term: "Forecast Stability / Plan Nervousness",
    aka: [
      "forecast nervousness",
      "plan stability",
      "forecast churn",
      "forecast revision volatility",
      "run-over-run forecast change"
    ],
    domain: "forecasting-time-series",
    short: "Track how much the forecast for a fixed period swings run to run; nervous plans whipsaw supply.",
    definition: "Forecast stability measures how much the forecast for a fixed target period changes from one planning run to the next, separately from how accurate it ends up. A model that reacts strongly to each new observation can be slightly more accurate yet move next month's number by 15% from week to week, triggering expediting, cancelled orders and lost trust in the plan. Measure run-to-run change for fixed target periods alongside accuracy, and trade the two off with smoothing parameters, forecast combination, frozen horizons or change thresholds.",
    voiceLineage: {
      primaryVoice: "Rob Hyndman · Monitoring & Ops",
      voiceId: "rob-hyndman",
      traditionNote: "Operational forecasting practice that evaluates revisions for fixed targets alongside accuracy, because plans act on the revisions."
    },
    typicalValues: [
      "Stability metric: mean |F(run k) − F(run k−1)| / F for each fixed target period",
      "Frozen horizon: no changes inside the supplier lead time unless a threshold is exceeded",
      "Smoothing α near 1 chases noise; α near 0 adapts slowly to real shifts"
    ],
    implementationNotes: [
      "Store every forecast run keyed by (run date, target period, series) so revisions can be measured.",
      "Report a revision metric for fixed target periods next to accuracy at the same horizons.",
      "Tune smoothing or ensemble weights against a combined accuracy-and-stability objective.",
      "Apply change thresholds or frozen windows inside the lead time so small revisions do not reach suppliers."
    ],
    antiPatterns: [
      "Overwriting last week's forecast table so revisions cannot be measured.",
      "Choosing a model with marginally better accuracy that doubles run-to-run volatility.",
      "Retraining from scratch every week with new hyperparameters, causing level jumps.",
      "Passing every small revision straight into purchase orders."
    ],
    triggerPhrases: [
      "forecast keeps changing every week",
      "planners don't trust the forecast",
      "forecast is too jumpy",
      "stabilize the forecast",
      "suppliers complain about changing orders",
      "forecast volatility week to week"
    ],
    companionTerms: [
      "exponential-smoothing-ets",
      "forecast-value-added-waterfall"
    ],
    relatedTerms: [
      "bullwhip-effect-amplification",
      "forecast-ensembling-stacking",
      "horizon-specific-error-curve",
      "forecast-bias-tracking-signal"
    ],
    promptRule: "Measure run-to-run forecast revisions for fixed target periods alongside accuracy, and tune smoothing or freeze windows to control them.",
    promptAvoid: "optimizing accuracy alone while ignoring week-to-week forecast swings.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Stable demand, then a real shift at period 30. α = 0.8 chases noise (MAE 6.70 while stable) but adapts in 2 periods; α = 0.2 is calmer (5.75) and adapts in 11; α = 0.05 never catches up inside the window.",
      xLabel: "Period",
      yLabel: "Units",
      xRange: [
        0,
        60
      ],
      yRange: [
        70,
        140
      ],
      formulaId: "ses-holt",
      sliders: [
        {
          id: "alpha",
          label: "Smoothing α (reactivity)",
          min: 0.05,
          max: 1,
          step: 0.05,
          defaultValue: 0.8
        },
        {
          id: "noise",
          label: "Noise (sd)",
          min: 0,
          max: 12,
          step: 1,
          defaultValue: 6
        },
        {
          id: "shift",
          label: "Real level shift at period 30",
          min: 0,
          max: 30,
          step: 1,
          defaultValue: 15,
          unit: "units"
        }
      ],
      presets: [
        {
          label: "Nervous (α = 0.8)",
          values: {
            alpha: 0.8
          }
        },
        {
          label: "Balanced (α = 0.2)",
          values: {
            alpha: 0.2
          }
        },
        {
          label: "Sluggish (α = 0.05)",
          values: {
            alpha: 0.05
          }
        }
      ],
      readouts: [
        {
          id: "maeBeforeShift",
          label: "MAE while demand is stable"
        },
        {
          id: "maeAfterShift",
          label: "MAE after the shift"
        },
        {
          id: "periodsToAdapt",
          label: "Periods to adapt to the shift"
        },
        {
          id: "averageAge",
          label: "Average age of data used",
          unit: "periods"
        }
      ]
    }
  },
  {
    slug: "missing-timestamp-imputation-ts",
    term: "Irregular Timestamp & Gap Imputation",
    aka: [
      "gap filling",
      "missing timestamps",
      "irregular time series",
      "closed vs zero sales",
      "telemetry outage handling"
    ],
    domain: "forecasting-time-series",
    short: "Separate zero sales on open days from closures and outages before building lags or averages.",
    definition: "A missing row and a zero are different facts: zero sales on an open day is demand information, a store closure means no demand was possible, and a telemetry or feed outage means the value is unknown. Treating all three the same corrupts lags, rolling means and seasonal estimates, either by inventing zero demand or by silently shifting a row-based LAG() to the wrong date when rows are absent. Build a complete time spine, label each period's status explicitly, and impute or mask unknown values before computing features.",
    voiceLineage: {
      primaryVoice: "Rob Hyndman · Monitoring & Ops",
      voiceId: "rob-hyndman",
      traditionNote: "Time-series data-preparation practice that makes the time index regular and records why each value is missing before modeling."
    },
    typicalValues: [
      "Status per period: open_sales, open_zero, closed, outage",
      "LAG over rows is wrong when rows are missing; compute lags on a complete calendar spine",
      "Impute outages from seasonal patterns, or leave them missing for models that handle gaps"
    ],
    implementationNotes: [
      "Generate a date spine for every series and left-join observations onto it.",
      "Join store calendars and feed-health logs to label closures and outages explicitly.",
      "Fill true zeros with 0, exclude or mask closures, and set outages to NULL for later imputation.",
      "Recompute lags and rolling features on the completed spine and exclude closed periods from demand averages."
    ],
    antiPatterns: [
      "Computing LAG(units, 7) over rows when some days are missing, so the lag points to the wrong date.",
      "Applying COALESCE(units, 0) across a feed outage, booking it as zero demand.",
      "Counting store-closure days as zero-demand days in average daily sales.",
      "Dropping zero-sales rows at ingestion to save space."
    ],
    triggerPhrases: [
      "missing dates in the time series",
      "fill missing days with zero",
      "gaps in sensor data",
      "store was closed",
      "irregular timestamps",
      "data has holes"
    ],
    companionTerms: [
      "date-spine-gap-filling",
      "stockout-censored-demand"
    ],
    relatedTerms: [
      "lag-and-rolling-features",
      "state-space-kalman-filter",
      "calendar-effects-trading-days",
      "intermittent-demand-croston"
    ],
    promptRule: "Build a complete time spine and label each period as open with sales, open with zero, closed or outage before computing lags and averages.",
    promptAvoid: "treating missing rows, closures and outages as zero sales.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "One store-week: a true zero on 06-02, a closure on 06-03 and a feed outage that left no row for 06-04. Averaging rows gives 8.67 and zero-filling the spine 7.43; labelling status and excluding the closure and outage gives 10.40.",
      leftTable: {
        name: "daily_sales",
        columns: [
          "day",
          "store_open",
          "units"
        ],
        rows: [
          [
            "2026-06-01",
            1,
            12
          ],
          [
            "2026-06-02",
            1,
            0
          ],
          [
            "2026-06-03",
            0,
            0
          ],
          [
            "2026-06-05",
            1,
            15
          ],
          [
            "2026-06-06",
            1,
            14
          ],
          [
            "2026-06-07",
            1,
            11
          ]
        ]
      },
      modes: [
        {
          id: "rows",
          label: "Average over rows",
          sqlSnippet: "SELECT ROUND(AVG(units), 2) AS avg_daily_units,\n  COUNT(*) AS days_counted\nFROM daily_sales;",
          outputColumns: [
            "avg_daily_units",
            "days_counted"
          ],
          outputRows: [
            [
              8.67,
              6
            ]
          ],
          status: "warn",
          metricReadout: {
            label: "Average daily demand",
            value: "8.67",
            delta: "closure counted as zero demand; outage day silently skipped"
          },
          highlightRows: [
            0
          ]
        },
        {
          id: "zero-fill",
          label: "Spine + zero-fill",
          sqlSnippet: "SELECT d.day, COALESCE(s.units, 0) AS units_filled\nFROM date_spine d\nLEFT JOIN daily_sales s USING (day)\nORDER BY d.day;",
          outputColumns: [
            "day",
            "units_filled"
          ],
          outputRows: [
            [
              "2026-06-01",
              12
            ],
            [
              "2026-06-02",
              0
            ],
            [
              "2026-06-03",
              0
            ],
            [
              "2026-06-04",
              0
            ],
            [
              "2026-06-05",
              15
            ],
            [
              "2026-06-06",
              14
            ],
            [
              "2026-06-07",
              11
            ]
          ],
          status: "warn",
          metricReadout: {
            label: "Average daily demand",
            value: "7.43",
            delta: "closure and outage both booked as 0-sales days"
          },
          highlightRows: [
            2,
            3
          ]
        },
        {
          id: "status",
          label: "Spine + status labels",
          sqlSnippet: "SELECT d.day,\n  CASE WHEN s.day IS NULL THEN 'outage'\n       WHEN s.store_open = 0 THEN 'closed'\n       WHEN s.units = 0 THEN 'open_zero'\n       ELSE 'open_sales' END AS status,\n  CASE WHEN s.store_open = 1 THEN s.units END AS units_for_model\nFROM date_spine d\nLEFT JOIN daily_sales s USING (day)\nORDER BY d.day;",
          outputColumns: [
            "day",
            "status",
            "units_for_model"
          ],
          outputRows: [
            [
              "2026-06-01",
              "open_sales",
              12
            ],
            [
              "2026-06-02",
              "open_zero",
              0
            ],
            [
              "2026-06-03",
              "closed",
              "NULL"
            ],
            [
              "2026-06-04",
              "outage",
              "NULL"
            ],
            [
              "2026-06-05",
              "open_sales",
              15
            ],
            [
              "2026-06-06",
              "open_sales",
              14
            ],
            [
              "2026-06-07",
              "open_sales",
              11
            ]
          ],
          status: "ok",
          metricReadout: {
            label: "Average daily demand, open observed days",
            value: "10.40",
            delta: "52 units over 5 open days; outage left for imputation"
          },
          highlightRows: [
            1,
            2,
            3
          ]
        }
      ]
    }
  },
  {
    slug: "cyclical-sin-cos-encoding",
    term: "Cyclical Sine/Cosine Time Encoding",
    aka: [
      "cyclical feature encoding",
      "sine cosine encoding",
      "circular time features",
      "periodic feature encoding",
      "hour of day encoding"
    ],
    domain: "forecasting-time-series",
    short: "Encode hour, weekday or month as sin/cos pairs so 23:00 sits next to 00:00 and Dec next to Jan.",
    definition: "Encoding a cyclical variable such as hour of day, day of week or month as an integer tells linear and neural models that 23 and 0, or December and January, are as far apart as possible. Mapping it to the pair sin(2πx/P) and cos(2πx/P) places each value on a circle, so neighbors across the wrap-around stay close and the model can learn a smooth cycle with two columns instead of P − 1 dummies. Add higher harmonics when the pattern is sharper than one sine wave; tree models can split integer encodings directly and gain less from the transformation.",
    voiceLineage: {
      primaryVoice: "Rob Hyndman · Monitoring & Ops",
      voiceId: "rob-hyndman",
      traditionNote: "Seasonal-modeling practice, shared with Fourier regression, of representing periodic position with sine and cosine terms."
    },
    typicalValues: [
      "Hour: P = 24; weekday: P = 7; month: P = 12; week of year: P ≈ 52.18",
      "One pair (K = 1) for a smooth cycle; add k = 2, 3 harmonics for sharper peaks",
      "Always include both terms: sine alone gives 03:00 and 09:00 the same value"
    ],
    implementationNotes: [
      "Compute `sin(2*pi*x/P)` and `cos(2*pi*x/P)` for each cyclical field, with x starting at 0.",
      "Use the exact period (24, 7, 12 or 365.25) and the same convention in training and serving code.",
      "For sharp patterns, add more harmonic pairs or combine them with explicit dummies for key periods.",
      "Keep the encoding for linear, neural and distance-based models; tree models often do fine with the integer field."
    ],
    antiPatterns: [
      "Feeding hour as an integer 0–23 to a linear or neural model.",
      "Using only the sine term, which maps two different times to the same feature value.",
      "One-hot encoding minute of day (1,439 columns) for a smooth daily cycle.",
      "Using different period conventions in training and serving code."
    ],
    triggerPhrases: [
      "encode hour of day",
      "time features for a neural network",
      "month as a feature",
      "day of week encoding",
      "cyclical features",
      "december and january are far apart"
    ],
    companionTerms: [
      "fourier-terms-multi-seasonality",
      "lag-and-rolling-features"
    ],
    relatedTerms: [
      "holiday-moving-event-windows",
      "stl-vs-mstl-multi-seasonality",
      "gradient-boosted-trees-gbdt",
      "calendar-effects-trading-days"
    ],
    promptRule: "Encode cyclical time fields as sin/cos pairs with the exact period, adding harmonics for sharp patterns.",
    promptAvoid: "integer hour, weekday or month codes in linear or neural models.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "A yearly cycle over 52 weeks. One sin/cos pair (2 columns) captures 81.1% of a half-year peak season and keeps week 52 next to week 1; week-of-year dummies need 51 columns.",
      xLabel: "Week of year",
      yLabel: "Seasonal effect (units)",
      xRange: [
        0,
        52
      ],
      yRange: [
        -40,
        40
      ],
      formulaId: "fourier-harmonics",
      sliders: [
        {
          id: "K",
          label: "Sin/cos pairs K",
          min: 1,
          max: 12,
          step: 1,
          defaultValue: 1
        },
        {
          id: "duty",
          label: "Share of the cycle in peak season",
          min: 0.1,
          max: 0.9,
          step: 0.05,
          defaultValue: 0.5
        }
      ],
      presets: [
        {
          label: "One pair, half-year season",
          values: {
            K: 1,
            duty: 0.5
          }
        },
        {
          label: "Sharp 10-week peak, K = 1",
          values: {
            K: 1,
            duty: 0.2
          }
        },
        {
          label: "Sharp 10-week peak, K = 4",
          values: {
            K: 4,
            duty: 0.2
          }
        }
      ],
      readouts: [
        {
          id: "regressors",
          label: "Columns used (2K)"
        },
        {
          id: "dummyRegressors",
          label: "Columns as week dummies"
        },
        {
          id: "varianceExplained",
          label: "Pattern captured",
          unit: "%"
        }
      ]
    }
  },
  {
    slug: "drift-triggered-retraining-ts",
    term: "Regime-Shift Retraining & Window Truncation",
    aka: [
      "regime shift retraining",
      "training window truncation",
      "exponential decay weights",
      "post-shock retraining",
      "drift-triggered retrain"
    ],
    domain: "forecasting-time-series",
    short: "After a regime shift, truncate pre-shock history or decay its weight; don't train on a dead regime.",
    definition: "A regime shift such as a pandemic, a price-architecture change or a channel migration changes the level or dynamics of demand, so history from before the shift describes a process that no longer exists. Training on the full history drags forecasts toward the old regime, while truncating too aggressively leaves too little data to estimate seasonality. Detect the shift with drift or changepoint monitoring, then truncate to post-shift data, down-weight older observations with exponential decay, or keep the history with a level-shift regressor, choosing among them by backtesting from post-shift origins.",
    voiceLineage: {
      primaryVoice: "Rob Hyndman · Monitoring & Ops",
      voiceId: "rob-hyndman",
      traditionNote: "Forecasting practice that adapts the training window or observation weights to structural change instead of fixing them by habit."
    },
    typicalValues: [
      "Exponential decay weight w = 0.5^(age / half-life); half-lives of 26–52 weeks make a reasonable starting grid",
      "Keep at least two seasonal cycles when truncating, or borrow seasonality from related series",
      "PSI above 0.25 on the target or key inputs is a common retrain trigger"
    ],
    implementationNotes: [
      "Monitor PSI or a changepoint statistic on the target and key drivers, and alert on sustained shifts only.",
      "Backtest three options from post-shift origins: full history, truncated window and decay-weighted history.",
      "If truncation leaves too little history for seasonality, keep old data with a level-shift dummy or borrow seasonal indices from a global model.",
      "Log the retraining trigger and window choice with each model version."
    ],
    antiPatterns: [
      "Retraining on schedule over the full history while the post-shock level sits 30% lower.",
      "Dropping all pre-shock data and losing every seasonal cycle.",
      "Retraining on every drift alert, including one-week blips.",
      "Treating a temporary shock as permanent and never restoring the older history."
    ],
    triggerPhrases: [
      "forecast still assumes the old level",
      "should we drop covid data",
      "retrain after the change",
      "demand changed after the price change",
      "how much history to train on",
      "model drift in forecasting"
    ],
    companionTerms: [
      "structural-breaks-regime-shift",
      "expanding-vs-sliding-window"
    ],
    relatedTerms: [
      "changepoint-detection",
      "concept-drift",
      "distribution-anomaly-monitor",
      "walk-forward-validation"
    ],
    promptRule: "After a detected regime shift, choose between truncating, decay-weighting or level-shift modeling of history by backtesting from post-shift origins.",
    promptAvoid: "retraining on the full pre-shift history by default.",
    demoConfig: {
      archetype: "distribution-drift-lab",
      caption: "Weekly demand before a price-architecture change (reference) and after. A one-bin drop (about 50 units) gives PSI 0.315, above the 0.25 retrain trigger; a two-bin drop gives 1.181, so the old regime no longer describes demand.",
      metricLabel: "Weekly units, one category (pre-shift reference vs post-shift)",
      baselineBins: [
        3,
        8,
        15,
        22,
        22,
        15,
        8,
        4,
        2,
        1
      ],
      binLabels: [
        "<400",
        "400–450",
        "450–500",
        "500–550",
        "550–600",
        "600–650",
        "650–700",
        "700–750",
        "750–800",
        "800+"
      ],
      sliders: [
        {
          id: "meanShift",
          label: "Post-shift level change (bins of 50 units)",
          min: -3,
          max: 3,
          step: 0.5,
          defaultValue: 0
        },
        {
          id: "spread",
          label: "Post-shift volatility (1 = unchanged)",
          min: 0.5,
          max: 2,
          step: 0.1,
          defaultValue: 1
        }
      ],
      toggles: [
        {
          id: "showReference",
          label: "Show pre-shift distribution",
          defaultChecked: true
        }
      ],
      statLabel: "PSI",
      alertThreshold: 0.25
    }
  },
  {
    slug: "pinball-vs-winkler-interval-score",
    term: "Winkler Score & Interval Coverage Calibration",
    aka: [
      "Winkler score",
      "interval score",
      "empirical coverage",
      "PIT histogram",
      "interval calibration"
    ],
    domain: "forecasting-time-series",
    short: "Score intervals on coverage and width: an 80% band must hold ~80% of outcomes and stay narrow.",
    definition: "A prediction interval is good when it is calibrated, so a nominal 80% interval contains about 80% of outcomes, and sharp, so it is as narrow as calibration allows. Empirical coverage checks the first property, and the Winkler (interval) score combines both: the interval width plus a penalty of 2/α times the distance by which each outcome falls outside. A PIT histogram of where outcomes land in the forecast distribution shows the failure mode: U-shaped when intervals are too narrow, hump-shaped when they are too wide, and sloped when forecasts are biased.",
    voiceLineage: {
      primaryVoice: "Rob Hyndman · Monitoring & Ops",
      voiceId: "rob-hyndman",
      traditionNote: "Probabilistic forecast evaluation practice that pairs calibration checks with proper scores such as the interval score and CRPS."
    },
    typicalValues: [
      "Winkler score for a (1 − α) interval [l, u]: (u − l), plus (2/α)(l − y) if y < l or (2/α)(y − u) if y > u",
      "Check coverage per horizon and segment; 60% actual against 80% nominal means intervals are too narrow",
      "A flat PIT histogram indicates calibration; U-shaped means overconfident, hump-shaped means underconfident"
    ],
    implementationNotes: [
      "Store interval bounds per origin, horizon and series, then compute empirical coverage per horizon.",
      "Score with the Winkler score, or pinball loss at both bounds, so narrow-but-wrong and wide-but-safe intervals are both penalized.",
      "Plot PIT histograms by segment to see whether misses come from narrowness or from bias.",
      "Recalibrate with conformal methods when coverage stays off target."
    ],
    antiPatterns: [
      "Reporting interval width alone as the quality metric.",
      "Checking coverage on training residuals instead of out-of-sample forecasts.",
      "Calling intervals good because overall coverage is 80% while long horizons sit at 60%.",
      "Comparing interval methods at different nominal levels."
    ],
    triggerPhrases: [
      "are the prediction intervals accurate",
      "check interval coverage",
      "evaluate forecast uncertainty",
      "intervals are too narrow",
      "how good are the p10 and p90",
      "score prediction intervals"
    ],
    companionTerms: [
      "prediction-interval",
      "conformal-prediction-intervals"
    ],
    relatedTerms: [
      "crps-probabilistic-scoring",
      "quantile-forecasting-pinball",
      "horizon-specific-error-curve",
      "calibration-curve"
    ],
    promptRule: "Evaluate prediction intervals on empirical coverage per horizon and on the Winkler score, and inspect PIT histograms for over- or under-confidence.",
    promptAvoid: "judging intervals by width alone or on in-sample residuals.",
    demoConfig: {
      archetype: "distribution-drift-lab",
      caption: "A calibrated forecast spreads outcomes evenly across its deciles. Set overconfidence to 1.3 and the nominal 80% interval (deciles 2–9) holds only 60% of outcomes, a U-shape with KS 0.100.",
      metricLabel: "PIT: where each outcome lands in its forecast distribution (deciles)",
      baselineBins: [
        10,
        10,
        10,
        10,
        10,
        10,
        10,
        10,
        10,
        10
      ],
      binLabels: [
        "0–10%",
        "10–20%",
        "20–30%",
        "30–40%",
        "40–50%",
        "50–60%",
        "60–70%",
        "70–80%",
        "80–90%",
        "90–100%"
      ],
      sliders: [
        {
          id: "spread",
          label: "Overconfidence (1 = calibrated, above 1 = too narrow)",
          min: 0.5,
          max: 2,
          step: 0.1,
          defaultValue: 1
        },
        {
          id: "meanShift",
          label: "Forecast bias (deciles)",
          min: -2,
          max: 2,
          step: 0.5,
          defaultValue: 0
        }
      ],
      toggles: [
        {
          id: "showReference",
          label: "Show calibrated (flat) reference",
          defaultChecked: true
        }
      ],
      statLabel: "KS",
      alertThreshold: 0.08
    }
  }
];
