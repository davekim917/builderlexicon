import type { LexiconTerm } from '../types';

/** E-commerce, Retail & Marketing Analytics (1 of 32 — Batch 1 migrates the v1 terms; new terms land in later batches). */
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
  }
];
