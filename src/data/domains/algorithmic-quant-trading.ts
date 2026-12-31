import type { LexiconTerm } from '../types';

/** Algorithmic & Quantitative Trading terms. */
export const ALGORITHMIC_QUANT_TRADING_TERMS: LexiconTerm[] = [
  {
    slug: "limit-order-book-bid-ask-spread",
    term: "Limit order book & bid-ask spread",
    aka: ["order book depth", "L2 market depth", "quoted vs effective spread", "microprice"],
    domain: "algorithmic-quant-trading",
    short: "Crossing at the best quote costs half the spread versus midpoint. Check depth and microprice before trading.",
    definition: "A central limit order book matches orders by price, then allocates fills using FIFO, pro-rata or hybrid rules, with the bid-ask spread separating the highest buyer from the lowest seller. A market order filled at the best quote pays half the spread relative to midpoint. Larger orders can walk deeper levels and push the effective spread above the quoted spread. Size imbalance at the best bid and ask shifts the volume-weighted microprice away from the midpoint and predicts short-horizon price moves.",
    voiceLineage: {
      primaryVoice: "Robert Almgren · Market Microstructure",
      voiceId: "lopez-de-prado-thorp",
      traditionNote: "Draws from institutional microstructure research treating the limit order book as a dynamic liquidity surface whose depth and queue imbalance govern realized execution cost."
    },
    typicalValues: [
      "Large-cap US equity quoted spread: 1–3 bps; small-cap or off-hours spread: 15–80+ bps",
      "Effective spread = 2 × side × (fill_price − mid_price), measured relative to pre-trade midpoint",
      "Microprice = (bid × ask_size + ask × bid_size) / (bid_size + ask_size)",
      "Top-of-book displayed depth often covers less than 5% of an institutional parent order"
    ],
    implementationNotes: [
      "Reconstruct Level 2 depth by price level and compute order-book imbalance before deciding between passive posting and aggressive crossing.",
      "Log pre-trade midpoint, quoted spread, effective spread, and realized 1-second to 60-second markout on every fill.",
      "Model price-walking cost across multiple book levels rather than assuming unlimited liquidity at the top quote.",
      "Account for hidden midpoint peg and reserve orders when estimating true available liquidity on lit venues."
    ],
    antiPatterns: [
      "Backtesting fills at historical midpoint or close price as if crossing the spread were free.",
      "Assuming top-of-book displayed size reflects full executable liquidity without checking deeper levels or sweep impact.",
      "Ignoring spread widening around market open, close, and macro releases when sizing aggressive orders."
    ],
    triggerPhrases: [
      "limit order book depth",
      "bid ask spread cost",
      "effective spread vs quoted spread",
      "order book imbalance microprice",
      "backtest filled at midpoint",
      "walking the order book"
    ],
    companionTerms: ["adverse-selection-toxic-flow", "maker-taker-queue-priority"],
    relatedTerms: ["slippage-implementation-shortfall", "market-making-inventory-skew", "tick-size-latency-arbitrage", "market-impact-almgren-chriss", "order-types-time-in-force"],
    promptRule: "Model fills against bid/ask quotes and multi-level book depth, and measure effective spread against pre-trade midpoint.",
    promptAvoid: "assuming zero-cost fills at midpoint or closing prices.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Top-of-book looks tight in calm trading, but thin crisis depth forces a 2,000-share market buy to walk three levels and raise effective spread from 2.1 to 22.3 bps.",
      rowLabels: ["Ask L3", "Ask L2", "Best Ask", "Best Bid", "Bid L2", "Bid L3"],
      colLabels: ["Price ($)", "Shares", "Cum. Value ($k)", "Fill Impact"],
      colorScale: "diverging",
      modes: [
        {
          id: "liquid",
          label: "Normal liquid book",
          cells: [
            [{ value: 100.03, display: "100.03", detail: "Ask level 3, 2 ticks above best ask" }, { value: 1800, display: "1,800", detail: "Deep resting liquidity at 100.03" }, { value: 410, display: "$410k", detail: "Cumulative ask notional through L3" }, { value: 2.5, display: "+2.5 bps", detail: "Cost if swept to L3", state: "active" }],
            [{ value: 100.02, display: "100.02", detail: "Ask level 2, 1 tick above best ask" }, { value: 1400, display: "1,400", detail: "Healthy resting ask queue" }, { value: 230, display: "$230k", detail: "Cumulative ask notional through L2" }, { value: 1.5, display: "+1.5 bps", detail: "Cost if swept to L2", state: "active" }],
            [{ value: 100.01, display: "100.01", detail: "Best ask; quoted spread is 1 cent (1.0 bp)" }, { value: 900, display: "900", detail: "Top-of-book ask shares" }, { value: 90, display: "$90k", detail: "Notional at best ask" }, { value: 0.5, display: "+0.5 bps", detail: "Half-spread crossing toll", state: "active" }],
            [{ value: 100.00, display: "100.00", detail: "Best bid; midpoint is 100.005" }, { value: 1100, display: "1,100", detail: "Bid > ask size pushes microprice to 100.0055" }, { value: 110, display: "$110k", detail: "Notional at best bid" }, { value: -0.5, display: "-0.5 bps", detail: "Half-spread earned on passive bid fill" }],
            [{ value: 99.99, display: "99.99", detail: "Bid level 2" }, { value: 1500, display: "1,500", detail: "Deep passive bid support" }, { value: 260, display: "$260k", detail: "Cumulative bid notional through L2" }, { value: -1.5, display: "-1.5 bps", detail: "Passive fill 1 tick below best bid" }],
            [{ value: 99.98, display: "99.98", detail: "Bid level 3" }, { value: 1900, display: "1,900", detail: "Deep passive bid support" }, { value: 450, display: "$450k", detail: "Cumulative bid notional through L3" }, { value: -2.5, display: "-2.5 bps", detail: "Passive fill 2 ticks below best bid" }]
          ],
          summaryReadout: { label: "2,000-sh buy effective spread", value: "2.1 bps (VWAP $100.0155)" }
        },
        {
          id: "stressed",
          label: "Thin macro-release book",
          cells: [
            [{ value: 100.14, display: "100.14", detail: "Ask L3 widened sharply after macro print" }, { value: 1400, display: "1,400", detail: "Bulk of liquidity retreated 10+ ticks out" }, { value: 210, display: "$210k", detail: "Cumulative ask notional through L3" }, { value: 13.5, display: "+13.5 bps", detail: "Severe sweep impact at L3", state: "warn" }],
            [{ value: 100.09, display: "100.09", detail: "Ask L2 gapped 4 cents above best ask" }, { value: 400, display: "400", detail: "Thin intermediate liquidity" }, { value: 70, display: "$70k", detail: "Cumulative ask notional through L2" }, { value: 8.5, display: "+8.5 bps", detail: "Elevated impact at L2", state: "warn" }],
            [{ value: 100.05, display: "100.05", detail: "Best ask; quoted spread widened to 9 cents" }, { value: 300, display: "300", detail: "Top quote depleted by cancellations" }, { value: 30, display: "$30k", detail: "Only $30k available at best ask" }, { value: 4.5, display: "+4.5 bps", detail: "Half-spread jumped 9x", state: "warn" }],
            [{ value: 99.96, display: "99.96", detail: "Best bid; midpoint is 100.005" }, { value: 200, display: "200", detail: "Thin bid reflects pullback by liquidity providers" }, { value: 20, display: "$20k", detail: "Only $20k available at best bid" }, { value: -4.5, display: "-4.5 bps", detail: "Wide spread invites adverse selection" }],
            [{ value: 99.91, display: "99.91", detail: "Bid L2 gapped 5 cents down" }, { value: 400, display: "400", detail: "Sparse resting bids" }, { value: 60, display: "$60k", detail: "Cumulative bid notional through L2" }, { value: -9.5, display: "-9.5 bps", detail: "Deep bid level" }],
            [{ value: 99.85, display: "99.85", detail: "Bid L3" }, { value: 1200, display: "1,200", detail: "Defensive liquidity far from midpoint" }, { value: 180, display: "$180k", detail: "Cumulative bid notional through L3" }, { value: -15.5, display: "-15.5 bps", detail: "Deep defensive bid" }]
          ],
          summaryReadout: { label: "2,000-sh buy effective spread", value: "22.3 bps (VWAP $100.1165)" }
        }
      ]
    }
  },
  {
    slug: "adverse-selection-toxic-flow",
    term: "Adverse selection & toxic order flow",
    aka: ["toxic flow", "markout PnL", "informed order flow", "VPIN toxicity"],
    domain: "algorithmic-quant-trading",
    short: "Passive limits fill fastest right before price moves against you, turning apparent spread capture into negative markout.",
    definition: "Adverse selection occurs when informed traders pick off stale or passive limit orders just before the fair price moves through that level. A passive fill looks profitable at execution time because it earns half the bid-ask spread, yet post-fill markout over 100 milliseconds to 5 minutes reveals whether realized spread stays positive or turns deeply negative. Tracking markout curves by venue, order type, and queue position exposes toxic flow so quoting and execution algos widen, fade, or cross instead of sitting passively.",
    voiceLineage: {
      primaryVoice: "Marcos López de Prado · Market Microstructure",
      voiceId: "lopez-de-prado-thorp",
      traditionNote: "Rooted in Glosten-Milgrom information asymmetry and order-flow toxicity measurement, where uninformed liquidity providers lose systematically whenever informed flow spikes."
    },
    typicalValues: [
      "Realized spread = effective spread − 2 × side × (mid_{t+Δ} − mid_t), with side = +1 if the aggressor buys, −1 if it sells; positive means the maker gained against the later mid, negative means a loss, before fees and rebates",
      "Markout horizons audited at +100 ms, +1 s, +10 s, +60 s, and +5 min",
      "Passive fill rate near 100% on losing directional moves vs 20–40% on winning mean-reverting moves"
    ],
    implementationNotes: [
      "Compute markout curves per venue, order type, and spread bucket so toxic venues or rebates do not mask net losses.",
      "Decompose total execution cost into realized spread (passive capture) plus adverse selection (post-trade mid drift).",
      "Feed short-horizon order-book imbalance and cross-venue trade bursts into cancel/replace logic to pull quotes before sweeps arrive.",
      "Simulate partial fill probabilities conditioned on subsequent price moves in backtests instead of assuming deterministic limit fills."
    ],
    antiPatterns: [
      "Assuming a historical limit order fills whenever the bar low touches the limit price without modeling adverse fill selection.",
      "Chasing maker rebates on high-toxicity maker-taker venues where negative markout exceeds the rebate.",
      "Evaluating execution quality solely on spread captured at fill time while ignoring 1-second to 5-minute markout."
    ],
    triggerPhrases: [
      "limit orders only fill when price keeps dropping",
      "adverse selection on passive fills",
      "toxic order flow markout",
      "realized spread vs effective spread",
      "getting picked off on resting quotes",
      "VPIN order flow toxicity"
    ],
    companionTerms: ["market-making-inventory-skew", "limit-order-book-bid-ask-spread"],
    relatedTerms: ["maker-taker-queue-priority", "tick-size-latency-arbitrage", "slippage-implementation-shortfall", "transaction-cost-borrow-fee-modeling"],
    promptRule: "Audit passive fills with multi-horizon markout curves and condition simulated limit fills on adverse selection.",
    promptAvoid: "judging passive execution by fill-time spread capture or assuming deterministic limit fills on bar touches.",
    demoConfig: {
      archetype: "eval-rubric-grader",
      caption: "Fill-time spread capture hides toxic flow: a passive bid looks +2.3 bps ahead including the rebate, yet its 10-second net markout is −15.7 bps.",
      strictModeToggleLabel: "Enforce post-fill markout & toxicity checks",
      cases: [
        {
          id: "toxic-rebate-venue",
          prompt: "Passive bid fills 500 shares at $50.00 (mid $50.01) on a high-rebate lit venue; +1s mid is $49.96, +10s mid is $49.92.",
          outputExcerpt: "Fill capture: +2.0 bps + 0.3 bps rebate = +2.3 bps.\n1s markout: -8.0 bps | 10s markout: -16.0 bps.\nNet 10s markout: -15.7 bps.",
          rubricChecks: [
            { criterion: "Captured half-spread and maker rebate at fill timestamp", humanPass: true, judgePass: true },
            { criterion: "10-second realized spread stays positive after mid drift", humanPass: false, judgePass: true, failureMode: "naive fill-time report missed -16 bps adverse markout" },
            { criterion: "Venue toxicity bucket stays below fade threshold", humanPass: false, judgePass: false, failureMode: "informed sweep hit top-of-book across 3 venues" }
          ]
        },
        {
          id: "benign-retail-flow",
          prompt: "Passive bid fills 500 shares at $50.00 (mid $50.01) during balanced two-way flow; +1s mid is $50.01, +10s mid is $50.005.",
          outputExcerpt: "Fill capture: +2.0 bps + 0.2 bps rebate = +2.2 bps.\n1s markout: +2.0 bps | 10s markout: +1.0 bps.\nNet 10s markout: +1.2 bps.",
          rubricChecks: [
            { criterion: "Captured half-spread and maker rebate at fill timestamp", humanPass: true, judgePass: true },
            { criterion: "10-second realized spread stays positive after mid drift", humanPass: true, judgePass: true },
            { criterion: "Venue toxicity bucket stays below fade threshold", humanPass: true, judgePass: true }
          ]
        }
      ]
    }
  },
  {
    slug: "maker-taker-queue-priority",
    term: "Maker-taker fees & queue priority",
    aka: ["price-time priority", "queue position modeling", "maker rebate vs taker fee", "inverted venue routing"],
    domain: "algorithmic-quant-trading",
    short: "Exchange fee schedules distort queue length: high maker rebates can lengthen queues and increase adverse selection.",
    definition: "Most electronic exchanges allocate passive fills by price-time priority (FIFO), while charging different access fees to liquidity takers and paying rebates to makers—or inverting that structure on taker-maker venues. A larger maker rebate can attract longer queues. Orders at the back face more adverse selection because they often fill when informed flow sweeps the whole price level, though cancellations ahead and successive uninformed trades can also bring them to the front. Smart order routers balance queue position, fee-adjusted net price, and venue toxicity rather than blindly chasing the highest rebate.",
    voiceLineage: {
      primaryVoice: "Robert Almgren · Market Microstructure",
      voiceId: "lopez-de-prado-thorp",
      traditionNote: "Reflects institutional execution research showing how exchange fee tiers shape queue lengths, fill probabilities, and adverse selection across fragmented venues."
    },
    typicalValues: [
      "US NMS best quotes ≥$1: 30 mils ($0.0030)/share access cap until Nov 1, 2027, then 10 mils ($0.0010). Maker rebates vary by venue and tier, roughly 16–29 mils.",
      "Inverted (taker-maker) venues: ~10–18 mils maker fee in exchange for shorter queues and faster passive fills",
      "Pro-rata futures books allocate fills by displayed share ratio rather than strict FIFO arrival time"
    ],
    implementationNotes: [
      "Track estimated queue position ahead of each resting child order using L3 order-by-order feeds or conservative L2 cancel-distribution models.",
      "Compare venues on net realized spread (spread capture + rebate − fee − adverse markout), not gross rebate alone.",
      "Cancel and re-route passive orders stranded at the tail of a long queue when fair value shifts or urgency rises.",
      "Distinguish FIFO equity venues from pro-rata interest-rate futures venues when designing order-sizing logic."
    ],
    antiPatterns: [
      "Routing all passive flow to the highest-rebate exchange where queue wait times maximize adverse selection.",
      "Modifying an order's size upward in place, which resets FIFO queue priority to the back of the book.",
      "Treating fill probability as uniform across venues with identical displayed NBBO quotes."
    ],
    triggerPhrases: [
      "maker taker fee rebate routing",
      "queue priority FIFO limit order",
      "inverted exchange taker maker",
      "back of the queue adverse selection",
      "smart order router venue selection",
      "modifying order size loses queue priority"
    ],
    companionTerms: ["limit-order-book-bid-ask-spread", "tick-size-latency-arbitrage"],
    relatedTerms: ["adverse-selection-toxic-flow", "vwap-twap-pov-execution-algos", "market-making-inventory-skew", "transaction-cost-borrow-fee-modeling", "paper-trading"],
    promptRule: "Evaluate venue routing on fee-adjusted realized spread and estimated queue position rather than headline maker rebates.",
    promptAvoid: "routing passive orders solely by highest rebate or increasing order size in place and losing FIFO priority.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Venue fee schedules trade direct rebate for queue priority and toxicity protection; the right venue depends on fill urgency and signal horizon.",
      axes: ["Rebate Economics", "Queue Priority", "Toxicity Shield", "Fill Certainty"],
      options: [
        { id: "maker-taker", label: "Maker-Taker Lit Venue", scores: [92, 35, 35, 45], bestFor: "Fast market makers capturing front-of-queue rebates", avoidWhen: "Arriving late to a deep queue with slow cancel latency" },
        { id: "inverted", label: "Inverted (Taker-Maker) Venue", scores: [35, 88, 65, 80], bestFor: "Passive orders needing rapid queue priority without crossing spread", avoidWhen: "Ultra-low-margin strategies where paying maker fees erodes edge" },
        { id: "speedbump-mid", label: "Midpoint / Speed-Bump Venue", scores: [65, 60, 92, 55], bestFor: "Institutional block or slow alpha seeking protection from latency arbitrage", avoidWhen: "Urgent execution requiring guaranteed immediate fills" }
      ],
      presets: [
        { id: "hft-front", label: "Front-of-queue rebate capture", recommendedOptionId: "maker-taker", rationale: "Sub-millisecond arrival can improve queue position and help capture rebates." },
        { id: "passive-urgency", label: "Fast passive fill without crossing", recommendedOptionId: "inverted", rationale: "Paying a small maker fee can mean a shorter queue and faster passive fills." },
        { id: "institutional-block", label: "Slow-alpha anti-toxicity fill", recommendedOptionId: "speedbump-mid", rationale: "Midpoint matching with latency protection blocks stale-quote snipers." }
      ]
    }
  },
  {
    slug: "market-impact-almgren-chriss",
    term: "Market impact & Almgren-Chriss optimal execution",
    aka: ["square-root law of market impact", "Almgren-Chriss trajectory", "temporary vs permanent impact", "execution frontier"],
    domain: "algorithmic-quant-trading",
    short: "Trading faster raises nonlinear market impact while trading slower raises timing risk; optimal schedules balance both.",
    definition: "Executing a large parent order moves the market against you through both temporary impact (short-lived liquidity depletion) and permanent impact (information revealed by your order flow). Empirically, market impact scales roughly with daily volatility times the square root of order size divided by average daily volume (ADV). The Almgren-Chriss framework formalizes the execution efficient frontier, trading off expected impact cost against the timing variance of holding unexecuted risk over a horizon.",
    voiceLineage: {
      primaryVoice: "Robert Almgren · Optimal Execution",
      voiceId: "lopez-de-prado-thorp",
      traditionNote: "Originates in the Almgren-Chriss optimal execution model, which casts order slicing as a mean-variance control problem over temporary impact, permanent impact, and price volatility."
    },
    typicalValues: [
      "Square-root impact heuristic: Impact ≈ Y × σ_daily × √(Q / ADV), with Y typically 0.5–0.8",
      "Participation above 10–15% of ADV triggers sharp footprint detection and nonlinear impact",
      "Higher risk aversion λ front-loads the trajectory; λ = 0 collapses to constant-rate TWAP"
    ],
    implementationNotes: [
      "Estimate both temporary and permanent impact coefficients from historical parent-order executions bucketed by spread, volatility, and ADV share.",
      "Solve the Almgren-Chriss schedule using live intraday volatility and volume curves so risk-averse orders front-load cleanly.",
      "Cap parent order size as a fraction of ADV inside portfolio construction so optimizer weights respect capacity.",
      "Re-optimize dynamically when alpha decay is fast, since decaying alpha acts like higher urgency in the trade-off."
    ],
    antiPatterns: [
      "Modeling transaction costs as a fixed flat bps per share regardless of order size relative to ADV.",
      "Sweeping 5% of ADV in minutes with market orders and assuming impact scales linearly.",
      "Stretching a fast-decaying alpha signal across an entire day just to minimize short-term temporary impact."
    ],
    triggerPhrases: [
      "market impact square root law",
      "Almgren Chriss execution trajectory",
      "temporary vs permanent price impact",
      "how fast to slice a large order",
      "order size percentage of ADV",
      "strategy capacity market impact"
    ],
    companionTerms: ["slippage-implementation-shortfall", "vwap-twap-pov-execution-algos"],
    relatedTerms: ["limit-order-book-bid-ask-spread", "alpha-decay-signal-crowding", "transaction-cost-borrow-fee-modeling", "volatility-targeting-position-scaling", "liquidity"],
    promptRule: "Model nonlinear market impact as a function of volatility and Q/ADV, and balance impact cost against timing risk and alpha decay.",
    promptAvoid: "using flat per-share cost assumptions for large orders or ignoring ADV capacity limits.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "The execution frontier trades market impact against unexecuted timing risk; no single pace wins across fast-decaying alpha and patient rebalancing.",
      axes: ["Low Market Impact", "Low Timing Risk", "Alpha Capture", "Stealth / Low Footprint"],
      options: [
        { id: "urgent-sweep", label: "Urgent Front-Loaded Sweep", scores: [25, 95, 92, 20], bestFor: "Short-lived alpha or urgent risk liquidation where drift exceeds impact", avoidWhen: "Large illiquid orders exceeding 5% of ADV" },
        { id: "ac-optimal", label: "Almgren-Chriss Adaptive Curve", scores: [78, 76, 75, 72], bestFor: "Institutional parent orders balancing volatility risk against square-root impact", avoidWhen: "Tiny retail orders that clear inside top-of-book depth" },
        { id: "slow-passive", label: "Slow Passive Schedule", scores: [94, 30, 35, 95], bestFor: "Patient index rebalances or slow value signals with minimal alpha decay", avoidWhen: "High-volatility events or fast momentum signals" }
      ],
      presets: [
        { id: "fast-alpha", label: "Fast-decaying signal / risk cut", recommendedOptionId: "urgent-sweep", rationale: "Front-loading captures decaying alpha and cuts variance before price runs away." },
        { id: "balanced-is", label: "Standard institutional rebalance (4% ADV)", recommendedOptionId: "ac-optimal", rationale: "An exponential Almgren-Chriss schedule minimizes impact plus risk-adjusted variance." },
        { id: "patient-rebal", label: "Slow multi-day value tilt", recommendedOptionId: "slow-passive", rationale: "Spreading passively across sessions minimizes footprint and temporary impact." }
      ]
    }
  },
  {
    slug: "slippage-implementation-shortfall",
    term: "Slippage & implementation shortfall",
    aka: ["Perold implementation shortfall", "paper vs live execution drag", "arrival price benchmark", "execution slippage"],
    domain: "algorithmic-quant-trading",
    short: "Implementation shortfall captures the full gap between decision-time paper return and live fills, including missed trades.",
    definition: "Implementation shortfall, introduced by Andre Perold, compares the return of an idealized paper portfolio executed at the decision-time arrival price against the actual realized portfolio after all fills and unexecuted shares. It decomposes total drag into delay cost, bid-ask spread and explicit fees, market impact during trading, and opportunity cost from unexecuted limit orders when price runs away. Measuring only filled-order slippage hides opportunity cost and rewards passive algos that refuse to trade on winning signals.",
    voiceLineage: {
      primaryVoice: "Robert Almgren · Optimal Execution",
      voiceId: "lopez-de-prado-thorp",
      traditionNote: "Anchored in Perold's implementation shortfall accounting, which treats arrival-price execution drag and unexecuted opportunity cost as a single unified audit metric."
    },
    typicalValues: [
      "Implementation Shortfall (bps) = Delay Cost + Spread & Fees + Market Impact + Opportunity Cost",
      "Small/mid-cap systematic equity IS often runs 15–50 bps round-trip vs 3–10 bps in mega-caps",
      "Missed-trade opportunity cost can exceed 40% of total IS on aggressive limit-price caps"
    ],
    implementationNotes: [
      "Stamp every parent order with its exact decision timestamp and arrival midpoint before sending the first child order.",
      "Decompose post-trade TCA into delay (decision to order release), trading (arrival to fill VWAP), explicit fees, and unexecuted opportunity cost.",
      "Track implementation shortfall by order side, ADV bucket, volatility regime, and algo strategy.",
      "Feed realized IS distributions directly back into research backtesters so paper alpha is calibrated to live execution."
    ],
    antiPatterns: [
      "Benchmarking execution solely against day-long VWAP, which an algo can game by trading slowly while the stock drifts away.",
      "Excluding canceled or partially filled orders from slippage reports, hiding massive opportunity cost.",
      "Measuring slippage from order release time instead of signal generation time, masking pipeline latency delay."
    ],
    triggerPhrases: [
      "implementation shortfall breakdown",
      "paper backtest vs live slippage",
      "arrival price execution benchmark",
      "missed trade opportunity cost",
      "why live PnL trails backtest",
      "transaction cost analysis TCA"
    ],
    companionTerms: ["market-impact-almgren-chriss", "transaction-cost-borrow-fee-modeling"],
    relatedTerms: ["vwap-twap-pov-execution-algos", "limit-order-book-bid-ask-spread", "adverse-selection-toxic-flow", "alpha-decay-signal-crowding", "order-types-time-in-force"],
    promptRule: "Benchmark live execution against decision-time arrival price and decompose implementation shortfall into delay, impact, fees, and missed-trade opportunity cost.",
    promptAvoid: "reporting filled-only slippage or gaming VWAP benchmarks while ignoring unexecuted opportunity cost.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "Complete implementation shortfall reconciles every basis point between paper decision return and live PnL; omitting missed trades makes execution look artificially cheap.",
      modes: [
        {
          id: "full-is",
          label: "Complete Perold IS accounting",
          root: {
            label: "Total Implementation Shortfall",
            value: "34 bps",
            children: [
              { label: "Delay cost (signal to release)", value: "6 bps", badge: "pipeline lag" },
              { label: "Spread & exchange fees", value: "5 bps", badge: "explicit" },
              { label: "Market impact (child fills)", value: "14 bps", badge: "footprint" },
              { label: "Opportunity cost (20% unfilled)", value: "9 bps", badge: "missed alpha" }
            ]
          },
          reconciliationNote: "All four components sum exactly to the 34 bps gap between paper decision return and live net portfolio return.",
          rollup: "sum"
        },
        {
          id: "filled-only",
          label: "Filled-only slippage report (omits missed trades)",
          root: {
            label: "Reported vs True Shortfall",
            value: "34 bps",
            children: [
              { label: "Delay cost (omitted from desk TCA)", value: "0 bps", badge: "blind spot" },
              { label: "Spread & exchange fees", value: "5 bps", badge: "counted" },
              { label: "Market impact (filled 80% only)", value: "14 bps", badge: "counted" }
            ]
          },
          reconciliationNote: "Reporting only 19 bps of filled-order execution cost hides 15 bps of delay and missed-trade opportunity cost, creating a 15 bps leak between TCA and fund PnL.",
          rollup: "sum"
        }
      ]
    }
  },
  {
    slug: "vwap-twap-pov-execution-algos",
    term: "VWAP, TWAP & POV execution algorithms",
    aka: ["volume-weighted average price algo", "time-weighted average price", "percentage of volume", "execution scheduling algos"],
    domain: "algorithmic-quant-trading",
    short: "TWAP slices by clock, VWAP tracks volume curves, and POV follows live volume—each leaks or lags in the wrong regime.",
    definition: "Standard agency execution algorithms slice a parent order into child orders over time to reduce market footprint: TWAP trades evenly across clock intervals, VWAP allocates slices to match the intraday U-shaped volume profile, and POV (Percentage of Volume) dynamically targets a fixed share of live market volume. Because TWAP and static VWAP follow predictable schedules, predatory participants can detect them during quiet periods or exploit fixed-interval child prints, whereas POV accelerates automatically if volume spikes—sometimes chasing toxic momentum. Choosing the wrong schedule turns an institutional execution benchmark into silent information leakage.",
    voiceLineage: {
      primaryVoice: "Robert Almgren · Optimal Execution",
      voiceId: "lopez-de-prado-thorp",
      traditionNote: "Draws from systematic agency execution practice comparing clock-based, volume-profile, and participation-rate schedules against arrival-price and information-leakage risks."
    },
    typicalValues: [
      "Intraday US equity volume U-curve: ~15–20% in first 30 min, ~20–25% in final 30 min + close auction",
      "Typical institutional POV participation target: 5–15% of live consolidated volume",
      "Randomize child slice timing (±20–40%) and size to prevent footprint detection by HFT signals"
    ],
    implementationNotes: [
      "Randomize slice arrival intervals and child order sizes on TWAP/VWAP schedules to avoid periodic clock signatures.",
      "Pair POV with a hard limit price and minimum/maximum participation bounds so volume spikes do not chase runaway prices.",
      "Update VWAP intraday volume curves dynamically for half-days, index rebalances, and earnings days instead of using a stale 20-day average.",
      "Route residual closing volume into the official closing auction when benchmarking to close or minimizing intraday impact."
    ],
    antiPatterns: [
      "Firing identical-size TWAP market orders every 60.0 seconds on the clock, making the parent order trivial to front-run.",
      "Running unconstrained POV during a news halt reopen or momentum squeeze without a limit price.",
      "Using VWAP for an urgent alpha signal that decays in 15 minutes, bleeding most of the edge while waiting for afternoon volume."
    ],
    triggerPhrases: [
      "VWAP vs TWAP vs POV",
      "how to slice large parent orders",
      "execution algorithm footprints",
      "percentage of volume algo chasing price",
      "intraday U shaped volume profile",
      "schedule child orders without leaking"
    ],
    companionTerms: ["market-impact-almgren-chriss", "slippage-implementation-shortfall"],
    relatedTerms: ["maker-taker-queue-priority", "limit-order-book-bid-ask-spread", "drawdown-circuit-breaker-kill-switch", "transaction-cost-borrow-fee-modeling"],
    promptRule: "Match execution schedule (TWAP, VWAP, POV, or IS) to alpha horizon and liquidity profile, and randomize child slice timing and sizes.",
    promptAvoid: "fixed-interval deterministic TWAP prints or unconstrained POV execution without price limits.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "TWAP, VWAP, POV, and Implementation Shortfall algos optimize different benchmarks; pick the schedule that matches volume predictability and alpha urgency.",
      axes: ["Benchmark Tracking", "Volume Adaptability", "Alpha Urgency", "Anti-Footprint Stealth"],
      options: [
        { id: "twap", label: "Randomized TWAP", scores: [55, 30, 50, 75], bestFor: "Illiquid or irregular assets where historical volume curves are unreliable", avoidWhen: "Strongly U-shaped liquid equities during midday lulls" },
        { id: "vwap", label: "Dynamic VWAP", scores: [94, 65, 35, 65], bestFor: "Passive institutional rebalances benchmarked to full-day average price", avoidWhen: "Short-horizon alpha signals decaying within an hour" },
        { id: "pov", label: "Capped POV (10% Vol)", scores: [65, 95, 60, 55], bestFor: "Adapting smoothly to live liquidity surges without pre-committing an end time", avoidWhen: "Completion by market close is mandatory on a quiet day" },
        { id: "is-algo", label: "Implementation Shortfall Algo", scores: [60, 75, 95, 70], bestFor: "Alpha-driven quant orders that must capture arrival price before decay", avoidWhen: "Client mandate strictly measures desk performance vs full-day VWAP" }
      ],
      presets: [
        { id: "index-rebal", label: "Full-day passive rebalance", recommendedOptionId: "vwap", rationale: "Dynamic VWAP aligns participation with the U-shaped liquidity curve and tracks the mandate benchmark." },
        { id: "live-liquidity", label: "Opportunistic liquidity harvest", recommendedOptionId: "pov", rationale: "Capped POV scales up automatically when real volume prints and pauses when the book dries up." },
        { id: "quant-alpha", label: "Fast-decaying systematic signal", recommendedOptionId: "is-algo", rationale: "Front-loaded Implementation Shortfall locks in arrival price before alpha dissipates." }
      ]
    }
  },
  {
    slug: "tick-size-latency-arbitrage",
    term: "Tick size regimes & latency arbitrage",
    aka: ["minimum price increment", "stale quote sniping", "tick-constrained stocks", "colocation race"],
    domain: "algorithmic-quant-trading",
    short: "Discrete ticks build deep queues and stale quotes that faster desks snipe across venues before slower quotes update.",
    definition: "Exchanges enforce a minimum price increment (tick size) that governs whether an asset is tick-constrained—trading at a 1-tick spread with massive queues—or spread-constrained with sparse levels. Across fragmented venues and correlated instruments (such as an ETF and its futures), a price shift on the primary venue briefly leaves stale resting quotes on slower venues, enabling latency arbitrageurs to snipe them in microseconds. Retail and mid-frequency strategies cannot win a microwave-and-FPGA race, so they must design around tick economics using horizon selection, randomized timing, or protected midpoint venues.",
    voiceLineage: {
      primaryVoice: "Robert Almgren · Market Microstructure",
      voiceId: "lopez-de-prado-thorp",
      traditionNote: "Reflects modern microstructure analysis of tick-constrained order books and cross-venue latency arbitrage between primary price-discovery venues and satellite books."
    },
    typicalValues: [
      "US Regulation NMS tick size: $0.01 above $1.00 (10 bps on a $10 stock vs 0.2 bps on a $500 stock)",
      "Cross-venue ETF-to-futures propagation race: sub-microsecond in colocation, ~4 ms Chicago-to-NJ microwave",
      "Tick-constrained names exhibit deep queues where queue-position alpha dominates price prediction"
    ],
    implementationNotes: [
      "Measure spread-in-ticks alongside spread-in-bps; treat 1-tick-wide stocks differently from multi-tick stocks in execution logic.",
      "Do not build strategies whose edge depends on winning top-of-book cancel races unless you run colocated low-latency infrastructure.",
      "Use protected midpoint or speed-bump order types (such as discretionary pegs) to shield slower institutional quotes from stale-quote sniping.",
      "Simulate venue feed latency and order-ack round-trip time in intraday backtests instead of assuming zero-latency fills."
    ],
    antiPatterns: [
      "Running a retail Python API bot for sub-second market making or cross-exchange arbitrage against colocated FPGA desks.",
      "Ignoring minimum tick size when computing limit prices or backtest fills, generating sub-penny prices that exchanges reject.",
      "Treating a $5 tick-constrained stock (20 bps per tick) as equivalent in liquidity to a $250 stock (0.4 bps per tick)."
    ],
    triggerPhrases: [
      "tick size constrained stock",
      "latency arbitrage stale quotes",
      "can retail beat HFT colocation",
      "sub penny limit price rejected",
      "cross venue ETF futures race",
      "speed bump protects resting orders"
    ],
    companionTerms: ["maker-taker-queue-priority", "adverse-selection-toxic-flow"],
    relatedTerms: ["limit-order-book-bid-ask-spread", "market-making-inventory-skew", "tail-latency-hedged-requests", "slippage-implementation-shortfall"],
    promptRule: "Account for discrete tick sizes in bps and design non-colocated execution to avoid competing in microsecond stale-quote races.",
    promptAvoid: "assuming zero-latency fills or deploying sub-second arbitrage logic over high-latency retail APIs.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "When futures jump in Chicago, colocated microwave desks snipe stale equity ETF quotes in New Jersey milliseconds before a cloud API cancel arrives.",
      nodes: [
        { id: "cme", label: "CME futures jump", layer: "Primary", defaultLatencyMs: 0 },
        { id: "mw", label: "Microwave feed", layer: "Fast Path", defaultLatencyMs: 4 },
        { id: "fiber", label: "Retail/cloud feed", layer: "Slow Path", defaultLatencyMs: 18 },
        { id: "cancel", label: "Cancel/replace req", layer: "Strategy", defaultLatencyMs: 12 },
        { id: "book", label: "NJ ETF matching engine", layer: "Venue", defaultLatencyMs: 1 }
      ],
      edges: [
        { from: "cme", to: "mw" },
        { from: "cme", to: "fiber" },
        { from: "mw", to: "book" },
        { from: "fiber", to: "cancel" },
        { from: "cancel", to: "book" }
      ],
      scenarios: [
        {
          id: "sniped",
          label: "Lit resting quote (sniped)",
          nodeStates: { cme: "healthy", mw: "healthy", fiber: "degraded", cancel: "failed", book: "failed" },
          summaryMetric: { label: "Cancel arrival vs sniper", value: "+26 ms late (quote picked off)" },
          explanation: "The sniper hits the stale resting ask at t+4 ms; the cloud strategy's cancel arrives at t+30 ms after the fill already executed at a loss."
        },
        {
          id: "protected",
          label: "Speed-bump midpoint peg",
          nodeStates: { cme: "healthy", mw: "healthy", fiber: "healthy", cancel: "replaying", book: "healthy" },
          summaryMetric: { label: "Crumbling-quote shield", value: "Repriced before sniper fill" },
          explanation: "A venue-side midpoint peg with a 350-microsecond speed bump detects quote instability and reprices locally before the latency arbitrageur's IOC order reaches the book."
        }
      ]
    }
  },
  {
    slug: "purged-embargoed-kfold-cv",
    term: "Purged & embargoed cross-validation",
    aka: ["PurgedKFold", "purged k-fold", "purged time-series CV", "purged cross-validation", "combinatorial purged CV", "embargo period", "label overlap leakage", "financial cross-validation"],
    domain: "algorithmic-quant-trading",
    short: "Drop training rows whose label windows overlap the test fold, plus an embargo gap after it, so folds don't leak.",
    definition: "When a label spans several periods, such as a 5-day forward return, a triple-barrier outcome or a 2-week-ahead target, training rows near the test block share outcomes with it, so the model trains on what it is scored on. Purging deletes every training row whose label interval overlaps any test label interval. An embargo also drops a gap of rows right after the test block, because their lagged features read test-period values and they are serially correlated with it. Both matter most in blocked k-fold or combinatorial CV, where training data sits on both sides of the test block.",
    voiceLineage: {
      primaryVoice: "Marcos López de Prado · Financial ML",
      voiceId: "lopez-de-prado-thorp",
      traditionNote: "Introduced in Advances in Financial Machine Learning to eliminate label-overlap and serial-correlation leakage in financial cross-validation."
    },
    typicalValues: ["Purge length = full label horizon (a 2-week target means purging 2 weeks before each test block)", "Embargo: at least the longest feature lag or rolling window; 1–5% of total sample length is typical", "Walk-forward splits need only the pre-test gap: `TimeSeriesSplit(gap=h)` in scikit-learn", "Sample uniqueness weights down-weight heavily overlapping concurrent labels during training"],
    implementationNotes: ["Store the observation time `t0` and label resolution time `t1` on every row so purging is deterministic.", "Purge every training row whose `[t0, t1]` interval intersects any test row's `[t0, t1]` interval before fitting scalers or models.", "Apply the embargo immediately after each test block, before training rows resume.", "Fit normalizers, PCA transforms and feature selectors strictly inside the purged training split.", "Report how many training rows were removed so the cost of the safeguard is visible."],
    antiPatterns: ["Using `KFold(shuffle=True)` on daily rows or financial bars with overlapping multi-day labels.", "Splitting on `t0` while ignoring `t1`, so training labels built on days inside the test window leak.", "Setting `gap=0` in a walk-forward split when the target is a 4-week-ahead sum.", "Purging before the test block but training on the week right after it, whose lag features read test values.", "Computing z-scores, volatility scaling or universe selection across the full dataset before splitting folds."],
    triggerPhrases: ["purged k fold cross validation", "embargo between train and test", "cross validate time series with overlapping labels", "my backtest leaks across folds", "overlapping return label leakage", "time series CV with multi day horizon", "why standard KFold leaks in finance", "blocked k fold for time series"],
    companionTerms: ["combinatorial-purged-cv-backtest", "walk-forward-validation"],
    relatedTerms: ["data-leakage", "triple-barrier-meta-labeling", "deflated-sharpe-multiple-testing", "expanding-vs-sliding-window"],
    promptRule: "Store [t0, t1] label spans, purge training rows whose span overlaps any test label, and embargo rows after each test block for at least the longest feature lookback.",
    promptAvoid: "shuffled K-Fold, timestamp-only splits, or adjacent train and test folds when labels span multiple periods.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Multi-day labels straddle fold boundaries: without purging overlapping [t0, t1] spans and embargoing trailing rows, the model memorizes the test regime.",
      nodes: [
        { id: "bars", label: "5-day return labels [t0, t1]", layer: "Dataset" },
        { id: "split", label: "K-Fold test block", layer: "Split" },
        { id: "purge", label: "Purge overlapping train spans", layer: "Guard" },
        { id: "embargo", label: "Embargo post-test buffer", layer: "Guard" },
        { id: "oos", label: "Out-of-sample Sharpe", layer: "Eval" }
      ],
      edges: [
        { from: "bars", to: "split" },
        { from: "split", to: "purge" },
        { from: "purge", to: "embargo" },
        { from: "embargo", to: "oos" }
      ],
      scenarios: [
        {
          id: "naive-kfold",
          label: "Standard K-Fold (no purge/embargo)",
          nodeStates: { bars: "healthy", split: "healthy", purge: "skipped", embargo: "skipped", oos: "failed" },
          summaryMetric: { label: "Apparent vs live Sharpe", value: "2.4 backtest, 0.2 live" },
          explanation: "Training bars right before and after the test block share 4 of 5 return days with test labels, leaking exact future moves into the model."
        },
        {
          id: "purged-embargoed",
          label: "Purged + 2% Embargo K-Fold",
          nodeStates: { bars: "healthy", split: "healthy", purge: "healthy", embargo: "healthy", oos: "healthy" },
          summaryMetric: { label: "Apparent vs live Sharpe", value: "0.9 backtest, 0.8 live" },
          explanation: "Every training row overlapping a test label span is removed and a trailing embargo blocks serial-correlation spillover, producing an honest out-of-sample estimate."
        }
      ]
    }
  },
  {
    slug: "combinatorial-purged-cv-backtest",
    term: "Combinatorial purged cross-validation (CPCV)",
    aka: ["CPCV backtest", "Probability of Backtest Overfitting", "PBO distribution", "combinatorial backtest paths"],
    domain: "algorithmic-quant-trading",
    short: "Generate dozens of purged out-of-sample paths across combinatorial splits to estimate Sharpe dispersion and PBO.",
    definition: "A single walk-forward backtest evaluates only one historical path, which can easily look great by luck during a favorable macro regime and provides no uncertainty interval on live performance. Combinatorial Purged Cross-Validation partitions history into N sequential groups, tests every combination of k groups while purging and embargoing training boundaries, and stitches the out-of-sample predictions into multiple complete backtest paths. Examining the full distribution of path Sharpe ratios—and computing the Probability of Backtest Overfitting (PBO)—reveals whether the strategy's edge survives across unseen regime sequences.",
    voiceLineage: {
      primaryVoice: "Marcos López de Prado · Backtest Rigor",
      voiceId: "lopez-de-prado-thorp",
      traditionNote: "Advances financial backtesting beyond single-path walk-forward checks by constructing combinatorial purged out-of-sample paths and measuring the Probability of Backtest Overfitting."
    },
    typicalValues: [
      "N = 6 sequential groups with k = 2 test groups yields C(6,2) = 15 splits and 5 complete out-of-sample paths",
      "N = 10, k = 2 yields C(10,2) = 45 splits and 9 complete paths; N = 16, k = 2 yields 120 splits and 15 paths",
      "Probability of Backtest Overfitting (PBO) > 0.50 signals that in-sample winners underperform median out-of-sample"
    ],
    implementationNotes: [
      "Choose N and k so each group spans at least one full market cycle or several times the label horizon, keeping purging loss small.",
      "Apply purging and embargoing at every train/test boundary inside every combinatorial split.",
      "Evaluate the entire empirical distribution of path Sharpe ratios (median, 10th percentile, fraction negative) rather than a single lucky path.",
      "Compute PBO via CSCV (Combinatorially Symmetric Cross-Validation) across all tested parameter configurations."
    ],
    antiPatterns: [
      "Shipping a strategy because one single historical walk-forward equity curve looks smooth.",
      "Selecting hyperparameters by peeking at CPCV out-of-sample paths, turning validation into in-sample optimization.",
      "Using tiny group sizes where purging and embargoing strip away half the training set."
    ],
    triggerPhrases: [
      "combinatorial purged cross validation CPCV",
      "probability of backtest overfitting PBO",
      "distribution of out of sample Sharpe ratios",
      "single walk forward path got lucky",
      "CSCV backtest overfitting test",
      "multiple backtest paths"
    ],
    companionTerms: ["purged-embargoed-kfold-cv", "deflated-sharpe-multiple-testing"],
    relatedTerms: ["walk-forward-validation", "multiple-testing-fdr-bonferroni", "alpha-decay-signal-crowding", "sharpe-sortino-calmar-ratios"],
    promptRule: "Use Combinatorial Purged CV to generate a distribution of out-of-sample equity paths and report PBO alongside median and 10th-percentile Sharpe.",
    promptAvoid: "relying on a single historical backtest path or tuning parameters directly against CPCV validation scores.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Partitioning history into 6 purged blocks with k=2 test groups creates 5 distinct out-of-sample paths; an overfit strategy collapses on most paths despite one lucky run.",
      rowLabels: ["Path 1", "Path 2", "Path 3", "Path 4", "Path 5"],
      colLabels: ["Blk 1–2", "Blk 3–4", "Blk 5–6", "Path Sharpe", "Verdict"],
      colorScale: "diverging",
      modes: [
        {
          id: "overfit",
          label: "Overfit grid-searched strategy",
          cells: [
            [{ value: 1.9, display: "+1.9", detail: "Lucky regime match on Path 1" }, { value: 1.6, display: "+1.6", detail: "Favorable trend sequence" }, { value: 1.4, display: "+1.4", detail: "Strong late-sample print" }, { value: 1.62, display: "1.62", detail: "Single lucky path looks shippable", state: "active" }, { value: 1, display: "PASS", detail: "1 of 5 paths positive above 1.0" }],
            [{ value: -0.4, display: "-0.4", detail: "Mean-reversion whipsaw out-of-sample" }, { value: 0.2, display: "+0.2", detail: "Flat after costs" }, { value: -0.7, display: "-0.7", detail: "Drawdown in regime shift" }, { value: -0.31, display: "-0.31", detail: "Negative OOS Sharpe", state: "warn" }, { value: -1, display: "FAIL", detail: "Fails OOS check", state: "warn" }],
            [{ value: 0.3, display: "+0.3", detail: "Weak edge" }, { value: -0.9, display: "-0.9", detail: "Vol spike broke tuned thresholds" }, { value: 0.1, display: "+0.1", detail: "Noise" }, { value: -0.18, display: "-0.18", detail: "Negative OOS Sharpe", state: "warn" }, { value: -1, display: "FAIL", detail: "Fails OOS check", state: "warn" }],
            [{ value: -0.2, display: "-0.2", detail: "Overfit entry filter" }, { value: 0.4, display: "+0.4", detail: "Modest gain" }, { value: -0.8, display: "-0.8", detail: "Tail loss" }, { value: -0.22, display: "-0.22", detail: "Negative OOS Sharpe", state: "warn" }, { value: -1, display: "FAIL", detail: "Fails OOS check", state: "warn" }],
            [{ value: 0.5, display: "+0.5", detail: "Modest start" }, { value: -0.3, display: "-0.3", detail: "Slippage drag" }, { value: 0.1, display: "+0.1", detail: "Flat finish" }, { value: 0.11, display: "0.11", detail: "Near-zero OOS Sharpe", state: "warn" }, { value: -1, display: "FAIL", detail: "Below hurdle", state: "warn" }]
          ],
          summaryReadout: { label: "CPCV Median SR / PBO", value: "-0.18 · PBO 78% (REJECT)" }
        },
        {
          id: "robust",
          label: "Robust structural alpha",
          cells: [
            [{ value: 1.1, display: "+1.1", detail: "Consistent OOS carry" }, { value: 0.9, display: "+0.9", detail: "Steady across mid-sample" }, { value: 1.2, display: "+1.2", detail: "Strong in late sample" }, { value: 1.07, display: "1.07", detail: "Solid path Sharpe", state: "active" }, { value: 1, display: "PASS", detail: "Meets hurdle", state: "active" }],
            [{ value: 0.8, display: "+0.8", detail: "Positive in choppy regime" }, { value: 1.1, display: "+1.1", detail: "Clean execution" }, { value: 0.9, display: "+0.9", detail: "Stable" }, { value: 0.94, display: "0.94", detail: "Consistent OOS Sharpe", state: "active" }, { value: 1, display: "PASS", detail: "Meets hurdle", state: "active" }],
            [{ value: 1.0, display: "+1.0", detail: "Balanced returns" }, { value: 0.7, display: "+0.7", detail: "Mild vol compression" }, { value: 1.0, display: "+1.0", detail: "Steady recovery" }, { value: 0.91, display: "0.91", detail: "Consistent OOS Sharpe", state: "active" }, { value: 1, display: "PASS", detail: "Meets hurdle", state: "active" }],
            [{ value: 0.9, display: "+0.9", detail: "Resilient across splits" }, { value: 1.0, display: "+1.0", detail: "Healthy alpha" }, { value: 0.6, display: "+0.6", detail: "Lower but positive" }, { value: 0.84, display: "0.84", detail: "Tight dispersion", state: "active" }, { value: 1, display: "PASS", detail: "Meets hurdle", state: "active" }],
            [{ value: 1.2, display: "+1.2", detail: "Strong signal" }, { value: 0.8, display: "+0.8", detail: "Steady" }, { value: 0.9, display: "+0.9", detail: "Consistent" }, { value: 0.97, display: "0.97", detail: "All 5 paths > 0.8", state: "active" }, { value: 1, display: "PASS", detail: "Meets hurdle", state: "active" }]
          ],
          summaryReadout: { label: "CPCV Median SR / PBO", value: "0.94 · PBO 12% (SHIP)" }
        }
      ]
    }
  },
  {
    slug: "deflated-sharpe-multiple-testing",
    term: "Deflated Sharpe ratio & multiple testing",
    aka: ["DSR", "Probabilistic Sharpe Ratio", "backtest selection bias", "Harvey-Liu-Zhu t-stat hurdle"],
    domain: "algorithmic-quant-trading",
    short: "Testing hundreds of variants guarantees a lucky Sharpe; Deflated Sharpe corrects for trial count, skew, and kurtosis.",
    definition: "When a quant researcher tests dozens or thousands of parameter sets, lookbacks, and feature combinations on the same historical dataset, the maximum observed Sharpe ratio is severely upward-biased by selection under multiple testing. The Deflated Sharpe Ratio (DSR) corrects the Probabilistic Sharpe Ratio for the number of independent trials searched, sample length, return skewness, and fat tails (excess kurtosis). Even a backtest with a raw Sharpe of 2.0 often collapses below statistical significance once you account for 200 tried variants and negatively skewed returns.",
    voiceLineage: {
      primaryVoice: "Marcos López de Prado · Backtest Rigor",
      voiceId: "lopez-de-prado-thorp",
      traditionNote: "Built on Bailey and López de Prado's Deflated Sharpe Ratio and Harvey-Liu-Zhu's multiple-testing hurdles to separate genuine alpha from data-mined selection bias."
    },
    typicalValues: [
      "Expected max Sharpe from N = 100 independent zero-skill strategies over 5 years of daily data is ~1.1–1.4",
      "Harvey-Liu-Zhu research hurdle: t-statistic >= 3.0 (not 1.96) for newly discovered cross-sectional factors",
      "Deflated Sharpe Ratio probability threshold: DSR >= 0.95 (p <= 0.05) after counting every tried variant"
    ],
    implementationNotes: [
      "Log every single strategy trial, hyperparameter sweep, and discarded idea in an immutable experiment registry so N is never undercounted.",
      "Estimate the effective number of independent trials (accounting for correlated parameter grids) and compute DSR with empirical skew and kurtosis.",
      "Require pre-registered economic hypotheses before scanning factor libraries to keep the multiple-testing denominator bounded.",
      "Report raw Sharpe, Probabilistic Sharpe Ratio, effective trial count N, and Deflated Sharpe Ratio side by side in every research memo."
    ],
    antiPatterns: [
      "Running a 500-combination grid search and presenting only the winning equity curve as if it were the first and only test.",
      "Using a standard t > 1.96 threshold on backtests with hundreds of implicit feature iterations.",
      "Ignoring negative skewness and high kurtosis, which inflate the variance of the Sharpe ratio estimator."
    ],
    triggerPhrases: [
      "deflated sharpe ratio DSR",
      "tried 200 backtest variants and found Sharpe 2",
      "selection bias under multiple testing backtest",
      "Harvey Liu Zhu t stat 3 hurdle",
      "probabilistic sharpe ratio skew kurtosis",
      "data mining overfitting alpha search"
    ],
    companionTerms: ["combinatorial-purged-cv-backtest", "multiple-testing-fdr-bonferroni"],
    relatedTerms: ["sharpe-sortino-calmar-ratios", "winner-curse-magnitude-error", "peeking-problem-p-hacking", "alpha-decay-signal-crowding"],
    promptRule: "Log every backtest trial run and gate strategy promotion on the Deflated Sharpe Ratio adjusted for trial count, skew, and kurtosis.",
    promptAvoid: "cherry-picking the top grid-search backtest or testing against an unadjusted t > 1.96 threshold.",
    demoConfig: {
      archetype: "funnel-flow-sankey",
      caption: "Most headline Sharpe > 1.5 backtests evaporate once you count every trial searched and adjust for realistic costs and non-normal tails.",
      modes: [
        {
          id: "untracked-sweep",
          label: "500-trial grid search (data-mined)",
          steps: [
            { label: "Strategy variants tested", count: 500, pctOfStart: 100, dropoffNote: "Grid search across lookbacks, thresholds, and filters" },
            { label: "Raw Sharpe > 1.5 (pre-cost)", count: 64, pctOfStart: 12.8, dropoffNote: "Expected false positives from selection bias alone" },
            { label: "Net Sharpe > 1.0 (after realistic TCA)", count: 14, pctOfStart: 2.8, dropoffNote: "Spread, impact, and borrow fees wipe out 78% of gross winners" },
            { label: "Survives Deflated Sharpe (DSR >= 0.95)", count: 1, pctOfStart: 0.2, dropoffNote: "Only 1 variant clears the 500-trial hurdle" }
          ],
          headlineMetric: { label: "False-discovery rate in raw winners", value: "98.4%" }
        },
        {
          id: "hypothesis-driven",
          label: "20-trial hypothesis-led research",
          steps: [
            { label: "Pre-registered hypotheses tested", count: 20, pctOfStart: 100, dropoffNote: "Bounded economic hypotheses with fixed architecture" },
            { label: "Raw Sharpe > 1.5 (pre-cost)", count: 6, pctOfStart: 30, dropoffNote: "Higher base rate from structural mechanism" },
            { label: "Net Sharpe > 1.0 (after realistic TCA)", count: 4, pctOfStart: 20, dropoffNote: "Turnover constrained from the outset" },
            { label: "Survives Deflated Sharpe (DSR >= 0.95)", count: 3, pctOfStart: 15, dropoffNote: "Lower trial penalty preserves statistical power" }
          ],
          headlineMetric: { label: "DSR survival rate of raw winners", value: "50.0%" }
        }
      ]
    }
  },
  {
    slug: "point-in-time-survivorship-free-data",
    term: "Point-in-time & survivorship-free market data",
    aka: ["PIT financial data", "survivorship-free universe", "as-of fundamentals", "delisting return bias"],
    domain: "algorithmic-quant-trading",
    short: "Backtests must use the exact historical index members, delisted securities, and unrevised filings known on each trading date.",
    definition: "Using today's index constituents or latest restated financial filings to backtest the past introduces two fatal lookahead distortions: survivorship bias drops bankrupted and delisted companies, while revision bias feeds restated earnings and macro prints weeks or months before the market ever saw them. Point-in-time (PIT) survivorship-free databases store bitemporal knowledge timestamps—both the reporting period end and the exact filing or announcement timestamp—plus historical constituent rosters and terminal delisting returns. Without PIT data and delisted tickers, long-only value and small-cap backtests routinely overstate annualized returns by 200 to 500 basis points.",
    voiceLineage: {
      primaryVoice: "Ernest Chan · Quantitative Trading",
      voiceId: "lopez-de-prado-thorp",
      traditionNote: "Emphasizes disciplined empirical data hygiene—reconstructing exact historical universes, filing timestamps, and delisting payouts before trusting any backtest result."
    },
    typicalValues: [
      "Survivorship bias in small-cap or value equity backtests: +1.5% to +5.0% phantom annual return",
      "SEC 10-K/10-Q filing lag: 30–75 days after fiscal quarter-end (never align fundamentals to quarter-end date)",
      "Shumway delisting return adjustment: roughly −30% to −100% on performance-related delistings if missing from feed"
    ],
    implementationNotes: [
      "Query fundamentals and macro series with an ASOF join on `announced_ts <= trade_ts`, never on `fiscal_period_end`.",
      "Construct the tradable universe daily from historical index membership and active-listing tables that include delisted and bankrupt tickers.",
      "Include explicit terminal delisting returns (cash merger payout or distress liquidation value) instead of dropping a position on its last active bar.",
      "Audit vendor feeds for silent restatements by checking snapshot diffs across historical vendor deliveries."
    ],
    antiPatterns: [
      "Downloading today's S&P 500 or Russell 2000 ticker list to backtest a 15-year equity strategy.",
      "Aligning quarterly earnings or GDP releases to the period-end date instead of the public release timestamp.",
      "Silently dropping tickers with missing final prices, which deletes bankruptcies from strategy drawdown."
    ],
    triggerPhrases: [
      "point in time fundamental data",
      "survivorship bias S&P 500 backtest",
      "delisted stocks missing from backtest",
      "earnings restatement lookahead bias",
      "as of join financial filings",
      "quarterly report date vs filing date"
    ],
    companionTerms: ["survivorship-bias", "corporate-actions-split-dividend-adjust"],
    relatedTerms: ["data-leakage", "asof-join", "vintage-data-point-in-time-ts", "purged-embargoed-kfold-cv", "backtesting"],
    promptRule: "Join fundamentals and macro releases strictly by public announcement timestamp and include historical constituents and delisting returns.",
    promptAvoid: "backtesting on today's surviving ticker list or joining financial statements on fiscal period-end dates.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Filtering to active tickers and joining on fiscal quarter-end deletes a bankrupt loser and peeks 48 days into the future; PIT membership plus announcement timestamps fixes both.",
      leftTable: {
        name: "universe_and_filings",
        columns: ["ticker", "status", "q_end", "filed_at", "delist_ret"],
        rows: [
          ["ACME", "active", "2024-03-31", "2024-05-12", "0%"],
          ["ZETA", "delisted", "2024-03-31", "2024-05-18", "-88%"],
          ["NOVA", "active", "2024-03-31", "2024-05-09", "0%"]
        ]
      },
      modes: [
        {
          id: "biased",
          label: "Active-only + period-end join (biased)",
          sqlSnippet: "SELECT ticker, q_end, eps FROM filings\nWHERE status = 'active' AND q_end <= '2024-04-05';",
          outputColumns: ["ticker", "used_on", "eps_known?", "delist_hit"],
          outputRows: [
            ["ACME", "2024-04-05", "LEAKED (-37d)", "0%"],
            ["NOVA", "2024-04-05", "LEAKED (-34d)", "0%"]
          ],
          status: "error",
          metricReadout: { label: "Backtest annual return", value: "+14.8%", delta: "+4.6% phantom bias" },
          highlightRows: [0, 1]
        },
        {
          id: "pit",
          label: "PIT membership + filed_at ASOF (clean)",
          sqlSnippet: "SELECT m.ticker, f.filed_at, f.eps, m.delist_ret\nFROM pit_members m ASOF JOIN pit_filings f\n  ON m.ticker = f.ticker AND f.filed_at <= '2024-04-05';",
          outputColumns: ["ticker", "used_on", "eps_known?", "delist_hit"],
          outputRows: [
            ["ACME", "2024-04-05", "Prior Q4 PIT", "0%"],
            ["ZETA", "2024-04-05", "Prior Q4 PIT", "-88%"],
            ["NOVA", "2024-04-05", "Prior Q4 PIT", "0%"]
          ],
          status: "ok",
          metricReadout: { label: "Backtest annual return", value: "+10.2%", delta: "honest PIT baseline" },
          highlightRows: [1]
        }
      ]
    }
  },
  {
    slug: "corporate-actions-split-dividend-adjust",
    term: "Historical price adjustments",
    aka: ["split-adjusted prices", "total return series", "dividend adjustment factor", "futures roll back-adjustment"],
    domain: "algorithmic-quant-trading",
    short: "Compute returns on split-and-dividend-adjusted bars, but size shares, ticks, and strikes on raw as-traded prices.",
    definition: "Stock splits, reverse splits, cash dividends, spinoffs, and futures contract rolls create abrupt discontinuities in raw price series that trigger fake breakout or mean-reversion signals if left unhandled. Backward total-return adjustments make historical percentage returns accurate, yet they distort historical nominal price levels—sometimes pushing old prices negative under additive adjustment—which breaks penny-stock filters, share-count rounding, tick-size rules, and options strike alignment. Production quant pipelines keep raw unadjusted prices alongside cumulative split and total-return adjustment factors so signals, sizing, and PnL each read the exact right representation.",
    voiceLineage: {
      primaryVoice: "Ernest Chan · Quantitative Trading",
      voiceId: "lopez-de-prado-thorp",
      traditionNote: "Draws from systematic trading infrastructure practice separating total-return PnL accounting from as-traded nominal prices for order sizing, liquidity screens, and futures rolls."
    },
    typicalValues: [
      "Multiplicative split+dividend adjustment preserves percentage returns; additive (Panama) futures adjustment preserves dollar point differences",
      "Short equity positions owe cash dividends on ex-dividend date (often 2–5% annualized drag on high-yield shorts)",
      "Always store raw OHLC, split_factor, and total_return_factor separately rather than overwriting raw bars"
    ],
    implementationNotes: [
      "Calculate return signals, moving averages, and volatility on multiplicatively adjusted total-return series.",
      "Apply price-level liquidity filters (such as minimum $5 share price), share-lot rounding, and tick-size checks on raw unadjusted as-traded prices.",
      "Credit long positions and debit short positions for cash dividends on the ex-dividend date in PnL accounting.",
      "For futures, build continuous roll-adjusted series using ratio or Panama adjustments without mixing front-month and next-month bar opens."
    ],
    antiPatterns: [
      "Running a momentum or mean-reversion scanner on raw unadjusted prices, triggering massive fake signals on every 4-for-1 stock split.",
      "Filtering out stocks under $5 using backward split-adjusted history, accidentally excluding mega-caps from earlier decades.",
      "Using additive Panama-adjusted futures prices to compute percentage returns when early adjusted prices approach zero or turn negative."
    ],
    triggerPhrases: [
      "stock split broke backtest signal",
      "adjusted close vs raw close backtest",
      "dividend adjustment short position PnL",
      "continuous futures contract roll adjustment",
      "negative prices after backward adjustment",
      "corporate action adjustment factor"
    ],
    companionTerms: ["point-in-time-survivorship-free-data", "transaction-cost-borrow-fee-modeling"],
    relatedTerms: ["survivorship-bias", "data-leakage", "floating-point-vs-numeric-money", "statistical-arbitrage-cointegration"],
    promptRule: "Store raw as-traded prices separately from split and total-return adjustment factors; compute returns on adjusted series and sizing/filters on raw prices.",
    promptAvoid: "computing returns on unadjusted split jumps or applying nominal price filters to backward-adjusted history.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "A 4-for-1 split plus $1 dividend looks like a -74.5% crash on raw close; pairing total-return factors for PnL with raw prices for share sizing eliminates both bugs.",
      leftTable: {
        name: "daily_equity_bars",
        columns: ["date", "raw_close", "split_ratio", "cash_div", "adj_close"],
        rows: [
          ["2024-06-07", 400.00, 1.0, 0.00, 99.00],
          ["2024-06-10", 101.00, 4.0, 1.00, 101.00]
        ]
      },
      modes: [
        {
          id: "raw-bug",
          label: "Raw close return (split-broken)",
          sqlSnippet: "SELECT date, raw_close,\n  (raw_close / LAG(raw_close) OVER (ORDER BY date) - 1) AS ret\nFROM daily_equity_bars;",
          outputColumns: ["date", "price_used", "calc_return", "signal"],
          outputRows: [
            ["2024-06-10", "$101.00 raw", "-74.75%", "FALSE CRASH BUY"]
          ],
          status: "error",
          metricReadout: { label: "1-day return error", value: "-76.77%", delta: "phantom crash" },
          highlightRows: [0]
        },
        {
          id: "dual-clean",
          label: "Total-return adjusted + raw sizing",
          sqlSnippet: "SELECT date, adj_close, raw_close,\n  (adj_close / LAG(adj_close) OVER (ORDER BY date) - 1) AS tr_ret,\n  FLOOR(10000 / raw_close) AS as_traded_shares\nFROM daily_equity_bars;",
          outputColumns: ["date", "tr_return", "as_traded_sh", "signal"],
          outputRows: [
            ["2024-06-10", "+2.02%", "99 shares", "CLEAN CONTINUATION"]
          ],
          status: "ok",
          metricReadout: { label: "True 1-day total return", value: "+2.02%", delta: "split + $1 div accounted" },
          highlightRows: [0]
        }
      ]
    }
  },
  {
    slug: "transaction-cost-borrow-fee-modeling",
    term: "Transaction cost modeling",
    aka: ["TCA cost model", "hard-to-borrow HTB fee", "stock loan borrow cost", "financing and commission drag"],
    domain: "algorithmic-quant-trading",
    short: "Commissions are minor; spread, market impact, short borrow fees, and financing routinely erase high-turnover alpha.",
    definition: "A realistic backtest must subtract every friction separating gross signal return from realized net equity: explicit brokerage commissions and exchange/regulatory fees, half-spread and nonlinear market impact, margin financing interest, and stock-loan borrow fees on short positions. General-collateral large caps cost under 50 basis points annualized to borrow, whereas crowded small-cap or squeeze-prone hard-to-borrow (HTB) shorts can cost 10% to 80%+ annualized—or suffer forced buy-ins at peak loss. Ignoring short locate availability and borrow fees routinely turns an unprofitable short leg into the star performer of a naive backtest.",
    voiceLineage: {
      primaryVoice: "Ernest Chan · Quantitative Trading",
      voiceId: "lopez-de-prado-thorp",
      traditionNote: "Follows pragmatic quantitative trading practice where net-of-cost realism—especially short borrow fees, locates, and turnover drag—decides whether an academic anomaly is tradable."
    },
    typicalValues: [
      "General collateral (GC) short borrow fee: 0.25–0.50% annualized; hard-to-borrow (HTB): 5–80%+ annualized",
      "Annualized turnover drag ≈ 2 × annual_one_way_turnover × one_way_all_in_cost_bps",
      "Stress-test live viability by doubling assumed slippage and borrow costs (2× cost sensitivity check)"
    ],
    implementationNotes: [
      "Model explicit fees, half-spread, square-root impact, margin interest, and historical short-borrow fee tiers separately rather than one lump bps constant.",
      "Enforce short-locate availability and borrow-fee caps inside the portfolio optimizer so unborrowable shorts never enter the book.",
      "Penalize turnover directly in the objective function (trade-band buffers or L1 transaction-cost penalty) instead of rebalancing tiny weight changes.",
      "Run a 1.5× and 2× cost-stress sweep on every candidate strategy and reject ideas whose net Sharpe breaks under modest slippage expansion."
    ],
    antiPatterns: [
      "Modeling only zero-commission retail brokerage fills while ignoring spread, impact, and short borrow fees.",
      "Allowing a long-short backtest to short illiquid micro-caps with 50% annualized borrow fees at zero borrow cost.",
      "Rebalancing 100% of the portfolio daily for a 3-bps expected edge when round-trip friction is 12 bps."
    ],
    triggerPhrases: [
      "short borrow fee hard to borrow",
      "transaction cost modeling backtest",
      "turnover eats all the alpha",
      "stock loan locate availability",
      "margin financing drag long short",
      "gross Sharpe vs net Sharpe after costs"
    ],
    companionTerms: ["slippage-implementation-shortfall", "market-impact-almgren-chriss"],
    relatedTerms: ["alpha-decay-signal-crowding", "corporate-actions-split-dividend-adjust", "leverage-margin-call-liquidation", "statistical-arbitrage-cointegration", "backtesting"],
    promptRule: "Model commissions, spread, market impact, financing, and historical short-borrow fees explicitly, and verify net Sharpe survives a 2x cost stress test.",
    promptAvoid: "zero-cost shorting of hard-to-borrow names or ignoring turnover-scaled friction in backtests.",
    demoConfig: {
      archetype: "funnel-flow-sankey",
      caption: "Gross alpha looks rich on paper, yet high turnover and hard-to-borrow short fees can consume over 85% of edge unless turnover and HTB caps are enforced.",
      modes: [
        {
          id: "unconstrained-short",
          label: "Unconstrained small-cap stat-arb (high HTB)",
          steps: [
            { label: "Gross paper alpha (bps/yr)", count: 1400, pctOfStart: 100, dropoffNote: "14.0% gross annualized backtest return" },
            { label: "After commissions & exchange fees", count: 1260, pctOfStart: 90, dropoffNote: "-140 bps explicit brokerage & clearing fees" },
            { label: "After spread & market impact", count: 700, pctOfStart: 50, dropoffNote: "-560 bps crossing spread + nonlinear impact" },
            { label: "After HTB borrow fees & financing", count: 140, pctOfStart: 10, dropoffNote: "-560 bps hard-to-borrow stock loan & recalls" }
          ],
          headlineMetric: { label: "Net realizable alpha", value: "1.4% (Sharpe 0.22)" }
        },
        {
          id: "cost-aware",
          label: "Turnover-penalized + GC borrow cap",
          steps: [
            { label: "Gross paper alpha (bps/yr)", count: 1100, pctOfStart: 100, dropoffNote: "11.0% gross after excluding unborrowable micro-caps" },
            { label: "After commissions & exchange fees", count: 1045, pctOfStart: 95, dropoffNote: "-55 bps via trade-band turnover buffer" },
            { label: "After spread & market impact", count: 825, pctOfStart: 75, dropoffNote: "-220 bps via passive/adaptive ADV-capped slicing" },
            { label: "After GC borrow fees & financing", count: 715, pctOfStart: 65, dropoffNote: "-110 bps general-collateral borrow + net financing" }
          ],
          headlineMetric: { label: "Net realizable alpha", value: "7.15% (Sharpe 1.18)" }
        }
      ]
    }
  },
  {
    slug: "alpha-decay-signal-crowding",
    term: "Alpha decay & signal crowding",
    aka: ["signal half-life", "strategy capacity ceiling", "crowded factor unwind", "post-publication decay"],
    domain: "algorithmic-quant-trading",
    short: "Trading signals lose edge both across execution delay (fast decay) and across years as capital crowds into the same anomaly.",
    definition: "Alpha operates on two clocks: horizon decay measures how quickly a signal's predictive power fades after generation (minutes for microstructure imbalance, months for value), while structural decay measures long-term erosion after competitors discover or publish the signal. As assets under management crowd into the same factor or statistical-arbitrage trade, entry costs rise, expected returns shrink, and synchronized deleveraging creates violent unwind crashes such as the August 2007 quant quake. Estimating signal half-life and capacity ceilings prevents scaling capital past the point where market impact absorbs the remaining alpha.",
    voiceLineage: {
      primaryVoice: "Marcos López de Prado · Backtest Rigor",
      voiceId: "lopez-de-prado-thorp",
      traditionNote: "Reflects institutional quant portfolio research showing how finite market liquidity, post-publication crowding, and execution lag compress live alpha below historical backtests."
    },
    typicalValues: [
      "McLean-Pontiff found published equity anomalies returned 26% less out of sample before publication and 58% less after it, versus in-sample",
      "Optimal execution horizon is typically <= 0.5× the signal's information half-life",
      "Capacity ceiling: AUM at which marginal market impact equals marginal gross alpha"
    ],
    implementationNotes: [
      "Correlate the signal with each future bar's return from +1 to +N. Fit exponential decay to these information coefficients (ICs) to estimate half-life.",
      "Monitor live-vs-backtest realization ratio and rolling short-interest or factor-crowding proxies to detect crowded unwind risk early.",
      "Compute net Sharpe across simulated AUM tiers ($1M, $10M, $100M, $500M) using square-root impact to establish a hard capital cap.",
      "Define explicit retirement criteria (e.g., CUSUM or Bayesian posterior on live Sharpe) to de-allocate decaying alphas without emotional override."
    ],
    antiPatterns: [
      "Scaling a backtested $2M small-cap strategy straight to $100M assuming returns scale linearly with capital.",
      "Ignoring a 30-minute signal delay when the alpha's half-life is 10 minutes.",
      "Running popular textbook indicators unchanged on liquid benchmarks and expecting decade-old historical Sharpe ratios to persist."
    ],
    triggerPhrases: [
      "alpha decay half life",
      "strategy capacity limit AUM",
      "crowded quant trade unwind",
      "signal stopped working after going live",
      "post publication anomaly decay",
      "execution lag eats signal IC"
    ],
    companionTerms: ["deflated-sharpe-multiple-testing", "market-impact-almgren-chriss"],
    relatedTerms: ["transaction-cost-borrow-fee-modeling", "cross-sectional-momentum-mean-reversion", "concept-drift", "information-ratio-factor-neutrality"],
    promptRule: "Estimate signal half-life from one-bar ICs by lag, model net Sharpe across AUM tiers to set a capacity cap, and enforce live decay retirement triggers.",
    promptAvoid: "extrapolating small-capital backtests linearly to large AUM or executing fast-decaying signals on slow schedules.",
    demoConfig: {
      archetype: "funnel-flow-sankey",
      caption: "Edge leaks at every stage from raw t=0 signal to live scaled capital; crowding and slow execution can cut a 200-bps gross edge down to 16 bps.",
      modes: [
        {
          id: "crowded-overscaled",
          label: "Overscaled crowded signal ($250M AUM)",
          steps: [
            { label: "Gross t=0 signal edge (bps/trade)", count: 200, pctOfStart: 100, dropoffNote: "Theoretical instantaneous edge at discovery" },
            { label: "After 30-min execution lag decay", count: 130, pctOfStart: 65, dropoffNote: "35% of short-horizon IC faded before fills" },
            { label: "After post-publication crowding", count: 70, pctOfStart: 35, dropoffNote: "Competing desks compress gross anomaly" },
            { label: "After $250M market impact", count: 16, pctOfStart: 8, dropoffNote: "Square-root impact absorbs almost all remaining alpha" }
          ],
          headlineMetric: { label: "Surviving live edge", value: "16 bps (8% of paper)" }
        },
        {
          id: "capacity-capped",
          label: "Capacity-capped fresh signal ($25M AUM)",
          steps: [
            { label: "Gross t=0 signal edge (bps/trade)", count: 200, pctOfStart: 100, dropoffNote: "Proprietary execution-aligned feature set" },
            { label: "After 2-min adaptive execution lag", count: 180, pctOfStart: 90, dropoffNote: "Fast release preserves 90% of gross edge" },
            { label: "After mild live crowding discount", count: 144, pctOfStart: 72, dropoffNote: "Differentiated data reduces peer overlap" },
            { label: "After $25M market impact", count: 112, pctOfStart: 56, dropoffNote: "Stays well below ADV capacity ceiling" }
          ],
          headlineMetric: { label: "Surviving live edge", value: "112 bps (56% of paper)" }
        }
      ]
    }
  },
  {
    slug: "triple-barrier-meta-labeling",
    term: "Triple-barrier method & meta-labeling",
    aka: ["triple barrier labeling", "meta-labeling bet sizing", "profit-take stop-loss vertical barrier", "secondary precision filter"],
    domain: "algorithmic-quant-trading",
    short: "Label trades by first touch of profit, stop, or time barriers, then train a secondary meta-model to size or skip bets.",
    definition: "Fixed-horizon return labels ignore path-dependent stops and volatility regimes, rewarding a trade that dropped 15% intraday before recovering on day five. The triple-barrier method sets two volatility-scaled horizontal barriers (profit-taking and stop-loss) plus a vertical time-expiration barrier, assigning the label from whichever barrier touches first. Meta-labeling decouples trade direction from bet sizing: a primary model proposes side (long or short) with high recall, and a secondary ML model predicts the probability that the primary call succeeds so capital scales continuously from 0 to full size.",
    voiceLineage: {
      primaryVoice: "Marcos López de Prado · Financial ML",
      voiceId: "lopez-de-prado-thorp",
      traditionNote: "Originates in Advances in Financial Machine Learning to align ML classification labels with path-dependent risk stops and decouple signal direction from probabilistic bet sizing."
    },
    typicalValues: [
      "Horizontal barriers scaled to rolling daily volatility σ_t: e.g., upper = +2σ_t, lower = −1σ_t or symmetric ±1.5σ_t",
      "Vertical timeout barrier: e.g., 5–20 trading bars matching signal half-life",
      "Meta-model outputs calibrated P(primary correct) ∈ [0, 1] mapped to continuous position size"
    ],
    implementationNotes: [
      "Set upper and lower barrier widths dynamically from exponentially weighted realized volatility rather than fixed percentage thresholds.",
      "Record exact entry timestamp `t0` and first-touch barrier timestamp `t1` on every labeled event to feed directly into Purged K-Fold CV.",
      "Keep the primary model simple and high-recall (econometric or structural signal) so the meta-model focuses on filtering false positives and sizing.",
      "Calibrate meta-model probabilities on purged out-of-fold predictions before converting probabilities into position weights."
    ],
    antiPatterns: [
      "Using fixed ±2% profit/stop barriers across both 10% vol and 60% vol regimes, causing constant noise stop-outs during volatility spikes.",
      "Training the secondary meta-model on the primary model's in-sample predictions rather than purged out-of-fold signals.",
      "Ignoring the vertical timeout barrier, leaving stale positions open indefinitely and creating massive label overlap."
    ],
    triggerPhrases: [
      "triple barrier method labeling",
      "meta labeling secondary model sizing",
      "volatility scaled profit take stop loss labels",
      "separate trade direction from bet size",
      "fixed horizon return label ignores stops",
      "filter false positives in trading signal"
    ],
    companionTerms: ["purged-embargoed-kfold-cv", "kelly-criterion-fractional-sizing"],
    relatedTerms: ["precision-recall-threshold", "calibration-curve", "volatility-targeting-position-scaling", "regime-switching-volatility-clustering"],
    promptRule: "Label trades with volatility-scaled triple barriers (profit, stop, timeout) and train a calibrated meta-model on purged out-of-fold primary signals to size bets.",
    promptAvoid: "fixed-percentage barriers across changing vol regimes or fitting a meta-model on in-sample primary signals.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Decoupling high-recall directional signals from a volatility-barrier meta-model cuts false-positive drawdowns while preserving winning trades.",
      nodes: [
        { id: "primary", label: "Primary signal (side: +1/-1)", layer: "Direction" },
        { id: "barriers", label: "Triple barriers (±1.5σ, 10d)", layer: "Labeling" },
        { id: "meta", label: "Meta-model P(success)", layer: "Filter" },
        { id: "size", label: "Probabilistic bet sizing", layer: "Risk" },
        { id: "pnl", label: "Live Sharpe & F1", layer: "Outcome" }
      ],
      edges: [
        { from: "primary", to: "barriers" },
        { from: "barriers", to: "meta" },
        { from: "meta", to: "size" },
        { from: "size", to: "pnl" }
      ],
      scenarios: [
        {
          id: "primary-only",
          label: "Primary signal only (all-in fixed size)",
          nodeStates: { primary: "healthy", barriers: "skipped", meta: "skipped", size: "degraded", pnl: "degraded" },
          summaryMetric: { label: "Precision / Sharpe", value: "48% precision · 0.65 Sharpe" },
          explanation: "High recall catches real moves, but taking full size on low-conviction whipsaws during choppy regimes drags precision and raises drawdown."
        },
        {
          id: "meta-labeled",
          label: "Triple-barrier + calibrated meta-model",
          nodeStates: { primary: "healthy", barriers: "healthy", meta: "healthy", size: "healthy", pnl: "healthy" },
          summaryMetric: { label: "Precision / Sharpe", value: "63% precision · 1.24 Sharpe" },
          explanation: "The meta-model skips low-probability entries and scales up high-conviction regimes using calibrated out-of-fold probabilities."
        }
      ]
    }
  },
  {
    slug: "kelly-criterion-fractional-sizing",
    term: "Kelly criterion & fractional Kelly sizing",
    aka: ["Kelly optimal fraction", "half-Kelly sizing", "geometric growth maximization", "over-betting ruin"],
    domain: "algorithmic-quant-trading",
    short: "Full Kelly maximizes log growth. In a zero-rate diffusion, half-Kelly keeps 75% of growth at a quarter of variance.",
    definition: "The Kelly criterion computes the leverage fraction f* = (μ − r_f) / σ² for a continuous diffusion (or (p·b − q) / b for binary wagers) that maximizes the expected logarithmic (geometric) growth rate of capital over repeated bets. Betting above full Kelly strictly reduces long-run compound growth while increasing volatility, and can turn expected log growth negative. The threshold is 2× Kelly in a zero-rate diffusion and varies across wagers. Because real-world mean return μ and variance σ² are estimated with error and subject to fat tails, practitioners trade fractional Kelly (typically 0.25× to 0.5× Kelly), giving up 25% of peak excess log growth at half-Kelly while cutting variance by 75% in the diffusion model.",
    voiceLineage: {
      primaryVoice: "Ed Thorp · Quantitative Sizing",
      voiceId: "lopez-de-prado-thorp",
      traditionNote: "Stems from Ed Thorp's application of John Kelly's information-theoretic growth formula to blackjack, convertible arbitrage, and systematic portfolio leverage."
    },
    typicalValues: [
      "Continuous-time Kelly fraction: f* = (μ − r_f) / σ² (for μ = 8%, r_f = 0%, σ = 16%, f* ≈ 3.13× and half-Kelly ≈ 1.56×)",
      "In a zero-rate diffusion, half-Kelly delivers 75% of peak log growth with 25% of full-Kelly return variance",
      "In a zero-rate diffusion, full Kelly has a 1/3 chance of halving before doubling and a 1/2 chance of ever halving"
    ],
    implementationNotes: [
      "Size portfolios using fractional Kelly (0.25× to 0.5×) to absorb parameter estimation uncertainty and regime shifts.",
      "Compute multi-asset Kelly weights using a regularized/shrunk covariance matrix (f* = Σ⁻¹(μ − r_f·1)) rather than summing independent single-asset Kelly fractions.",
      "Re-estimate expected excess return conservatively (applying Bayesian shrinkage toward zero) because overestimating μ can lead to overbetting and negative log growth.",
      "Pair fractional Kelly with a hard gross leverage ceiling and drawdown de-risking rule."
    ],
    antiPatterns: [
      "Plugging raw in-sample backtest Sharpe into full Kelly without shrinkage, inadvertently betting far above true Kelly.",
      "Adding standalone Kelly fractions across correlated trades as if positions were independent coin flips.",
      "Ignoring non-normal left-tail jumps when computing continuous Gaussian f* = (μ − r_f) / σ²."
    ],
    triggerPhrases: [
      "Kelly criterion position sizing",
      "half Kelly vs full Kelly",
      "overbetting positive edge ruin",
      "optimal leverage geometric growth",
      "how much capital per trade",
      "estimation error in Kelly fraction"
    ],
    companionTerms: ["volatility-targeting-position-scaling", "drawdown-circuit-breaker-kill-switch"],
    relatedTerms: ["leverage-margin-call-liquidation", "sharpe-sortino-calmar-ratios", "triple-barrier-meta-labeling", "value-at-risk-expected-shortfall", "position-sizing"],
    promptRule: "Use fractional Kelly (0.25x–0.5x) with shrinkage-adjusted return estimates, covariance regularization, and a hard leverage ceiling.",
    promptAvoid: "applying unshrunk full Kelly from backtest metrics or summing independent Kelly fractions across correlated assets.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Overestimating the edge can turn log growth negative. Fractional Kelly gives up some peak growth to reduce drawdown risk. Growth scores assume a zero-rate diffusion.",
      axes: ["Compound Growth", "Drawdown Control", "Estimation-Error Safety", "Survival Under Tails"],
      options: [
        { id: "quarter-kelly", label: "Quarter-Kelly (0.25x)", scores: [44, 96, 95, 96], bestFor: "Uncertain alpha estimates, fat-tailed markets, or strict investor drawdown mandates", avoidWhen: "Maximizing compounding on a tightly bounded, well-known statistical edge" },
        { id: "half-kelly", label: "Half-Kelly (0.50x)", scores: [75, 78, 80, 78], bestFor: "Portfolios targeting 75% of peak excess log growth at one-quarter the variance under the diffusion model", avoidWhen: "Extreme left-tail skew without separate tail-risk hedging" },
        { id: "full-kelly", label: "Full Kelly (1.00x)", scores: [100, 35, 30, 35], bestFor: "Known-odds, bounded-loss wagers with near-zero parameter uncertainty", avoidWhen: "Empirical financial strategies with noisy mean-return estimates" }
      ],
      presets: [
        { id: "institutional-mandate", label: "Strict drawdown / noisy alpha", recommendedOptionId: "quarter-kelly", rationale: "Quarter-Kelly reduces exposure to estimation error and volatility spikes." },
        { id: "quant-standard", label: "Production systematic desk", recommendedOptionId: "half-kelly", rationale: "In a zero-rate diffusion, half-Kelly captures three-quarters of peak log growth at one-quarter the variance." },
        { id: "known-edge", label: "Known-probability bounded game", recommendedOptionId: "full-kelly", rationale: "When edge and variance are known accurately with bounded loss, full Kelly maximizes long-run growth." }
      ]
    }
  },
  {
    slug: "volatility-targeting-position-scaling",
    term: "Volatility targeting & position scaling",
    aka: ["vol targeting", "inverse volatility sizing", "constant volatility overlay", "ATR position sizing"],
    domain: "algorithmic-quant-trading",
    short: "Scale position notional inversely to recent realized volatility so every trade and regime contributes comparable dollar risk.",
    definition: "Asset volatility is not constant: quiet markets can run at 8% annualized volatility while crisis weeks surge past 50%, meaning a fixed-notional position silently multiplies your risk by 6× right when correlations spike. Volatility targeting scales each position's notional size by target_vol / forecast_vol, shrinking exposure automatically during turbulence and expanding during calm regimes. Across trend-following, carry, and equity factor portfolios, volatility scaling stabilizes risk over time, reduces crash kurtosis, and improves realized Sharpe ratios.",
    voiceLineage: {
      primaryVoice: "Ernest Chan · Systematic Execution",
      voiceId: "lopez-de-prado-thorp",
      traditionNote: "Reflects CTA and managed-futures portfolio construction, where scaling positions inversely to EWMA realized volatility keeps dollar risk stationary across shifting market regimes."
    },
    typicalValues: [
      "Position weight w_t = min(w_max, σ_target / σ̂_t), e.g., 10–15% annualized portfolio vol target",
      "Volatility estimator: EWMA or Garman-Klass over 20–60 trading days (blending fast 10d and slow 60d prevents slow crash reaction)",
      "Always impose a leverage cap (e.g., 2×–3× max) and a volatility floor so ultra-quiet markets never trigger runaway leverage"
    ],
    implementationNotes: [
      "Compute realized volatility strictly from lagged returns up to t−1 before sizing trades at t to avoid same-bar lookahead leakage.",
      "Use the maximum of a fast volatility estimator (10–20d) and a slow estimator (60d) so exposure cuts quickly in a selloff without whipsawing back up too soon.",
      "Apply a turnover buffer (rebalance only when target size drifts by >10–15%) so daily vol noise does not churn commissions.",
      "Cap maximum leverage and set a minimum volatility floor so low-vol calm periods never over-concentrate capital before a sudden gap."
    ],
    antiPatterns: [
      "Sizing every stock or futures contract by equal dollar notional, letting a 60%-vol biotech dominate a 12%-vol utility.",
      "Using uncapped inverse volatility during an ultra-low-vol lull (e.g., 3% vol), levering up 5× right before a volatility shock.",
      "Re-scaling positions every single bar without a rebalance deadband, bleeding slippage to minor volatility jitter."
    ],
    triggerPhrases: [
      "volatility targeting position sizing",
      "inverse volatility scaling",
      "equal risk per trade ATR sizing",
      "scale down position when volatility spikes",
      "fixed notional vs vol targeted portfolio",
      "leverage cap on volatility target"
    ],
    companionTerms: ["kelly-criterion-fractional-sizing", "risk-parity-inverse-volatility"],
    relatedTerms: ["regime-switching-volatility-clustering", "leverage-margin-call-liquidation", "drawdown-circuit-breaker-kill-switch", "realized-vs-implied-volatility-vrp"],
    promptRule: "Scale position weights by min(leverage_cap, target_vol / lagged_realized_vol) using a fast/slow vol blend and a rebalance deadband.",
    promptAvoid: "fixed-notional sizing across disparate volatilities or uncapped leverage during ultra-low-vol lulls.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Fixed notional lets a 45%-vol crisis regime triple your dollar risk; inverse-vol scaling with a 2x cap holds daily risk steady near the 12% target.",
      leftTable: {
        name: "daily_regime_state",
        columns: ["regime", "equity_usd", "lag_vol_ann", "target_vol", "lev_cap"],
        rows: [
          ["Calm Q1", 100000, 0.08, 0.12, 2.0],
          ["Normal Q2", 100000, 0.15, 0.12, 2.0],
          ["Crisis Q3", 100000, 0.48, 0.12, 2.0]
        ]
      },
      modes: [
        {
          id: "fixed-notional",
          label: "Fixed 100% notional (unscaled)",
          sqlSnippet: "SELECT regime, equity_usd AS notional,\n  ROUND(lag_vol_ann * 100, 1) AS port_vol_pct\nFROM daily_regime_state;",
          outputColumns: ["regime", "notional_usd", "port_vol", "risk_ratio"],
          outputRows: [
            ["Calm Q1", "$100,000", "8.0%", "0.67x target"],
            ["Normal Q2", "$100,000", "15.0%", "1.25x target"],
            ["Crisis Q3", "$100,000", "48.0%", "4.00x target"]
          ],
          status: "error",
          metricReadout: { label: "Crisis portfolio vol", value: "48.0%", delta: "4.0x risk blowup" },
          highlightRows: [2]
        },
        {
          id: "vol-targeted",
          label: "Vol-targeted (12% target, 2x cap)",
          sqlSnippet: "SELECT regime,\n  ROUND(equity_usd * LEAST(lev_cap, target_vol / lag_vol_ann)) AS notional,\n  ROUND(LEAST(lev_cap, target_vol / lag_vol_ann) * lag_vol_ann * 100, 1) AS port_vol_pct\nFROM daily_regime_state;",
          outputColumns: ["regime", "notional_usd", "port_vol", "risk_ratio"],
          outputRows: [
            ["Calm Q1", "$150,000", "12.0%", "1.00x target"],
            ["Normal Q2", "$80,000", "12.0%", "1.00x target"],
            ["Crisis Q3", "$25,000", "12.0%", "1.00x target"]
          ],
          status: "ok",
          metricReadout: { label: "Crisis portfolio vol", value: "12.0%", delta: "stationary risk" },
          highlightRows: [2]
        }
      ]
    }
  },
  {
    slug: "risk-parity-inverse-volatility",
    term: "Risk parity & equal risk contribution",
    aka: ["equal risk contribution ERC", "hierarchical risk parity HRP", "risk budgeting", "all-weather risk balance"],
    domain: "algorithmic-quant-trading",
    short: "Allocate by risk, not dollars: equal risk contributions (ERC) or inverse-cluster-variance splits (HRP).",
    definition: "A classic 60/40 equity-bond capital split looks diversified in dollars, yet because equities are roughly three to four times more volatile than Treasuries, equities drive ~90% of total portfolio variance. Risk parity allocates by risk instead of dollars; its standard form, Equal Risk Contribution (ERC), sets weights so each asset contributes equally to total risk. Hierarchical Risk Parity (HRP) avoids unstable matrix inversions by clustering correlated assets into a tree and recursively splitting capital by inverse cluster variance. HRP can leave risk contributions unequal.",
    voiceLineage: {
      primaryVoice: "Marcos López de Prado · Financial ML",
      voiceId: "lopez-de-prado-thorp",
      traditionNote: "Bridges institutional risk-parity allocation with López de Prado's Hierarchical Risk Parity (HRP), which uses tree clustering to allocate risk without brittle covariance inversion."
    },
    typicalValues: [
      "Classic 60/40 equity-bond portfolio: ~88–92% of total portfolio variance comes from equities",
      "Naive inverse-vol weights: w_i ∝ 1 / σ_i (exact ERC when the correlation matrix has equal row sums)",
      "HRP replaces Σ⁻¹ Markowitz optimization with linkage clustering + recursive inverse-variance bisection"
    ],
    implementationNotes: [
      "Audit each asset's risk contribution RC_i = w_i · (Σw)_i / √(wᵀΣw) rather than staring at capital weight pie charts.",
      "Prefer HRP or covariance-shrunk ERC over unconstrained Markowitz mean-variance optimization when estimating covariance from short histories.",
      "Account for bond financing and leverage cost explicitly when levering low-volatility sleeves up to a target portfolio return.",
      "Stress-test risk parity against positive stock-bond correlation regimes (inflation shocks), where simultaneous bond and equity drawdowns break historical diversification."
    ],
    antiPatterns: [
      "Treating naive 1/σ weighting as correlation-aware risk parity when five highly correlated tech stocks get 5× the cluster risk of one uncorrelated bond sleeve.",
      "Running unconstrained Markowitz Σ⁻¹ optimization on 50+ correlated assets, which amplifies covariance estimation noise into extreme long/short bets.",
      "Assuming stock-bond correlation stays permanently negative without stress-testing inflation-driven correlation flips."
    ],
    triggerPhrases: [
      "risk parity equal risk contribution",
      "hierarchical risk parity HRP",
      "60 40 portfolio dominated by equity risk",
      "Markowitz covariance inversion unstable",
      "marginal risk contribution budget",
      "inverse volatility vs ERC"
    ],
    companionTerms: ["volatility-targeting-position-scaling", "information-ratio-factor-neutrality"],
    relatedTerms: ["leverage-margin-call-liquidation", "value-at-risk-expected-shortfall", "sharpe-sortino-calmar-ratios", "regime-switching-volatility-clustering"],
    promptRule: "Measure portfolio risk contributions directly and allocate with correlation-aware ERC or Hierarchical Risk Parity rather than unconstrained Markowitz inversion.",
    promptAvoid: "equating capital diversification with risk diversification or inverting noisy sample covariance matrices.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "Capital weights deceive: a 60/40 stock-bond split puts 90% of portfolio variance in equities, whereas equal risk contribution balances variance across all four macro sleeves.",
      modes: [
        {
          id: "capital-60-40",
          label: "Capital-weighted 60/40 (risk-concentrated)",
          root: {
            label: "Total Portfolio Risk Budget",
            value: "100%",
            children: [
              { label: "Equities (60% capital, 18% vol)", value: "90%", badge: "concentrated" },
              { label: "Gov Bonds (40% capital, 5% vol)", value: "10%", badge: "muted" }
            ]
          },
          reconciliationNote: "Even with 40% of dollars in bonds, equities generate 90% of portfolio variance—so portfolio PnL is effectively an equity bet.",
          rollup: "sum"
        },
        {
          id: "erc-balanced",
          label: "Risk-parity 4-sleeve risk budget",
          root: {
            label: "Total Portfolio Risk Budget",
            value: "100%",
            children: [
              { label: "Equities (15% capital)", value: "25%", badge: "ok balanced" },
              { label: "Nominal Bonds (45% capital)", value: "25%", badge: "ok balanced" },
              { label: "Inflation-Linked (25% capital)", value: "25%", badge: "ok balanced" },
              { label: "Commodities (15% capital)", value: "25%", badge: "ok balanced" }
            ]
          },
          reconciliationNote: "Each macro sleeve contributes an equal 25% of total portfolio variance after solving for equal risk contributions using the covariance matrix.",
          rollup: "sum"
        }
      ]
    }
  },
  {
    slug: "sharpe-sortino-calmar-ratios",
    term: "Sharpe, Sortino & Calmar ratios",
    aka: ["risk-adjusted return metrics", "annualized Sharpe ratio", "downside deviation Sortino", "MAR / Calmar ratio"],
    domain: "algorithmic-quant-trading",
    short: "Sharpe penalizes all variance, Sortino isolates downside volatility, and Calmar compares CAGR against max drawdown.",
    definition: "The Sharpe ratio measures annualized excess return per unit of total return volatility, assuming returns are roughly symmetric and independent across time. Because strategies like option selling or carry exhibit smooth small gains punctuated by rare catastrophic losses—and because positive autocorrelation inflates √T annualization—Sharpe alone can flatter fragile strategies. Pairing Sharpe with Sortino (excess return over downside semi-deviation), Calmar (CAGR over maximum drawdown), and Lo's autocorrelation-adjusted Sharpe exposes hidden left-tail and drawdown risk.",
    voiceLineage: {
      primaryVoice: "Ed Thorp · Quantitative Sizing",
      voiceId: "lopez-de-prado-thorp",
      traditionNote: "Combines classical portfolio efficiency measurement with Lo's serial-correlation corrections and practitioner tail-drawdown ratios to prevent fragile strategies from gaming Sharpe."
    },
    typicalValues: [
      "Sharpe = √N × mean(r − r_f) / std(r − r_f); always subtract the risk-free rate r_f on funded capital",
      "Sortino = annualized excess return / downside deviation below MAR (0% or r_f)",
      "Calmar = CAGR / |Max Drawdown| over >= 3 years; institutional systematic funds target Calmar >= 1.0–1.5"
    ],
    implementationNotes: [
      "Subtract the actual historical risk-free rate (T-bill yield) when computing Sharpe on cash-funded portfolios, rather than assuming r_f = 0.",
      "Apply Andrew Lo's autocorrelation correction whenever strategy returns are smoothed, illiquid, or serially correlated before scaling by √252.",
      "Report Sharpe, Sortino, Calmar, max drawdown duration, skewness, and excess kurtosis together in every performance tearsheet.",
      "Compute standard errors and confidence intervals on Sharpe (SE ≈ √((1 + 0.5·SR²)/T) for normal i.i.d. returns) to avoid overreacting to short track records."
    ],
    antiPatterns: [
      "Annualizing a 3-week lucky streak by √252 to advertise a Sharpe of 4.5.",
      "Omitting the risk-free rate when T-bills pay 5%, inflating a cash-funded strategy's Sharpe artificially.",
      "Using Sharpe alone to evaluate short-volatility or martingale strategies that hide catastrophic negative skew."
    ],
    triggerPhrases: [
      "Sharpe vs Sortino vs Calmar ratio",
      "Sharpe ratio inflated by autocorrelation",
      "forgot risk free rate in Sharpe",
      "short vol strategy looks high Sharpe",
      "how to measure drawdown adjusted return",
      "annualized Sharpe standard error"
    ],
    companionTerms: ["deflated-sharpe-multiple-testing", "information-ratio-factor-neutrality"],
    relatedTerms: ["value-at-risk-expected-shortfall", "drawdown-circuit-breaker-kill-switch", "kelly-criterion-fractional-sizing", "power-law-heavy-tail-clt", "maximum-drawdown"],
    promptRule: "Report excess-over-risk-free Sharpe with autocorrelation adjustment alongside Sortino, Calmar, skewness, kurtosis, and max drawdown duration.",
    promptAvoid: "judging short-vol or short-window strategies by raw unadjusted Sharpe alone.",
    demoConfig: {
      archetype: "eval-rubric-grader",
      caption: "Headline Sharpe ratios can conceal missing risk-free rates, negative tail skew, and smoothed return autocorrelation; audit the full tearsheet before allocating.",
      strictModeToggleLabel: "Enforce tail-risk & excess-return tearsheet audit",
      cases: [
        {
          id: "short-put-illusion",
          prompt: "Strategy pitch: 18-month naked short-put track record showing 19% return, 6% vol, raw Sharpe 3.17 (r_f=0), skew -3.4, max DD -24%.",
          outputExcerpt: "Claimed Sharpe: 3.17 (using r_f=0, ignoring 5% T-bill).\nExcess Sharpe: 2.33 | Calmar: 0.79 | Skew: -3.4 | Kurtosis: 18.2.",
          rubricChecks: [
            { criterion: "Subtracts live risk-free rate from funded return", humanPass: false, judgePass: true, failureMode: "used r_f=0 when cash earned 5%, inflating Sharpe by 0.84" },
            { criterion: "Calmar ratio and skewness confirm no hidden tail cliff", humanPass: false, judgePass: false, failureMode: "Calmar 0.79 and -3.4 skew reveal severe left-tail crash exposure" },
            { criterion: "Track record length (>= 3 yrs) gives tight Sharpe SE", humanPass: false, judgePass: true, failureMode: "1.5-year sample has huge Sharpe confidence interval and missed bear regime" }
          ]
        },
        {
          id: "balanced-cta",
          prompt: "Strategy tearsheet: 8-year diversified trend + carry system, 14% CAGR (r_f=3.5%), 10% vol, excess Sharpe 1.05, Sortino 1.62, Calmar 1.27, skew +0.4.",
          outputExcerpt: "Excess Sharpe: 1.05 (Lo-adj 1.01) | Sortino: 1.62 | Calmar: 1.27 | Max DD: -11.0% | Skew: +0.4.",
          rubricChecks: [
            { criterion: "Subtracts live risk-free rate from funded return", humanPass: true, judgePass: true },
            { criterion: "Calmar ratio and skewness confirm no hidden tail cliff", humanPass: true, judgePass: true },
            { criterion: "Track record length (>= 3 yrs) gives tight Sharpe SE", humanPass: true, judgePass: true }
          ]
        }
      ]
    }
  },
  {
    slug: "information-ratio-factor-neutrality",
    term: "Information ratio & factor neutrality",
    aka: ["Grinold-Kahn fundamental law", "market-neutral residual alpha", "beta and style neutrality", "tracking error IR", "alpha"],
    domain: "algorithmic-quant-trading",
    short: "True alpha is residual return after stripping market beta and style factors, measured per unit of tracking error (IR).",
    definition: "Many apparent alpha strategies are disguised exposures to market beta, sector concentration, or well-known style factors such as size, value, and momentum. The Information Ratio (IR) evaluates active skill as annualized residual return divided by residual volatility (tracking error), governed by Grinold and Kahn's Fundamental Law: IR ≈ IC × √BR (skill times the square root of independent bets). Enforcing beta, sector, and style-factor neutrality in portfolio construction ensures capital pays for genuine idiosyncratic alpha rather than repackaged cheap beta.",
    voiceLineage: {
      primaryVoice: "Ed Thorp · Statistical Arbitrage",
      voiceId: "lopez-de-prado-thorp",
      traditionNote: "Rooted in Grinold-Kahn active portfolio management and institutional stat-arb risk models that separate pure residual alpha from market, sector, and style-factor exposures."
    },
    typicalValues: [
      "Fundamental Law of Active Management: IR ≈ IC × √BR × TC (information coefficient × √breadth × transfer coefficient)",
      "Daily equity cross-sectional IC of 0.03–0.05 across hundreds of independent names yields institutional IR > 1.5",
      "Market-neutral neutrality bounds: |net beta| < 0.05, |sector net exposure| < 2%, style factor z-scores bounded within ±0.25"
    ],
    implementationNotes: [
      "Regress strategy returns against a multi-factor risk model (market, size, value, momentum, volatility, sector dummies) and audit the residual intercept and t-stat.",
      "Neutralize unwanted factor tilts inside the portfolio optimizer using a covariance/factor risk matrix rather than crude dollar-neutral matching.",
      "Measure effective breadth (BR) accounting for cross-sectional and temporal correlation of bets, not raw trade count.",
      "Track daily realized factor exposures live so market moves do not let beta drift silently into a nominally neutral book."
    ],
    antiPatterns: [
      "Calling a dollar-neutral long-short book market-neutral when longs have beta 1.6 and shorts have beta 0.7 (net beta +0.9).",
      "Claiming high Sharpe from a long-only tech momentum screen that has zero statistically significant residual alpha over QQQ.",
      "Treating 500 correlated daily rebalances of one macro bet as breadth = 500 independent bets."
    ],
    triggerPhrases: [
      "information ratio vs Sharpe ratio",
      "beta neutral vs dollar neutral",
      "factor neutralization Barra style risk",
      "Grinold Kahn fundamental law IC breadth",
      "is this alpha or just market beta",
      "residual return tracking error"
    ],
    companionTerms: ["sharpe-sortino-calmar-ratios", "cross-sectional-momentum-mean-reversion"],
    relatedTerms: ["statistical-arbitrage-cointegration", "risk-parity-inverse-volatility", "alpha-decay-signal-crowding", "point-in-time-survivorship-free-data"],
    promptRule: "Decompose strategy returns against market, sector, and style factors, neutralize unintended exposures in optimization, and track residual Information Ratio.",
    promptAvoid: "equating dollar neutrality with beta/factor neutrality or mistaking disguised market beta for alpha.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "Factor attribution separates cheap beta and style tilt from true residual alpha: a +15% gross strategy can hide negative skill once market and tech tilts are stripped out.",
      modes: [
        {
          id: "disguised-beta",
          label: "Unhedged long-short (disguised beta)",
          root: {
            label: "Total Annualized Return",
            value: "+15.0%",
            children: [
              { label: "Net market beta (+0.85 × 12%)", value: "+10.2%", badge: "unhedged beta" },
              { label: "Tech sector & momentum tilt", value: "+5.6%", badge: "style tilt" },
              { label: "Idiosyncratic residual alpha", value: "-0.8%", badge: "IR -0.15" }
            ]
          },
          reconciliationNote: "The +15.0% headline return is 100% market beta and tech factor tilt; true residual alpha is negative (-0.8%).",
          rollup: "sum"
        },
        {
          id: "factor-neutral",
          label: "Factor-neutralized stat-arb book",
          root: {
            label: "Total Annualized Return",
            value: "+8.4%",
            children: [
              { label: "Net market beta (+0.02 × 12%)", value: "+0.2%", badge: "ok neutral" },
              { label: "Sector & style factor residual", value: "+0.1%", badge: "ok neutral" },
              { label: "Idiosyncratic residual alpha", value: "+8.1%", badge: "ok IR 1.62" }
            ]
          },
          reconciliationNote: "Stripping beta and style noise drops headline volatility from 18% to 5%, turning +8.1% pure residual return into a 1.62 Information Ratio.",
          rollup: "sum"
        }
      ]
    }
  },
  {
    slug: "value-at-risk-expected-shortfall",
    term: "Value at risk (VaR) & expected shortfall (CVaR)",
    aka: ["Conditional Value at Risk", "Expected Shortfall", "tail loss quantile", "historical vs parametric VaR"],
    domain: "algorithmic-quant-trading",
    short: "VaR marks a loss quantile while ignoring tail severity; Expected Shortfall (CVaR) averages all losses beyond it.",
    definition: "Value at Risk (VaR) at the 99% confidence level states the loss threshold exceeded on only 1% of days, yet it tells you nothing about the size of losses once that threshold breaks and is not sub-additive—meaning a combined portfolio's VaR can exceed the sum of the separate VaRs. Expected Shortfall (ES, or Conditional VaR / CVaR) remedies both flaws by measuring the average loss across the worst (1 − α) fraction of outcomes at confidence level α, making it a coherent risk measure adopted by Basel III. Parametric Gaussian VaR severely underestimates financial tail risk because real returns exhibit volatility clustering, fat tails, and crisis correlation spikes.",
    voiceLineage: {
      primaryVoice: "Euan Sinclair · Volatility Trading",
      voiceId: "lopez-de-prado-thorp",
      traditionNote: "Draws from institutional risk management and coherent risk theory, replacing Gaussian VaR blind spots with Expected Shortfall and stressed historical tail scenarios."
    },
    typicalValues: [
      "99% 1-day Gaussian VaR = 2.33 × σ_daily; actual fat-tailed equity/options 99% ES often reaches 3.5–6.0 × σ_daily",
      "Kupiec POF and Christoffersen independence tests backtest whether VaR breaches occur at the expected rate without clustering",
      "Basel FRTB shifted trading-book capital from 99% VaR to 97.5% Stressed Expected Shortfall"
    ],
    implementationNotes: [
      "Report 95% and 99% Expected Shortfall alongside VaR, computed from both filtered historical simulation (vol-scaled residuals) and stressed crisis windows.",
      "Re-price nonlinear instruments (options, convertibles) under full revaluation scenarios rather than linear delta-normal VaR approximations.",
      "Backtest daily VaR forecasts against realized PnL using exceedance counts and clustering checks; recalibrate immediately if breaches cluster.",
      "Use Expected Shortfall directly in risk limits and portfolio optimization so desks cannot stuff catastrophic loss right past the 99% VaR line."
    ],
    antiPatterns: [
      "Using Gaussian delta-normal VaR on an options or leveraged carry book, completely missing convexity and fat tails.",
      "Estimating VaR from a calm 1-year lookback window that excludes crisis regimes, causing sudden limit blowups when volatility regimes flip.",
      "Designing trades that sit just beyond the 99% VaR cliff (deep out-of-the-money short options) to game a VaR-only risk limit."
    ],
    triggerPhrases: [
      "Value at Risk vs Expected Shortfall CVaR",
      "Gaussian VaR misses fat tails",
      "coherent risk measure subadditivity",
      "how big are losses past 99 percent VaR",
      "options book delta normal VaR blind spot",
      "stressed historical tail risk"
    ],
    companionTerms: ["drawdown-circuit-breaker-kill-switch", "leverage-margin-call-liquidation"],
    relatedTerms: ["power-law-heavy-tail-clt", "sharpe-sortino-calmar-ratios", "regime-switching-volatility-clustering", "options-greeks-delta-gamma-vega"],
    promptRule: "Measure tail risk with Expected Shortfall (CVaR) using vol-scaled historical and stressed full-revaluation scenarios rather than Gaussian VaR alone.",
    promptAvoid: "relying on delta-normal Gaussian VaR for nonlinear or fat-tailed books or short calm lookback windows.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Gaussian VaR looks reassuring in both calm and skewed books, yet Expected Shortfall exposes the true tail cliff hidden inside short-vol and leveraged crisis regimes.",
      rowLabels: ["Diversified Equities", "Short-Vol Options Book", "Leveraged Stat-Arb"],
      colLabels: ["95% Gauss VaR", "99% Gauss VaR", "99% Hist ES (CVaR)", "Crisis Stress Loss"],
      colorScale: "sequential",
      modes: [
        {
          id: "calm-window",
          label: "Calm 1-year trailing window",
          cells: [
            [{ value: 1.4, display: "-1.4%", detail: "1.645σ normal estimate" }, { value: 2.0, display: "-2.0%", detail: "2.33σ normal estimate" }, { value: 2.7, display: "-2.7%", detail: "Moderate equity tail" }, { value: 6.2, display: "-6.2%", detail: "2020-style single-day equity gap", state: "active" }],
            [{ value: 1.1, display: "-1.1%", detail: "Delta-normal VaR hides negative gamma" }, { value: 1.6, display: "-1.6%", detail: "Looks safest under Gaussian VaR!" }, { value: 5.8, display: "-5.8%", detail: "3.6x higher than Gaussian VaR", state: "warn" }, { value: 22.5, display: "-22.5%", detail: "Short-gamma + vol-spike cliff", state: "warn" }],
            [{ value: 0.9, display: "-0.9%", detail: "Low calm-period variance" }, { value: 1.3, display: "-1.3%", detail: "Normal VaR assumes stable correlations" }, { value: 2.9, display: "-2.9%", detail: "Crowded unwind tail" }, { value: 11.4, display: "-11.4%", detail: "Quant-quake synchronized deleveraging", state: "warn" }]
          ],
          summaryReadout: { label: "Worst VaR blind spot", value: "Short-vol: -1.6% VaR vs -22.5% stress" }
        },
        {
          id: "stressed-full-reval",
          label: "Stressed vol-scaled full revaluation",
          cells: [
            [{ value: 2.4, display: "-2.4%", detail: "Vol-scaled 95% threshold" }, { value: 3.6, display: "-3.6%", detail: "Vol-scaled 99% threshold" }, { value: 5.1, display: "-5.1%", detail: "Stressed equity CVaR" }, { value: 6.8, display: "-6.8%", detail: "Aligned with historical crash", state: "active" }],
            [{ value: 3.8, display: "-3.8%", detail: "Full option revaluation captures gamma" }, { value: 8.9, display: "-8.9%", detail: "Nonlinear convexity priced in", state: "warn" }, { value: 16.4, display: "-16.4%", detail: "Forces wing hedges or size cut", state: "warn" }, { value: 23.0, display: "-23.0%", detail: "No hidden surprise past VaR", state: "warn" }],
            [{ value: 1.8, display: "-1.8%", detail: "Stressed correlation matrix" }, { value: 3.2, display: "-3.2%", detail: "Factor-crowding shock included" }, { value: 7.4, display: "-7.4%", detail: "Captures unwind liquidity gap", state: "active" }, { value: 11.8, display: "-11.8%", detail: "Properly capitalized risk limit", state: "active" }]
          ],
          summaryReadout: { label: "Risk limit coverage", value: "99% ES captures 63–75% of crisis shock" }
        }
      ]
    }
  },
  {
    slug: "drawdown-circuit-breaker-kill-switch",
    term: "Algorithmic trading risk controls",
    aka: ["automated kill switch", "pre-trade risk checks", "max daily loss halt", "fat-finger order guard"],
    domain: "algorithmic-quant-trading",
    short: "Place pre-trade collars and automated kill switches outside strategy code to limit losses from bugs or stale feeds.",
    definition: "Automated trading systems can burn through a firm's equity in seconds if a stale market-data feed, inverted sign bug, or duplicate order loop fires unchecked—the exact failure mode that cost Knight Capital $440 million in 45 minutes. Production execution architectures place deterministic pre-trade risk gates (max order notional, price collars, order-rate throttle, position limits) and automated kill switches (max intraday drawdown, cancel-on-disconnect, stale-feed heartbeat halt) in an independent risk layer outside strategy code. Strategy-level drawdown circuit breakers also step down leverage smoothly or flatten positions when realized drawdown breaches pre-committed thresholds.",
    voiceLineage: {
      primaryVoice: "Ernest Chan · Systematic Execution",
      voiceId: "lopez-de-prado-thorp",
      traditionNote: "Embodies hard-won institutional trading operations discipline, separating independent deterministic risk gates and kill switches from alpha-generation code."
    },
    typicalValues: [
      "Pre-trade checks: max single-order notional, max order rate/sec, ±2–5% price collar vs reference NBBO, max net/gross position",
      "Intraday kill switch: auto-halt + cancel-all resting orders at e.g. −1.5% to −3.0% daily PnL or >5s stale market-data heartbeat",
      "Exchange-side Cancel-on-Disconnect (CoD) cancels eligible resting orders when the venue detects an unexpected disconnect"
    ],
    implementationNotes: [
      "Enforce pre-trade limits and the kill switch through an independent inline gateway or broker/exchange controls. Use drop copy for monitoring.",
      "Enable exchange-native Cancel-on-Disconnect and test the physical kill-switch cancel-all + flatten workflow in staging before every deploy.",
      "Validate market data freshness, tick plausibility (no zero or 50% single-tick spikes), and broker position reconciliation on every loop iteration.",
      "Require explicit human review and a cool-down checklist to re-enable trading after a kill switch trips, preventing automatic restart loops."
    ],
    antiPatterns: [
      "Putting position and drawdown limits only inside the strategy script where a crash or infinite retry loop bypasses them.",
      "Automatically restarting a crashed trading process without reconciling open orders and broker fills first.",
      "Sending naked market orders with no price collar or max notional cap when a data feed returns NaN or $0.00."
    ],
    triggerPhrases: [
      "trading bot kill switch",
      "pre trade risk checks fat finger",
      "max daily drawdown circuit breaker",
      "Knight Capital runaway order bug",
      "cancel on disconnect stale market data",
      "how to prevent trading algo blowup"
    ],
    companionTerms: ["leverage-margin-call-liquidation", "value-at-risk-expected-shortfall"],
    relatedTerms: ["kelly-criterion-fractional-sizing", "volatility-targeting-position-scaling", "service-circuit-breaker-bulkhead", "vwap-twap-pov-execution-algos", "maximum-drawdown"],
    promptRule: "Place deterministic pre-trade caps, price collars, stale-feed checks, and a cancel-all drawdown kill switch in an independent risk layer outside strategy code.",
    promptAvoid: "relying on in-strategy checks alone, uncollared market orders, or auto-restarting halted algos without broker reconciliation.",
    demoConfig: {
      archetype: "agent-loop-tracer",
      caption: "When a stale feed triggers a runaway order loop, an independent pre-trade risk layer and kill switch halt execution in milliseconds before capital is destroyed.",
      budgetMaxSteps: 6,
      scenarios: [
        {
          id: "unprotected",
          label: "No independent risk gate (runaway)",
          steps: [
            { step: 1, actor: "tool", action: "Market data feed freezes on stale $100.00 quote while market trades $98.40", status: "retry", tokens: 40, latencyMs: 12 },
            { step: 2, actor: "planner", action: "Alpha sees fake +160 bps arb and fires 2,000-sh buy limit at $99.90", status: "ok", tokens: 60, latencyMs: 3 },
            { step: 3, actor: "tool", action: "Broker fills instantly at $98.45; position sync lags, loop fires again", status: "retry", tokens: 55, latencyMs: 18 },
            { step: 4, actor: "planner", action: "Alpha sends 14 duplicate orders in 3 seconds, breaching 8x gross limit", status: "ok", tokens: 80, latencyMs: 9 },
            { step: 5, actor: "tool", action: "Intraday loss hits -9.4% before manual operator kills process", status: "halted", tokens: 30, latencyMs: 4200 }
          ],
          outcome: { passed: false, summary: "Missing stale-feed, order-rate, and intraday loss gates allowed $94k runaway loss in 4 seconds." }
        },
        {
          id: "kill-switch",
          label: "Independent risk gateway + kill switch",
          steps: [
            { step: 1, actor: "tool", action: "Market data feed heartbeat lags > 2,000 ms vs secondary venue", status: "retry", tokens: 40, latencyMs: 12 },
            { step: 2, actor: "planner", action: "Alpha proposes 2,000-sh buy limit at $99.90 (+150 bps above live NBBO)", status: "ok", tokens: 60, latencyMs: 3 },
            { step: 3, actor: "guardrail", action: "Risk gateway rejects order: price collar (>50 bps) & stale-feed lock", status: "blocked", tokens: 35, latencyMs: 1 },
            { step: 4, actor: "hook", action: "Kill switch trips: Cancel-All sent via FIX, strategy moved to HALTED", status: "halted", tokens: 45, latencyMs: 4 }
          ],
          outcome: { passed: true, summary: "Independent risk gateway blocked the bad order in 1 ms and cancelled all resting quotes with $0 loss." }
        }
      ]
    }
  },
  {
    slug: "leverage-margin-call-liquidation",
    term: "Leverage, margin calls & forced liquidation",
    aka: ["maintenance margin breach", "portfolio margin vs Reg T", "deleveraging spiral", "forced liquidation waterfall"],
    domain: "algorithmic-quant-trading",
    short: "Leverage turns transient mark-to-market dips into permanent wipeouts when maintenance margin forces trough liquidation.",
    definition: "Trading on margin amplifies both returns and volatility, creating a risk of forced sales when losses or higher broker haircuts leave equity below maintenance margin. You may meet a margin call by posting collateral, but the broker can also liquidate positions without notice. Crucially, a strategy that recovers in a backtest without margin modeling can be permanently wiped out in live trading at the trough of a transient drawdown. Portfolio margin models dynamically expand required margin as volatility and correlations spike, triggering pro-cyclical deleveraging spirals right when liquidity vanishes.",
    voiceLineage: {
      primaryVoice: "Ed Thorp · Quantitative Sizing",
      voiceId: "lopez-de-prado-thorp",
      traditionNote: "Reflects Thorp's lifelong emphasis on survival under leverage—keeping ample excess liquidity buffers so transient drawdowns or broker haircut hikes never force bottom-tick liquidation."
    },
    typicalValues: [
      "US equity margin: 50% initial under Reg T (2×), 25% FINRA maintenance minimum for long stocks; portfolio margin: 4–6× calm, dynamically tightened in stress",
      "At 5× leverage, a −15% asset move wipes out 75% of equity and can trigger forced liquidation before recovery",
      "Target excess-liquidity buffer: maintain >= 40–50% free cash/collateral cushion under a 2× margin-haircut stress shock"
    ],
    implementationNotes: [
      "Simulate daily and intraday initial/maintenance margin requirements—plus dynamic crisis haircut hikes—inside every leveraged backtest.",
      "Monitor margin utilization continuously and trigger automated pre-emptive deleveraging (e.g., at 65% utilization) long before broker liquidation thresholds.",
      "Stress-test liquidity across correlated positions assuming cross-asset correlations jump toward 1.0 and bid-ask spreads widen 5×.",
      "Separate financing cost (Fed Funds + broker spread) on debit balances and short proceeds rebates in exact equity-curve accounting."
    ],
    antiPatterns: [
      "Backtesting a 5× leveraged strategy assuming frictionless constant leverage with no margin call or broker liquidation logic.",
      "Sizing leverage to calm-regime portfolio margin minimums without modeling crisis haircut increases.",
      "Holding illiquid positions on overnight callable repo or short-term prime-broker margin that can be recalled during market stress."
    ],
    triggerPhrases: [
      "margin call forced liquidation",
      "portfolio margin haircut spike",
      "leverage wipes out strategy before recovery",
      "maintenance margin excess liquidity buffer",
      "deleveraging spiral in crisis",
      "backtest ignored margin requirements"
    ],
    companionTerms: ["drawdown-circuit-breaker-kill-switch", "kelly-criterion-fractional-sizing"],
    relatedTerms: ["value-at-risk-expected-shortfall", "volatility-targeting-position-scaling", "risk-parity-inverse-volatility", "realized-vs-implied-volatility-vrp", "position-sizing"],
    promptRule: "Model maintenance margin, financing costs, and crisis haircut hikes in backtests, and trigger automated deleveraging well before broker liquidation thresholds.",
    promptAvoid: "running near maximum portfolio-margin limits or backtesting leveraged strategies without modeling margin calls and forced sales.",
    demoConfig: {
      archetype: "agent-loop-tracer",
      caption: "At 5x leverage, a temporary -9% dip plus a broker haircut hike leads to forced sales and 3% slippage; pre-emptive deleveraging preserves survival and captures the rebound.",
      budgetMaxSteps: 6,
      scenarios: [
        {
          id: "forced-liquidation",
          label: "Maxed 5x margin (forced liquidation)",
          steps: [
            { step: 1, actor: "planner", action: "Open $500k long exposure on $100k equity (5.0x lev, 75% margin used)", status: "ok", tokens: 45, latencyMs: 5 },
            { step: 2, actor: "tool", action: "Macro shock gaps market -9%; equity drops to $55k, leverage jumps to 8.3x", status: "retry", tokens: 50, latencyMs: 15 },
            { step: 3, actor: "guardrail", action: "Prime broker raises maintenance haircut from 15% to 25% ($114k required)", status: "blocked", tokens: 55, latencyMs: 10 },
            { step: 4, actor: "tool", action: "Margin call unmet; broker sweeps $455k into thin book (-3% extra slippage)", status: "halted", tokens: 60, latencyMs: 250 }
          ],
          outcome: { passed: false, summary: "Account locked in a 58.65% loss at the trough; market rebounded +10% the next week without you." }
        },
        {
          id: "buffered-delev",
          label: "2.5x cap + 65% utilization trim",
          steps: [
            { step: 1, actor: "planner", action: "Open $250k exposure on $100k equity (2.5x lev, $62.5k above 15% maintenance)", status: "ok", tokens: 45, latencyMs: 5 },
            { step: 2, actor: "tool", action: "Macro shock gaps market -9%; equity $77.5k, utilization stress-tested at a 25% haircut hits 73%", status: "retry", tokens: 50, latencyMs: 15 },
            { step: 3, actor: "guardrail", action: "Internal margin guard trims 30% of book via adaptive limit slices", status: "ok", tokens: 55, latencyMs: 30 },
            { step: 4, actor: "planner", action: "Survives broker 25% haircut hike with $37.7k free liquidity and catches rebound", status: "ok", tokens: 40, latencyMs: 10 }
          ],
          outcome: { passed: true, summary: "Excess collateral buffer and orderly pre-emptive trimming prevented forced liquidation and preserved capital." }
        }
      ]
    }
  },
  {
    slug: "statistical-arbitrage-cointegration",
    term: "Statistical arbitrage & cointegration",
    aka: ["pairs trading", "Engle-Granger cointegration", "Johansen test", "Ornstein-Uhlenbeck half-life"],
    domain: "algorithmic-quant-trading",
    short: "Correlation tracks short-term co-movement, while cointegration yields a stationary mean-reverting spread between prices.",
    definition: "Statistical arbitrage exploits mean-reverting price relationships across related securities, most famously pairs or baskets whose linear combination forms a stationary spread. High return correlation is neither necessary nor sufficient for pairs trading: two correlated stocks can drift apart permanently, whereas cointegrated series share a common stochastic trend and have a stationary residual spread. Use an Ornstein-Uhlenbeck half-life only if the model fits the spread. Live stat-arb fails most often when structural corporate shifts break cointegration, turning a mean-reversion trade into a leveraged bet on a diverging loser.",
    voiceLineage: {
      primaryVoice: "Ernest Chan · Quantitative Trading",
      voiceId: "lopez-de-prado-thorp",
      traditionNote: "Built on Engle-Granger and Johansen cointegration econometrics and Ornstein-Uhlenbeck mean-reversion modeling for systematic pairs and basket arbitrage."
    },
    typicalValues: [
      "Engle-Granger / ADF test on residual spread u_t = y_t − β·x_t requires stricter critical values (~−3.34 at 5% for 2 series)",
      "Ornstein-Uhlenbeck half-life t_{1/2} = −ln(2) / λ, where spread drift is λ(s − μ) and λ < 0; tradable daily pairs typically target 5–30 trading days",
      "Dynamic hedge ratio β_t estimated via rolling OLS or Kalman filter to track slow drift without overfitting"
    ],
    implementationNotes: [
      "Test cointegration on log prices using Engle-Granger (pairs) or Johansen (baskets) strictly inside the training split, then validate the OU fit before checking its half-life out of sample.",
      "Estimate the hedge ratio β dynamically (e.g., Kalman filter) rather than freezing an in-sample OLS slope across years.",
      "Enforce a stop-loss or structural-break exit (such as z-score > 4 or failed rolling ADF test) so diverging fundamentals do not blow up the pair.",
      "Model short-leg borrow fees and two-sided transaction costs explicitly because pairs trade twice the notional per unit of spread return."
    ],
    antiPatterns: [
      "Picking pairs by highest Pearson correlation of price levels—a classic spurious regression between two random walks.",
      "Estimating the hedge ratio β and spread mean/std over the full dataset, leaking future equilibrium into historical entry signals.",
      "Doubling down on a diverging pair after an M&A announcement or earnings fraud breaks the economic link."
    ],
    triggerPhrases: [
      "pairs trading cointegration vs correlation",
      "Engle Granger Johansen test spread",
      "Ornstein Uhlenbeck mean reversion half life",
      "Kalman filter dynamic hedge ratio",
      "statistical arbitrage pair diverged permanently",
      "z score entry exit pairs trading"
    ],
    companionTerms: ["stationarity-differencing", "cross-sectional-momentum-mean-reversion"],
    relatedTerms: ["spurious-time-series-correlation", "information-ratio-factor-neutrality", "transaction-cost-borrow-fee-modeling", "state-space-kalman-filter"],
    promptRule: "Validate the OU fit before using its half-life. Verify cointegration and half-life out of sample, estimate hedge ratios causally, and cap divergence with structural-break stops.",
    promptAvoid: "selecting pairs by raw price correlation, fitting hedge ratios on the full sample, or averaging down indefinitely on broken pairs.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Raw price correlation passes a drifting pair. Test the spread residual for stationarity and apply the OU half-life filter only where the model fits.",
      leftTable: {
        name: "candidate_pairs_train",
        columns: ["pair", "price_corr", "eg_adf_t", "adf_5pct_crit", "ou_halflife_d"],
        rows: [
          ["KO / PEP", 0.91, -3.82, -3.34, 12.4],
          ["NVDA / XOM", 0.89, -1.24, -3.34, 185.0],
          ["EWA / EWC", 0.93, -4.15, -3.34, 9.8]
        ]
      },
      modes: [
        {
          id: "corr-screen",
          label: "Correlation screen (> 0.85, spurious)",
          sqlSnippet: "-- ADF verdict and OOS P&L joined in for comparison\nSELECT pair, price_corr\nFROM candidate_pairs_train\nWHERE price_corr > 0.85;",
          outputColumns: ["pair", "price_corr", "adf_pass?", "oos_spread_pnl"],
          outputRows: [
            ["KO / PEP", 0.91, "YES", "+6.4%"],
            ["NVDA / XOM", 0.89, "NO (unit root)", "-34.2%"],
            ["EWA / EWC", 0.93, "YES", "+8.1%"]
          ],
          status: "error",
          metricReadout: { label: "OOS basket return", value: "-6.6%", delta: "1 spurious pair blew up" },
          highlightRows: [1]
        },
        {
          id: "coint-screen",
          label: "Engle-Granger + OU half-life filter",
          sqlSnippet: "-- run only on pairs with a validated OU fit; OOS P&L joined in later\nSELECT pair, eg_adf_t, ou_halflife_d AS halflife_d\nFROM candidate_pairs_train\nWHERE eg_adf_t < adf_5pct_crit AND ou_halflife_d BETWEEN 3 AND 30;",
          outputColumns: ["pair", "eg_adf_t", "halflife_d", "oos_spread_pnl"],
          outputRows: [
            ["KO / PEP", -3.82, 12.4, "+6.4%"],
            ["EWA / EWC", -4.15, 9.8, "+8.1%"]
          ],
          status: "ok",
          metricReadout: { label: "OOS basket return", value: "+7.3%", delta: "clean stationary spreads" },
          highlightRows: [0, 1]
        }
      ]
    }
  },
  {
    slug: "cross-sectional-momentum-mean-reversion",
    term: "Cross-sectional momentum & short-term mean reversion",
    aka: ["12-1 momentum factor", "short-term reversal", "relative strength ranking", "momentum crash"],
    domain: "algorithmic-quant-trading",
    short: "Equities mean-revert over days, trend over 3–12 months, and suffer sharp momentum crashes during bear-market rebounds.",
    definition: "Systematic equity signals exhibit opposing dynamics across horizons: over 1–5 trading days, cross-sectional short-term reversal captures temporary liquidity-provision imbalances, whereas over 3–12 months (skipping the most recent month, known as 12-1 momentum), past winners systematically outperform past losers. Because cross-sectional momentum implicitly goes short high-beta battered losers during bear markets, it suffers sharp left-tail momentum crashes whenever markets rebound abruptly from deep troughs. Volatility-scaling the momentum sleeve and neutralizing dynamic beta cut crash severity dramatically without sacrificing long-run premium.",
    voiceLineage: {
      primaryVoice: "Ed Thorp · Statistical Arbitrage",
      voiceId: "lopez-de-prado-thorp",
      traditionNote: "Synthesizes Jegadeesh-Titman cross-sectional momentum, short-term liquidity reversal, and Barroso-Santa-Clara volatility-managed momentum crash control."
    },
    typicalValues: [
      "Classic equity momentum: cumulative return from t−252 to t−21 (12-1m), skipping the last 21 days to avoid short-term reversal",
      "Short-term reversal horizon: 1–5 trading days (requires low transaction costs and passive execution to survive turnover)",
      "Volatility-managed momentum cuts peak crash drawdowns (such as 2009 rebound) by roughly half while boosting Sharpe"
    ],
    implementationNotes: [
      "Skip the most recent 1–4 weeks when constructing medium-term equity momentum so short-term reversal does not fight the trend signal.",
      "Rank signals cross-sectionally (demeaned z-scores or percentile ranks within sector) to remove market-wide level drift.",
      "Scale momentum exposure inversely to trailing realized momentum volatility and neutralize dynamic beta against the broad market.",
      "Separate short-term reversal execution (patient passive limit orders) from momentum execution because reversal turnover is 5–10× higher."
    ],
    antiPatterns: [
      "Including the most recent week inside a 12-month equity momentum score, mixing conflicting reversal and trend horizons.",
      "Running unhedged long-short momentum straight through a post-crash rebound without beta neutralization or vol scaling.",
      "Backtesting 3-day short-term equity reversal with midpoint fills when bid-ask bounce creates phantom profits."
    ],
    triggerPhrases: [
      "12 minus 1 momentum skip last month",
      "short term mean reversion vs momentum",
      "momentum crash bear market rebound",
      "cross sectional equity ranking signal",
      "bid ask bounce fake reversal profit",
      "volatility managed momentum"
    ],
    companionTerms: ["information-ratio-factor-neutrality", "alpha-decay-signal-crowding"],
    relatedTerms: ["statistical-arbitrage-cointegration", "point-in-time-survivorship-free-data", "regime-switching-volatility-clustering", "volatility-targeting-position-scaling"],
    promptRule: "Separate short-term reversal from 12-1 medium-term momentum, rank cross-sectionally within neutral factor bounds, and volatility-scale momentum against rebound crashes.",
    promptAvoid: "blending recent-week reversal into 12-month momentum or running unhedged momentum without crash/vol controls.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Return predictability flips sign by horizon—reversing over days, trending over 3–12 months—and naive momentum suffers sharp crashes during bear-market rebounds unless vol-scaled.",
      rowLabels: ["1–5d Reversal", "12-1m Momentum", "Vol-Managed Mom", "3–5y Value Rev"],
      colLabels: ["Normal Regime", "Trending Bull", "Crash Rebound", "Annual Turnover"],
      colorScale: "diverging",
      modes: [
        {
          id: "unmanaged",
          label: "Raw signal sleeves (net Sharpe / turnover)",
          cells: [
            [{ value: 0.9, display: "+0.9 SR", detail: "Liquidity provision works in calm chop" }, { value: 0.4, display: "+0.4 SR", detail: "Modest in steady trends" }, { value: 1.4, display: "+1.4 SR", detail: "High volatility widens liquidity spreads", state: "active" }, { value: -2.0, display: "1,800%", detail: "Very high turnover; sensitive to costs", state: "warn" }],
            [{ value: 0.8, display: "+0.8 SR", detail: "Steady underreaction drift" }, { value: 1.5, display: "+1.5 SR", detail: "Strongest in persistent trends", state: "active" }, { value: -2.4, display: "-2.4 SR", detail: "Severe short-loser squeeze in rebound", state: "warn" }, { value: -0.6, display: "180%", detail: "Moderate monthly rebalance turnover" }],
            [{ value: 0.9, display: "+0.9 SR", detail: "Matches raw momentum in calm markets" }, { value: 1.4, display: "+1.4 SR", detail: "Captures trend cleanly", state: "active" }, { value: -0.5, display: "-0.5 SR", detail: "Vol scaling cuts crash drawdown >60%", state: "active" }, { value: -0.7, display: "220%", detail: "Small turnover bump for huge tail protection" }],
            [{ value: 0.5, display: "+0.5 SR", detail: "Slow fundamental mean reversion" }, { value: -0.2, display: "-0.2 SR", detail: "Lags during growth/momentum runs" }, { value: 1.1, display: "+1.1 SR", detail: "Beaten-down value rallies strongly", state: "active" }, { value: -0.2, display: "45%", detail: "Very low turnover, high capacity" }]
          ],
          summaryReadout: { label: "Rebound crash risk", value: "Raw 12-1m -2.4 SR vs Vol-Managed -0.5 SR" }
        },
        {
          id: "net-high-cost",
          label: "After 15 bps retail/mid-cap friction",
          cells: [
            [{ value: -0.6, display: "-0.6 SR", detail: "1,800% turnover wipes out gross reversal edge", state: "warn" }, { value: -1.1, display: "-1.1 SR", detail: "Costs overwhelm small gross signal", state: "warn" }, { value: 0.1, display: "+0.1 SR", detail: "Barely breaks even after wide spreads" }, { value: -2.0, display: "1,800%", detail: "Requires passive maker execution", state: "warn" }],
            [{ value: 0.6, display: "+0.6 SR", detail: "Survives 15 bps costs easily" }, { value: 1.3, display: "+1.3 SR", detail: "Strong net trend capture", state: "active" }, { value: -2.6, display: "-2.6 SR", detail: "Crash still unmitigated", state: "warn" }, { value: -0.6, display: "180%", detail: "Low cost drag" }],
            [{ value: 0.7, display: "+0.7 SR", detail: "Best all-weather net risk-adjusted sleeve", state: "active" }, { value: 1.2, display: "+1.2 SR", detail: "Healthy net trend capture", state: "active" }, { value: -0.6, display: "-0.6 SR", detail: "Survivable drawdown", state: "active" }, { value: -0.7, display: "220%", detail: "Low cost drag" }],
            [{ value: 0.4, display: "+0.4 SR", detail: "Almost zero cost erosion" }, { value: -0.3, display: "-0.3 SR", detail: "Lags growth" }, { value: 1.0, display: "+1.0 SR", detail: "Strong net rebound diversifier", state: "active" }, { value: -0.2, display: "45%", detail: "Minimal friction" }]
          ],
          summaryReadout: { label: "Cost-robust winner", value: "Vol-Managed Mom + Value blend" }
        }
      ]
    }
  },
  {
    slug: "market-making-inventory-skew",
    term: "Market making & inventory skew (Avellaneda-Stoikov)",
    aka: ["Avellaneda-Stoikov quoting", "reservation price skew", "inventory risk management", "two-sided quote shading"],
    domain: "algorithmic-quant-trading",
    short: "Market makers earn spread only near flat inventory; skewing quotes sheds accumulated stock before price drift hits.",
    definition: "A market maker continuously posts two-sided limit quotes to harvest the bid-ask spread, yet holding directional inventory exposes the desk to price variance and informed order flow. In the Avellaneda-Stoikov framework, the quoter shifts its reservation price below the midpoint when long inventory builds—lowering both bid and ask—to attract buyers and discourage more sellers, while widening total spread as volatility or risk aversion rises. Without inventory skew and hard position caps, a trending market turns a neutral spread-capturer into an accidental contrarian bag-holder.",
    voiceLineage: {
      primaryVoice: "Robert Almgren · Market Microstructure",
      voiceId: "lopez-de-prado-thorp",
      traditionNote: "Rooted in Ho-Stoll and Avellaneda-Stoikov stochastic control models of optimal two-sided quoting under inventory variance and order-arrival intensity."
    },
    typicalValues: [
      "Avellaneda-Stoikov reservation price: r = s − q · γ · σ² · (T − t), where q is signed inventory and γ is risk aversion",
      "Optimal half-spread widens with volatility σ² and inverse order-arrival elasticity (1/κ)",
      "Hard inventory stop: cross the spread aggressively or hedge in correlated futures when |q| hits max position cap"
    ],
    implementationNotes: [
      "Compute reservation-price skew continuously from net signed inventory, live volatility, and cross-asset fair-value signals.",
      "Separate passive skew (shading quotes to mean-revert inventory) from aggressive inventory flattening when toxic flow persists.",
      "Hedge residual beta or cross-venue inventory via liquid futures or ETFs when single-name spread crossing is too expensive.",
      "Track PnL decomposed into spread capture, inventory drift, hedging cost, and rebates so hidden directional risk never masquerades as market-making alpha."
    ],
    antiPatterns: [
      "Quoting symmetric bid/ask spreads around midpoint regardless of current inventory until a trending move hits max position.",
      "Widening spreads symmetrically when long instead of skewing lower, which leaves your bid exposed to toxic sellers while making your ask uncompetitive.",
      "Ignoring correlated-asset fair-value drift (e.g., futures moving first) and quoting solely off local midpoint."
    ],
    triggerPhrases: [
      "Avellaneda Stoikov market making",
      "inventory skew quote shading",
      "market maker stuck holding inventory in trend",
      "reservation price inventory risk",
      "symmetric quoting loses in trending market",
      "how to control market making inventory"
    ],
    companionTerms: ["adverse-selection-toxic-flow", "limit-order-book-bid-ask-spread"],
    relatedTerms: ["maker-taker-queue-priority", "tick-size-latency-arbitrage", "drawdown-circuit-breaker-kill-switch", "options-greeks-delta-gamma-vega"],
    promptRule: "Skew two-sided quotes around an inventory-adjusted reservation price, widen with volatility and toxicity, and enforce hard inventory flatten caps.",
    promptAvoid: "quoting symmetrically around midpoint regardless of accumulated inventory or ignoring cross-venue fair value.",
    demoConfig: {
      archetype: "agent-loop-tracer",
      caption: "During a directional sell wave, symmetric quoting accumulates toxic long inventory; Avellaneda-Stoikov reservation skew lowers quotes to shed stock early.",
      budgetMaxSteps: 6,
      scenarios: [
        {
          id: "symmetric-baghold",
          label: "Symmetric mid quoting (no skew)",
          steps: [
            { step: 1, actor: "planner", action: "Mid $100.00; quote symmetric $99.98 / $100.02 (inv = 0)", status: "ok", tokens: 35, latencyMs: 2 },
            { step: 2, actor: "tool", action: "Informed seller hits bid twice: inv = +1,000 sh, mid drops to $99.92", status: "retry", tokens: 45, latencyMs: 4 },
            { step: 3, actor: "planner", action: "Re-quotes symmetric $99.90 / $99.94; ask stays too high to attract buyers", status: "retry", tokens: 45, latencyMs: 2 },
            { step: 4, actor: "tool", action: "More selling hits bid: inv = +2,500 sh as mid slides to $99.75", status: "halted", tokens: 50, latencyMs: 6 }
          ],
          outcome: { passed: false, summary: "Earned $50 in spread capture while losing -$420 on unhedged +2,500-share inventory drift." }
        },
        {
          id: "as-skewed",
          label: "Avellaneda-Stoikov inventory skew",
          steps: [
            { step: 1, actor: "planner", action: "Mid $100.00; quote $99.98 / $100.02 (inv = 0)", status: "ok", tokens: 35, latencyMs: 2 },
            { step: 2, actor: "tool", action: "Seller hits bid: inv = +500 sh, mid $99.96", status: "ok", tokens: 40, latencyMs: 4 },
            { step: 3, actor: "router", action: "Skew reservation price down 3c: quote $99.90 / $99.95 (competitive ask)", status: "ok", tokens: 45, latencyMs: 1 },
            { step: 4, actor: "tool", action: "Retail buyer lifts skewed $99.95 ask: inv returns to 0 before $99.75 drop", status: "ok", tokens: 40, latencyMs: 5 }
          ],
          outcome: { passed: true, summary: "Inventory skew shed +500 shares proactively at a tiny scratch, dodging -$420 of toxic inventory drift." }
        }
      ]
    }
  },
  {
    slug: "options-greeks-delta-gamma-vega",
    term: "Options Greeks: delta, gamma, vega & theta",
    aka: ["options risk sensitivities", "gamma-theta tradeoff", "delta hedging", "vega and vanna-volga risk"],
    domain: "algorithmic-quant-trading",
    short: "Delta is slope, gamma is convexity that accelerates jump losses, vega is implied-vol exposure, and theta is decay.",
    definition: "An option's value moves nonlinearly with underlying price, implied volatility, and time, summarized by local Taylor-series sensitivities: delta (∂V/∂S), gamma (∂²V/∂S²), vega (∂V/∂σ), and theta (∂V/∂t). Delta-hedging neutralizes small first-order directional moves, leaving the trader exposed to the fundamental gamma-theta trade-off—long options pay daily theta rent in exchange for positive gamma convexity, while short options collect theta but lose quadratically on large price jumps. Near expiration or across volatility shocks, second-order cross-Greeks (vanna, charm, volga) and pin risk make static delta hedges fail rapidly.",
    voiceLineage: {
      primaryVoice: "Euan Sinclair · Options Pricing",
      voiceId: "lopez-de-prado-thorp",
      traditionNote: "Draws from professional options market-making practice treating Greeks as dynamic local sensitivities whose gamma-theta balance and cross-Greeks dictate hedging frequency and tail limits."
    },
    typicalValues: [
      "Black-Scholes PnL approximation: ΔV ≈ Δ·ΔS + ½·Γ·(ΔS)² + ν·Δσ + Θ·Δt",
      "At-the-money gamma scales as 1 / (S · σ · √T), exploding sharply in the final 5–7 days before expiry",
      "Dollar gamma (1% move) = ½ · Γ · (0.01·S)² measures quadratic PnL curvature per 1% spot shock"
    ],
    implementationNotes: [
      "Normalize portfolio Greeks into dollar terms (dollar delta, 1%-move dollar gamma, 1-vol-point dollar vega, weighted vega across expiries) before setting desk limits.",
      "Use transaction-cost-aware delta-hedging bands (Zakamouline / Whalley-Wilmott) instead of re-hedging every tick or blindly once per day.",
      "Stress-test the entire options book over a 2D spot × vol grid (e.g., ±15% spot × ±10 vol points) because local Greeks break down on large gaps.",
      "Track expiry pin risk and ex-dividend early-assignment risk on short American calls separately from Black-Scholes Greeks."
    ],
    antiPatterns: [
      "Treating a delta-neutral short-gamma portfolio as low-risk, forgetting that a 5% overnight gap creates instant directional exposure and quadratic loss.",
      "Adding raw vega across 7-day and 180-day expiries as if short-dated and long-dated implied volatility move 1-for-1.",
      "Holding short near-the-money options into expiration afternoon without managing pin risk or assignment capital."
    ],
    triggerPhrases: [
      "options Greeks delta gamma vega theta",
      "gamma theta tradeoff delta hedging",
      "delta neutral short gamma blowup",
      "weighted vega across expiries",
      "options pin risk near expiration",
      "2D spot vol stress grid"
    ],
    companionTerms: ["implied-volatility-surface-skew", "realized-vs-implied-volatility-vrp"],
    relatedTerms: ["value-at-risk-expected-shortfall", "market-making-inventory-skew", "leverage-margin-call-liquidation", "regime-switching-volatility-clustering"],
    promptRule: "Express options exposures in dollar Greeks plus weighted vega, hedge delta with cost-aware bands, and limit risk with 2D spot-by-vol stress grids.",
    promptAvoid: "equating delta-neutrality with risk-neutrality or summing raw vega across mismatched maturities.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "An options risk-limit contract must guard convexity, weighted vega, and 2D spot-vol gaps—not just instantaneous delta.",
      baselineSchema: [
        { field: "net_dollar_delta", type: "number", required: true, constraint: "|val| <= 5% NAV" },
        { field: "dollar_gamma_1pct", type: "number", required: true, constraint: ">= -0.5% NAV" },
        { field: "weighted_vega_usd", type: "number", required: true, constraint: "|val| <= 1.0% NAV" },
        { field: "stress_grid_worst_pnl", type: "number", required: true, constraint: ">= -4.0% NAV (±15% spot, ±10v)" },
        { field: "expiry_pin_notional", type: "number", required: true, constraint: "0 within 2h of close" }
      ],
      mutations: [
        {
          id: "delta-neutral-short-gamma",
          label: "Short 2-DTE ATM straddle (delta = 0)",
          diffSummary: "net_dollar_delta = $0, but dollar_gamma_1pct drops to -2.8% NAV and stress_grid_worst_pnl hits -18.5% NAV",
          severity: "breaking",
          failingChecks: ["dollar_gamma_1pct breaches -0.5% NAV floor", "stress_grid_worst_pnl (-18.5%) violates -4.0% tail limit"],
          downstreamImpact: "A 4% overnight gap turns a delta-neutral book into an unhedged directional blowup before markets open."
        },
        {
          id: "unweighted-calendar-vega",
          label: "Raw vega cancel across 7d vs 180d calendar",
          diffSummary: "Raw vega sums to $0, but 7d front-month vol swings 3x more than 180d back-month vol",
          severity: "warning",
          failingChecks: ["weighted_vega_usd exceeds 1.0% NAV limit after √(30/T) scaling"],
          downstreamImpact: "Front-month earnings or macro vol spike creates unexpected mark-to-market loss despite zero raw vega."
        },
        {
          id: "winged-iron-fly",
          label: "Wing-hedged iron butterfly (bounded gamma)",
          diffSummary: "OTM protective wings cap stress_grid_worst_pnl at -2.9% NAV; delta, gamma, and weighted vega stay in bounds",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "Risk profile remains bounded across overnight gaps and passes automated pre-trade margin checks."
        }
      ]
    }
  },
  {
    slug: "implied-volatility-surface-skew",
    term: "Implied volatility surface, skew & term structure",
    aka: ["volatility smile and smirk", "IV term structure", "sticky-strike vs sticky-delta", "SVI vol surface"],
    domain: "algorithmic-quant-trading",
    short: "Implied volatility varies across strikes (skew) and expiries (term structure), reshaping option values and hedge delta.",
    definition: "Black-Scholes assumes constant volatility across all strikes and maturities, yet live option markets quote a 2D implied volatility (IV) surface that slopes downward across strikes in equities (crash skew, where out-of-the-money puts trade much richer than calls) and curves across expiries (contango in calm markets, backwardation in crises). With suitable constraints, SVI surfaces can interpolate smoothly without calendar or butterfly arbitrage. Understanding surface dynamics—especially sticky-strike versus sticky-delta skew movement—is essential because skew shifts alter effective hedge delta (skew-adjusted delta) as spot moves.",
    voiceLineage: {
      primaryVoice: "Euan Sinclair · Options Pricing",
      voiceId: "lopez-de-prado-thorp",
      traditionNote: "Reflects institutional derivatives modeling where the arbitrage-free implied volatility surface—its strike skew, term structure, and spot-vol beta—replaces flat Black-Scholes assumptions."
    },
    typicalValues: [
      "Equity index 25-delta put minus 25-delta call skew typically runs +4 to +10 vol points in calm regimes",
      "Calm term structure: upward-sloping contango (30d IV < 90d IV); crisis stress: inverted backwardation (30d IV >> 90d IV)",
      "Arbitrage-free checks: total variance w(k,T) = σ²T must be non-decreasing in T at fixed log-forward moneyness k = ln(K/F_T). European call prices must be convex in strike at fixed T."
    ],
    implementationNotes: [
      "Fit the live IV surface with an appropriately constrained parameterization (e.g., SVI or SSVI) and run explicit calendar and butterfly arbitrage validators before pricing.",
      "Compute skew-adjusted delta (Δ_total = Δ_BS + ν · ∂σ_imp/∂S) so spot-vol correlation does not leave your book under-hedged during selloffs.",
      "Compare front-to-back term structure (e.g., 30d vs 90d IV ratio) to detect upcoming earnings kinks or macro event premiums.",
      "Filter stale or wide-spread deep-OTM option quotes using midpoint liquidity bounds before fitting the surface."
    ],
    antiPatterns: [
      "Plugging one flat at-the-money implied volatility into Black-Scholes to value out-of-the-money puts and calls.",
      "Interpolating implied vol linearly across strikes without checking for negative risk-neutral densities (butterfly arbitrage).",
      "Ignoring spot-vol correlation (the leverage effect) when hedging equity index options, systematically under-hedging down moves."
    ],
    triggerPhrases: [
      "implied volatility surface skew",
      "volatility smile smirk term structure",
      "sticky strike vs sticky delta",
      "contango vs backwardation IV term structure",
      "SVI arbitrage free vol surface",
      "skew adjusted options delta"
    ],
    companionTerms: ["options-greeks-delta-gamma-vega", "realized-vs-implied-volatility-vrp"],
    relatedTerms: ["regime-switching-volatility-clustering", "value-at-risk-expected-shortfall", "market-making-inventory-skew", "point-in-time-survivorship-free-data"],
    promptRule: "Model options on an arbitrage-free strike-by-expiry IV surface, monitor contango/backwardation shifts, and account for spot-vol skew in delta hedging.",
    promptAvoid: "pricing options with a single flat ATM volatility or fitting unvalidated surfaces with butterfly/calendar arbitrage.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Calm equity markets display downward put skew and upward-sloping term structure (contango); crises invert the term structure into steep front-month backwardation.",
      rowLabels: ["90% Put (OTM)", "95% Put", "100% ATM", "105% Call", "110% Call (OTM)"],
      colLabels: ["14 DTE", "30 DTE", "60 DTE", "180 DTE"],
      colorScale: "sequential",
      modes: [
        {
          id: "calm-contango",
          label: "Calm regime (normal skew + contango)",
          cells: [
            [{ value: 22.5, display: "22.5%", detail: "Steep short-dated crash put skew" }, { value: 21.8, display: "21.8%", detail: "30d downside protection bid" }, { value: 21.5, display: "21.5%", detail: "60d OTM put IV" }, { value: 21.6, display: "21.6%", detail: "Longer-dated skew flattens slightly" }],
            [{ value: 17.8, display: "17.8%", detail: "95% put premium over ATM" }, { value: 18.0, display: "18.0%", detail: "Moderate downside slope" }, { value: 18.4, display: "18.4%", detail: "60d 95% strike" }, { value: 19.2, display: "19.2%", detail: "180d 95% strike" }],
            [{ value: 13.5, display: "13.5%", detail: "Low calm ATM front IV", state: "active" }, { value: 14.8, display: "14.8%", detail: "Contango: 30d > 14d", state: "active" }, { value: 16.0, display: "16.0%", detail: "Upward-sloping term structure", state: "active" }, { value: 17.4, display: "17.4%", detail: "Long-run mean reversion anchor", state: "active" }],
            [{ value: 11.8, display: "11.8%", detail: "Upside call skew cheaper than ATM" }, { value: 12.9, display: "12.9%", detail: "Covered-call overwrite supply" }, { value: 14.1, display: "14.1%", detail: "60d 105% call IV" }, { value: 15.8, display: "15.8%", detail: "180d 105% call IV" }],
            [{ value: 11.4, display: "11.4%", detail: "Flat far-OTM call wing" }, { value: 12.2, display: "12.2%", detail: "Low upside tail pricing" }, { value: 13.2, display: "13.2%", detail: "60d 110% call IV" }, { value: 14.9, display: "14.9%", detail: "180d 110% call IV" }]
          ],
          summaryReadout: { label: "30d/180d ATM Term Ratio", value: "0.85 (Contango · +9.6v put skew)" }
        },
        {
          id: "crisis-backwardation",
          label: "Crisis shock (inverted backwardation)",
          cells: [
            [{ value: 58.0, display: "58.0%", detail: "Panic demand for immediate crash puts", state: "warn" }, { value: 49.5, display: "49.5%", detail: "Elevated 30d downside wing", state: "warn" }, { value: 42.0, display: "42.0%", detail: "60d put IV" }, { value: 34.5, display: "34.5%", detail: "Long-dated vol rises much less" }],
            [{ value: 51.0, display: "51.0%", detail: "High front-month 95% put IV", state: "warn" }, { value: 44.0, display: "44.0%", detail: "30d 95% strike", state: "warn" }, { value: 38.0, display: "38.0%", detail: "60d 95% strike" }, { value: 31.8, display: "31.8%", detail: "180d 95% strike" }],
            [{ value: 44.0, display: "44.0%", detail: "Front ATM explodes past back months", state: "warn" }, { value: 38.5, display: "38.5%", detail: "Steep inversion: 30d >> 180d", state: "warn" }, { value: 33.5, display: "33.5%", detail: "60d ATM" }, { value: 28.5, display: "28.5%", detail: "Mean-reverting long-end anchor" }],
            [{ value: 39.5, display: "39.5%", detail: "High short-dated upside vol on bounce risk" }, { value: 35.0, display: "35.0%", detail: "30d 105% call" }, { value: 30.8, display: "30.8%", detail: "60d 105% call" }, { value: 26.5, display: "26.5%", detail: "180d 105% call" }],
            [{ value: 37.5, display: "37.5%", detail: "Elevated far call wing" }, { value: 33.2, display: "33.2%", detail: "30d 110% call" }, { value: 29.2, display: "29.2%", detail: "60d 110% call" }, { value: 25.4, display: "25.4%", detail: "180d 110% call" }]
          ],
          summaryReadout: { label: "30d/180d ATM Term Ratio", value: "1.35 (Backwardation · Front Stress)" }
        }
      ]
    }
  },
  {
    slug: "realized-vs-implied-volatility-vrp",
    term: "Realized vs. implied volatility & volatility risk premium",
    aka: ["volatility risk premium VRP", "IV minus RV spread", "variance swap premium", "short-vol carry vs tail risk"],
    domain: "algorithmic-quant-trading",
    short: "Implied vol typically exceeds subsequent realized vol as crash insurance, paying carry until rare vol spikes strike.",
    definition: "Implied volatility (IV) is the market's forward-looking, risk-neutral price of option uncertainty, while realized volatility (RV) is the actual price dispersion that materializes over the option's life. Historically, equity index IV exceeds subsequent RV roughly 75–85% of the time—the Volatility Risk Premium (VRP)—because investors willingly overpay for downside crash protection. Harvesting VRP via delta-hedged short options or variance swaps earns structural positive carry, yet it is an insurance business: unhedged short-vol positions can lose years of accumulated premium in a single Volmageddon or pandemic shock.",
    voiceLineage: {
      primaryVoice: "Euan Sinclair · Volatility Trading",
      voiceId: "lopez-de-prado-thorp",
      traditionNote: "Anchored in empirical volatility trading, which treats the IV-minus-RV spread as a structural risk premium that must be harvested with strict sizing, wing hedges, and realized-vol forecasting."
    },
    typicalValues: [
      "Long-run US equity index VRP (VIX minus subsequent 21-day realized vol): roughly +2.5 to +4.5 vol points on average",
      "Delta-hedged option PnL ≈ ½ · Γ · S² · (σ_realized² − σ_implied²) · Δt (signed position gamma, fixed IV)",
      "Always compare current IV against a forward realized-vol forecast (HAR-RV / GARCH), not just trailing 20-day RV"
    ],
    implementationNotes: [
      "Forecast forward realized volatility with HAR-RV (daily, weekly, monthly realized variance) or range estimators (Parkinson/Yang-Zhang) before judging whether IV is rich.",
      "Cap tail loss with far-OTM protective wings, and size positions so the stressed worst-case loss is survivable; fractional Kelly alone does not bound a volatility jump.",
      "Model delta-hedging transaction costs and overnight gap variance explicitly, since hedging slippage narrows the net VRP spread.",
      "Distinguish scheduled event variance (earnings, FOMC) from continuous diffusive variance when comparing implied and realized vol."
    ],
    antiPatterns: [
      "Selling naked short options on maximum margin because VRP has a high win rate ('picking up pennies in front of a steamroller').",
      "Comparing current 30-day IV to trailing 30-day RV right before an earnings release or FOMC decision, mistaking event vol for free VRP.",
      "Measuring short-vol backtests over a single calm bull decade without stress-testing 2008, Feb 2018, and Mar 2020 shocks."
    ],
    triggerPhrases: [
      "volatility risk premium VRP",
      "implied volatility vs realized volatility",
      "selling options short volatility carry",
      "picking up pennies in front of steamroller",
      "variance risk premium delta hedged",
      "IV looks rich before earnings"
    ],
    companionTerms: ["implied-volatility-surface-skew", "options-greeks-delta-gamma-vega"],
    relatedTerms: ["volatility-targeting-position-scaling", "regime-switching-volatility-clustering", "leverage-margin-call-liquidation", "sharpe-sortino-calmar-ratios"],
    promptRule: "Compare implied vol against forward realized-vol forecasts adjusted for scheduled events, and cap VRP harvesting with wing protection and crisis stress sizing.",
    promptAvoid: "selling unhedged tail volatility on high leverage or mistaking pre-event IV premiums for free carry.",
    demoConfig: {
      archetype: "eval-rubric-grader",
      caption: "VRP is real insurance compensation, not free money: an audit distinguishes disciplined wing-hedged variance harvesting from leveraged naked short-vol traps.",
      strictModeToggleLabel: "Enforce tail-cap & event-adjusted VRP checks",
      cases: [
        {
          id: "naked-vrp-trap",
          prompt: "Strategy: Sell 30-day naked 15-delta index puts at 4x notional leverage whenever IV > trailing 20d RV; backtest 2012–2017 shows 92% win rate.",
          outputExcerpt: "2012–2017 win rate: 92% | CAGR: 28% | Stress Feb-2018 & Mar-2020: -94% account wipeout.\nNo wing hedges; ignores event calendar.",
          rubricChecks: [
            { criterion: "Compares IV against forward RV forecast excluding event kinks", humanPass: false, judgePass: true, failureMode: "used raw trailing 20d RV and sold straight into macro shocks" },
            { criterion: "Tail loss capped with wing hedges or conservative collateral", humanPass: false, judgePass: false, failureMode: "4x naked puts suffered -94% liquidation in 2020 vol spike" },
            { criterion: "Backtest spans at least two crisis volatility regimes", humanPass: false, judgePass: true, failureMode: "2012–2017 sample omitted major vol-explosion regimes" }
          ]
        },
        {
          id: "hedged-vrp-sleeve",
          prompt: "Strategy: Delta-hedged short 30-day strangles capped with 5-delta crash wings, sized to 10% target vol across 2006–2024 using HAR-RV filter.",
          outputExcerpt: "2006–2024 net Sharpe: 0.96 | Max DD (Mar 2020): -14.2% | Wing payoff saved 29% NAV during crash.",
          rubricChecks: [
            { criterion: "Compares IV against forward RV forecast excluding event kinks", humanPass: true, judgePass: true },
            { criterion: "Tail loss capped with wing hedges or conservative collateral", humanPass: true, judgePass: true },
            { criterion: "Backtest spans at least two crisis volatility regimes", humanPass: true, judgePass: true }
          ]
        }
      ]
    }
  },
  {
    slug: "regime-switching-volatility-clustering",
    term: "Regime switching & volatility clustering",
    aka: ["GARCH volatility clustering", "Hidden Markov Model regimes", "quiet vs crisis regimes", "non-stationary market states"],
    domain: "algorithmic-quant-trading",
    short: "Volatility clusters into calm and crisis regimes; static models break when variance and correlations jump together.",
    definition: "Market returns are not drawn from a single stationary distribution: large price shocks cluster tightly together (volatility clustering, captured by GARCH and HAR models), and asset correlations jump sharply during crisis regimes while mean-reversion and carry dynamics invert. Regime-switching models such as Hidden Markov Models (HMMs) infer latent market states—for example, low-vol trending versus high-vol stress—so risk limits, position sizing, and strategy weights adapt systematically. Crucially, live regime filters must use causal filtered probabilities P(S_t | y_{1:t}) rather than smoothed full-sample posteriors P(S_t | y_{1:T}), which leak future regime turns into backtests.",
    voiceLineage: {
      primaryVoice: "Marcos López de Prado · Financial ML",
      voiceId: "lopez-de-prado-thorp",
      traditionNote: "Combines Engle-Bollerslev GARCH volatility clustering and Hamilton regime-switching econometrics with strict causal filtering to avoid hindsight regime leakage."
    },
    typicalValues: [
      "GARCH(1,1) equity persistence α + β typically 0.94–0.99, meaning volatility shocks decay over weeks to months",
      "2-state or 3-state HMM (calm bull, choppy transition, high-vol crisis) avoids overfitting vs 6+ fragile states",
      "Filtered probability P(S_t | y_{1:t}) lags turns by several bars; smoothed P(S_t | y_{1:T}) is illegal in backtests"
    ],
    implementationNotes: [
      "Fit HMM or GARCH parameters strictly on expanding or rolling training windows and emit only causal filtered state probabilities at time t.",
      "Use continuous soft regime probabilities to blend risk budgets smoothly instead of binary on/off flips that whipsaw at state boundaries.",
      "Track cross-asset correlation and dispersion alongside single-asset volatility because crisis regimes destroy diversification simultaneously.",
      "Validate that regime-conditioned strategy switches outperform simple volatility targeting out of sample after switching costs."
    ],
    antiPatterns: [
      "Calling `hmm.predict(X)` or `smoothed_marginal_probabilities` over the full 10-year history, leaking future crashes back to the exact day before they start.",
      "Fitting a 7-state HMM on daily returns that memorizes individual historical crises instead of generalizable volatility regimes.",
      "Assuming a single static correlation matrix and volatility estimate hold across both low-vol expansions and liquidity panics."
    ],
    triggerPhrases: [
      "regime switching HMM trading",
      "volatility clustering GARCH",
      "HMM predict lookahead bias smoothed vs filtered",
      "correlations go to one in a crisis",
      "detect high volatility market regime",
      "static backtest breaks in regime shift"
    ],
    companionTerms: ["structural-breaks-regime-shift", "volatility-targeting-position-scaling"],
    relatedTerms: ["changepoint-detection", "realized-vs-implied-volatility-vrp", "value-at-risk-expected-shortfall", "triple-barrier-meta-labeling"],
    promptRule: "Estimate volatility clustering and latent regimes strictly causally using filtered probabilities on rolling windows, and blend risk scaling smoothly across states.",
    promptAvoid: "using full-sample smoothed HMM states in backtests or overfitting many fragile market regimes.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "Regime-detection contracts enforce causal filtering, bounded state counts, and smooth risk blending so backtests cannot peek at future crashes.",
      baselineSchema: [
        { field: "inference_mode", type: "enum", required: true, constraint: "causal_filtered_only" },
        { field: "fit_window", type: "string", required: true, constraint: "rolling_or_expanding_t_minus_1" },
        { field: "num_states", type: "integer", required: true, constraint: "2 <= k <= 3" },
        { field: "risk_blend", type: "string", required: true, constraint: "continuous_probability_weight" },
        { field: "garch_persistence", type: "number", required: true, constraint: "alpha + beta < 0.999" }
      ],
      mutations: [
        {
          id: "smoothed-viterbi-leak",
          label: "Full-sample Viterbi / smoothed HMM states",
          diffSummary: "inference_mode changed to full_sample_smoothed over 2010–2025 before splitting train/test",
          severity: "breaking",
          failingChecks: ["inference_mode violates causal_filtered_only", "fit_window leaks future regime switches into prior bars"],
          downstreamImpact: "Backtest magically exits risk 3 days before every historical crash, producing fake +1.2 Sharpe that vanishes live."
        },
        {
          id: "binary-whipsaw",
          label: "Hard binary 0/1 regime switch on 1-day vol",
          diffSummary: "risk_blend changed to hard_binary_threshold at 20% vol with zero hysteresis",
          severity: "warning",
          failingChecks: ["risk_blend violates continuous_probability_weight"],
          downstreamImpact: "Portfolio flips 100% in and out repeatedly around 20% vol, burning heavy turnover and whipsaw slippage."
        },
        {
          id: "causal-two-state",
          label: "Rolling 2-state causal filter + soft blend",
          diffSummary: "Causal forward-only P(crisis | y_1:t) fitted on expanding window scales gross risk smoothly from 1.0x to 0.4x",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "Zero lookahead leakage; smoothly de-risks during volatility clustering with minimal turnover whipsaw."
        }
      ]
    }
  },
  {
    slug: "order-types-time-in-force",
    term: "Order types & time in force",
    aka: ["stop vs stop-limit order", "market vs limit order", "GTC order", "IOC vs FOK", "stop-loss order"],
    domain: "algorithmic-quant-trading",
    short: "Pick the order type by which failure hurts more, a bad price or no fill, then set how long it stays live.",
    definition: "The order type sets the price terms: a market order takes the available price, a limit order trades only at its limit or better, a stop order becomes a market order once the stop price is reached, and a stop-limit order becomes a limit order instead. Time in force sets how long the order stays live and whether partial fills are allowed. After a price gap, a stop can fill far from its stop price, while a stop-limit can stay unfilled as the loss grows. Use a stop when getting out matters most, and a stop-limit when a fill beyond your limit would be worse than still holding the position.",
    voiceLineage: {
      primaryVoice: "Robert Almgren · Order Execution",
      voiceId: "lopez-de-prado-thorp",
      traditionNote: "Execution research weighs the cost of trading at a poor price against the risk of not trading, and every order type takes a side in that tradeoff."
    },
    typicalValues: [
      "Day: expires at the end of the trading session if unfilled. GTC: stays live until filled or canceled, though brokers often set a maximum age.",
      "IOC: fills what it can immediately and cancels the rest. FOK: fills the whole quantity immediately or cancels all of it.",
      "Sell stop at 48 with an open at 44: expect a fill near 44. Sell stop-limit at 48 with a 47.50 limit: no fill until buyers pay 47.50 or more.",
      "FIX protocol TimeInForce (tag 59): 0 = Day, 1 = GTC, 3 = IOC, 4 = FOK."
    ],
    implementationNotes: [
      "Write down which failure costs more for this order, a poor price or no fill. Choose stop or market for the first, stop-limit or limit for the second.",
      "For a stop-limit, set the gap between stop and limit from the instrument's usual volatility and gaps, and define what happens if it triggers but does not fill.",
      "Set time in force on every order. Use GTC only if you also track and cancel stale orders, IOC if a partial fill is useful, and FOK if only the full size is.",
      "Check which pairs of order type and time in force your broker accepts, what price triggers a stop, and whether stops are active outside regular hours.",
      "In a backtest, check that the stop is still live, fill a sell stop at the open when the bar opens below the stop price, then apply slippage."
    ],
    antiPatterns: [
      "Filling every backtested stop at exactly the stop price, which hides gap losses and overstates returns.",
      "Protecting a position with a stop-limit and no plan for the unfilled case, so a fast drop leaves the full position open.",
      "Leaving out time in force and getting a day order by default, so an overnight position has no protection the next morning.",
      "Using IOC without handling the canceled remainder, so the strategy believes it holds more shares than it does.",
      "Leaving GTC orders live after a strategy closes its position, so an old order fills later and opens an unwanted one."
    ],
    triggerPhrases: [
      "my stop loss filled way below the stop price",
      "stop vs stop-limit which should I use",
      "stop-limit triggered but never filled",
      "my order disappeared overnight",
      "difference between IOC and FOK",
      "what does GTC mean",
      "which time in force should my trading bot use"
    ],
    companionTerms: [
      "limit-order-book-bid-ask-spread",
      "slippage-implementation-shortfall",
      "drawdown-circuit-breaker-kill-switch"
    ],
    relatedTerms: ["vwap-twap-pov-execution-algos", "adverse-selection-toxic-flow", "maker-taker-queue-priority", "transaction-cost-borrow-fee-modeling", "liquidity"],
    promptRule: "Use a stop when the exit matters most and a stop-limit when price does, and handle the unfilled case. Set time in force on every order: day, GTC, IOC or FOK.",
    promptAvoid: "treating a stop price as a guaranteed fill price, or relying on the broker's default time in force",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "You hold 100 shares, last trade $50, and place one protective sell order on day 1. Each column is a separate price path, and both day 2 paths gap down to $44. Compare an assumed $48 fill with what each order does.",
      rowLabels: ["Stop 48, day", "Stop 48, GTC", "Stop-limit 48/47.50, GTC"],
      colLabels: [
        "Day 1: falls through 48",
        "Day 2: 44, stays below 47",
        "Day 2: 44, back to 48"
      ],
      colorScale: "status",
      modes: [
        {
          id: "assumed-stop-price",
          label: "Assume every stop fills at 48",
          cells: [
            [
              {
                value: 48,
                display: "$48.00",
                detail: "Assumed: 100 shares sold at 48.00 for $4,800. Slippage is ignored.",
                state: "warn"
              },
              {
                value: 48,
                display: "$48.00",
                detail: "Assumed: $4,800. Wrong, because the day order expired at the end of day 1.",
                state: "warn"
              },
              {
                value: 48,
                display: "$48.00",
                detail: "Assumed: $4,800. Wrong, because the day order expired at the end of day 1.",
                state: "warn"
              }
            ],
            [
              {
                value: 48,
                display: "$48.00",
                detail: "Assumed: 100 shares sold at 48.00 for $4,800. Slippage is ignored.",
                state: "warn"
              },
              {
                value: 48,
                display: "$48.00",
                detail: "Assumed: $4,800. Wrong, because the stock never traded at 48 on day 2.",
                state: "warn"
              },
              {
                value: 48,
                display: "$48.00",
                detail: "Assumed: $4,800. Wrong, because the stop triggers at the open, when the price is 44.",
                state: "warn"
              }
            ],
            [
              {
                value: 48,
                display: "$48.00",
                detail: "Assumed: 100 shares sold at 48.00 for $4,800. Slippage is ignored.",
                state: "warn"
              },
              {
                value: 48,
                display: "$48.00",
                detail: "Assumed: $4,800. Wrong, because no buyer pays the 47.50 limit on day 2.",
                state: "warn"
              },
              {
                value: 48,
                display: "$48.00",
                detail: "Assumed: $4,800. Wrong, because the resting limit order fills at 47.50 on the way up.",
                state: "warn"
              }
            ]
          ],
          summaryReadout: {
            label: "Assumed result",
            value: "9 of 9 filled at $48.00"
          }
        },
        {
          id: "modeled-by-type",
          label: "Model each order's real rules",
          cells: [
            [
              {
                value: 47.98,
                display: "$47.98",
                detail: "The stop triggers at 48 and sells at market. With 2 cents of slippage, 100 shares bring $4,798.",
                state: "active"
              },
              {
                value: 0,
                display: "Expired",
                detail: "The day order ended with the day 1 session. You still hold 100 shares with no protection.",
                state: "pruned"
              },
              {
                value: 0,
                display: "Expired",
                detail: "The day order ended with the day 1 session. You still hold 100 shares with no protection.",
                state: "pruned"
              }
            ],
            [
              {
                value: 47.98,
                display: "$47.98",
                detail: "The stop triggers at 48 and sells at market. With 2 cents of slippage, 100 shares bring $4,798.",
                state: "active"
              },
              {
                value: 44,
                display: "$44.00",
                detail: "The stop triggers at the open and sells at 44.00 for $4,400. You are out, $400 below the assumed result.",
                state: "warn"
              },
              {
                value: 44,
                display: "$44.00",
                detail: "The stop triggers at the open and sells at 44.00 for $4,400. You are out before the rebound.",
                state: "warn"
              }
            ],
            [
              {
                value: 47.98,
                display: "$47.98",
                detail: "The stop triggers at 48 and the limit allows 47.50 or better. It fills at 47.98 for $4,798.",
                state: "active"
              },
              {
                value: 0,
                display: "No fill",
                detail: "The stop triggers at the open, but the price stays below the 47.50 limit. You still hold 100 shares.",
                state: "pruned"
              },
              {
                value: 47.5,
                display: "$47.50",
                detail: "The stop triggers at the open, the limit order rests, and it fills at 47.50 on the rebound for $4,750.",
                state: "active"
              }
            ]
          ],
          summaryReadout: {
            label: "Modeled result",
            value: "6 of 9 filled, from $44.00 to $47.98"
          }
        }
      ]
    }
  },
  {
    slug: "backtesting",
    term: "Backtesting",
    aka: ["backtest", "strategy backtesting", "historical trading simulation", "trading strategy testing"],
    domain: "algorithmic-quant-trading",
    short: "Backtesting runs trading rules on historical data to estimate how a strategy would have performed.",
    definition: "Backtesting simulates the trades a strategy would have made in past markets. A simulation can show false profits if it uses information before it was available or assumes trades at prices the strategy could not obtain. Specify when orders could execute, account for trading costs and reserve later data for testing the finished rules.",
    voiceLineage: {
      primaryVoice: "Robert Almgren · Backtesting",
      voiceId: "lopez-de-prado-thorp",
      traditionNote: "Quantitative trading research connects historical signals to the prices, costs and execution constraints a trader would have faced."
    },
    typicalValues: [
      "For a signal calculated after the daily close, the next session's open is one possible entry assumption.",
      "Report gross profit and net profit after trading costs separately.",
      "Choose a later test period before tuning the strategy and keep it out of parameter selection.",
      "Compare results under several plausible slippage assumptions."
    ],
    implementationNotes: [
      "Write down the entry, exit and position sizing rules before running the simulation.",
      "Replay historical data in time order and expose each observation only when it became available.",
      "Record the signal time, order submission time, simulated execution price and quantity for each trade.",
      "Model commissions, spread and slippage without charging the same cost twice.",
      "Freeze the rules and evaluate them on the reserved period. Report net returns, maximum drawdown and the assumptions used."
    ],
    antiPatterns: [
      "Buying at the closing price after using that final price to generate the order gives the strategy an unavailable trade.",
      "Testing only today's index members excludes former members and can inflate historical performance.",
      "Omitting fees and slippage can turn an unprofitable strategy into an apparent winner.",
      "Choosing parameters repeatedly on the reserved test period makes its results part of the tuning process.",
      "Filling large orders entirely at the best quote can overstate the quantity available at that price."
    ],
    triggerPhrases: [
      "how to backtest a trading strategy",
      "simulate trades on historical prices",
      "backtest profitable but live trading loses",
      "can I buy at the same close as my signal",
      "add commissions and slippage to a backtest",
      "how to spot lookahead bias",
      "strategy overfit to historical data"
    ],
    companionTerms: [
      "point-in-time-survivorship-free-data",
      "transaction-cost-borrow-fee-modeling",
      "combinatorial-purged-cv-backtest"
    ],
    relatedTerms: [
      "walk-forward-validation",
      "deflated-sharpe-multiple-testing",
      "maximum-drawdown",
      "paper-trading",
      "slippage-implementation-shortfall"
    ],
    promptRule: "Replay only information available at each decision. Simulate executable orders and costs, log each fill and evaluate frozen rules on an untouched later period.",
    promptAvoid: "future data, impossible same-close fills, cost-free execution or tuning on the final test period",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "A buy signal arrives after the 50.00 close. Buy 100 shares at the next open of 50.20 and sell later at 50.24. With 6.00 in total fees, the apparent 24.00 gain becomes a 2.00 loss.",
      rowLabels: ["Buy 100 shares", "Sell 100 shares", "Round-trip fees"],
      colLabels: ["Price", "Cash flow"],
      colorScale: "status",
      modes: [
        {
          id: "same-close",
          label: "Use the signal close and skip fees",
          cells: [
            [
              {
                value: 50,
                display: "50.00",
                detail: "The closing price was already final when the signal arrived.",
                state: "warn"
              },
              {
                value: -5000,
                display: "-5,000.00",
                detail: "The simulation buys 100 shares at an unavailable price.",
                state: "warn"
              }
            ],
            [
              {
                value: 50.24,
                display: "50.24",
                detail: "The assumed later sale price is the same in every mode."
              },
              {
                value: 5024,
                display: "+5,024.00",
                detail: "100 × 50.24 = 5,024.00."
              }
            ],
            [
              {
                value: 0,
                display: "N/A",
                detail: "Fees are a cash charge, separate from the share price."
              },
              {
                value: 0,
                display: "0.00",
                detail: "The simulation omits the assumed trading fees.",
                state: "warn"
              }
            ]
          ],
          summaryReadout: {
            label: "Simulated profit",
            value: "+24.00"
          }
        },
        {
          id: "next-open",
          label: "Use the next open before fees",
          cells: [
            [
              {
                value: 50.2,
                display: "50.20",
                detail: "The simulation assumes execution at the next opening price.",
                state: "active"
              },
              {
                value: -5020,
                display: "-5,020.00",
                detail: "100 × 50.20 = 5,020.00.",
                state: "active"
              }
            ],
            [
              {
                value: 50.24,
                display: "50.24",
                detail: "The assumed later sale price remains unchanged."
              },
              {
                value: 5024,
                display: "+5,024.00",
                detail: "The sale brings in 5,024.00."
              }
            ],
            [
              {
                value: 0,
                display: "N/A",
                detail: "Fees are separate from the share price."
              },
              {
                value: 0,
                display: "0.00",
                detail: "This intermediate result still excludes fees.",
                state: "warn"
              }
            ]
          ],
          summaryReadout: {
            label: "Gross profit",
            value: "+4.00"
          }
        },
        {
          id: "net-result",
          label: "Use the next open and include fees",
          cells: [
            [
              {
                value: 50.2,
                display: "50.20",
                detail: "The buy occurs after the signal.",
                state: "active"
              },
              {
                value: -5020,
                display: "-5,020.00",
                detail: "The purchase costs 5,020.00.",
                state: "active"
              }
            ],
            [
              {
                value: 50.24,
                display: "50.24",
                detail: "The assumed later sale price remains unchanged."
              },
              {
                value: 5024,
                display: "+5,024.00",
                detail: "The sale brings in 5,024.00."
              }
            ],
            [
              {
                value: 0,
                display: "N/A",
                detail: "Fees are separate from the share price."
              },
              {
                value: -6,
                display: "-6.00",
                detail: "The example assumes combined entry and exit fees of 6.00.",
                state: "active"
              }
            ]
          ],
          summaryReadout: {
            label: "Net profit",
            value: "-2.00"
          }
        }
      ]
    }
  },
  {
    slug: "liquidity",
    term: "Liquidity",
    aka: ["market liquidity", "trading liquidity", "asset liquidity", "order book liquidity"],
    domain: "algorithmic-quant-trading",
    short: "Liquidity is how easily you can buy or sell an asset quickly without moving its price much.",
    definition: "Liquidity describes how readily a market can absorb a trade of a given size at prices close to the current quote. High trading volume can coexist with few shares available at the best price right now. Estimate how much you can trade at each price and how long you can wait for the rest.",
    voiceLineage: {
      primaryVoice: "Robert Almgren · Liquidity",
      voiceId: "lopez-de-prado-thorp",
      traditionNote: "Market microstructure studies how available orders and the urgency of a trade shape the price a trader receives."
    },
    typicalValues: [
      "For an immediate sale, inspect bids from highest to lowest. For an immediate purchase, inspect asks from lowest to highest.",
      "Compare the order quantity with the cumulative quantity available within your acceptable price range.",
      "Estimate the average execution price by dividing total traded value by total quantity filled.",
      "Treat displayed depth as a snapshot that can change before an order arrives."
    ],
    implementationNotes: [
      "Specify the trade direction, quantity, deadline and least favorable acceptable price.",
      "Collect bid and ask prices with their available quantities at the intended trading time.",
      "Simulate an immediate order by consuming available quantities across successive price levels.",
      "Report the average execution price, difference from the best quote and any unfilled quantity.",
      "Repeat the estimate at different times and order sizes to see when execution becomes difficult."
    ],
    antiPatterns: [
      "Using daily volume as the quantity available now can overstate how quickly a position can be sold.",
      "Pricing the entire order at the best bid ignores limited depth and can overstate sale proceeds.",
      "Checking only the spread misses the cost of reaching less favorable prices on large trades.",
      "Treating a limit order as a guaranteed fill hides the risk of leaving part of a position unsold.",
      "Reusing an old order book snapshot can count orders that have already traded or been canceled."
    ],
    triggerPhrases: [
      "what does liquidity mean in trading",
      "high volume but hard to sell",
      "can I sell my whole position at the bid",
      "how much can I trade without moving price",
      "estimate fill price from order book depth",
      "why did my order fill at several prices",
      "how long will it take to exit a position"
    ],
    companionTerms: [
      "limit-order-book-bid-ask-spread",
      "market-impact-almgren-chriss",
      "slippage-implementation-shortfall"
    ],
    relatedTerms: [
      "order-types-time-in-force",
      "vwap-twap-pov-execution-algos",
      "maker-taker-queue-priority",
      "position-sizing",
      "backtesting"
    ],
    promptRule: "Estimate execution for the requested side, size and deadline using available depth across price levels. Report the average fill price and any quantity left unfilled.",
    promptAvoid: "equating historical volume with available depth or assuming the entire order fills at the best quote",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Sell 300 shares against an unchanged book with 100 shares bid at 20.00 and 200 at 19.97. Using both levels gives an average of 19.98 and proceeds of 5,994.00 before fees.",
      rowLabels: ["Bid at 20.00", "Bid at 19.97"],
      colLabels: ["Available shares", "Shares sold", "Proceeds"],
      colorScale: "status",
      modes: [
        {
          id: "quote-only",
          label: "Assume the best bid covers everything",
          cells: [
            [
              {
                value: 100,
                display: "100",
                detail: "Only 100 shares are bid at the best price."
              },
              {
                value: 300,
                display: "300",
                detail: "The assumed fill exceeds displayed quantity by 200 shares.",
                state: "warn"
              },
              {
                value: 6000,
                display: "6,000.00",
                detail: "300 × 20.00 assumes more buyers at this price than the book shows.",
                state: "warn"
              }
            ],
            [
              {
                value: 200,
                display: "200",
                detail: "The next bid offers to buy 200 shares."
              },
              {
                value: 0,
                display: "0",
                detail: "The simulation ignores the second price level.",
                state: "pruned"
              },
              {
                value: 0,
                display: "0.00",
                detail: "No sale is assigned to this level.",
                state: "pruned"
              }
            ]
          ],
          summaryReadout: {
            label: "Assumed average price",
            value: "20.00, proceeds overstated by 6.00"
          }
        },
        {
          id: "use-depth",
          label: "Sell into available bids",
          cells: [
            [
              {
                value: 100,
                display: "100",
                detail: "The best bid covers 100 shares."
              },
              {
                value: 100,
                display: "100",
                detail: "Sell the available quantity at the best bid.",
                state: "active"
              },
              {
                value: 2000,
                display: "2,000.00",
                detail: "100 × 20.00 = 2,000.00.",
                state: "active"
              }
            ],
            [
              {
                value: 200,
                display: "200",
                detail: "The next level covers the remaining shares."
              },
              {
                value: 200,
                display: "200",
                detail: "Sell the remaining 200 shares at 19.97.",
                state: "active"
              },
              {
                value: 3994,
                display: "3,994.00",
                detail: "200 × 19.97 = 3,994.00.",
                state: "active"
              }
            ]
          ],
          summaryReadout: {
            label: "Average price",
            value: "19.98 across 300 shares"
          }
        },
        {
          id: "limit-price",
          label: "Require at least 20.00",
          cells: [
            [
              {
                value: 100,
                display: "100",
                detail: "The best bid meets the sell limit."
              },
              {
                value: 100,
                display: "100",
                detail: "Only these shares can sell immediately at the stated limit.",
                state: "active"
              },
              {
                value: 2000,
                display: "2,000.00",
                detail: "100 × 20.00 = 2,000.00.",
                state: "active"
              }
            ],
            [
              {
                value: 200,
                display: "200",
                detail: "Buyers are available below the sell limit."
              },
              {
                value: 0,
                display: "0",
                detail: "The bid of 19.97 is below the minimum acceptable price.",
                state: "pruned"
              },
              {
                value: 0,
                display: "0.00",
                detail: "The remaining shares generate no immediate proceeds.",
                state: "pruned"
              }
            ]
          ],
          summaryReadout: {
            label: "Immediate execution",
            value: "100 sold, 200 unfilled"
          }
        }
      ]
    }
  },
  {
    slug: "maximum-drawdown",
    term: "Maximum drawdown",
    aka: ["max drawdown", "MDD", "maximum peak-to-trough decline", "max DD"],
    domain: "algorithmic-quant-trading",
    short: "Maximum drawdown is the largest fall from a previous peak in account value during a given period.",
    definition: "Maximum drawdown measures the deepest decline from a peak in portfolio value to a later low during the period studied. Pairing the highest and lowest values without checking their dates can count a decline that never happened. Track the highest value reached so far and report the largest percentage fall from it. A future loss can exceed the historical maximum.",
    voiceLineage: {
      primaryVoice: "Robert Almgren · Maximum drawdown",
      voiceId: "lopez-de-prado-thorp",
      traditionNote: "Portfolio risk analysis follows the path of account value to reveal losses that a final return can conceal."
    },
    typicalValues: [
      "Running peak is the highest account value observed through the current time.",
      "With a positive running peak, drawdown as a positive percentage is 100 × (running peak − current value) / running peak.",
      "Maximum drawdown is the largest of those percentages over the chosen period.",
      "A series that never declines has a maximum drawdown of 0%."
    ],
    implementationNotes: [
      "Choose the reporting period and observation frequency, then sort portfolio values from earliest to latest.",
      "Include the starting portfolio value and initialize the running peak with it.",
      "At each observation, update the peak if the current value is higher and calculate the percentage decline from that peak.",
      "Whenever the decline exceeds the previous maximum, save the percentage and the dates of its peak and trough.",
      "Report the observation frequency alongside the result so readers know which price movements the series captures."
    ],
    antiPatterns: [
      "Pairing the overall high with an earlier low invents a decline that could never have occurred.",
      "Measuring every loss from the starting balance misses declines from gains made later.",
      "Reporting the worst single trading day misses losses that accumulate across several days.",
      "Calculating from closing values and labeling the result intraday drawdown can conceal losses between closes.",
      "Treating the worst historical decline as a future loss limit understates the risk of a deeper decline."
    ],
    triggerPhrases: [
      "how to calculate maximum drawdown",
      "largest loss from portfolio peak",
      "find peak and trough dates in equity curve",
      "max drawdown vs worst trading day",
      "why is my drawdown calculation wrong",
      "can losses exceed backtest drawdown",
      "calculate running high water mark"
    ],
    companionTerms: ["sharpe-sortino-calmar-ratios", "backtesting", "drawdown-circuit-breaker-kill-switch"],
    relatedTerms: [
      "value-at-risk-expected-shortfall",
      "position-sizing",
      "sequence-of-returns-drawdown-risk",
      "volatility-targeting-position-scaling"
    ],
    promptRule: "Process portfolio values chronologically, track the running peak and report the largest percentage decline with its peak date, trough date and sampling frequency.",
    promptAvoid: "pairing a low with a later peak or treating historical maximum drawdown as a guaranteed loss limit",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "The account falls from 100 to 90, rises to 125 and falls to 100. The low of 90 came before the peak of 125, so the largest actual decline is 20%, not 28%.",
      rowLabels: ["Day 1", "Day 2", "Day 3", "Day 4"],
      colLabels: ["Account value", "Peak used", "Drawdown"],
      colorScale: "status",
      modes: [
        {
          id: "global-peak",
          label: "Use the entire period's high",
          cells: [
            [
              {
                value: 100,
                display: "100",
                detail: "The account starts at 100."
              },
              {
                value: 125,
                display: "125",
                detail: "The calculation uses a peak that occurs on Day 3.",
                state: "warn"
              },
              {
                value: 20,
                display: "20%",
                detail: "The account appears to start in a drawdown from a future peak.",
                state: "warn"
              }
            ],
            [
              {
                value: 90,
                display: "90",
                detail: "The lowest value occurs on Day 2."
              },
              {
                value: 125,
                display: "125",
                detail: "The account has yet to reach 125.",
                state: "warn"
              },
              {
                value: 28,
                display: "28%",
                detail: "100 × (125 − 90) / 125 = 28%, but the peak comes after this low.",
                state: "warn"
              }
            ],
            [
              {
                value: 125,
                display: "125",
                detail: "The account reaches its highest value."
              },
              {
                value: 125,
                display: "125",
                detail: "The overall high is now observable."
              },
              {
                value: 0,
                display: "0%",
                detail: "The account is at its peak."
              }
            ],
            [
              {
                value: 100,
                display: "100",
                detail: "The account ends at its starting value."
              },
              {
                value: 125,
                display: "125",
                detail: "The peak occurred on Day 3."
              },
              {
                value: 20,
                display: "20%",
                detail: "The decline from 125 to 100 is 20%."
              }
            ]
          ],
          summaryReadout: {
            label: "Reported maximum drawdown",
            value: "28%, invalid date order"
          }
        },
        {
          id: "running-peak",
          label: "Use the highest value reached so far",
          cells: [
            [
              {
                value: 100,
                display: "100",
                detail: "The account starts at 100."
              },
              {
                value: 100,
                display: "100",
                detail: "Initialize the running peak with the starting value.",
                state: "active"
              },
              {
                value: 0,
                display: "0%",
                detail: "The account starts at its peak.",
                state: "active"
              }
            ],
            [
              {
                value: 90,
                display: "90",
                detail: "The account loses 10 from its starting value."
              },
              {
                value: 100,
                display: "100",
                detail: "Day 1 remains the highest observation so far.",
                state: "active"
              },
              {
                value: 10,
                display: "10%",
                detail: "100 × (100 − 90) / 100 = 10%.",
                state: "active"
              }
            ],
            [
              {
                value: 125,
                display: "125",
                detail: "The account reaches a new high."
              },
              {
                value: 125,
                display: "125",
                detail: "Update the running peak to 125.",
                state: "active"
              },
              {
                value: 0,
                display: "0%",
                detail: "Drawdown returns to zero at the new peak.",
                state: "active"
              }
            ],
            [
              {
                value: 100,
                display: "100",
                detail: "The account loses 25 from the latest peak."
              },
              {
                value: 125,
                display: "125",
                detail: "Day 3 remains the highest observation so far.",
                state: "active"
              },
              {
                value: 20,
                display: "20%",
                detail: "100 × (125 − 100) / 125 = 20%, the largest observed decline.",
                state: "active"
              }
            ]
          ],
          summaryReadout: {
            label: "Maximum drawdown",
            value: "20%, Day 3 to Day 4"
          }
        }
      ]
    }
  },
  {
    slug: "mean-reversion",
    term: "Mean reversion",
    aka: [
      "reversion to the mean in trading",
      "mean reverting process",
      "mean reversion strategy",
      "price reversion"
    ],
    domain: "algorithmic-quant-trading",
    short: "Mean reversion is the tendency of a price or spread to move back toward its long-run average.",
    definition: "Mean reversion means that a price or the gap between two prices tends to move back toward a stable level after drifting away. A trading strategy can try to profit from that return. If the normal level has changed, buying every dip can leave the strategy holding a growing loss. Check whether past deviations closed within the intended holding period and whether that behavior still holds.",
    voiceLineage: {
      primaryVoice: "Robert Almgren · Mean reversion",
      voiceId: "lopez-de-prado-thorp",
      traditionNote: "Quantitative trading treats the level a price returns to and the time it takes to get there as separate questions to test."
    },
    typicalValues: [
      "Use a reference level with an economic explanation, such as the usual price gap between closely linked assets.",
      "Measure deviations from a reference estimated using only information available at the time.",
      "Compare the estimated half-life of a deviation with the planned holding period.",
      "Pause new entries when recent observations cast doubt on the old reference level."
    ],
    implementationNotes: [
      "Specify the price or spread, explain why it might return to a stable level and choose a holding period.",
      "Estimate the reference level on an initial history and plot the deviations around it.",
      "Run an augmented Dickey-Fuller test on the series with a specification that matches the proposed equilibrium. Its null hypothesis is a unit root.",
      "On later data, measure how often deviations shrink and how long they take to do so. Include episodes that never close within the holding period.",
      "Define when to suspend trading and reassess the reference level if deviations persist."
    ],
    antiPatterns: [
      "Treating a large gap from a moving average as proof of reversion can trigger repeated buys in a downtrend.",
      "Estimating the historical reference with future prices makes earlier signals depend on information unavailable at the time.",
      "Counting only completed reversals hides the trades that stayed underwater.",
      "Keeping the old average after a lasting shift can turn a new normal into a permanent trading signal."
    ],
    triggerPhrases: [
      "how do I know if a price is mean reverting",
      "is this a dip or a new trend",
      "test whether a spread returns to its average",
      "how long does mean reversion take",
      "my bot keeps buying a falling stock",
      "mean reversion stopped working"
    ],
    companionTerms: ["stationarity-differencing", "structural-breaks-regime-shift", "walk-forward-validation"],
    relatedTerms: [
      "cross-sectional-momentum-mean-reversion",
      "statistical-arbitrage-cointegration",
      "moving-average",
      "autocorrelation-acf-pacf",
      "backtesting"
    ],
    promptRule: "Justify the equilibrium and estimate it from past data. Test whether deviations shrink within the holding period on later data, and define when to pause for a possible regime change.",
    promptAvoid: "assuming every large deviation from a moving average will reverse",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Both spreads start 4 points above a historical mean of 10. Compare an entry rule based on that gap alone with a review of what happened over the next two observations.",
      rowLabels: ["Spread A", "Spread B"],
      colLabels: ["At signal", "Next observation", "Second observation"],
      colorScale: "status",
      modes: [
        {
          id: "gap-only",
          label: "Assume both will revert",
          cells: [
            [
              {
                value: 14,
                display: "14",
                detail: "The spread is 4 points above 10. The rule predicts a decline.",
                state: "active"
              },
              {
                value: 12,
                display: "12",
                detail: "The gap shrinks to 2 points.",
                state: "active"
              },
              {
                value: 10,
                display: "10",
                detail: "The spread reaches the old mean.",
                state: "active"
              }
            ],
            [
              {
                value: 14,
                display: "14",
                detail: "The same 4-point gap triggers the same prediction.",
                state: "active"
              },
              {
                value: 15,
                display: "15",
                detail: "The gap widens to 5 points.",
                state: "warn"
              },
              {
                value: 16,
                display: "16",
                detail: "The gap reaches 6 points. The predicted decline never arrives in this window.",
                state: "warn"
              }
            ]
          ],
          summaryReadout: {
            label: "Predicted returns to 10",
            value: "2 of 2"
          }
        },
        {
          id: "review-outcomes",
          label: "Check the holding period",
          cells: [
            [
              {
                value: 4,
                display: "+4",
                detail: "Record the starting gap against the original reference.",
                state: "active"
              },
              {
                value: 2,
                display: "+2",
                detail: "Half of the starting gap remains.",
                state: "active"
              },
              {
                value: 0,
                display: "0",
                detail: "Count this episode as a return within the window.",
                state: "active"
              }
            ],
            [
              {
                value: 4,
                display: "+4",
                detail: "Use the same reference and observation window.",
                state: "active"
              },
              {
                value: 5,
                display: "+5",
                detail: "Keep the widening gap in the evaluation.",
                state: "warn"
              },
              {
                value: 6,
                display: "+6",
                detail: "Count this as a missed return and review the reference before another entry. One episode cannot establish a regime change.",
                state: "warn"
              }
            ]
          ],
          summaryReadout: {
            label: "Observed returns to 10",
            value: "1 of 2"
          }
        }
      ]
    }
  },
  {
    slug: "paper-trading",
    term: "Paper trading",
    aka: ["simulated trading", "virtual trading", "demo trading account", "trading simulator"],
    domain: "algorithmic-quant-trading",
    short: "Paper trading runs a strategy on incoming market data with simulated orders and money.",
    definition: "Paper trading lets a strategy place simulated orders as market data arrives without risking real money. It can reveal missed signals, duplicate orders and mistakes in position tracking. A simulator may fill an order that would have waited behind other traders or received a worse price. Use the run to check how the software behaves and test how sensitive its results are to less favorable fills.",
    voiceLineage: {
      primaryVoice: "Robert Almgren · Paper trading",
      voiceId: "lopez-de-prado-thorp",
      traditionNote: "Execution research separates the price a strategy observes from the price and quantity it could actually trade."
    },
    typicalValues: [
      "Keep paper credentials and order destinations separate from live ones.",
      "Track requested quantity, filled quantity and remaining quantity separately.",
      "Test full fills, partial fills and orders that receive no fill.",
      "Alpaca paper trading omits latency-related slippage and queue position for non-marketable limit orders."
    ],
    implementationNotes: [
      "Connect the strategy to the paper account and verify the order destination before enabling submissions.",
      "Record each signal, market quote, order identifier, requested quantity and submission time.",
      "Update positions from reported fills and reconcile them with the paper account after reconnecting.",
      "Replay representative trades with delayed, partial and missed fills. Recalculate results using the quantities actually filled in each scenario.",
      "Review order handling failures separately from simulated profit and loss."
    ],
    antiPatterns: [
      "Sharing live and paper order settings can send a test order to a real account.",
      "Recording the requested quantity as soon as an order is accepted creates positions the account may never acquire.",
      "Assuming every limit order fills when the market touches its price can overstate how much the strategy trades.",
      "Treating paper profits as a live forecast hides the cost of delays, limited liquidity and market impact."
    ],
    triggerPhrases: [
      "test my trading bot without real money",
      "run a strategy on live data with fake money",
      "paper trading vs backtesting",
      "paper fills are too good",
      "why does my bot lose money when it goes live",
      "simulate partial fills in a trading bot"
    ],
    companionTerms: ["backtesting", "slippage-implementation-shortfall", "order-types-time-in-force"],
    relatedTerms: [
      "maker-taker-queue-priority",
      "limit-order-book-bid-ask-spread",
      "market-impact-almgren-chriss",
      "transaction-cost-borrow-fee-modeling",
      "drawdown-circuit-breaker-kill-switch"
    ],
    promptRule: "Isolate paper credentials and order routing. Reconcile positions from fills, log order events and retest results with delayed, partial and missed fills.",
    promptAvoid: "booking submitted orders as filled or treating simulated profits as achievable live returns",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "A simulated buy requests 100 shares at a limit of 20.00. Compare a full fill with a stress case where only 40 shares fill before cancellation, then both positions sell at 20.10 with no fees.",
      rowLabels: ["Buy order", "Exit order"],
      colLabels: ["Requested shares", "Filled shares", "Cash change"],
      colorScale: "status",
      modes: [
        {
          id: "assume-full",
          label: "Trust the full paper fill",
          cells: [
            [
              {
                value: 100,
                display: "100",
                detail: "The strategy submits a limit buy for 100 shares.",
                state: "active"
              },
              {
                value: 100,
                display: "100",
                detail: "The simulator fills the entire order at 20.00. The strategy assumes the same quantity would fill live.",
                state: "warn"
              },
              {
                value: -2000,
                display: "-2,000.00",
                detail: "Buying 100 shares at 20.00 uses 2,000.00 in simulated cash.",
                state: "active"
              }
            ],
            [
              {
                value: 100,
                display: "100",
                detail: "The simulated position contains 100 shares.",
                state: "active"
              },
              {
                value: 100,
                display: "100",
                detail: "All 100 shares sell at 20.10.",
                state: "active"
              },
              {
                value: 2010,
                display: "+2,010.00",
                detail: "The sale brings in 2,010.00 before fees.",
                state: "active"
              }
            ]
          ],
          summaryReadout: {
            label: "Simulated gross profit",
            value: "10.00"
          }
        },
        {
          id: "partial-fill",
          label: "Stress-test a partial fill",
          cells: [
            [
              {
                value: 100,
                display: "100",
                detail: "The requested quantity stays the same.",
                state: "active"
              },
              {
                value: 40,
                display: "40",
                detail: "This scenario fills 40 shares at 20.00 and cancels the remaining 60.",
                state: "warn"
              },
              {
                value: -800,
                display: "-800.00",
                detail: "Only the 40 filled shares use cash.",
                state: "active"
              }
            ],
            [
              {
                value: 40,
                display: "40",
                detail: "The exit uses the confirmed position of 40 shares.",
                state: "active"
              },
              {
                value: 40,
                display: "40",
                detail: "All 40 held shares sell at 20.10.",
                state: "active"
              },
              {
                value: 804,
                display: "+804.00",
                detail: "The sale brings in 804.00 before fees.",
                state: "active"
              }
            ]
          ],
          summaryReadout: {
            label: "Simulated gross profit",
            value: "4.00"
          }
        }
      ]
    }
  },
  {
    slug: "position-sizing",
    term: "Position sizing",
    aka: ["trade sizing", "position size calculator", "risk per trade", "fixed fractional sizing"],
    domain: "algorithmic-quant-trading",
    short: "Position sizing decides how many shares or contracts to trade for a chosen level of risk.",
    definition: "Position sizing converts a capital or risk budget into the number of shares or contracts to trade. Two trades with the same purchase value can lose very different amounts before reaching their planned exits. For a stop-based strategy, choose the exit that would invalidate the trade, then size the position from the loss that exit implies. A stop can execute at a worse price, so the planned loss is an estimate.",
    voiceLineage: {
      primaryVoice: "Robert Almgren · Position sizing",
      voiceId: "lopez-de-prado-thorp",
      traditionNote: "Quantitative risk management makes the amount exposed to a trading idea an explicit decision separate from the entry signal."
    },
    typicalValues: [
      "Trade risk budget = account equity × chosen risk fraction.",
      "For a long stock position, planned loss on one share = entry price − lower stop price, before costs.",
      "For whole shares, divide the risk budget by the planned loss on one share and round down.",
      "For futures, multiply the stop distance in ticks by the contract's tick value to get the planned loss on one contract."
    ],
    implementationNotes: [
      "Set the trade risk budget in account currency and check how much buying power is available.",
      "Choose the entry and the price at which the trade idea would fail.",
      "Calculate the loss on one share or contract at that exit. Include estimated trading costs and reject a zero or negative risk estimate.",
      "Round the quantity down to a permitted increment and reduce it further if it exceeds buying power or portfolio limits.",
      "Recalculate the loss at a worse exit price and show both outcomes before submitting the order."
    ],
    antiPatterns: [
      "Buying the same quantity on every signal makes wider stops expose more money.",
      "Dividing the loss budget by the entry price confuses the purchase value with the planned loss.",
      "Ignoring a futures contract's tick value produces a position measured in the wrong units.",
      "Rounding up to the next whole contract can exceed the risk budget.",
      "Treating a stop price as a guaranteed exit understates losses when the market moves through it."
    ],
    triggerPhrases: [
      "how many shares should my bot buy",
      "calculate position size from stop loss",
      "risk the same amount on every trade",
      "how many futures contracts can I trade",
      "wider stop smaller position",
      "position size vs money at risk"
    ],
    companionTerms: [
      "order-types-time-in-force",
      "leverage-margin-call-liquidation",
      "drawdown-circuit-breaker-kill-switch"
    ],
    relatedTerms: [
      "kelly-criterion-fractional-sizing",
      "volatility-targeting-position-scaling",
      "risk-parity-inverse-volatility",
      "slippage-implementation-shortfall",
      "maximum-drawdown"
    ],
    promptRule: "Set a trade risk budget, calculate the loss on one unit at the planned exit and round the quantity down. Enforce buying power and portfolio limits, then stress-test a worse exit.",
    promptAvoid: "fixed quantities across different stop distances or treating the stop as a guaranteed loss cap",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Each example buys at 50 with a planned loss budget of 100. Compare a fixed share count with sizing by stop distance, assuming execution at the stop and no fees.",
      rowLabels: ["Stop at 49", "Stop at 46"],
      colLabels: ["Stop distance", "Shares", "Planned loss"],
      colorScale: "status",
      modes: [
        {
          id: "fixed-shares",
          label: "Buy 100 shares each time",
          cells: [
            [
              {
                value: 1,
                display: "1",
                detail: "The entry of 50 is 1 above the stop of 49.",
                state: "active"
              },
              {
                value: 100,
                display: "100",
                detail: "The fixed order buys 100 shares.",
                state: "active"
              },
              {
                value: 100,
                display: "100",
                detail: "A loss of 1 on each of 100 shares uses the full budget.",
                state: "active"
              }
            ],
            [
              {
                value: 4,
                display: "4",
                detail: "The entry of 50 is 4 above the stop of 46.",
                state: "active"
              },
              {
                value: 100,
                display: "100",
                detail: "The order keeps the same quantity despite the wider stop.",
                state: "warn"
              },
              {
                value: 400,
                display: "400",
                detail: "A loss of 4 on each of 100 shares exceeds the budget by 300.",
                state: "warn"
              }
            ]
          ],
          summaryReadout: {
            label: "Trades within budget",
            value: "1 of 2"
          }
        },
        {
          id: "risk-budget",
          label: "Size from planned loss",
          cells: [
            [
              {
                value: 1,
                display: "1",
                detail: "The stop stays at 49.",
                state: "active"
              },
              {
                value: 100,
                display: "100",
                detail: "Dividing 100 by 1 gives 100 shares.",
                state: "active"
              },
              {
                value: 100,
                display: "100",
                detail: "The planned loss is 100 × 1 = 100.",
                state: "active"
              }
            ],
            [
              {
                value: 4,
                display: "4",
                detail: "The stop stays at 46.",
                state: "active"
              },
              {
                value: 25,
                display: "25",
                detail: "Dividing 100 by 4 gives 25 shares.",
                state: "active"
              },
              {
                value: 100,
                display: "100",
                detail: "The planned loss is 25 × 4 = 100.",
                state: "active"
              }
            ]
          ],
          summaryReadout: {
            label: "Trades within budget",
            value: "2 of 2"
          }
        }
      ]
    }
  }
];

