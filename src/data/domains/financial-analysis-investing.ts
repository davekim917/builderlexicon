import type { LexiconTerm } from '../types';

/** Financial Analysis, Corporate Finance & Investing (30 of 30). */
export const FINANCIAL_ANALYSIS_INVESTING_TERMS: LexiconTerm[] = [
  {
    slug: "three-statement-financial-linkage",
    term: "3-statement model",
    aka: ["integrated three-statement model", "IS-BS-CFS linkage", "balance sheet balancing", "financial statement integration"],
    domain: "financial-analysis-investing",
    short: "Net income, non-cash charges, and working capital bind the Income Statement, Cash Flow Statement, and Balance Sheet.",
    definition: "A three-statement financial model links the Income Statement, Balance Sheet, and Cash Flow Statement so every operating assumption propagates mechanically across all three reports. Net income flows into Retained Earnings on the Balance Sheet and starts Cash Flow from Operations, where non-cash expenses like depreciation and changes in working capital are adjusted before CapEx and financing produce ending cash. Ending cash then ties directly back to the Balance Sheet asset line, guaranteeing Assets equal Liabilities plus Equity without a manual plug.",
    voiceLineage: {
      primaryVoice: "Aswath Damodaran · Financial Statement Analysis",
      voiceId: "damodaran-buffett",
      traditionNote: "Rooted in fundamental valuation accounting, where cash flow discipline depends on enforcing double-entry balance across earnings, balance sheet capital, and cash."
    },
    typicalValues: [
      "Balance check (`Assets - Liabilities - Equity`) must equal exactly `0.00` in every historical and forecast period.",
      "Operating working capital increases consume cash (`-ΔAR - ΔInventory + ΔAP + ΔDeferred Revenue`).",
      "PP&E roll-forward: `Ending PP&E = Beginning PP&E + CapEx - Depreciation - Disposals`."
    ],
    implementationNotes: [
      "Drive Balance Sheet schedules (working capital, PP&E, debt, equity) from explicit roll-forward tables before computing the Cash Flow Statement.",
      "Feed ending cash exclusively from the Cash Flow Statement back to the Balance Sheet instead of solving for cash as a balancing plug.",
      "Use a revolver sweep with circularity toggles only when interest income or expense depends on average cash and debt balances.",
      "Add an explicit balance-check row per period and fail model validation if absolute imbalance exceeds one cent."
    ],
    antiPatterns: [
      "Inserting a hard-coded Balance Sheet plug line to force Assets to equal Liabilities plus Equity.",
      "Forecasting EBITDA and CapEx while forgetting to increase working capital as revenue scales.",
      "Adding depreciation back on the Cash Flow Statement without reducing net PP&E on the Balance Sheet.",
      "Treating stock-based compensation as a pure cash add-back without reflecting share dilution or APIC."
    ],
    triggerPhrases: [
      "balance sheet does not balance",
      "link income statement cash flow balance sheet",
      "build a three statement model",
      "how depreciation flows across statements",
      "ending cash does not tie out",
      "financial model plug line"
    ],
    companionTerms: ["accrual-vs-cash-accounting", "working-capital-cash-conversion-cycle", "ebitda-vs-free-cash-flow"],
    relatedTerms: ["capex-vs-opex-capitalization", "deferred-revenue-billings-arr", "double-entry-ledger-immutability", "reconciliation-control-total"],
    promptRule: "Build integrated three-statement models from explicit asset, debt, and equity roll-forwards so ending cash flows from the CFS and the balance check equals zero without plugs.",
    promptAvoid: "hard-coded Balance Sheet plug lines or unlinked EBITDA forecasts that ignore working capital and PP&E roll-forwards.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "How a $10M depreciation charge and working capital build propagate across all three statements. Missing one link breaks the balance check immediately.",
      nodes: [
        { id: "is", label: "Income Statement (Net Income)", layer: "Earnings" },
        { id: "noncash", label: "D&A + SBC Add-Backs", layer: "CFS Operating" },
        { id: "nwc", label: "Δ Working Capital", layer: "CFS Operating" },
        { id: "cfi", label: "CapEx & Debt Schedule", layer: "Investing/Financing" },
        { id: "bs", label: "Balance Sheet Check", layer: "Balance Sheet" }
      ],
      edges: [
        { from: "is", to: "noncash" },
        { from: "noncash", to: "nwc" },
        { from: "nwc", to: "cfi" },
        { from: "cfi", to: "bs" },
        { from: "is", to: "bs" }
      ],
      scenarios: [
        {
          id: "integrated",
          label: "Fully linked three-statement close",
          nodeStates: { is: "healthy", noncash: "healthy", nwc: "healthy", cfi: "healthy", bs: "healthy" },
          summaryMetric: { label: "Balance check (A − L − E)", value: "$0.00" },
          explanation: "Net income updates Retained Earnings, D&A reduces PP&E while adding back to CFO, and CFS ending cash ties directly to Balance Sheet cash."
        },
        {
          id: "missing-nwc",
          label: "Unlinked Accounts Receivable jump",
          nodeStates: { is: "healthy", noncash: "healthy", nwc: "failed", cfi: "healthy", bs: "failed" },
          summaryMetric: { label: "Balance check (A − L − E)", value: "+$14.0M out of balance" },
          explanation: "AR grew $14M on the Balance Sheet as revenue booked, but CFS omitted the -$14M cash outflow, overstating ending cash by $14M."
        },
        {
          id: "orphan-da",
          label: "D&A added to CFS but not PP&E",
          nodeStates: { is: "healthy", noncash: "degraded", nwc: "healthy", cfi: "failed", bs: "failed" },
          summaryMetric: { label: "Balance check (A − L − E)", value: "+$10.0M out of balance" },
          explanation: "Cash rose by the $10M non-cash add-back without reducing net PP&E by $10M, inflating both Total Assets and implied ROIC."
        }
      ]
    }
  },
  {
    slug: "accrual-vs-cash-accounting",
    term: "Accrual vs. cash-basis accounting",
    aka: ["ASC 606 accrual accounting", "revenue recognition timing", "matching principle", "cash vs GAAP earnings"],
    domain: "financial-analysis-investing",
    short: "Accrual records revenue when earned and expenses when incurred. Cash basis generally uses receipts and payments.",
    definition: "Accrual accounting records revenue when performance obligations are satisfied and matches expenses to the period that generated them, regardless of when cash changes hands. Cash-basis accounting generally records income when actually or constructively received and expenses when paid. This can distort profitability when prepayments, receivables or vendor invoices cross period boundaries. Practitioners analyze accrual earnings alongside operating cash flow because widening gaps between the two often signal aggressive revenue recognition or deteriorating collections.",
    voiceLineage: {
      primaryVoice: "Warren Buffett · Owner Earnings & Accounting",
      voiceId: "damodaran-buffett",
      traditionNote: "Draws on long-term owner-earnings analysis, which treats accrual GAAP accounting as the essential starting language while auditing cash conversion to test earnings quality."
    },
    typicalValues: [
      "US GAAP and IFRS use accrual accounting. ASC 606 and IFRS 15 cover revenue from customer contracts.",
      "Cash conversion ratio (`Operating Cash Flow / Net Income`) persistently below `0.75x` warrants an accrual-quality audit.",
      "Sloan's measure is `Operating Accruals / Average Total Assets`, with accruals often approximated as `Net Income - Operating Cash Flow`. Higher accruals can signal less persistent earnings."
    ],
    implementationNotes: [
      "Separate billing invoices, bank cash receipts, and ratable revenue recognition schedules into distinct ledger tables.",
      "Match direct delivery costs and capitalized sales commissions (ASC 340-40) to the service period rather than the invoice date.",
      "Reconcile Net Income to Operating Cash Flow every month and explain any receivable or accrued-expense divergence.",
      "Store monetary columns in exact numeric minor units and preserve immutable journal entries for auditability."
    ],
    antiPatterns: [
      "Recognizing a full 12-month prepaid annual contract as revenue in the month the wire clears.",
      "Using bank-balance change as monthly profit when vendor bills are delayed or customers prepay upfront.",
      "Ignoring rising Days Sales Outstanding while celebrating rapid accrual revenue growth.",
      "Mixing cash-basis marketing spend with accrual revenue in cohort margin tables without period alignment."
    ],
    triggerPhrases: [
      "accrual vs cash basis",
      "booked annual contract all in month one",
      "profitable on P&L but running out of cash",
      "ASC 606 revenue recognition timing",
      "earnings quality vs operating cash flow",
      "why cash flow differs from net income"
    ],
    companionTerms: ["three-statement-financial-linkage", "deferred-revenue-billings-arr", "ebitda-vs-free-cash-flow"],
    relatedTerms: ["bookings-billings-recognized-revenue", "working-capital-cash-conversion-cycle", "double-entry-ledger-immutability", "floating-point-vs-numeric-money", "burn-rate"],
    promptRule: "Keep accrual recognition (ASC 606) strictly separate from cash collection dates and monitor Operating Cash Flow to Net Income conversion every close.",
    promptAvoid: "recognizing annual upfront cash receipts as single-month revenue or equating bank cash movement with GAAP operating profit.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "A $120k annual contract paid upfront in January. Cash basis creates an artificial Q1 profit spike and Q2-Q4 losses; accrual basis matches revenue ratably to delivery.",
      leftTable: {
        name: "contract_events",
        columns: ["quarter", "cash_collected", "months_served", "hosting_cost"],
        rows: [
          ["Q1", 120000, 3, 9000],
          ["Q2", 0, 3, 9000],
          ["Q3", 0, 3, 9000],
          ["Q4", 0, 3, 9000]
        ]
      },
      modes: [
        {
          id: "cash-basis",
          label: "Cash-basis recognition (distorted)",
          sqlSnippet: "SELECT quarter, cash_collected AS revenue,\n  cash_collected - hosting_cost AS gross_profit,\n  1.0 * (cash_collected - hosting_cost) / NULLIF(cash_collected, 0) AS gross_margin\nFROM contract_events;",
          outputColumns: ["quarter", "revenue", "gross_profit", "gross_margin"],
          outputRows: [
            ["Q1", "$120,000", "$111,000", "92.5%"],
            ["Q2", "$0", "-$9,000", "N/A"],
            ["Q3", "$0", "-$9,000", "N/A"],
            ["Q4", "$0", "-$9,000", "N/A"]
          ],
          status: "error",
          metricReadout: { label: "Q1 vs Q2 Gross Profit", value: "+$111k to -$9k", delta: "Artificial cliff" },
          highlightRows: [0, 1]
        },
        {
          id: "accrual-asc606",
          label: "Accrual ASC 606 + Deferred Rev",
          sqlSnippet: "SELECT quarter, (120000 / 12) * months_served AS revenue,\n  ((120000 / 12) * months_served) - hosting_cost AS gross_profit,\n  120000 - SUM((120000 / 12) * months_served) OVER (ORDER BY quarter) AS def_rev\nFROM contract_events;",
          outputColumns: ["quarter", "revenue", "gross_profit", "def_rev"],
          outputRows: [
            ["Q1", "$30,000", "$21,000", "$90,000"],
            ["Q2", "$30,000", "$21,000", "$60,000"],
            ["Q3", "$30,000", "$21,000", "$30,000"],
            ["Q4", "$30,000", "$21,000", "$0"]
          ],
          status: "ok",
          metricReadout: { label: "Quarterly Gross Margin", value: "70.0% steady", delta: "Matched to delivery" },
          highlightRows: [0, 3]
        }
      ]
    }
  },
  {
    slug: "working-capital-cash-conversion-cycle",
    term: "Working capital & cash conversion cycle",
    aka: ["net working capital", "NWC", "cash conversion cycle", "CCC", "DSO DIO DPO"],
    domain: "financial-analysis-investing",
    short: "Measures the days between paying suppliers for inventory and collecting cash from customers.",
    definition: "Net Working Capital (operating current assets minus operating current liabilities, excluding cash and debt) tracks the short-term cash tied up to run day-to-day operations. The Cash Conversion Cycle expresses this velocity in days as `DIO + DSO - DPO`, measuring the gap between paying suppliers for inventory and collecting cash from customers. Businesses with negative CCC collect from customers before paying suppliers, funding growth with float, whereas high positive CCC businesses can grow themselves into a liquidity crisis even while reporting GAAP profits.",
    voiceLineage: {
      primaryVoice: "Michael Mauboussin · Capital Efficiency",
      voiceId: "damodaran-buffett",
      traditionNote: "Reflects capital-efficiency analysis that treats working capital intensity as a primary determinant of free cash flow conversion and ROIC."
    },
    typicalValues: [
      "`CCC = DIO + DSO - DPO`, where `DIO = (Avg Inv / COGS) * 365`, `DSO = (Avg AR / Credit Sales) * 365`, `DPO = (Avg AP / COGS) * 365`.",
      "Prepaid SaaS & top direct retailers achieve negative CCC (`-30` to `-10` days); B2B hardware/wholesale often runs `+45` to `+110` days.",
      "Adding `10` days of DSO on `$100M` annual credit sales ties up roughly `$2.7M` in receivables."
    ],
    implementationNotes: [
      "Exclude cash, marketable securities, and short-term debt from Net Working Capital so financing items do not pollute operating cash flow.",
      "Compute DIO and DPO against COGS (not revenue) and DSO against credit revenue to avoid denominator distortion.",
      "Track NWC as a percentage of trailing twelve-month revenue and model the seasonal peak in working-capital needs for revolver sizing.",
      "Separate deferred revenue explicitly in subscription models so upfront annual billings show their working-capital float benefit."
    ],
    antiPatterns: [
      "Including cash and short-term debt inside Net Working Capital when computing Free Cash Flow.",
      "Dividing Accounts Payable or Inventory by Revenue instead of COGS when calculating DPO and DIO.",
      "Assuming a growing physical-goods brand will convert 100% of EBITDA to cash without funding inventory and receivable expansion.",
      "Stretching supplier DPO beyond contract terms to manufacture one-time quarter-end cash flow."
    ],
    triggerPhrases: [
      "cash conversion cycle",
      "working capital eating cash",
      "DSO DIO DPO formula",
      "negative working capital business",
      "profitable company running out of cash while growing",
      "net working capital peg"
    ],
    companionTerms: ["three-statement-financial-linkage", "ebitda-vs-free-cash-flow", "roic-vs-wacc-value-creation"],
    relatedTerms: ["inventory-turnover-vs-dio", "gmroi-inventory-productivity", "deferred-revenue-billings-arr", "accrual-vs-cash-accounting"],
    promptRule: "Define Net Working Capital strictly on non-cash operating items, compute DIO/DPO over COGS and DSO over credit sales, and stress-test cash flow for working-capital growth drag.",
    promptAvoid: "including cash or short-term debt in NWC or forecasting rapid inventory-heavy growth with zero working-capital cash outflow.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Cash tied up across DSO and DIO profiles at 30 or 60 days DPO. This example assumes annual credit sales and COGS of $100M each and uses COGS for payables.",
      rowLabels: ["DIO 0d (Software)", "DIO 45d (DTC Retail)", "DIO 90d (Wholesale)"],
      colLabels: ["DSO 0d (Prepaid)", "DSO 30d (Net-30)", "DSO 60d (Enterprise)"],
      colorScale: "diverging",
      modes: [
        {
          id: "dpo-30",
          label: "Supplier Terms: DPO 30d",
          summaryReadout: { label: "Worst-case cash lockup", value: "$32.9M (120d CCC)" },
          cells: [
            [
              { value: -30, display: "-30d", detail: "Negative CCC: 30 days of payables provide $8.2M of float on $100M COGS.", state: "active" },
              { value: 0, display: "0d", detail: "Neutral working capital: receivables offset by 30-day payables." },
              { value: 30, display: "+30d", detail: "Enterprise AR ties up $16.4M. Supplier payables offset $8.2M." }
            ],
            [
              { value: 15, display: "+15d", detail: "Suppliers finance 30 of 45 inventory days, leaving $4.1M tied up." },
              { value: 45, display: "+45d", detail: "Ties up $12.3M cash; rapid growth requires revolver or equity funding." },
              { value: 75, display: "+75d", detail: "Ties up $20.5M cash; heavy working capital drag.", state: "warn" }
            ],
            [
              { value: 60, display: "+60d", detail: "Ties up $16.4M cash; slow inventory turnover dominates." },
              { value: 90, display: "+90d", detail: "Ties up $24.7M cash; high liquidity risk on 40%+ growth.", state: "warn" },
              { value: 120, display: "+120d", detail: "Ties up $32.9M cash; growth can bankrupt an EBITDA-positive firm.", state: "warn" }
            ]
          ]
        },
        {
          id: "dpo-60",
          label: "Negotiated Terms: DPO 60d",
          summaryReadout: { label: "Cash freed vs DPO 30d", value: "+$8.2M per $100M COGS" },
          cells: [
            [
              { value: -60, display: "-60d", detail: "Strong negative CCC: 60 days of payables provide $16.4M of float.", state: "active" },
              { value: -30, display: "-30d", detail: "Negative CCC: $8.2M float funds operations.", state: "active" },
              { value: 0, display: "0d", detail: "Neutral cycle: 60-day vendor payables match enterprise collections." }
            ],
            [
              { value: -15, display: "-15d", detail: "Negative CCC retail model: $4.1M cash float.", state: "active" },
              { value: 15, display: "+15d", detail: "Modest $4.1M lockup; self-fundable from operating profit." },
              { value: 45, display: "+45d", detail: "Ties up $12.3M cash; 30 days lighter than standard terms." }
            ],
            [
              { value: 30, display: "+30d", detail: "Ties up $8.2M cash; inventory buffer partially supplier-financed." },
              { value: 60, display: "+60d", detail: "Ties up $16.4M cash; still needs working-capital credit line." },
              { value: 90, display: "+90d", detail: "Ties up $24.7M cash; heavy capital lockup persists.", state: "warn" }
            ]
          ]
        }
      ]
    }
  },
  {
    slug: "ebitda-vs-free-cash-flow",
    term: "EBITDA vs. free cash flow (FCFF & FCFE)",
    aka: ["unlevered free cash flow", "FCFF vs FCFE", "owner earnings", "EBITDA cash conversion"],
    domain: "financial-analysis-investing",
    short: "EBITDA omits taxes, working capital, and CapEx; Free Cash Flow measures actual distributable cash left over.",
    definition: "EBITDA approximates pre-tax, pre-reinvestment operating proxy profit, but it ignores cash taxes, working capital absorption, and the capital expenditures required to keep assets productive. Unlevered Free Cash Flow (FCFF) equals `EBIT(1 - t) + D&A - CapEx - ΔNWC`, representing cash available to all debt and equity holders before financing, while Levered Free Cash Flow (FCFE) subtracts after-tax interest and net debt repayments to show cash available strictly to equity owners. Confusing EBITDA with cash flow systematically overvalues capital-intensive, high-tax, or working-capital-heavy businesses.",
    voiceLineage: {
      primaryVoice: "Aswath Damodaran · Cash Flow Valuation",
      secondaryVoice: "Warren Buffett · Owner Earnings",
      voiceId: "damodaran-buffett",
      traditionNote: "Combines intrinsic valuation discipline with owner-earnings skepticism toward EBITDA, treating reinvestment and taxes as real economic outflows."
    },
    typicalValues: [
      "Unlevered FCF (`FCFF`): `EBIT * (1 - Tax Rate) + D&A - CapEx - ΔNWC` (matches Enterprise Value and WACC).",
      "Levered FCF (`FCFE`): `Operating Cash Flow - CapEx + Debt Issued - Principal Repaid` when operating cash flow includes interest paid (matches Equity Value and Cost of Equity).",
      "Healthy asset-light software converts `65%–85%` of EBITDA to FCF; telecom, airlines, and logistics often convert `< 30%`."
    ],
    implementationNotes: [
      "Always pair FCFF with Enterprise Value and WACC, and pair FCFE with Equity Value and Cost of Equity — never cross-match cash flow and discount rate.",
      "Subtract stock-based compensation or model explicit share-count dilution so FCF per share reflects true economic ownership.",
      "Split CapEx into maintenance CapEx (required to sustain current revenue) and growth CapEx when assessing steady-state owner earnings.",
      "Report FCF conversion (`FCF / EBITDA`) alongside EBITDA margin in every board and investor deck."
    ],
    antiPatterns: [
      "Quoting EV/EBITDA multiples across capital-intensive and capital-light businesses as if a dollar of EBITDA carries equal cash.",
      "Discounting Levered Free Cash Flow at WACC or Unlevered Free Cash Flow at Cost of Equity.",
      "Celebrating rising FCF driven solely by deferred maintenance CapEx or one-time accounts payable stretching.",
      "Treating Operating Cash Flow as Free Cash Flow by omitting capitalized software development and equipment CapEx."
    ],
    triggerPhrases: [
      "EBITDA vs free cash flow",
      "FCFF vs FCFE formula",
      "why EBITDA is not cash flow",
      "owner earnings calculation",
      "EBITDA to FCF conversion",
      "unlevered vs levered free cash flow"
    ],
    companionTerms: ["three-statement-financial-linkage", "adjusted-ebitda-addback-scrutiny", "dcf-wacc-terminal-value-sensitivity"],
    relatedTerms: ["working-capital-cash-conversion-cycle", "capex-vs-opex-capitalization", "enterprise-value-vs-equity-value", "roic-vs-wacc-value-creation"],
    promptRule: "Bridge EBITDA explicitly through cash taxes, working capital, and maintenance plus growth CapEx to FCFF or FCFE, matching cash-flow basis to the valuation denominator.",
    promptAvoid: "treating EBITDA as spendable cash flow or mismatching FCFF with Cost of Equity / FCFE with WACC.",
    demoConfig: {
      archetype: "funnel-flow-sankey",
      caption: "Both companies report $100M of EBITDA, yet asset-light software converts $68M into Free Cash Flow while capital-intensive telecom converts just $18M.",
      modes: [
        {
          id: "asset-light-saas",
          label: "Asset-Light Software ($100M EBITDA)",
          headlineMetric: { label: "FCF / EBITDA Conversion", value: "68%" },
          steps: [
            { label: "Reported EBITDA", count: 100, pctOfStart: 100 },
            { label: "After Cash Taxes (-$18M)", count: 82, pctOfStart: 82, dropoffNote: "21% effective tax on EBIT" },
            { label: "After Working Capital (-$6M)", count: 76, pctOfStart: 76, dropoffNote: "Low NWC drag with annual prepay" },
            { label: "Unlevered FCF after CapEx (-$8M)", count: 68, pctOfStart: 68, dropoffNote: "8% of EBITDA in equipment & cap software" }
          ]
        },
        {
          id: "capital-intensive-telecom",
          label: "Capital-Intensive Telecom ($100M EBITDA)",
          headlineMetric: { label: "FCF / EBITDA Conversion", value: "18%" },
          steps: [
            { label: "Reported EBITDA", count: 100, pctOfStart: 100 },
            { label: "After Cash Taxes (-$12M)", count: 88, pctOfStart: 88, dropoffNote: "High depreciation shields part of tax" },
            { label: "After Working Capital (-$10M)", count: 78, pctOfStart: 78, dropoffNote: "Handset financing & receivables lockup" },
            { label: "Unlevered FCF after CapEx (-$60M)", count: 18, pctOfStart: 18, dropoffNote: "Heavy recurring fiber & spectrum CapEx" }
          ]
        }
      ]
    }
  },
  {
    slug: "adjusted-ebitda-addback-scrutiny",
    term: "Adjusted EBITDA",
    aka: ["pro forma EBITDA", "EBITDA add-backs", "community-adjusted EBITDA", "quality of earnings QoE"],
    domain: "financial-analysis-investing",
    short: "Auditing management EBITDA adjustments to separate genuine one-time items from recurring operating costs.",
    definition: "Adjusted EBITDA starts with GAAP operating income plus depreciation and amortization, then adds back management-selected charges claimed to be non-recurring or non-cash. While isolated items like a one-time facility fire or completed legal settlement can clarify baseline run-rate profitability, aggressive decks routinely add back recurring stock-based compensation, annual restructuring, customer acquisition spend, or unverified run-rate synergies. Quality of Earnings (QoE) diligence tests every add-back against persistence across multi-year history and cash reality.",
    voiceLineage: {
      primaryVoice: "Aswath Damodaran · Earnings Quality & Valuation",
      secondaryVoice: "Howard Marks · Credit Diligence",
      voiceId: "damodaran-buffett",
      traditionNote: "Combines valuation discipline with credit-underwriting skepticism, treating recurring adjustments as real economic expenses regardless of management labels."
    },
    typicalValues: [
      "Add-backs exceeding `15%–25%` of reported Adjusted EBITDA are a primary red flag in M&A Quality of Earnings reviews.",
      "Stock-based compensation (SBC) is a real economic expense via share dilution — treat it as an expense in valuation or deduct dilution explicitly.",
      "Synergy add-backs in LBO debt marketing are typically haircut by `50%–100%` by conservative credit committees."
    ],
    implementationNotes: [
      "Require a line-by-line GAAP-to-Adjusted-EBITDA reconciliation table spanning at least 3 historical years to expose repeating one-time charges.",
      "Reject add-backs for expenses that appeared in two or more of the past four years (serial restructuring, perpetual M&A integration, annual rebrands).",
      "Present Adjusted EBITDA alongside GAAP Operating Income and FCF less SBC so dilution and cash costs stay visible.",
      "Cap pro forma cost-saving adjustments strictly to executed actions with signed contracts, never unexecuted headcount plans."
    ],
    antiPatterns: [
      "Adding back stock-based compensation to EBITDA while simultaneously ignoring share count growth in per-share valuation.",
      "Labeling annual store closures, recurring severance, or ongoing software migration costs as one-time charges every year.",
      "Capitalizing or adding back sales and marketing costs to manufacture positive unit profitability.",
      "Underwriting debt leverage (`Debt / Adjusted EBITDA`) on pro forma synergies that have not yet been realized."
    ],
    triggerPhrases: [
      "adjusted EBITDA add-backs",
      "is stock based compensation a real expense",
      "quality of earnings review",
      "recurring restructuring charges",
      "community adjusted EBITDA red flags",
      "pro forma run rate EBITDA"
    ],
    companionTerms: ["ebitda-vs-free-cash-flow", "capex-vs-opex-capitalization", "trading-comps-precedent-multiples"],
    relatedTerms: ["three-statement-financial-linkage", "accrual-vs-cash-accounting", "goodhart-surrogate-metric-drift", "margin-of-safety-intrinsic-value"],
    promptRule: "Audit every Adjusted EBITDA add-back across multi-year history, keep SBC and recurring operating expenses inside costs, and reconcile back to GAAP EBIT and Free Cash Flow.",
    promptAvoid: "accepting recurring restructuring, stock-based compensation, or unexecuted synergy projections as legitimate EBITDA add-backs.",
    demoConfig: {
      archetype: "eval-rubric-grader",
      caption: "Quality of Earnings audit across two proposed add-back schedules. Strict QoE mode rejects recurring SBC, annual restructuring, and unexecuted synergies.",
      strictModeToggleLabel: "Enforce strict Quality of Earnings (QoE) discipline",
      cases: [
        {
          id: "aggressive-sponsor-deck",
          prompt: "Audit a $42M Adjusted EBITDA deck claiming $18M of add-backs over $24M GAAP EBITDA.",
          outputExcerpt: "Add-backs: +$7M annual SBC, +$5M 3rd straight year of restructuring, +$4M projected vendor synergies, +$2M one-time hurricane warehouse loss.",
          rubricChecks: [
            { criterion: "One-time uninsured hurricane warehouse loss ($2M) is genuinely non-recurring", humanPass: true, judgePass: true },
            { criterion: "Exclude recurring annual SBC ($7M) from non-operating add-backs", humanPass: false, judgePass: true, failureMode: "SBC is ongoing employee pay that dilutes owners" },
            { criterion: "Reject restructuring ($5M) that occurred in 3 consecutive fiscal years", humanPass: false, judgePass: true, failureMode: "Serial restructuring is a recurring operating cost" },
            { criterion: "Disallow unexecuted future vendor synergies ($4M) in LTM baseline", humanPass: false, judgePass: true, failureMode: "Projected savings are not historical cash earnings" }
          ]
        },
        {
          id: "clean-qoe-bridge",
          prompt: "Audit a $28M Adjusted EBITDA schedule with $3M of documented adjustments over $25M GAAP EBITDA.",
          outputExcerpt: "Add-backs: +$2.1M one-time settled patent litigation (closed), +$0.9M founder personal aircraft removed post-close. SBC expensed in full.",
          rubricChecks: [
            { criterion: "Settled patent litigation ($2.1M) verified via court docket and non-repeating", humanPass: true, judgePass: true },
            { criterion: "Discontinued owner perk ($0.9M) documented with lease termination notice", humanPass: true, judgePass: true },
            { criterion: "Stock-based compensation remains expensed inside Adjusted EBITDA", humanPass: true, judgePass: true }
          ]
        }
      ]
    }
  },
  {
    slug: "gross-contribution-operating-margin",
    term: "Gross, contribution & operating margin ladder",
    aka: ["margin waterfall", "operating leverage", "contribution margin vs gross margin", "EBIT margin ladder"],
    domain: "financial-analysis-investing",
    short: "Separates direct COGS, variable fulfillment and acquisition costs, and fixed overhead to measure true operating leverage.",
    definition: "The P&L margin ladder isolates economics at three distinct layers: Gross Margin subtracts Cost of Goods Sold (hosting, manufacturing, direct support) from Net Revenue; Contribution Margin further deducts all variable selling, payment processing, shipping, and fulfillment costs that scale per order or customer; and Operating Margin (EBIT) subtracts fixed R&D, G&A, and brand overhead. Reading all three layers together reveals whether a business has strong unit economics waiting for fixed-cost scale or broken variable economics that lose more money as volume grows.",
    voiceLineage: {
      primaryVoice: "Warren Buffett · Business Economics",
      secondaryVoice: "Michael Mauboussin · Operating Leverage",
      voiceId: "damodaran-buffett",
      traditionNote: "Grounds P&L analysis in unit-level durability and fixed-vs-variable cost structure rather than headline top-line growth."
    },
    typicalValues: [
      "Software/SaaS benchmarks: Gross Margin `75%–85%`, Operating Margin `20%–35%` at scale.",
      "Commerce/Consumer benchmarks: Gross Margin `50%–65%`, Contribution Margin (pre-marketing) `35%–48%`, Operating Margin `10%–18%`.",
      "Degree of Operating Leverage (`%ΔEBIT / %ΔRevenue`) equals total contribution divided by EBIT under linear costs and falls as sales rise above break-even."
    ],
    implementationNotes: [
      "Define COGS consistently (include cloud hosting, third-party LLM/API inference tokens, and customer support tied to delivery); deduct payment gateway fees once, at the contribution layer.",
      "Classify variable fulfillment, shipping, and performance marketing explicitly between Gross Profit and Contribution Margin.",
      "Track incremental operating margin (`ΔEBIT / ΔRevenue`) quarter over quarter to verify real operating leverage.",
      "Ensure AI-powered products include GPU/inference variable cost inside COGS rather than burying it in R&D."
    ],
    antiPatterns: [
      "Burying production cloud hosting, LLM token fees, or fulfillment labor inside R&D/OpEx to inflate Gross Margin.",
      "Treating high Gross Margin as proof of healthy economics when variable shipping, returns, and paid acquisition wipe out Contribution Margin.",
      "Forecasting constant Operating Margin during a revenue downturn despite high fixed overhead (ignoring negative operating leverage).",
      "Benchmarking marketplace GMV-based margins against net-revenue SaaS margins without normalizing the denominator."
    ],
    triggerPhrases: [
      "gross margin vs contribution margin",
      "operating leverage P&L",
      "where should cloud hosting go COGS or R&D",
      "AI inference cost gross margin",
      "margin ladder waterfall",
      "losing more money as volume grows"
    ],
    companionTerms: ["unit-economics-burn-multiple", "ebitda-vs-free-cash-flow", "rule-of-40-saas-magic-number"],
    relatedTerms: ["contribution-margin-unit-econ", "gross-to-net-revenue-waterfall", "gmv-vs-net-revenue-take-rate", "cloud-finops-egress-unit-economics"],
    promptRule: "Classify all direct delivery and usage costs (hosting, inference, support, fulfillment) into COGS and variable layers before evaluating fixed-cost operating leverage.",
    promptAvoid: "hiding production hosting or variable fulfillment costs in R&D/OpEx to report artificially inflated gross margins.",
    demoConfig: {
      archetype: "funnel-flow-sankey",
      caption: "Margin ladder from $100M Net Revenue to EBIT across two models: high-fixed-cost SaaS shows strong variable pull-through, whereas variable-heavy fulfillment compresses early.",
      modes: [
        {
          id: "high-fixed-saas",
          label: "SaaS (High Fixed Leverage)",
          headlineMetric: { label: "Operating Margin (EBIT)", value: "24%" },
          steps: [
            { label: "Net Revenue", count: 100, pctOfStart: 100 },
            { label: "Gross Profit (80% GM)", count: 80, pctOfStart: 80, dropoffNote: "Cloud hosting, inference & direct support (-$20M)" },
            { label: "Contribution Margin (68% CM)", count: 68, pctOfStart: 68, dropoffNote: "Variable commissions & payment fees (-$12M)" },
            { label: "Operating Income / EBIT (24%)", count: 24, pctOfStart: 24, dropoffNote: "Fixed R&D and G&A overhead (-$44M)" }
          ]
        },
        {
          id: "variable-heavy-commerce",
          label: "Commerce (High Variable Cost)",
          headlineMetric: { label: "Operating Margin (EBIT)", value: "10%" },
          steps: [
            { label: "Net Revenue", count: 100, pctOfStart: 100 },
            { label: "Gross Profit (56% GM)", count: 56, pctOfStart: 56, dropoffNote: "Landed product COGS & freight (-$44M)" },
            { label: "Contribution Margin (28% CM)", count: 28, pctOfStart: 28, dropoffNote: "Pick/pack, parcel shipping, returns & paid ads (-$28M)" },
            { label: "Operating Income / EBIT (10%)", count: 10, pctOfStart: 10, dropoffNote: "Fixed corporate & tech overhead (-$18M)" }
          ]
        }
      ]
    }
  },
  {
    slug: "deferred-revenue-billings-arr",
    term: "Deferred revenue, billings & ARR reconciliation",
    aka: ["calculated billings", "remaining performance obligations RPO", "unearned revenue", "ARR to GAAP bridge"],
    domain: "financial-analysis-investing",
    short: "Reconciles bookings, calculated billings, deferred revenue, and GAAP revenue so subscription demand never double-counts.",
    definition: "In subscription businesses, four distinct financial measures move on different timelines: Bookings record signed contract value, Calculated Billings estimate invoicing using GAAP Revenue plus the change in Deferred Revenue (`Revenue + ΔDeferred Revenue`), Deferred Revenue sits as a Balance Sheet liability for amounts billed or collected ahead of service delivery, and ARR captures annualized recurring contract run-rate at a point in time. Tracking Remaining Performance Obligations (RPO) alongside calculated billings prevents misreading billing-duration shifts (like moving from annual to multi-year prepay) as genuine demand acceleration.",
    voiceLineage: {
      primaryVoice: "Michael Mauboussin · SaaS Financial Accounting",
      voiceId: "damodaran-buffett",
      traditionNote: "Applies institutional SaaS accounting analysis to separate cash-collection timing shifts from true recurring demand growth."
    },
    typicalValues: [
      "Simple proxy: `Calculated Billings = GAAP Revenue + (Ending Deferred Revenue - Beginning Deferred Revenue)`.",
      "`Total RPO = Deferred Revenue (billed) + Unbilled Backlog (contracted but not yet invoiced)`.",
      "Current RPO (`cRPO`, next 12 months) is the cleanest leading indicator of near-term GAAP subscription revenue."
    ],
    implementationNotes: [
      "Maintain an explicit contract-level waterfall tying Beginning ARR + New + Expansion - Contraction - Churn = Ending ARR, reconciled to GAAP subscription revenue.",
      "Strip out one-time implementation services, hardware, and pass-through fees before quoting recurring ARR.",
      "Report cRPO and average contract billing duration alongside Calculated Billings so prepay pull-forwards are transparent.",
      "Reconcile the proxy to invoices each close. Subtract increases in unbilled receivables (revenue earned but not yet invoiced) and strip out acquisition and FX effects."
    ],
    antiPatterns: [
      "Adding one-time professional services or volatile usage spikes into contracted ARR.",
      "Treating a spike in Calculated Billings caused by switching customers to 2-year upfront invoicing as organic growth.",
      "Reporting ARR × 1/12 as GAAP monthly revenue without accounting for mid-month start dates, discounts, and free ramp periods.",
      "Counting unbilled multi-year bookings as Deferred Revenue on the Balance Sheet before invoicing or payment."
    ],
    triggerPhrases: [
      "calculated billings formula",
      "reconcile ARR to GAAP revenue",
      "deferred revenue waterfall",
      "RPO vs deferred revenue",
      "bookings vs billings vs revenue",
      "annual prepay distorted billings growth"
    ],
    companionTerms: ["accrual-vs-cash-accounting", "three-statement-financial-linkage", "rule-of-40-saas-magic-number"],
    relatedTerms: ["bookings-billings-recognized-revenue", "grr-vs-nrr-decomposition", "expansion-contraction-mrr", "working-capital-cash-conversion-cycle"],
    promptRule: "Reconcile Bookings, the Calculated Billings proxy (`Revenue + ΔDeferred Revenue`), cRPO, and ARR in one bridge and disclose billing-duration changes.",
    promptAvoid: "mixing one-time services into ARR or treating multi-year upfront billing pull-forwards as accelerating recurring demand.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Both queries estimate billings from revenue and deferred revenue. The second adds cRPO, which grows steadily while an assumed switch to multi-year prepay makes billings spike and fall.",
      leftTable: {
        name: "quarterly_saas_ledger",
        columns: ["quarter", "gaap_rev_m", "beg_def_rev_m", "end_def_rev_m", "c_rpo_m"],
        rows: [
          ["Q1", 20, 40, 44, 88],
          ["Q2", 22, 44, 58, 94],
          ["Q3", 24, 58, 60, 100]
        ]
      },
      modes: [
        {
          id: "billings-only",
          label: "Calculated Billings alone (duration noise)",
          sqlSnippet: "SELECT quarter, gaap_rev_m,\n  gaap_rev_m + (end_def_rev_m - beg_def_rev_m) AS calc_billings_m\nFROM quarterly_saas_ledger;",
          outputColumns: ["quarter", "gaap_rev_m", "calc_billings_m"],
          outputRows: [
            ["Q1", "$20M", "$24M"],
            ["Q2", "$22M", "$36M"],
            ["Q3", "$24M", "$26M"]
          ],
          status: "warn",
          metricReadout: { label: "Q1 to Q3 Calculated Billings Swing", value: "+50% then -28%", delta: "2-yr prepay distortion" },
          highlightRows: [1, 2]
        },
        {
          id: "full-rpo-bridge",
          label: "Billings Proxy with ΔDeferred Rev & cRPO",
          sqlSnippet: "SELECT quarter, gaap_rev_m,\n  end_def_rev_m - beg_def_rev_m AS delta_def_rev_m,\n  gaap_rev_m + (end_def_rev_m - beg_def_rev_m) AS billings_m,\n  c_rpo_m\nFROM quarterly_saas_ledger;",
          outputColumns: ["quarter", "gaap_rev_m", "delta_def_rev_m", "billings_m", "c_rpo_m"],
          outputRows: [
            ["Q1", "$20M", "+$4M", "$24M", "$88M"],
            ["Q2", "$22M", "+$14M", "$36M", "$94M"],
            ["Q3", "$24M", "+$2M", "$26M", "$100M"]
          ],
          status: "ok",
          metricReadout: { label: "cRPO Quarterly Trend", value: "$88M, then $94M, then $100M", delta: "+6.8% then +6.4% QoQ" },
          highlightRows: [0, 1, 2]
        }
      ]
    }
  },
  {
    slug: "unit-economics-burn-multiple",
    term: "Burn multiple & capital efficiency",
    aka: ["net burn multiple", "hype ratio", "capital efficiency ratio", "David Sacks burn multiple"],
    domain: "financial-analysis-investing",
    short: "Net Burn divided by Net New ARR measures how many dollars of cash a startup burns to generate one dollar of new ARR.",
    definition: "The Burn Multiple (`Net Burn / Net New ARR`) is an all-in capital-efficiency gauge that captures R&D, G&A, churn, and sales-and-marketing spend in a single denominator-anchored ratio. Unlike narrower CAC payback metrics that isolate only go-to-market spend, Burn Multiple rises immediately if engineering headcount outpaces product-market fit or if gross churn erodes Net New ARR. Investors calibrate acceptable Burn Multiples by stage, expecting efficiency to tighten steadily toward `1.0x` or below as a company scales past `$25M` ARR.",
    voiceLineage: {
      primaryVoice: "Michael Mauboussin · Capital Efficiency",
      secondaryVoice: "Brad Feld · Venture Operating Metrics",
      voiceId: "damodaran-buffett",
      traditionNote: "Bridges corporate capital-allocation discipline with venture CFO benchmarking, judging growth strictly against the cash consumed to create it."
    },
    typicalValues: [
      "Burn Multiple tiers: `< 1.0x` amazing, `1.0x–1.5x` great, `1.5x–2.0x` good, `2.0x–3.0x` suspect, `> 3.0x` danger zone.",
      "Seed / pre-PMF startups often run `2.5x–4.0x` while building initial product; Series B+ targets `<= 1.5x`.",
      "Trailing 2–4 quarter smoothing prevents one-off annual vendor prepays or enterprise deal slippage from distorting the ratio."
    ],
    implementationNotes: [
      "Compute Net Burn on true operating cash burn (exclude equity/debt financing proceeds and one-time equipment security deposits).",
      "Use Net New ARR (`New + Expansion - Contraction - Churn`) in the denominator — never Gross New ARR.",
      "Track Burn Multiple on a trailing 4-quarter basis alongside quarterly readings to smooth seasonal renewal and commission lumpiness.",
      "Pair Burn Multiple with Gross Margin and Runway Months so low-margin services revenue does not disguise weak SaaS economics."
    ],
    antiPatterns: [
      "Dividing Net Burn by Gross New ARR while ignoring churn, making a leaky bucket look capital-efficient.",
      "Using GAAP Net Loss instead of actual cash Net Burn when annual upfront prepays or CapEx create a large gap.",
      "Benchmarking a `$2M` ARR seed company against a `$50M` ARR Series C threshold without stage adjustment.",
      "Slashing R&D to hit a one-quarter Burn Multiple target while eroding retention and future product velocity."
    ],
    triggerPhrases: [
      "burn multiple formula",
      "how much cash burn per dollar of ARR",
      "startup capital efficiency benchmark",
      "net burn divided by net new ARR",
      "runway vs growth efficiency",
      "Series B burn multiple target"
    ],
    companionTerms: ["rule-of-40-saas-magic-number", "gross-contribution-operating-margin", "ebitda-vs-free-cash-flow"],
    relatedTerms: ["ltv-to-cac-ratio-payback", "first-order-profitability-vs-payback", "grr-vs-nrr-decomposition", "deferred-revenue-billings-arr", "burn-rate"],
    promptRule: "Compute Burn Multiple as trailing operating Net Burn divided by Net New ARR (net of churn), paired with gross margin and runway.",
    promptAvoid: "substituting Gross New ARR in the denominator or evaluating a single lumpy quarter without trailing smoothing.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Net Burn Multiple (`Net Burn / Net New ARR`) across quarterly burn and ARR addition tiers, comparing clean 95% GRR vs leaky 80% GRR.",
      rowLabels: ["$3M Quarterly Burn", "$6M Quarterly Burn", "$12M Quarterly Burn"],
      colLabels: ["$2M Gross New ARR", "$4M Gross New ARR", "$8M Gross New ARR"],
      colorScale: "diverging",
      modes: [
        {
          id: "healthy-retention",
          label: "Low Churn ($0.5M Quarterly Churn)",
          summaryReadout: { label: "Efficient cells (<= 1.5x)", value: "5 of 9 scenarios" },
          cells: [
            [
              { value: 2.0, display: "2.0x", detail: "$3M burn / $1.5M Net New ARR — acceptable early-stage efficiency." },
              { value: 0.86, display: "0.86x", detail: "$3M burn / $3.5M Net New ARR — elite capital efficiency.", state: "active" },
              { value: 0.4, display: "0.40x", detail: "$3M burn / $7.5M Net New ARR — exceptional hyper-efficiency.", state: "active" }
            ],
            [
              { value: 4.0, display: "4.0x", detail: "$6M burn / $1.5M Net New ARR — severe over-burning.", state: "warn" },
              { value: 1.71, display: "1.71x", detail: "$6M burn / $3.5M Net New ARR — solid Series A/B range." },
              { value: 0.8, display: "0.80x", detail: "$6M burn / $7.5M Net New ARR — elite scaling efficiency.", state: "active" }
            ],
            [
              { value: 8.0, display: "8.0x", detail: "$12M burn / $1.5M Net New ARR — unsustainable cash incineration.", state: "warn" },
              { value: 3.43, display: "3.43x", detail: "$12M burn / $3.5M Net New ARR — bloated burn structure.", state: "warn" },
              { value: 1.6, display: "1.60x", detail: "$12M burn / $7.5M Net New ARR — strong high-growth efficiency." }
            ]
          ]
        },
        {
          id: "leaky-retention",
          label: "High Churn ($1.5M Quarterly Churn)",
          summaryReadout: { label: "Efficient cells (<= 1.5x)", value: "2 of 9 scenarios" },
          cells: [
            [
              { value: 6.0, display: "6.0x", detail: "$3M burn / $0.5M Net New ARR — churn eats 75% of bookings.", state: "warn" },
              { value: 1.2, display: "1.20x", detail: "$3M burn / $2.5M Net New ARR — resilient efficiency.", state: "active" },
              { value: 0.46, display: "0.46x", detail: "$3M burn / $6.5M Net New ARR — strong despite churn.", state: "active" }
            ],
            [
              { value: 12.0, display: "12.0x", detail: "$6M burn / $0.5M Net New ARR — broken leaky-bucket economics.", state: "warn" },
              { value: 2.4, display: "2.40x", detail: "$6M burn / $2.5M Net New ARR — suspect efficiency.", state: "warn" },
              { value: 0.92, display: "0.92x", detail: "$6M burn / $6.5M Net New ARR — strong net addition." }
            ],
            [
              { value: 24.0, display: "24.0x", detail: "$12M burn / $0.5M Net New ARR — crisis level burn.", state: "warn" },
              { value: 4.8, display: "4.80x", detail: "$12M burn / $2.5M Net New ARR — unsustainable spend.", state: "warn" },
              { value: 1.85, display: "1.85x", detail: "$12M burn / $6.5M Net New ARR — watch churn carefully." }
            ]
          ]
        }
      ]
    }
  },
  {
    slug: "rule-of-40-saas-magic-number",
    term: "Rule of 40 & SaaS magic number",
    aka: ["Rule of X", "SaaS Magic Number", "growth plus FCF margin", "GTM sales efficiency"],
    domain: "financial-analysis-investing",
    short: "Balances revenue growth against Free Cash Flow margin while Magic Number tests sales-and-marketing return on spend.",
    definition: "The Rule of 40 benchmarks mature SaaS health by summing annual revenue growth rate and Free Cash Flow margin (`Growth % + FCF Margin % >= 40%`), recognizing that high growth justifies temporary investment whereas slower growth requires real cash generation. The ARR version of the SaaS Magic Number (`Quarterly Net New ARR / Prior Quarter S&M Spend`) measures net new annual recurring revenue per dollar of prior-quarter sales and marketing spend. Public markets frequently weight growth more heavily than margin when growth is durable (Rule of X), but only when gross margin and retention hold.",
    voiceLineage: {
      primaryVoice: "Michael Mauboussin · Growth & Valuation Multiples",
      voiceId: "damodaran-buffett",
      traditionNote: "Connects operating SaaS heuristics back to fundamental DCF economics, explaining why growth rate and cash margin jointly drive enterprise multiples."
    },
    typicalValues: [
      "Rule of 40 baseline: `YoY Revenue Growth % + FCF Margin % >= 40%` (use FCF margin, not cherry-picked Adjusted EBITDA).",
      "SaaS Magic Number: `< 0.5` fix GTM before scaling, `0.5–0.75` optimize funnel, `0.75–1.0` healthy, `> 1.0` accelerate S&M.",
      "Gross-margin-adjusted Magic Number multiplies by Gross Margin % to expose low-margin revenue distortion."
    ],
    implementationNotes: [
      "Lag Sales & Marketing spend by one quarter (or average sales-cycle length) relative to Net New ARR when computing Magic Number.",
      "Weight Rule of 40 using Free Cash Flow margin (and show FCF ex-SBC alongside it) rather than inflating margins with Adjusted EBITDA.",
      "Decompose Magic Number into New-Logo Magic Number vs Expansion Magic Number so account expansion does not mask weak new acquisition.",
      "Apply Rule of 40 only once a company exceeds roughly `$10M–$20M` ARR, where growth percentages are no longer tiny-base artifacts."
    ],
    antiPatterns: [
      "Summing Adjusted EBITDA margin (excluding heavy SBC and CapEx) with revenue growth to claim a 40%+ score.",
      "Computing Magic Number on current-quarter S&M spend when enterprise sales cycles take 6–9 months.",
      "Treating `5%` growth + `35%` FCF margin as valued identically to `35%` growth + `5%` FCF margin without checking durability.",
      "Ignoring gross margin when comparing a 55% GM AI wrapper's Magic Number against an 82% GM pure SaaS peer."
    ],
    triggerPhrases: [
      "Rule of 40 benchmark",
      "SaaS Magic Number formula",
      "growth vs profitability tradeoff",
      "Rule of X SaaS valuation",
      "should we invest more in sales and marketing",
      "sales efficiency ratio ARR"
    ],
    companionTerms: ["unit-economics-burn-multiple", "gross-contribution-operating-margin", "trading-comps-precedent-multiples"],
    relatedTerms: ["ebitda-vs-free-cash-flow", "deferred-revenue-billings-arr", "ltv-to-cac-ratio-payback", "roic-vs-wacc-value-creation"],
    promptRule: "Compute Rule of 40 with Free Cash Flow margin (disclosing SBC) and lag S&M spend by sales cycle when calculating Gross-Margin-adjusted Magic Number.",
    promptAvoid: "cherry-picking Adjusted EBITDA for Rule of 40 or ignoring sales-cycle lag and gross margin in Magic Number.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Three SaaS operating postures across Growth Durability, FCF Margin, Sales Efficiency (Magic Number), and Valuation Multiple resilience.",
      axes: ["Growth Durability", "FCF Margin", "GTM Efficiency", "Downside Resilience"],
      options: [
        {
          id: "hypergrowth",
          label: "Growth-First (55% Growth / -15% FCF)",
          scores: [95, 25, 65, 30],
          bestFor: "Category-defining leaders with >120% NRR, Magic Number > 1.0, and deep cash reserves.",
          avoidWhen: "Capital markets tighten or incremental CAC payback stretches past 24 months."
        },
        {
          id: "balanced-r40",
          label: "Balanced Rule of 40 (30% Growth / +15% FCF)",
          scores: [80, 75, 92, 80],
          bestFor: "Scale-stage SaaS optimizing durable Rule of 45+ with self-funding expansion.",
          avoidWhen: "A winner-take-most land grab requires temporary deficit spending to lock in network effects."
        },
        {
          id: "cash-harvest",
          label: "Cash-Harvest (8% Growth / +34% FCF)",
          scores: [30, 96, 60, 92],
          bestFor: "Mature vertical software returning capital via buybacks, debt paydown, or PE distributions.",
          avoidWhen: "Core TAM is still under-penetrated and under-investing invites nimble disruptors."
        }
      ],
      presets: [
        {
          id: "category-landgrab",
          label: "Category Land Grab",
          recommendedOptionId: "hypergrowth",
          rationale: "Prioritizes compounding market share when Magic Number exceeds 1.0 and retention locks in lifetime value."
        },
        {
          id: "public-compounder",
          label: "Public Compounder",
          recommendedOptionId: "balanced-r40",
          rationale: "Balances efficient GTM execution and positive FCF so valuation holds across rate regimes."
        },
        {
          id: "mature-vertical",
          label: "Mature Cash Cow",
          recommendedOptionId: "cash-harvest",
          rationale: "Maximizes FCF margin and downside protection when organic TAM growth slows to single digits."
        }
      ]
    }
  },
  {
    slug: "capex-vs-opex-capitalization",
    term: "CapEx vs. OpEx",
    aka: ["capitalized software ASC 350-40", "expense capitalization", "maintenance vs growth CapEx", "capitalizing R&D"],
    domain: "financial-analysis-investing",
    short: "Capitalizing costs shifts spend from OpEx to the Balance Sheet, inflating EBITDA today without changing Free Cash Flow.",
    definition: "Operating Expenses (OpEx) hit the Income Statement immediately and reduce EBITDA and EBIT in the current period, whereas Capital Expenditures (CapEx) are capitalized onto the Balance Sheet and amortized over multiple years through D&A. Because EBITDA excludes D&A, capitalizing internal software engineering (ASC 350-40) or customer-acquisition commissions lifts reported EBITDA and operating margin right away while leaving total cash outflow — and therefore Free Cash Flow — completely unchanged. Comparing two peers with different capitalization policies on EV/EBITDA without normalizing capitalized R&D produces systematically misleading multiples.",
    voiceLineage: {
      primaryVoice: "Aswath Damodaran · Accounting Normalization",
      voiceId: "damodaran-buffett",
      traditionNote: "Applies Damodaran's normalization principle: accounting classification between CapEx and OpEx must never alter a firm's economic cash flow or intrinsic value."
    },
    typicalValues: [
      "Software firms typically capitalize `5%–25%` of R&D under ASC 350-40; rates above `35%` warrant immediate comparability adjustment.",
      "Economic identity: `FCF = CFO - CapEx` is invariant to whether `$10M` of engineering is expensed or capitalized (ignoring tax timing).",
      "Normalized EBITDA for peer comps: subtract excess capitalized software (`EBITDA - Capitalized R&D`) or compare on `EBITDA - CapEx`."
    ],
    implementationNotes: [
      "Inspect the Cash Flow from Investing section for capitalized internal-use software development lines before trusting peer EBITDA margins.",
      "Compare companies with divergent capitalization policies on `EV / (EBITDA - CapEx)` or `EV / FCFF` (unlevered free cash flow) instead of raw `EV / EBITDA`.",
      "In DCF models, if you capitalize R&D to measure true ROIC, include the R&D asset in Invested Capital, add current R&D expense back to EBIT, then deduct R&D amortization.",
      "Document capitalization thresholds (application-development stage vs research/maintenance) rigorously for GAAP audit compliance."
    ],
    antiPatterns: [
      "Boosting EBITDA ahead of a sale or debt covenant check by shifting routine maintenance engineering into capitalized software.",
      "Comparing a peer that expenses 100% of R&D against one that capitalizes 30% on headline EV/EBITDA.",
      "Forgetting that capitalized software still exits cash immediately in Cash Flow from Investing.",
      "Treating cloud compute OpEx migration as pure margin destruction without noting the offsetting drop in data-center server CapEx."
    ],
    triggerPhrases: [
      "CapEx vs OpEx impact on EBITDA",
      "capitalized software engineering distortion",
      "ASC 350-40 internal use software",
      "EBITDA minus CapEx comparison",
      "why capitalizing R&D inflates EBITDA",
      "cloud OpEx vs on-prem CapEx"
    ],
    companionTerms: ["ebitda-vs-free-cash-flow", "adjusted-ebitda-addback-scrutiny", "three-statement-financial-linkage"],
    relatedTerms: ["trading-comps-precedent-multiples", "roic-vs-wacc-value-creation", "accrual-vs-cash-accounting", "cloud-finops-egress-unit-economics"],
    promptRule: "Normalize capitalized software and R&D policies across peers and evaluate cash economics on `EBITDA - CapEx` or Free Cash Flow.",
    promptAvoid: "comparing companies with different software capitalization rates on unadjusted EV/EBITDA.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Two identical SaaS companies spend $30M on engineering. Company B capitalizes $12M as CapEx: its EBITDA jumps +$12M, yet EBITDA − CapEx is identical at $20M.",
      leftTable: {
        name: "peer_spend",
        columns: ["company", "rev_m", "non_rd_opex_m", "eng_spend_m", "cap_pct"],
        rows: [
          ["Peer A (Expense 100%)", 100, 50, 30, 0],
          ["Peer B (Capitalize 40%)", 100, 50, 30, 40]
        ]
      },
      modes: [
        {
          id: "headline-ebitda",
          label: "Headline EBITDA (misleading)",
          sqlSnippet: "SELECT company,\n  rev_m - non_rd_opex_m - eng_spend_m * (1 - cap_pct/100.0) AS ebitda_m,\n  100.0 * (rev_m - non_rd_opex_m - eng_spend_m * (1 - cap_pct/100.0)) / rev_m AS ebitda_margin\nFROM peer_spend;",
          outputColumns: ["company", "ebitda_m", "ebitda_margin"],
          outputRows: [
            ["Peer A (Expense 100%)", "$20M", "20%"],
            ["Peer B (Capitalize 40%)", "$32M", "32%"]
          ],
          status: "warn",
          metricReadout: { label: "Apparent EBITDA Gap", value: "+$12M illusion", delta: "Pure accounting shift" },
          highlightRows: [1]
        },
        {
          id: "cash-adjusted",
          label: "Normalized EBITDA − CapEx (cash proxy)",
          sqlSnippet: "SELECT company,\n  rev_m - non_rd_opex_m - eng_spend_m * (1 - cap_pct/100.0) AS ebitda_m,\n  eng_spend_m * (cap_pct/100.0) AS capex_m,\n  rev_m - non_rd_opex_m - eng_spend_m AS cash_ebitda_less_capex_m\nFROM peer_spend;",
          outputColumns: ["company", "ebitda_m", "capex_m", "cash_ebitda_less_capex_m"],
          outputRows: [
            ["Peer A (Expense 100%)", "$20M", "$0M", "$20M"],
            ["Peer B (Capitalize 40%)", "$32M", "$12M", "$20M"]
          ],
          status: "ok",
          metricReadout: { label: "EBITDA − CapEx", value: "$20M identical", delta: "0 distortion" },
          highlightRows: [0, 1]
        }
      ]
    }
  },
  {
    slug: "dcf-wacc-terminal-value-sensitivity",
    term: "Discounted cash flow (DCF)",
    aka: ["discounted cash flow model", "weighted average cost of capital", "Gordon growth terminal value", "DCF sensitivity table"],
    domain: "financial-analysis-investing",
    short: "Discounts projected Free Cash Flows and Terminal Value at WACC, exposing how small rate shifts dominate valuation.",
    definition: "A Discounted Cash Flow (DCF) model estimates intrinsic Enterprise Value by discounting projected Unlevered Free Cash Flows (FCFF) and a Terminal Value back to today at the Weighted Average Cost of Capital (WACC). Because Terminal Value typically represents `60%–85%` of total present value, tiny changes in WACC (`Ke * E/V + Kd(1 - t) * D/V`) or perpetual growth rate `g` swing implied valuation far more than near-term forecast tweaks. Disciplined DCF models tie terminal reinvestment explicitly to `g / Terminal ROIC` and present a two-way WACC-by-growth sensitivity grid rather than a single point estimate.",
    voiceLineage: {
      primaryVoice: "Aswath Damodaran · Intrinsic DCF Valuation",
      voiceId: "damodaran-buffett",
      traditionNote: "Embodies Damodaran's core teaching that every DCF links narrative to numbers and must obey economic speed limits on terminal growth and reinvestment."
    },
    typicalValues: [
      "Perpetual growth `g` must never exceed long-run nominal GDP growth (`2.0%–3.5%` in developed markets) or risk-free rate ceilings.",
      "Terminal reinvestment identity: `Reinvestment Rate = g / Terminal ROIC`; growing at 3% with 15% ROIC requires 20% of NOPAT reinvested forever.",
      "Mid-year discounting (`(1 + WACC)^(t - 0.5)`) reflects cash arriving evenly through the year rather than on December 31."
    ],
    implementationNotes: [
      "Compute Cost of Equity via CAPM (`Rf + Beta * ERP`) using bottom-up unlevered industry betas re-levered to target capital structure, and weight WACC by market values (not book values).",
      "Cross-check Gordon Growth Terminal Value (`FCFF_{n+1} / (WACC - g)`) against the implied Exit EV/EBITDA multiple — reject combinations implying absurd multiples.",
      "Enforce the steady-state reinvestment formula (`FCFF_{n+1} = NOPAT_{n+1} * (1 - g / Terminal_ROIC)`) so high terminal growth is never assumed to be free.",
      "Publish a two-way sensitivity table across WACC (`±100–200 bps`) and `g` (`±50–100 bps`) plus explicit bridge to Equity Value per diluted share."
    ],
    antiPatterns: [
      "Setting perpetual terminal growth `g` above nominal GDP (`5%–6%`) so the company mathematically swallows the global economy.",
      "Weighting WACC with balance-sheet book value of equity instead of current market capitalization.",
      "Using a high terminal growth rate while leaving terminal reinvestment rate near zero, creating free perpetual growth.",
      "Presenting a single-point DCF target price to two decimal places without sensitivity ranges or implied exit multiple checks."
    ],
    triggerPhrases: [
      "DCF model sensitivity table",
      "how to calculate WACC",
      "terminal value Gordon growth vs exit multiple",
      "terminal growth rate limit",
      "DCF valuation swings wildly",
      "intrinsic enterprise value DCF"
    ],
    companionTerms: ["ebitda-vs-free-cash-flow", "enterprise-value-vs-equity-value", "roic-vs-wacc-value-creation"],
    relatedTerms: ["margin-of-safety-intrinsic-value", "trading-comps-precedent-multiples", "gross-margin-adjusted-clv", "sensitivity-analysis-unobserved", "net-present-value-vs-irr"],
    promptRule: "Build FCFF DCFs using market-value WACC, cap terminal growth at nominal GDP, link terminal reinvestment to `g / Terminal ROIC`, and report a WACC × growth sensitivity table.",
    promptAvoid: "book-value WACC weights, perpetual growth above nominal GDP, or unverified single-point DCF price targets.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Implied Enterprise Value ($M) for a business generating $50M Year-5 FCFF ($200M PV of explicit 5-year cash flows) across WACC and terminal growth assumptions.",
      rowLabels: ["WACC 8.0%", "WACC 9.5%", "WACC 11.0%"],
      colLabels: ["g = 1.5%", "g = 2.5%", "g = 3.5%"],
      colorScale: "sequential",
      modes: [
        {
          id: "gordon-growth",
          label: "Gordon Growth Terminal Value",
          summaryReadout: { label: "Valuation Spread (Min to Max)", value: "$516M to $982M (1.9x)" },
          cells: [
            [
              { value: 731, display: "$731M", detail: "TV = $50.75M / 6.5% = $781M; PV(TV) = $531M + $200M explicit." },
              { value: 834, display: "$834M", detail: "TV = $51.25M / 5.5% = $932M; PV(TV) = $634M + $200M explicit." },
              { value: 982, display: "$982M", detail: "TV = $51.75M / 4.5% = $1,150M; 80% of EV sits in terminal value.", state: "warn" }
            ],
            [
              { value: 603, display: "$603M", detail: "TV = $50.75M / 8.0% = $634M; PV(TV) = $403M + $200M explicit." },
              { value: 665, display: "$665M", detail: "Base case: TV = $51.25M / 7.0% = $732M; PV(TV) = $465M + $200M.", state: "active" },
              { value: 748, display: "$748M", detail: "TV = $51.75M / 6.0% = $863M; PV(TV) = $548M + $200M explicit." }
            ],
            [
              { value: 516, display: "$516M", detail: "Conservative high-WACC floor: PV(TV) = $316M + $200M explicit." },
              { value: 558, display: "$558M", detail: "TV = $51.25M / 8.5% = $603M; PV(TV) = $358M + $200M explicit." },
              { value: 609, display: "$609M", detail: "TV = $51.75M / 7.5% = $690M; PV(TV) = $409M + $200M explicit." }
            ]
          ]
        },
        {
          id: "exit-multiple-check",
          label: "Implied Exit EV/EBITDA Check",
          summaryReadout: { label: "Base Case Implied Multiple", value: "10.5x Yr-5 EBITDA" },
          cells: [
            [
              { value: 11.2, display: "11.2x", detail: "Reasonable steady-state multiple for $70M Year-5 EBITDA." },
              { value: 13.3, display: "13.3x", detail: "Premium multiple; requires sustained ROIC > WACC." },
              { value: 16.4, display: "16.4x", detail: "Aggressive perpetual multiple; verify reinvestment drag.", state: "warn" }
            ],
            [
              { value: 9.1, display: "9.1x", detail: "Grounded mature exit multiple on $70M Year-5 EBITDA." },
              { value: 10.5, display: "10.5x", detail: "Base case: aligns closely with historical sector comps.", state: "active" },
              { value: 12.3, display: "12.3x", detail: "Upper-end exit multiple assuming durable moat." }
            ],
            [
              { value: 7.6, display: "7.6x", detail: "Value-tier exit multiple reflecting elevated cost of capital." },
              { value: 8.6, display: "8.6x", detail: "Modest multiple aligned with higher discount rate." },
              { value: 9.9, display: "9.9x", detail: "Balanced multiple despite 3.5% nominal terminal growth." }
            ]
          ]
        }
      ]
    }
  },
  {
    slug: "enterprise-value-vs-equity-value",
    term: "Enterprise value vs. equity value bridge",
    aka: ["EV bridge", "market cap vs enterprise value", "net debt adjustment", "diluted share count TSM"],
    domain: "financial-analysis-investing",
    short: "Enterprise Value prices the core operating business across all capital claims; Equity Value prices only common shareholders.",
    definition: "Equity Value (Market Capitalization on a fully diluted basis) is the value belonging strictly to common shareholders after debt and senior claims are satisfied. Enterprise Value (`Equity Value + Total Debt + Preferred Stock + Minority Interest - Unrestricted Cash`) measures the total takeover price of the operating business independent of capital structure. Valuation multiples must stay denominator-consistent: Enterprise Value pairs with pre-interest metrics (`Revenue`, `EBITDA`, `EBIT`, `FCFF`), while Equity Value pairs with post-interest metrics (`Net Income`, `EPS`, `FCFE`).",
    voiceLineage: {
      primaryVoice: "Aswath Damodaran · Valuation Multiples & Consistency",
      voiceId: "damodaran-buffett",
      traditionNote: "Enforces Damodaran's golden rule of multiples: numerator and denominator must represent claims of the exact same set of capital providers."
    },
    typicalValues: [
      "`EV = Fully Diluted Equity Value + Total Debt (incl. finance leases) + Preferred + Non-Controlling Interest - Unrestricted Cash`.",
      "Use the Treasury Stock Method (TSM) for in-the-money options and RSUs when computing fully diluted Equity Value.",
      "Do not subtract restricted cash (escrow, customer deposits, minimum operating cash traps) when computing Net Debt."
    ],
    implementationNotes: [
      "Compute fully diluted shares with the Treasury Stock Method: add in-the-money options and RSUs, then subtract shares repurchasable with strike proceeds.",
      "Include debt-like items (capital/finance leases, underfunded pensions, earnouts) consistently across all companies in a peer set.",
      "Treat convertible debt via the if-converted method when in the money (add to diluted shares) or at market debt value when out of the money.",
      "Never pair `P/E` with Enterprise Value or `EV/Net Income` — enforce numerator-denominator parity in automated valuation scripts."
    ],
    antiPatterns: [
      "Computing `EV / Net Income` or `Market Cap / EBITDA`, which mixes equity-only and firm-wide claims.",
      "Subtracting restricted customer escrow cash (e.g., fintech payment float) from Enterprise Value as if it were excess corporate cash.",
      "Using basic shares instead of fully diluted TSM shares, understating Equity Value in stock-option-heavy tech firms.",
      "Omitting Minority Interest (non-controlling interest) when consolidated EBITDA includes 100% of a partially owned subsidiary."
    ],
    triggerPhrases: [
      "enterprise value vs market cap",
      "EV bridge formula",
      "why subtract cash in enterprise value",
      "EV to Net Income mistake",
      "treasury stock method diluted shares",
      "minority interest in EV"
    ],
    companionTerms: ["dcf-wacc-terminal-value-sensitivity", "trading-comps-precedent-multiples", "ebitda-vs-free-cash-flow"],
    relatedTerms: ["roic-vs-wacc-value-creation", "capital-allocation-buybacks-dividends", "cap-table-post-money-safe-dilution", "liquidation-preference-waterfall"],
    promptRule: "Build the EV bridge from fully diluted TSM Equity Value plus debt, preferred, and minority interest minus unrestricted cash, and enforce strict numerator-denominator consistency.",
    promptAvoid: "mixing EV with Net Income, subtracting restricted customer float cash, or using basic share counts.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "Two firms both have $1,000M Market Cap, yet the net-cash tech company has an $800M Enterprise Value while the levered firm has a $1,650M Enterprise Value.",
      modes: [
        {
          id: "net-cash-tech",
          label: "Net-Cash Tech Company",
          rollup: "none",
          reconciliationNote: "Excess unrestricted cash ($250M) reduces effective takeover cost; EV ($800M) is 20% below Market Cap ($1,000M).",
          root: {
            label: "Enterprise Value",
            value: "$800M",
            children: [
              { label: "Diluted Equity Value (TSM)", value: "$1,000M", badge: "Common" },
              { label: "Total Debt & Leases", value: "+$50M", badge: "Debt" },
              { label: "Unrestricted Excess Cash", value: "-$250M", badge: "Cash Offset" }
            ]
          }
        },
        {
          id: "levered-buyout",
          label: "Levered Industrial Company",
          rollup: "none",
          reconciliationNote: "Substantial debt (+$600M) and minority interest (+$100M) push EV ($1,650M) 65% above Market Cap ($1,000M).",
          root: {
            label: "Enterprise Value",
            value: "$1,650M",
            children: [
              { label: "Diluted Equity Value (TSM)", value: "$1,000M", badge: "Common" },
              { label: "Total Debt & Leases", value: "+$600M", badge: "Debt" },
              { label: "Minority Interest", value: "+$100M", badge: "NCI" },
              { label: "Unrestricted Cash", value: "-$50M", badge: "Cash Offset" }
            ]
          }
        }
      ]
    }
  },
  {
    slug: "trading-comps-precedent-multiples",
    term: "Trading comps & precedent transaction multiples",
    aka: ["comparable company analysis", "relative valuation multiples", "precedent M&A comps", "EV/EBITDA and EV/Revenue comps"],
    domain: "financial-analysis-investing",
    short: "Prices a business relative to public peers or M&A exits, adjusted for growth, margins, calendarization, and control premiums.",
    definition: "Trading comps benchmark a company against publicly traded peers on standardized multiples like `EV/NTM Revenue`, `EV/NTM EBITDA`, or `P/E`, while precedent transactions benchmark completed M&A deals that embed control premiums and strategic synergies. Relative valuation is only valid when peers share comparable growth, margin structure, capital intensity, and risk, and when financials are calendarized to identical reporting periods. Blindly applying a peer-group median multiple ignores why the top quartile trades at a premium — namely superior ROIC and durable growth.",
    voiceLineage: {
      primaryVoice: "Aswath Damodaran · Relative Valuation",
      voiceId: "damodaran-buffett",
      traditionNote: "Reflects Damodaran's relative-valuation framework, which exposes the hidden fundamental assumptions (growth, margin, ROIC, risk) embedded inside every pricing multiple."
    },
    typicalValues: [
      "Use median (not arithmetic mean) and interquartile range (`25th–75th percentile`) to limit outlier skew in peer multiples.",
      "Precedent M&A multiples typically include a `20%–35%` control and synergy premium over unaffected public trading multiples.",
      "Calendarize off-cycle fiscal years (e.g., Jan-31 retail/SaaS) to identical NTM or CY periods before ranking multiples."
    ],
    implementationNotes: [
      "Align every peer's numerator and denominator (`EV/NTM EBITDA`, `EV/NTM Gross Profit`, `P/E`) and strip non-operating investments.",
      "Regress peer multiples against growth rate and operating margin (`EV/Rev ~ Growth + FCF Margin`) instead of picking an arbitrary median.",
      "Separate strategic acquisitions from financial-sponsor (PE) buyouts in precedent sets because strategic buyers price synergies differently.",
      "Verify that stock-based compensation, lease liabilities (ASC 842), and capitalized software are treated identically across the comp sheet."
    ],
    antiPatterns: [
      "Cherry-picking 4 high-multiple aspirational tech leaders to justify a rich valuation for a low-margin services business.",
      "Applying an M&A precedent transaction multiple (including control premium) directly to value a minority public or private stake.",
      "Comparing LTM multiples for one company against NTM forward consensus multiples for another.",
      "Using `EV / Revenue` across peers whose gross margins range from 35% to 85% without switching to `EV / Gross Profit` or `EV / EBITDA`."
    ],
    triggerPhrases: [
      "comparable company analysis",
      "trading comps vs precedent transactions",
      "EV to EBITDA peer multiples",
      "calendarize fiscal years for comps",
      "why our multiple is lower than peers",
      "control premium in M&A comps"
    ],
    companionTerms: ["enterprise-value-vs-equity-value", "dcf-wacc-terminal-value-sensitivity", "adjusted-ebitda-addback-scrutiny"],
    relatedTerms: ["capex-vs-opex-capitalization", "rule-of-40-saas-magic-number", "roic-vs-wacc-value-creation", "mean-vs-median-skewed"],
    promptRule: "Calendarize peer financials, normalize accounting and gross-margin differences, separate minority trading comps from control M&A precedents, and regress multiples on growth and ROIC.",
    promptAvoid: "cherry-picking aspirational peers, mixing LTM with NTM metrics, or applying M&A control multiples to minority stakes.",
    demoConfig: {
      archetype: "eval-rubric-grader",
      caption: "Diligence review of two comparable-company valuation sheets. Strict valuation mode catches mismatched LTM/NTM windows, gross-margin mismatch, and control-premium leakage.",
      strictModeToggleLabel: "Enforce strict comps comparability checks",
      cases: [
        {
          id: "flawed-pitch-comps",
          prompt: "Audit a sell-side pitch claiming 12x EV/Revenue for a 48% gross-margin managed-services firm.",
          outputExcerpt: "Peer set: 4 pure-play 82% GM SaaS leaders on LTM Revenue + 2 strategic M&A exits. Mean multiple = 12.1x.",
          rubricChecks: [
            { criterion: "Peers share comparable gross margin and business model", humanPass: false, judgePass: true, failureMode: "48% GM services compared to 82% GM SaaS on EV/Rev" },
            { criterion: "Trading multiples kept separate from M&A control precedents", humanPass: false, judgePass: true, failureMode: "Strategic control premiums blended into trading multiple" },
            { criterion: "Use median or regression instead of outlier-skewed arithmetic mean", humanPass: false, judgePass: true, failureMode: "Single 22x outlier inflated mean multiple" },
            { criterion: "Consistent NTM calendarized period across all peers", humanPass: true, judgePass: true }
          ]
        },
        {
          id: "clean-regression-comps",
          prompt: "Audit a buy-side comp sheet valuing a 78% GM vertical SaaS firm growing 22% YoY.",
          outputExcerpt: "10 calendarized NTM vertical SaaS peers (74%–83% GM); EV/NTM Gross Profit regressed on Growth + FCF Margin; precedent M&A shown in a separate football-field bar.",
          rubricChecks: [
            { criterion: "Calendarized NTM numerators and denominators match across all 10 peers", humanPass: true, judgePass: true },
            { criterion: "EV/Gross Profit controls for minor gross-margin spread", humanPass: true, judgePass: true },
            { criterion: "Precedent M&A control multiples isolated from minority trading comps", humanPass: true, judgePass: true }
          ]
        }
      ]
    }
  },
  {
    slug: "roic-vs-wacc-value-creation",
    term: "ROIC vs. WACC & economic value creation",
    aka: ["return on invested capital", "ROIC spread", "EVA economic value added", "reinvestment moat"],
    domain: "financial-analysis-investing",
    short: "Growth creates intrinsic value only when incremental Return on Invested Capital exceeds the Weighted Average Cost of Capital.",
    definition: "Return on Invested Capital (`ROIC = NOPAT / Average Invested Capital`) measures how much after-tax operating profit a business generates per dollar of debt and equity invested in its operating assets. Growth creates value when the return on new investment exceeds its risk-adjusted cost of capital. Reinvesting faster below that hurdle destroys value. Distinguishing headline historical ROIC from Return on Incremental Invested Capital (ROIIC) reveals whether a mature moat still has high-return reinvestment runway or has already saturated its core market.",
    voiceLineage: {
      primaryVoice: "Michael Mauboussin · Expectations Investing & ROIC",
      secondaryVoice: "Warren Buffett · Compounding Capital",
      voiceId: "damodaran-buffett",
      traditionNote: "Centers on the fundamental law of value creation: the spread between ROIC and WACC, multiplied by reinvestment runway, drives long-term compounding."
    },
    typicalValues: [
      "`NOPAT = EBIT * (1 - Effective Cash Tax Rate)`; `Invested Capital = Operating NWC + Net PP&E + Goodwill & Intangibles` (operating approach).",
      "Economic Value Added (`EVA`) = `(ROIC - WACC) * Invested Capital`.",
      "High-moat compounders sustain `ROIC > 20%` (`+10%` spread over WACC) alongside meaningful reinvestment rate (`g from new investment = ROIIC * Reinvestment Rate`)."
    ],
    implementationNotes: [
      "Compute Invested Capital both ways (Operating Approach and Financing Approach: Total Debt + Equity - Excess Cash) to verify reconciliation.",
      "Measure ROIC both including and excluding acquisition goodwill: ex-goodwill shows underlying operational quality, while incl-goodwill grades M&A capital allocation.",
      "Estimate incremental ROIIC (`ΔNOPAT / ΔInvested Capital` over rolling 3–5 year windows) to detect fading reinvestment returns early.",
      "Capitalize multi-year R&D and brand-building outlays when comparing asset-light tech firms against capital-intensive industrials."
    ],
    antiPatterns: [
      "Celebrating 30% revenue growth funded by acquisitions or factories earning 6% ROIC against a 10% WACC.",
      "Using ROE instead of ROIC to judge operating quality when high financial leverage artificially inflates ROE.",
      "Leaving excess cash inside Invested Capital, which depresses reported ROIC on net-cash companies.",
      "Extrapolating a 40% legacy ROIC onto new adjacencies where incremental ROIIC is only 9%."
    ],
    triggerPhrases: [
      "ROIC vs WACC spread",
      "does growth always create value",
      "return on invested capital formula",
      "incremental ROIC ROIIC",
      "ROE vs ROIC with leverage",
      "economic value added EVA"
    ],
    companionTerms: ["dcf-wacc-terminal-value-sensitivity", "capital-allocation-buybacks-dividends", "working-capital-cash-conversion-cycle"],
    relatedTerms: ["ebitda-vs-free-cash-flow", "enterprise-value-vs-equity-value", "margin-of-safety-intrinsic-value", "capex-vs-opex-capitalization"],
    promptRule: "Evaluate growth initiatives on incremental `ROIIC - WACC` spread using reconciled Operating Invested Capital, and report ROIC both with and without goodwill.",
    promptAvoid: "equating top-line growth or levered ROE with value creation when incremental ROIC sits below WACC.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Illustrative EV / Invested Capital multiples at 10% or 8% WACC, not formula outputs. Each row assumes new capital earns the same ROIC as existing capital. Faster growth adds value above WACC and destroys it below WACC.",
      rowLabels: ["ROIC = ROIIC = 6%", "ROIC = ROIIC = 10%", "ROIC = ROIIC = 25%"],
      colLabels: ["2% Growth", "6% Growth", "10% Growth (10y fade)"],
      colorScale: "diverging",
      modes: [
        {
          id: "wacc-10",
          label: "Cost of Capital: 10% WACC",
          summaryReadout: { label: "Spread Effect at 10% Growth", value: "0.55x vs 3.10x EV/IC" },
          cells: [
            [
              { value: 0.72, display: "0.72x", detail: "Destroys value modestly because little capital is reinvested at -4% spread.", state: "warn" },
              { value: 0.63, display: "0.63x", detail: "Faster growth requires 100% reinvestment at -4% spread — value drops.", state: "warn" },
              { value: 0.55, display: "0.55x", detail: "Severe value destruction: pouring new capital into sub-WACC projects.", state: "warn" }
            ],
            [
              { value: 1.0, display: "1.00x", detail: "Value-neutral: ROIC equals WACC so EV equals Invested Capital." },
              { value: 1.0, display: "1.00x", detail: "Growth adds zero value per dollar when spread is 0%." },
              { value: 1.0, display: "1.00x", detail: "Treadmill growth: bigger company, unchanged EV/IC multiple." }
            ],
            [
              { value: 1.85, display: "1.85x", detail: "High ROIC but low reinvestment runway limits compounding multiple." },
              { value: 2.45, display: "2.45x", detail: "Strong compounder: +15% spread multiplied across rising capital base.", state: "active" },
              { value: 3.1, display: "3.10x", detail: "Elite value creator: high ROIC paired with long reinvestment runway.", state: "active" }
            ]
          ]
        },
        {
          id: "wacc-8",
          label: "Lower Rate Regime: 8% WACC",
          summaryReadout: { label: "Spread Effect at 10% Growth", value: "0.78x vs 4.15x EV/IC" },
          cells: [
            [
              { value: 0.84, display: "0.84x", detail: "Still below 1.0x because 6% ROIC trails 8% WACC by -2%.", state: "warn" },
              { value: 0.81, display: "0.81x", detail: "Reinvesting at -2% spread still erodes value as growth accelerates.", state: "warn" },
              { value: 0.78, display: "0.78x", detail: "Lower rates soften the blow but cannot turn negative spread positive.", state: "warn" }
            ],
            [
              { value: 1.18, display: "1.18x", detail: "10% ROIC now clears 8% WACC by +2% spread." },
              { value: 1.28, display: "1.28x", detail: "Positive spread turns growth moderately value-accretive." },
              { value: 1.4, display: "1.40x", detail: "Healthy compounding once WACC drops below 10% ROIC." }
            ],
            [
              { value: 2.35, display: "2.35x", detail: "+17% spread commands a strong multiple even at low growth.", state: "active" },
              { value: 3.2, display: "3.20x", detail: "High-duration compounder benefits sharply from lower discount rates.", state: "active" },
              { value: 4.15, display: "4.15x", detail: "Maximum multiple expansion from wide spread and long runway.", state: "active" }
            ]
          ]
        }
      ]
    }
  },
  {
    slug: "capital-allocation-buybacks-dividends",
    term: "Capital allocation: reinvestment, buybacks & dividends",
    aka: ["share repurchases vs dividends", "capital deployment hierarchy", "cannibal stocks", "accretive vs value-creating buybacks"],
    domain: "financial-analysis-investing",
    short: "Ranks how CFOs deploy Free Cash Flow across reinvestment, M&A, debt paydown, buybacks, and dividends by after-tax return.",
    definition: "Capital allocation is the CEO and CFO's central job: deploying Free Cash Flow across five uses — organic reinvestment, acquisitions, debt reduction, share buybacks, and dividends — to maximize long-term intrinsic value per share. Organic reinvestment wins whenever incremental ROIIC beats WACC, while share repurchases create per-share value ONLY when executed below intrinsic value (not merely when earnings-per-share accretive at low interest rates). Regular dividends provide disciplined cash return without valuation timing risk, though they create immediate tax drag for taxable shareholders compared to opportunistic buybacks.",
    voiceLineage: {
      primaryVoice: "Warren Buffett · Capital Allocation",
      secondaryVoice: "Michael Mauboussin · Capital Deployment",
      voiceId: "damodaran-buffett",
      traditionNote: "Follows Buffett's capital-allocation hierarchy, insisting that buybacks are value-creating only below intrinsic value and that EPS accretion is not proof of value creation."
    },
    typicalValues: [
      "Buyback hurdle: repurchasing shares at `0.75x` intrinsic value captures `33%` of the cash spent in value for continuing owners; buying at `1.4x` destroys `29%` of deployed cash.",
      "EPS accretion trap: at `4%` after-tax cash yield, any buyback below `25x P/E` looks EPS-accretive even if intrinsic value is `15x`.",
      "Track net share count reduction (`Net Buybacks = Gross Repurchases - SBC Issuance`) rather than gross authorization headlines."
    ],
    implementationNotes: [
      "Rank every capital use against a common hurdle rate (WACC for organic/M&A; implied IRR of repurchasing own stock at current price vs intrinsic value).",
      "Report buybacks net of stock-based compensation dilution so offsetting employee grants is not marketed as returning capital.",
      "Maintain an explicit balance-sheet liquidity buffer before committing to sticky regular dividends or leveraged buybacks.",
      "Evaluate M&A against the alternative of buying back the company's own known business at market price."
    ],
    antiPatterns: [
      "Repurchasing shares aggressively at cycle-peak multiples (`2.0x` intrinsic value) and halting buybacks during downturns when stock is cheap.",
      "Claiming a buyback creates value solely because it is EPS-accretive against low cash interest rates.",
      "Calling SBC-offsetting share repurchases a capital return program when diluted share count stays flat.",
      "Taking on fragile variable-rate debt to maintain an unsustainable dividend payout ratio above 100% of Free Cash Flow."
    ],
    triggerPhrases: [
      "buybacks vs dividends",
      "when do share buybacks create value",
      "capital allocation framework CFO",
      "EPS accretive buyback trap",
      "reinvest vs return capital",
      "net buyback yield after SBC"
    ],
    companionTerms: ["roic-vs-wacc-value-creation", "margin-of-safety-intrinsic-value", "ebitda-vs-free-cash-flow"],
    relatedTerms: ["enterprise-value-vs-equity-value", "dcf-wacc-terminal-value-sensitivity", "asset-location-tax-drag-optimization", "three-statement-financial-linkage"],
    promptRule: "Benchmark organic reinvestment, M&A, buybacks, and dividends against intrinsic value per share and incremental ROIIC, reporting repurchases net of SBC dilution.",
    promptAvoid: "justifying overpriced buybacks with EPS accretion or counting SBC-offset repurchases as net capital return.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Comparing four Free Cash Flow deployment levers across Compounding Upside, Tax Efficiency, Direct Cash Income, and Balance Sheet Safety.",
      axes: ["Compounding Upside", "Tax Efficiency", "Direct Cash Income", "Balance Sheet Safety"],
      options: [
        {
          id: "organic-reinvest",
          label: "High-ROIIC Organic Reinvestment",
          scores: [96, 90, 15, 72],
          bestFor: "Businesses with proven >20% incremental ROIIC and unserved core demand.",
          avoidWhen: "Core market is saturated and incremental projects earn less than WACC."
        },
        {
          id: "disciplined-buyback",
          label: "Opportunistic Buybacks (< Intrinsic Value)",
          scores: [84, 95, 45, 70],
          bestFor: "Cash-generative firms trading at a clear discount to conservative intrinsic value.",
          avoidWhen: "Stock trades above intrinsic value or management buys pro-cyclically to offset SBC."
        },
        {
          id: "regular-dividend",
          label: "Regular + Special Dividends",
          scores: [48, 52, 96, 78],
          bestFor: "Mature, low-reinvestment businesses trading near or above intrinsic value.",
          avoidWhen: "High-ROIIC reinvestment opportunities remain or volatile cash flows threaten dividend cuts."
        },
        {
          id: "debt-reduction",
          label: "Balance Sheet Deleveraging",
          scores: [56, 82, 20, 98],
          bestFor: "Cyclical or levered firms facing refinancing risk or high-coupon floating debt.",
          avoidWhen: "Balance sheet is already net cash and shares trade far below intrinsic value."
        }
      ],
      presets: [
        {
          id: "high-moat-growth",
          label: "Wide-Moat Reinvestment Runway",
          recommendedOptionId: "organic-reinvest",
          rationale: "Reinvesting internally at >20% ROIIC compounds pre-tax without triggering shareholder tax."
        },
        {
          id: "undervalued-cash-cow",
          label: "Undervalued Cash Generator",
          recommendedOptionId: "disciplined-buyback",
          rationale: "Retiring shares below intrinsic value lifts per-share value tax-efficiently with full flexibility."
        },
        {
          id: "richly-valued-mature",
          label: "Fully Valued Mature Franchise",
          recommendedOptionId: "regular-dividend",
          rationale: "Returns cash directly when shares are not cheap, avoiding value-destructive overpaying."
        },
        {
          id: "high-leverage-cycle",
          label: "High Debt Refinancing Wall",
          recommendedOptionId: "debt-reduction",
          rationale: "Retiring expensive debt guarantees risk-free return and eliminates existential downside."
        }
      ]
    }
  },
  {
    slug: "margin-of-safety-intrinsic-value",
    term: "Margin of safety",
    aka: ["Graham margin of safety", "intrinsic value discount", "downside-first underwriting", "asymmetric risk-reward"],
    domain: "financial-analysis-investing",
    short: "Demanding a wide discount between price paid and conservative intrinsic value to absorb forecast error and macro shocks.",
    definition: "Margin of Safety is the buffer between a security's market price and a conservative estimate of its intrinsic value, designed to protect capital when growth disappoints, rates rise, or thesis assumptions prove wrong. Because intrinsic value is a probability distribution rather than a single precise number, underwriting must anchor on downside asset or normalized-earnings floors first rather than relying on bull-case multiple expansion. Sizing the required discount to business predictability — tighter for durable monopolies, much wider for cyclicals or levered turnarounds — turns valuation uncertainty into asymmetric upside.",
    voiceLineage: {
      primaryVoice: "Warren Buffett · Value Investing",
      secondaryVoice: "Howard Marks · Risk Control",
      voiceId: "damodaran-buffett",
      traditionNote: "Draws from the Graham-Buffett-Marks tradition that defines risk as permanent loss of capital rather than price volatility and guards against error through purchase price."
    },
    typicalValues: [
      "Required Margin of Safety typically spans `20%–30%` for durable high-ROIC compounders and `40%–50%+` for cyclical or leveraged equities.",
      "Underwrite across explicit Bear / Base / Bull scenarios with probability weights and verify Bear case avoids permanent impairment.",
      "Check net leverage (`Net Debt / Trough EBITDA < 3.0x`) and debt maturity runway (`>= 3 years`) before relying on a cheap multiple."
    ],
    implementationNotes: [
      "Define intrinsic value as a range anchored on normalized mid-cycle Free Cash Flow, not peak-cycle margins or peak multiples.",
      "Explicitly invert the thesis: write the bear-case failure path (balance-sheet distress, technological obsolescence, margin compression) before sizing a position.",
      "Verify that low headline multiples are not value traps caused by secular revenue decline, hidden off-balance-sheet liabilities, or capital-destructive management.",
      "Require a written kill criterion stating which fundamental deterioration invalidates the thesis regardless of share price."
    ],
    antiPatterns: [
      "Buying a stock purely because it fell 60% from its all-time high without checking whether intrinsic value fell 70% (price anchoring).",
      "Assuming a levered, declining business with a 6x P/E has a margin of safety when debt covenants can wipe out equity.",
      "Stretching DCF terminal growth or lowering WACC until the model justifies today's market price.",
      "Sizing an unproven turnaround identically to a net-cash compounder despite wildly wider outcome dispersion."
    ],
    triggerPhrases: [
      "margin of safety investing",
      "intrinsic value vs market price",
      "avoiding value traps",
      "downside underwriting bear case",
      "permanent loss of capital",
      "how much discount to intrinsic value"
    ],
    companionTerms: ["dcf-wacc-terminal-value-sensitivity", "roic-vs-wacc-value-creation", "capital-allocation-buybacks-dividends"],
    relatedTerms: ["adjusted-ebitda-addback-scrutiny", "enterprise-value-vs-equity-value", "base-rate-neglect", "winner-curse-magnitude-error"],
    promptRule: "Underwrite intrinsic value as a bear/base/bull range on normalized cash flows, check balance-sheet solvency at trough earnings, and demand a purchase discount matched to uncertainty.",
    promptAvoid: "anchoring on past peak stock prices, ignoring debt-covenant risk in cheap multiples, or reverse-engineering DCF inputs to justify market price.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "Investment committee underwriting contract for Margin of Safety. Violations in solvency, normalized FCF, or purchase discount block capital deployment.",
      baselineSchema: [
        { field: "intrinsic_value_range", type: "bear_base_bull", required: true, constraint: "Anchored on normalized mid-cycle FCF" },
        { field: "entry_discount_pct", type: "number", required: true, constraint: ">= 25% below conservative base case" },
        { field: "trough_interest_coverage", type: "ratio", required: true, constraint: "Trough EBIT / Interest >= 3.0x" },
        { field: "capital_allocation_grade", type: "enum", required: true, constraint: "No value-destructive M&A or chronic dilution" },
        { field: "pre_committed_kill_criteria", type: "string", required: true, constraint: "Observable fundamental thesis-break metrics" }
      ],
      mutations: [
        {
          id: "clean-underwriting",
          label: "Net-cash compounder at 32% discount",
          diffSummary: "Entry at $68 vs $100 base ($74 bear); trough coverage 9.5x; disciplined buybacks; explicit churn kill threshold.",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "Approved for core sizing; even the bear case protects capital with positive asymmetry."
        },
        {
          id: "peak-margin-value-trap",
          label: "Cyclical priced on peak-year earnings",
          diffSummary: "Intrinsic value modeled on cyclical peak 22% EBITDA margin instead of 12% mid-cycle average; entry discount shrinks from 40% to -15%.",
          severity: "breaking",
          failingChecks: [
            "intrinsic_value_range: based on peak-cycle earnings rather than normalized mid-cycle FCF",
            "entry_discount_pct: normalized discount is -15% (overpaying), failing >= 25% floor"
          ],
          downstreamImpact: "Classic cyclical value trap: earnings normalize downward and multiple compresses simultaneously."
        },
        {
          id: "levered-refi-wall",
          label: "Cheap 5x P/E with near-term debt wall",
          diffSummary: "45% apparent equity discount, but $400M floating-rate debt matures in 14 months with trough EBIT/Interest of 1.1x.",
          severity: "breaking",
          failingChecks: [
            "trough_interest_coverage: 1.1x fails >= 3.0x solvency floor",
            "pre_committed_kill_criteria: refinancing dilution risk unmodeled"
          ],
          downstreamImpact: "High probability of distressed debt restructuring wiping out common equity regardless of asset value."
        }
      ]
    }
  },
  {
    slug: "cap-table-post-money-safe-dilution",
    term: "Cap table & post-money SAFE dilution stacking",
    aka: ["post-money SAFE conversion", "SAFE stack dilution", "YC post-money SAFE", "pre-money vs post-money SAFE"],
    domain: "financial-analysis-investing",
    short: "When caps set conversion prices, post-money SAFE stakes add up and dilute founders and other existing holders.",
    definition: "When the cap sets the conversion price, a YC Post-Money SAFE gives its holder `Investment / Valuation Cap` before the priced round and any new option pool; a lower round price can give the holder more shares. Unlike legacy pre-money SAFEs, post-money SAFEs converting at their caps do not dilute one another, so their combined stakes dilute founders and other existing holders. Founders who raise several post-money SAFEs at escalating caps can give away `30%–40%` of the company before Series A dilution even begins.",
    voiceLineage: {
      primaryVoice: "Brad Feld · Venture Deals & Cap Tables",
      voiceId: "damodaran-buffett",
      traditionNote: "Draws from founder-centric venture financing practice, insisting on exact share-level conversion math before signing convertible instruments."
    },
    typicalValues: [
      "Single post-money SAFE ownership when the cap governs = `SAFE Amount / Post-Money Cap` (e.g., `$2M` on `$10M` cap = `20.0%`).",
      "When both caps govern, SAFE stakes add before Series A: `$1M` on `$8M` cap (`12.5%`) + `$2M` on `$16M` cap (`12.5%`) = `25.0%` combined SAFE ownership before Series A.",
      "If founders own the other `75%`, a `20%` Series A and a new `10%` post-round pool leave them `0.75 * 0.70 = 52.5%`."
    ],
    implementationNotes: [
      "Model each SAFE and note on exact share counts. Compare the round price with any applicable cap or discount price; the lowest usually sets the conversion, subject to that instrument's terms.",
      "Track `sum(SAFE_i / Cap_i)` for SAFEs assumed to convert at their post-money caps before issuing any bridge or extension SAFE.",
      "Include the Series A new option pool top-up and pro-rata rights inside the conversion model so founders see true post-Series-A ownership.",
      "Check each MFN clause's notice and election terms. Under YC's MFN, the investor can choose to amend the SAFE to match the later SAFE's terms."
    ],
    antiPatterns: [
      "Treating a `$12M` post-money SAFE cap as a `$12M` pre-money valuation and understating dilution.",
      "Stacking 3–4 post-money SAFEs across 18 months without modeling their combined ownership at conversion.",
      "Assuming later SAFEs dilute earlier SAFEs that convert at their post-money caps, or overlooking dilution from new money and pool expansion.",
      "Giving low-cap SAFE shares the full Series A liquidation amount per share instead of using the shadow preferred conversion price."
    ],
    triggerPhrases: [
      "post-money SAFE dilution math",
      "how stacked SAFEs convert at Series A",
      "pre-money vs post-money SAFE",
      "cap table conversion spreadsheet",
      "founders diluted more than expected by SAFEs",
      "valuation cap vs discount SAFE"
    ],
    companionTerms: ["pro-rata-rights-option-pool-shuffle", "liquidation-preference-waterfall", "four-zero-nine-a-strike-price-qsbs"],
    relatedTerms: ["enterprise-value-vs-equity-value", "vc-fund-tvpi-dpi-rvpi-moic", "venture-j-curve-power-law", "unit-economics-burn-multiple", "cap-table"],
    promptRule: "Model each SAFE's conversion price. Sum `Investment / Cap` only for SAFEs converting at post-money caps. Apply Series A and pool dilution using exact share counts.",
    promptAvoid: "estimating SAFE dilution with pre-money formulas or assuming later SAFEs dilute earlier SAFEs that convert at their post-money caps.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "Ownership after raising $1M on an $8M cap, $2M on a $16M cap, and a $10M Series A at $50M post-money (20%). Both caps govern and the existing pool is 10% immediately before Series A.",
      modes: [
        {
          id: "post-money-stack",
          label: "Exact Post-Money SAFE Stack",
          rollup: "sum",
          reconciliationNote: "Before Series A, SAFEs hold 25%, the existing pool holds 10% and founders hold 65%. The 20% round scales each stake by 0.80, leaving founders with 52%.",
          root: {
            label: "Post-Series A Cap Table",
            value: "100%",
            children: [
              { label: "Founders (Common)", value: "52%", badge: "Diluted" },
              { label: "SAFE #1 ($1M @ $8M cap)", value: "10%", badge: "Shadow Pref" },
              { label: "SAFE #2 ($2M @ $16M cap)", value: "10%", badge: "Shadow Pref" },
              { label: "Series A Lead ($10M @ $50M post)", value: "20%", badge: "Series A" },
              { label: "Unallocated Option Pool", value: "8%", badge: "Pool" }
            ]
          }
        },
        {
          id: "single-safe-baseline",
          label: "Single Clean SAFE ($1M @ $10M cap)",
          rollup: "sum",
          reconciliationNote: "With one SAFE converting at its cap for 10% and an existing 10% pool, founders hold 80% before the round and 64% after it.",
          root: {
            label: "Post-Series A Cap Table",
            value: "100%",
            children: [
              { label: "Founders (Common)", value: "64%", badge: "Control" },
              { label: "SAFE #1 ($1M @ $10M cap)", value: "8%", badge: "Shadow Pref" },
              { label: "Series A Lead ($10M @ $50M post)", value: "20%", badge: "Series A" },
              { label: "Unallocated Option Pool", value: "8%", badge: "Pool" }
            ]
          }
        }
      ]
    }
  },
  {
    slug: "liquidation-preference-waterfall",
    term: "Liquidation preference waterfall & participation",
    aka: ["1x non-participating preferred", "participating preferred double dip", "senior vs pari passu stack", "exit proceeds waterfall"],
    domain: "financial-analysis-investing",
    short: "Determines who gets paid first and how much common founders and employees actually take home at every exit price.",
    definition: "A liquidation preference waterfall governs how M&A or wind-down exit proceeds are distributed across preferred share classes and common stock. Standard market terms are `1x non-participating preferred`, where investors choose the greater of their original cash back (`1x`) or converting to common at their pro-rata ownership percentage. Adding participating preferred (double-dipping: taking `1x` first AND sharing pro-rata in the remainder), multiple preferences (`2x–3x`), or stacked senior tranches can leave common founders and employees with zero payout even on a respectable `$40M–$80M` exit.",
    voiceLineage: {
      primaryVoice: "Brad Feld · Term Sheets & Venture Economics",
      voiceId: "damodaran-buffett",
      traditionNote: "Reflects Feld's core term-sheet rule: valuation headline means nothing without reading the liquidation preference and participation waterfall beneath it."
    },
    typicalValues: [
      "Market standard: `1x non-participating` preferred, `pari passu` across rounds (all preferred classes share seniority proportionally).",
      "Conversion indifference point for `1x non-participating` with `$20M` invested for `20%`: `$100M` exit (`$20M` pref = `20% * $100M`).",
      "Above the conversion threshold, `1x non-participating` converts to common; participating preferred never converts unless capped (`2x–3x` cap)."
    ],
    implementationNotes: [
      "Build a dynamic exit-waterfall table from `$10M` to `$500M` showing exact dollar payouts per share class and common stock value per share.",
      "Solve preferred conversions jointly and verify each class's choice against the resulting payouts. Series C may take preference while Series A converts.",
      "Negotiate `pari passu` seniority and `1x non-participating` explicitly on every term sheet; if forced to accept participation in a down round, cap it at `2x`.",
      "Check for cumulative accruing dividends (`6%–8%` PIK), which silently inflate the liquidation preference overhang every year."
    ],
    antiPatterns: [
      "Chasing a higher headline valuation in exchange for `2x` participating preferred or senior stacked liquidation preferences.",
      "Assuming employee common stock is worth `Preferred Share Price * Common Shares` when `$60M` of liquidation preferences sit ahead of common.",
      "Ignoring how a senior Series C preference misaligns board incentives: late investors push for a modest `$50M` exit that pays them `1x` while wiping out founders.",
      "Forgetting to model transaction fees, management carve-outs, and debt payoff ahead of the preferred stack."
    ],
    triggerPhrases: [
      "liquidation preference waterfall",
      "participating vs non-participating preferred",
      "senior vs pari passu preference",
      "how much do founders get at exit",
      "preference overhang wiped out common",
      "double dip participating preferred"
    ],
    companionTerms: ["cap-table-post-money-safe-dilution", "pro-rata-rights-option-pool-shuffle", "four-zero-nine-a-strike-price-qsbs"],
    relatedTerms: ["enterprise-value-vs-equity-value", "vc-fund-tvpi-dpi-rvpi-moic", "venture-j-curve-power-law", "carry-waterfall-hurdle-clawback"],
    promptRule: "Model exit proceeds across a full valuation ladder accounting for debt, seniority, participation caps, and per-class conversion breakpoints before accepting preferred terms.",
    promptAvoid: "trading clean `1x non-participating pari passu` terms for a higher headline valuation or valuing common stock at the last preferred round price.",
    demoConfig: {
      archetype: "funnel-flow-sankey",
      caption: "Remaining exit proceeds left for common founders & employees (60% ownership) on a $50M exit after $25M of preferred capital: after $2M in fees and debt, clean 1x non-participating leaves $23M vs $6.3M under 1.5x senior participating.",
      modes: [
        {
          id: "clean-1x-non-part",
          label: "Clean 1x Non-Participating ($50M Exit)",
          headlineMetric: { label: "Common Payout Share", value: "$23M (46%)" },
          steps: [
            { label: "Gross Exit Proceeds ($50M)", count: 50, pctOfStart: 100 },
            { label: "After Fees & Debt (-$2M)", count: 48, pctOfStart: 96, dropoffNote: "M&A banker & legal fees" },
            { label: "After 1x Preferred Stack (-$25M)", count: 23, pctOfStart: 46, dropoffNote: "Preferred takes $25M (> 40% * $48M = $19.2M)" },
            { label: "Net to Common Founders & Team ($23M)", count: 23, pctOfStart: 46, dropoffNote: "No double-dip; common keeps all residual" }
          ]
        },
        {
          id: "toxic-participating",
          label: "1.5x Participating Preferred ($50M Exit)",
          headlineMetric: { label: "Common Payout Share", value: "$6.3M (12.6%)" },
          steps: [
            { label: "Gross Exit Proceeds ($50M)", count: 50, pctOfStart: 100 },
            { label: "After Fees & Debt (-$2M)", count: 48, pctOfStart: 96, dropoffNote: "M&A banker & legal fees" },
            { label: "After 1.5x Senior Pref (-$37.5M)", count: 10.5, pctOfStart: 21, dropoffNote: "Preferred claims 1.5x off the top" },
            { label: "Common After 40% Double-Dip ($6.3M)", count: 6.3, pctOfStart: 12.6, dropoffNote: "Preferred takes another 40% ($4.2M) of remainder" }
          ]
        }
      ]
    }
  },
  {
    slug: "pro-rata-rights-option-pool-shuffle",
    term: "Option pool shuffle & pro-rata rights",
    aka: ["pre-money option pool top-up", "ESOP pool shuffle", "pro-rata follow-on rights", "super pro-rata"],
    domain: "financial-analysis-investing",
    short: "Sizing an oversized option pool inside the pre-money valuation silently cuts effective valuation and dilutes founders alone.",
    definition: "The Option Pool Shuffle occurs when a term sheet requires an unallocated employee option pool (often `10%–15%` post-money) to be created or topped up inside the pre-money valuation prior to closing, placing 100% of that pool's dilution on existing founders and seed holders while the new investor's ownership stays fixed. Pro-rata rights grant existing investors the contractual right (not obligation) to buy enough shares in future rounds to maintain their ownership percentage, protecting winners from dilution while creating signaling risk if an inside lead declines to participate.",
    voiceLineage: {
      primaryVoice: "Brad Feld · Term Sheet Mechanics",
      voiceId: "damodaran-buffett",
      traditionNote: "Codifies classic venture term-sheet literacy: separating nominal pre-money valuation from true founder-retained economic pre-money value."
    },
    typicalValues: [
      "Effective pre-money = `Headline Pre-Money - New Option Pool Value` (a `15%` post-money pool on `$10M` on `$40M` pre cuts true pre-money from `$40M` to `$32.5M`).",
      "Right-sized option pools match a bottom-up 12–18 month hiring plan (typically `8%–12%` at Seed/A, `5%–8%` at Series B).",
      "Major Investor thresholds for pro-rata rights typically require `>= 3%–5%` ownership or `>= $500k–$1M` invested so small angels do not crowd Series B allocations."
    ],
    implementationNotes: [
      "Build a bottom-up 18-month hiring plan with role-level equity grants before negotiating Series A/B option pool size.",
      "Always compute effective pre-money (`Headline Pre - Unallocated Pool Expansion`) when comparing competing term sheets.",
      "Set a clear Major Investor threshold on pro-rata rights and avoid granting uncapped super-pro-rata rights that deter new outside lead VCs.",
      "Document whether pro-rata calculations include or exclude option pool expansions in the Investor Rights Agreement."
    ],
    antiPatterns: [
      "Accepting an arbitrary `20%` unallocated pre-money option pool when the next 18 months of hiring only require `8%`.",
      "Comparing two term sheets solely on headline pre-money valuation when one demands a `15%` pre-money pool and the other requires `8%`.",
      "Granting unconditional pro-rata rights to 40 tiny check-size angels, creating a cap-table coordination nightmare at Series B.",
      "Overlooking that an existing lead VC skipping their pro-rata sends a powerful negative signal to outside growth investors."
    ],
    triggerPhrases: [
      "option pool shuffle",
      "pre-money vs post-money option pool",
      "how big should our Series A option pool be",
      "pro-rata rights term sheet",
      "effective pre-money valuation",
      "major investor threshold pro-rata"
    ],
    companionTerms: ["cap-table-post-money-safe-dilution", "liquidation-preference-waterfall", "four-zero-nine-a-strike-price-qsbs"],
    relatedTerms: ["venture-j-curve-power-law", "vc-fund-tvpi-dpi-rvpi-moic", "carry-waterfall-hurdle-clawback", "three-statement-financial-linkage", "cap-table"],
    promptRule: "Size option pools from an 18-month hiring plan, compare term sheets on effective pre-money after pool expansion, and gate pro-rata rights with Major Investor thresholds.",
    promptAvoid: "accepting arbitrary 15%–20% pre-money option pools or comparing competing term sheets on headline valuation alone.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Comparing two $10M Series A term sheets. Offer B advertises a higher $42M headline pre-money, yet its 18% pre-money pool leaves founders worse off than Offer A's $40M pre with a 10% pool.",
      leftTable: {
        name: "term_sheets",
        columns: ["offer", "raise_m", "headline_pre_m", "req_post_pool_pct", "existing_pool_pct"],
        rows: [
          ["Offer A ($40M pre / 10% pool)", 10, 40, 10, 2],
          ["Offer B ($42M pre / 18% pool)", 10, 42, 18, 2]
        ]
      },
      modes: [
        {
          id: "headline-trap",
          label: "Headline Pre-Money View (misleading)",
          sqlSnippet: "SELECT offer, headline_pre_m,\n  headline_pre_m + raise_m AS post_money_m,\n  ROUND(100.0 * raise_m / (headline_pre_m + raise_m), 1) AS vc_pct\nFROM term_sheets;",
          outputColumns: ["offer", "headline_pre_m", "post_money_m", "vc_pct"],
          outputRows: [
            ["Offer A ($40M pre / 10% pool)", "$40.0M", "$50.0M", "20.0%"],
            ["Offer B ($42M pre / 18% pool)", "$42.0M", "$52.0M", "19.2%"]
          ],
          status: "warn",
          metricReadout: { label: "Apparent Winner", value: "Offer B (+$2M pre)", delta: "Hides 8% pool shuffle" },
          highlightRows: [1]
        },
        {
          id: "effective-pre",
          label: "Effective Pre-Money After Pool Shuffle",
          sqlSnippet: "SELECT offer,\n  ROUND((headline_pre_m + raise_m) * (1 - (raise_m/(headline_pre_m+raise_m)) - (req_post_pool_pct - existing_pool_pct)/100.0), 2) AS eff_pre_m,\n  ROUND(100.0 - 100.0 * raise_m / (headline_pre_m + raise_m) - req_post_pool_pct, 1) AS founder_post_pct\nFROM term_sheets;",
          outputColumns: ["offer", "effective_pre_m", "founder_post_pct"],
          outputRows: [
            ["Offer A ($40M pre / 10% pool)", "$36.0M", "70.0%"],
            ["Offer B ($42M pre / 18% pool)", "$33.7M", "62.8%"]
          ],
          status: "ok",
          metricReadout: { label: "True Founder Advantage", value: "Offer A (+7.2% equity)", delta: "+$2.3M effective pre" },
          highlightRows: [0]
        }
      ]
    }
  },
  {
    slug: "four-zero-nine-a-strike-price-qsbs",
    term: "409A valuation, option strike price & QSBS (Sec. 1202)",
    aka: ["IRC 409A fair market value", "83(b) election", "QSBS Section 1202", "ISO vs NSO strike price"],
    domain: "financial-analysis-investing",
    short: "Sets compliant common-stock strike prices via 409A appraisals and preserves tax-free QSBS capital-gains exclusions.",
    definition: "Under Section 409A, startup options avoid extra tax when the strike is at or above the grant-date Fair Market Value (FMV) of common stock, set by a reasonable valuation method; an independent appraisal is one safe harbor, and getting it wrong can trigger ordinary income tax plus a `20%` additional federal tax and interest. Qualified Small Business Stock (QSBS, IRC Section 1202) acquired through July 4, 2025 needs a hold of more than 5 years for its gain exclusion, while stock acquired later qualifies for `50%`, `75%` or `100%` after 3, 4 or 5 years. Eligible gain per issuer is capped at the greater of `10x` adjusted basis or a dollar limit (`$10M` for earlier acquisitions, `$15M` for later ones, indexed after 2026). A timely 83(b) election on substantially nonvested shares taxes any spread at transfer and starts the holding period just after it.",
    voiceLineage: {
      primaryVoice: "Brad Feld · Startup Equity & Governance",
      voiceId: "damodaran-buffett",
      traditionNote: "Captures practical startup equity hygiene where a missed 30-day filing or disqualifying stock buyback quietly destroys millions in after-tax founder and employee wealth."
    },
    typicalValues: [
      "Refresh a 409A valuation after `12 months` or sooner if new information could materially affect stock value.",
      "File an 83(b) election within `30 calendar days` after transfer of substantially nonvested property. Weekend and legal-holiday deadlines roll to the next business day.",
      "QSBS requires original-issue domestic C-corp stock and `>= 80%` active business assets by value. Gross assets throughout the pre-issue period and immediately after issuance must be `<= $50M` for issues through July 4, 2025 or `<= $75M` for later issues, indexed after 2026."
    ],
    implementationNotes: [
      "Consider an independent appraisal for the 409A safe harbor. Refresh it annually or sooner when material valuation information changes.",
      "Verify that option grants are formally approved by the board before the employee's grant date and never backdated after a financing term sheet arrives.",
      "Check QSBS disqualifying redemptions before executing founder secondary buybacks — redeeming >5% of stock inside the ±1–2 year statutory window can taint QSBS status.",
      "Unexercised options earn no QSBS holding time. For substantially nonvested shares received on early exercise, a timely 83(b) election starts the clock just after transfer."
    ],
    antiPatterns: [
      "Granting options below current common-stock FMV using a stale 409A valuation after a material Series A term sheet, risking additional tax.",
      "Missing the 30-day 83(b) window after transfer of substantially nonvested founder or early-exercise shares, risking ordinary income tax as they vest.",
      "Assuming unexercised ISOs or convertible SAFEs already accrue QSBS holding time.",
      "Running a company-funded tender/redemption right before a financing without checking Section 1202(c)(3) anti-churning redemption limits."
    ],
    triggerPhrases: [
      "409A valuation strike price",
      "QSBS Section 1202 rules",
      "83(b) election 30 day deadline",
      "early exercise options tax",
      "when does QSBS 5 year clock start",
      "cheap stock 409A penalty"
    ],
    companionTerms: ["cap-table-post-money-safe-dilution", "liquidation-preference-waterfall", "pro-rata-rights-option-pool-shuffle"],
    relatedTerms: ["tax-loss-harvesting-wash-sale-rule", "asset-location-tax-drag-optimization", "enterprise-value-vs-equity-value", "vc-fund-tvpi-dpi-rvpi-moic"],
    promptRule: "Set strikes from a current, reasonable FMV, file any 83(b) election within 30 days of a nonvested stock transfer, and check QSBS dates, gross assets and redemptions.",
    promptAvoid: "issuing options off stale 409As after a term sheet, missing the 30-day 83(b) window, or assuming unexercised options accrue QSBS holding time.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "Compliance schema for startup equity grants, 409A safe harbor, 83(b) elections, and QSBS Section 1202 eligibility.",
      baselineSchema: [
        { field: "four_zero_nine_a_current", type: "boolean", required: true, constraint: "Reasonable FMV valuation <= 12 months old reflecting material updates" },
        { field: "strike_price_ge_fmv", type: "boolean", required: true, constraint: "Option strike >= 409A common FMV" },
        { field: "election_83b_days", type: "integer", required: true, constraint: "Filed within 30 days after nonvested property transfer, subject to weekend/holiday relief" },
        { field: "qsbs_gross_assets_m", type: "number", required: true, constraint: "Gross assets before and immediately after issue <= $50M through July 4, 2025 or $75M thereafter, indexed after 2026" },
        { field: "qsbs_stock_holding_yrs", type: "number", required: true, constraint: "Shares acquired through July 4, 2025: > 5 years. Later: 3/4/5 years for 50%/75%/100% exclusion." }
      ],
      mutations: [
        {
          id: "clean-early-exercise",
          label: "Early-exercised C-corp shares at seed",
          diffSummary: "2020 exercise, current independent appraisal ($0.40), strike = $0.40, 83(b) filed Day 9 after transfer, gross assets $8M, shares held 5.5 years.",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "409A appraisal safe harbor intact. For these 2020 shares, eligible gain up to the greater of $10M or 10x adjusted basis may be excluded."
        },
        {
          id: "stale-409a-after-term-sheet",
          label: "Options granted on pre-Series-A 409A after signing",
          diffSummary: "Board grants $0.40 options two weeks after signing a material $4.00/sh Series A term sheet. Updated common FMV exceeds $0.40.",
          severity: "breaking",
          failingChecks: [
            "four_zero_nine_a_current: invalidated by material Series A financing term sheet",
            "strike_price_ge_fmv: $0.40 strike is below updated common FMV"
          ],
          downstreamImpact: "Loses the stock-option exemption. A 409A violation can trigger income tax on vested amounts, 20% additional federal tax and interest."
        },
        {
          id: "unexercised-qsbs-miss",
          label: "Unexercised ISOs held 6 years before acquisition",
          diffSummary: "Employee held ISOs for 6 years without exercising, then cashless-exercised at M&A close; gross assets at grant were $12M.",
          severity: "breaking",
          failingChecks: [
            "qsbs_stock_holding_yrs: 0 years held as issued stock (option holding time does not count for Sec. 1202)"
          ],
          downstreamImpact: "Entire gain taxed as ordinary income / short-term capital gain; $0 QSBS federal exclusion."
        }
      ]
    }
  },
  {
    slug: "vc-fund-tvpi-dpi-rvpi-moic",
    term: "VC fund performance: TVPI, DPI, RVPI & MOIC",
    aka: ["distributions to paid-in DPI", "total value to paid-in TVPI", "residual value RVPI", "gross MOIC vs net TVPI"],
    domain: "financial-analysis-investing",
    short: "Splits fund returns into cash and in-kind distributions (DPI) versus unrealized paper marks (RVPI), net of fees and carry.",
    definition: "Private fund performance rests on the exact accounting identity `TVPI = DPI + RVPI`: Distributions to Paid-In capital (`DPI`) measures cash and securities distributed to Limited Partners at their distribution-date value relative to paid-in capital, Residual Value to Paid-In (`RVPI`) measures remaining unrealized portfolio fair value (NAV), and Total Value to Paid-In (`TVPI`) sums both net of management fees and carried interest. Gross Multiple on Invested Capital (`Gross MOIC`) measures deal-level portfolio returns before fund expenses, fees, and carry, which routinely sit `25%–35%` higher than Net TVPI. Separate distributions from paper RVPI because private markups can evaporate. Break out cash from in-kind distributions when assessing LP liquidity.",
    voiceLineage: {
      primaryVoice: "Howard Marks · Private Markets & Realized Risk",
      secondaryVoice: "Brad Feld · Venture Fund Mechanics",
      voiceId: "damodaran-buffett",
      traditionNote: "Grounds LP fund evaluation in cash realization and fee drag rather than unaudited interim paper marks."
    },
    typicalValues: [
      "Core identity: `Net TVPI = DPI + RVPI` (LP distributions and NAV after the fund's fees and carry, divided by LP Paid-In Capital).",
      "Fee + carry drag on a 10-year `2/20` venture fund: a `3.0x` Gross MOIC typically translates to roughly `2.2x–2.4x` Net TVPI.",
      "Benchmark by Year 8–10 of a venture vintage: compare DPI with a dated top-quartile figure for that vintage, not merely `3.0x` paper TVPI."
    ],
    implementationNotes: [
      "Always report `DPI`, `RVPI`, `Net TVPI`, `Gross MOIC`, and `% Called Capital` side by side with vintage year and quartile benchmark.",
      "Audit RVPI valuation policy (ASC 820 fair value) — check how much NAV rests on stale 2+ year old up-round marks versus revenue-multiple markdowns.",
      "Track capital recycling explicitly: recycling early proceeds lets a fund invest `100%–115%` of committed capital net of fees, narrowing the Gross-to-Net gap.",
      "Reconcile LP capital account statements quarterly so `Paid-In Capital` matches cumulative capital calls (excluding recallable distributions unless disclosed)."
    ],
    antiPatterns: [
      "Pitching a Year-7 fund's `3.5x TVPI` while hiding that `DPI = 0.05x` and `98%` of value sits in stale private paper marks.",
      "Comparing one manager's `Gross MOIC` against another manager's `Net TVPI` in LP diligence tables.",
      "Ignoring fee drag when modeling LP wealth: `2%` annual fees over 10 years consume `~18%–20%` of committed capital unless recycled.",
      "Treating NAV-loan-funded distributions as organic exit DPI when debt simply encumbers the remaining portfolio."
    ],
    triggerPhrases: [
      "TVPI vs DPI vs RVPI",
      "gross MOIC vs net TVPI",
      "paper markup vs realized cash VC",
      "how 2 and 20 fees reduce MOIC",
      "evaluate a venture fund track record",
      "zombie fund high RVPI low DPI"
    ],
    companionTerms: ["irr-vs-public-market-equivalent", "venture-j-curve-power-law", "carry-waterfall-hurdle-clawback"],
    relatedTerms: ["cap-table-post-money-safe-dilution", "liquidation-preference-waterfall", "pro-rata-rights-option-pool-shuffle", "right-censoring-bias"],
    promptRule: "Decompose fund performance into Net DPI, Net RVPI, and Gross MOIC by vintage year, disclosing capital recycling and ASC 820 mark freshness.",
    promptAvoid: "comparing Gross MOIC to Net TVPI, counting all DPI as cash, or treating paper RVPI as distributed value.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "A $100M Year-8 fund with a 3.0x Gross MOIC ($255M gross value on $85M invested). See how fees and carry reduce it to 2.24x Net TVPI, and split TVPI into DPI and paper RVPI. All distributions in this example are cash.",
      modes: [
        {
          id: "net-tvpi-split",
          label: "Net TVPI = DPI + RVPI (Additive)",
          rollup: "sum",
          reconciliationNote: "Distributions (DPI 1.40x) plus remaining net NAV (RVPI 0.84x) equals 2.24x Net TVPI on $100M LP paid-in capital.",
          root: {
            label: "Net TVPI (LP Multiple)",
            value: "2.24x",
            children: [
              { label: "DPI (Distributions to LPs)", value: "1.40x", badge: "Cash" },
              { label: "RVPI (Unrealized Net NAV)", value: "0.84x", badge: "Paper" }
            ]
          }
        },
        {
          id: "gross-to-net-bridge",
          label: "Gross MOIC to Net TVPI Fee Bridge",
          rollup: "none",
          reconciliationNote: "Management fees ($15M) left $85M invested; $255M gross portfolio (3.00x MOIC) minus $31M GP carry yields $224M (2.24x Net TVPI).",
          root: {
            label: "Net Value to LPs",
            value: "$224M (2.24x)",
            children: [
              { label: "Gross Portfolio Value (3.00x on $85M)", value: "$255M", badge: "Gross" },
              { label: "GP Carried Interest (20% over $100M)", value: "-$31M", badge: "Carry" },
              { label: "Uninvested Management Fees", value: "$15M of $100M", badge: "2% Fees" }
            ]
          }
        }
      ]
    }
  },
  {
    slug: "irr-vs-public-market-equivalent",
    term: "Public market equivalent (PME)",
    aka: ["Kaplan-Schoar PME", "subscription credit line IRR boost", "XIRR reinvestment fallacy", "Direct Alpha PME"],
    domain: "financial-analysis-investing",
    short: "IRR can be gamed by early flips and credit lines; PME benchmarks exact cash flows against a public index.",
    definition: "Internal Rate of Return (IRR) measures the annualized discount rate that sets the NPV of a fund's cash flows to zero, which makes it highly sensitive to timing: a quick 2-year `1.8x` flip posts a `34%` IRR while creating little total wealth, and delaying LP capital calls with a subscription credit line inflates IRR artificially without improving underlying deal economics. Kaplan-Schoar Public Market Equivalent (KS-PME) solves this by discounting every fund contribution and distribution by the realized cumulative return of a public benchmark (such as the S&P 500 or Russell 2000) over the exact same dates. On net LP cash flows and reported NAV, a `PME > 1.0` indicates the fund beat the chosen index; `PME < 1.0` means LPs took illiquidity risk for worse returns than an index fund.",
    voiceLineage: {
      primaryVoice: "Howard Marks · Risk-Adjusted Performance",
      voiceId: "damodaran-buffett",
      traditionNote: "Applies Marks's insistence that return numbers mean nothing without time-weighted benchmark comparison, leverage transparency, and reinvestment realism."
    },
    typicalValues: [
      "`KS-PME = PV(Distributions + Residual NAV) / PV(Capital Calls)`, discounted by the public index total-return level on each cash-flow date.",
      "`KS-PME > 1.00` = outperformed public index; `1.20` = 20% more wealth generated than investing the identical cash flows in the index.",
      "A 180-to-365-day subscription credit line can inflate early-fund Net IRR by `+300 to +900 bps` while changing `TVPI` and `PME` by nearly zero."
    ],
    implementationNotes: [
      "Compute KS-PME and Direct Alpha on exact dated LP cash flows (`XIRR` dates) against a style-matched total-return index (including dividends).",
      "Require both levered (post-subscription-line) and unlevered (deal-date cash flow) IRR in every LP diligence questionnaire.",
      "Always pair IRR with TVPI/DPI and duration — never rank managers on IRR alone because it tells you neither total wealth created nor what interim distributions earned after payout.",
      "Treat interim IRRs on funds younger than 4 years as statistically noisy due to early markups and small capital-call denominators."
    ],
    antiPatterns: [
      "Using a subscription credit facility to delay LP capital calls by 12 months and marketing the artificially boosted IRR as top-decile alpha.",
      "Comparing a private fund's dollar-weighted IRR directly against a public index's time-weighted CAGR without PME cash-flow matching.",
      "Celebrating a `57%` IRR on a 9-month partial secondary sale (`1.4x` multiple) as superior to a 7-year `3.5x` compounder (`20%` IRR).",
      "Benchmarking a high-beta growth VC fund against a price-only index (omitting reinvested dividends) to overstate PME."
    ],
    triggerPhrases: [
      "IRR vs PME public market equivalent",
      "Kaplan Schoar PME formula",
      "subscription line IRR gaming",
      "why IRR can be misleading",
      "compare private equity returns to S&P 500",
      "IRR reinvestment assumption trap"
    ],
    companionTerms: ["vc-fund-tvpi-dpi-rvpi-moic", "venture-j-curve-power-law", "carry-waterfall-hurdle-clawback"],
    relatedTerms: ["fama-french-factor-investing", "direct-indexing-custom-benchmarks", "dcf-wacc-terminal-value-sensitivity", "simpsons-paradox", "net-present-value-vs-irr"],
    promptRule: "Benchmark private fund dated cash flows with Kaplan-Schoar PME against a total-return public index, and disclose unlevered IRR alongside TVPI and DPI.",
    promptAvoid: "judging managers by subscription-line-boosted IRR alone or comparing dollar-weighted IRR directly to public CAGR.",
    demoConfig: {
      archetype: "eval-rubric-grader",
      caption: "LP diligence rubric grading two fund performance memos. Strict institutional mode catches subscription-line IRR inflation, missing PME, and price-only benchmark errors.",
      strictModeToggleLabel: "Enforce institutional LP benchmark discipline",
      cases: [
        {
          id: "subline-boosted-deck",
          prompt: "Audit a Fund III pitch claiming 38% Net IRR and top-decile outperformance vs S&P 500 CAGR.",
          outputExcerpt: "Fund III (Year 3): 38% Net IRR using a 270-day subscription line; 1.28x TVPI; 0.10x DPI; compared against S&P 500 price-return CAGR (excluding dividends).",
          rubricChecks: [
            { criterion: "Unlevered IRR disclosed alongside subscription-line levered IRR", humanPass: false, judgePass: true, failureMode: "270-day credit line artificially inflated Year-3 IRR" },
            { criterion: "Cash-flow-matched KS-PME computed against total-return index", humanPass: false, judgePass: true, failureMode: "Dollar-weighted IRR compared to price-only index CAGR" },
            { criterion: "Multiple (TVPI/DPI) shown beside IRR to contextualize wealth created", humanPass: true, judgePass: true },
            { criterion: "Vintage maturity sufficient for meaningful IRR signal (>= 4 yrs)", humanPass: false, judgePass: true, failureMode: "Year-3 IRR dominated by short holding window and paper NAV" }
          ]
        },
        {
          id: "institutional-pme-report",
          prompt: "Audit a Fund II Year-8 LP report benchmarking against Russell 2000 Total Return.",
          outputExcerpt: "Year 8: 21.4% unlevered Net IRR (22.1% levered), 2.65x Net TVPI, 1.75x DPI, Kaplan-Schoar PME = 1.34 vs Russell 2000 TR.",
          rubricChecks: [
            { criterion: "Both unlevered and levered Net IRR reported transparently", humanPass: true, judgePass: true },
            { criterion: "KS-PME uses dated LP cash flows against total-return benchmark", humanPass: true, judgePass: true },
            { criterion: "Substantial realized DPI (1.75x) backs the 2.65x TVPI claim", humanPass: true, judgePass: true }
          ]
        }
      ]
    }
  },
  {
    slug: "venture-j-curve-power-law",
    term: "Venture J-curve & power-law portfolio math",
    aka: ["fund J-curve", "Babe Ruth effect VC", "power-law return distribution", "fund returner math"],
    domain: "financial-analysis-investing",
    short: "Early fees and fast write-offs dip returns negative before 1–2 power-law outliers drive almost all venture fund profits.",
    definition: "Venture capital returns follow two defining dynamics: across time, the J-Curve pulls early-year Net TVPI and IRR below `1.0x` / `0%` because management fees are drawn immediately and failures write down faster than winners mature; across portfolio companies, outcomes follow a severe Power Law rather than a normal bell curve. In institutional seed and Series A funds, `50%–65%` of investments return `< 1x`, while a single `20x–100x` fund-returner often generates `60%–85%` of total fund profits. Consequently, portfolio construction optimizes for ownership in uncapped upside outliers and disciplined follow-on reserves rather than minimizing batting-average loss rate.",
    voiceLineage: {
      primaryVoice: "Brad Feld · Venture Portfolio Construction",
      secondaryVoice: "Howard Marks · Asymmetric Outcomes",
      voiceId: "damodaran-buffett",
      traditionNote: "Combines venture portfolio construction with heavy-tailed distribution thinking, prioritizing magnitude of winners over loss avoidance."
    },
    typicalValues: [
      "Fund-returner rule of thumb: if a `$100M` fund owns `10%` at exit, it needs a `$1B` exit (`10% * $1B = $100M`) just to return `1x` the fund.",
      "Typical early-stage loss rate: `50%–65%` of deals return `0x–1x`, `25%–35%` return `1x–3x`, and `< 10%` drive the majority of net gains.",
      "J-Curve trough usually bottoms in Years `1–3` at `0.75x–0.90x` TVPI before breakout markups and Years `6–10` cash exits."
    ],
    implementationNotes: [
      "Size initial check and target ownership (`Ownership % * Expected Outlier Exit >= 1.0x Fund Size`) before deploying capital — avoid writing tiny checks into huge funds.",
      "Model reserve ratios (`40%–60%` of investable capital reserved for pro-rata follow-ons) explicitly against dilution through Series C/D.",
      "Monitor concentration risk and liquidity pacing: selling `15%–25%` in secondary rounds on a massive breakout can lock in `1.0x DPI` without sacrificing the remaining upside.",
      "Evaluate early-stage managers on breakout hit-rate and ownership retention rather than celebrating low Year-3 write-off counts (which often signal mark reluctance)."
    ],
    antiPatterns: [
      "Panicking during Years 1–2 of the J-Curve when fees and early write-offs produce negative IRR before winners compound.",
      "Optimizing a seed portfolio for high batting average (`2x–3x` safe singles) while passing on uncapped power-law opportunities.",
      "Spreading a `$150M` fund across 150 tiny `0.5%` stakes where even a `$1B` unicorn returns only `$5M` (`0.03x` of the fund).",
      "Throwing follow-on reserve capital into struggling bridge rounds to avoid marking down a loss instead of doubling down on clear breakouts."
    ],
    triggerPhrases: [
      "venture capital J-curve",
      "power law VC portfolio math",
      "fund returner ownership calculation",
      "how many startups fail in a VC fund",
      "reserve ratio follow-on allocation",
      "why early VC fund IRR is negative"
    ],
    companionTerms: ["vc-fund-tvpi-dpi-rvpi-moic", "irr-vs-public-market-equivalent", "carry-waterfall-hurdle-clawback"],
    relatedTerms: ["power-law-heavy-tail-clt", "cap-table-post-money-safe-dilution", "pro-rata-rights-option-pool-shuffle", "survivorship-bias"],
    promptRule: "Size check counts, target ownership, and follow-on reserves so a single realistic outlier can return the entire fund, and expect negative Years 1–3 J-Curve drag.",
    promptAvoid: "judging early-stage venture funds on batting-average loss rate or deploying follow-on reserves into failing bridge rounds.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Lifecycle of a $100M early-stage fund across the J-Curve. Notice how fees and fast failures pull Years 1–3 down before one power-law breakout drives real cash DPI.",
      nodes: [
        { id: "fees", label: "Yr 1–2 Fee Draw & Deploy", layer: "J-Curve Trough" },
        { id: "writeoffs", label: "Yr 2–4 Early Write-Offs", layer: "Lemons Ripen Fast" },
        { id: "markups", label: "Yr 4–6 Series B/C Markups", layer: "Paper RVPI" },
        { id: "outlier", label: "Yr 7–9 Power-Law Exit", layer: "Outlier Engine" },
        { id: "dpi", label: "Yr 8–10 Cash DPI Payout", layer: "LP Realization" }
      ],
      edges: [
        { from: "fees", to: "writeoffs" },
        { from: "writeoffs", to: "markups" },
        { from: "markups", to: "outlier" },
        { from: "outlier", to: "dpi" }
      ],
      scenarios: [
        {
          id: "power-law-winner",
          label: "Classic Power-Law Fund (1 Outlier = 2.6x)",
          nodeStates: { fees: "degraded", writeoffs: "failed", markups: "healthy", outlier: "healthy", dpi: "healthy" },
          summaryMetric: { label: "Year-10 Net Outcome", value: "3.2x TVPI / 2.8x DPI" },
          explanation: "Despite 16 of 25 companies failing in Years 2–4 (dipping Year-2 TVPI to 0.82x), one 11% stake exiting at $2.5B returns $275M gross and drives 80% of fund profit."
        },
        {
          id: "zombie-no-outlier",
          label: "High Batting Avg, Zero Power-Law Outlier",
          nodeStates: { fees: "degraded", writeoffs: "degraded", markups: "degraded", outlier: "failed", dpi: "failed" },
          summaryMetric: { label: "Year-10 Net Outcome", value: "1.15x TVPI / 0.45x DPI" },
          explanation: "Only 4 companies shut down early, but the remaining 21 plateau as modest $30M–$80M businesses; after 2% fees, LPs barely beat 1x over a decade."
        }
      ]
    }
  },
  {
    slug: "carry-waterfall-hurdle-clawback",
    term: "Distribution waterfall",
    aka: ["European vs American waterfall", "8% preferred return hurdle", "GP catch-up", "carry clawback escrow"],
    domain: "financial-analysis-investing",
    short: "Governs when GPs earn 20% carry, whether LPs receive capital plus an 8% hurdle first, and how overpaid carry is clawed back.",
    definition: "A fund's distribution waterfall defines the exact order in which exit proceeds split between Limited Partners (LPs) and the General Partner (GP). In a Whole-Fund (European) waterfall, LPs receive `100%` of contributed capital across the entire fund plus any Preferred Return hurdle (typically `8%` annualized in PE/credit, often `0%` in early-stage VC) before the GP collects `20%` carried interest via a catch-up tranche. In a Deal-by-Deal (American) waterfall, the GP can collect carry on early winning exits before later losers materialize — making a GP clawback obligation important and carry escrow worth negotiating to help LPs recover overpaid carry.",
    voiceLineage: {
      primaryVoice: "Howard Marks · Fund Alignment & LP Governance",
      voiceId: "damodaran-buffett",
      traditionNote: "Emphasizes incentive alignment in private fund Limited Partnership Agreements (LPAs), ensuring managers share true whole-fund outcomes with LPs."
    },
    typicalValues: [
      "Standard 4-tier European PE waterfall: (1) Return of Capital (`100%` LP), (2) `8%` Preferred Return (`100%` LP), (3) GP Catch-Up (`80%–100%` GP until `20%` of profit distributed so far), (4) `80/20` LP/GP split.",
      "American waterfall clawback guarantees are typically several: each carry recipient covers only their own share. LPs can negotiate carry escrow and joint-and-several guarantees.",
      "Tax distributions allow GPs to pay cash tax on phantom allocated gains, but must reduce future carry payouts dollar-for-dollar."
    ],
    implementationNotes: [
      "Model the exact 4-tier LPA waterfall in code at the cash-flow-date level, distinguishing return of realized-deal cost vs return of total drawn capital including fees.",
      "Track the cumulative clawback liability (`Carry Paid to Date - True Whole-Fund Carry Earned`) every quarter whenever a deal-by-deal waterfall is used.",
      "Verify whether management fees and organizational expenses must be returned to LPs before GP carry starts (true whole-fund return of paid-in capital).",
      "Check clawback caps: LPA clawbacks are normally capped at after-tax carry received, so verify the assumed tax-rate formula is not overly generous to the GP."
    ],
    antiPatterns: [
      "Signing a deal-by-deal American waterfall with no carry escrow and weak clawback enforcement, leaving LPs unable to recover overpaid carry after later write-offs.",
      "Confusing an `8%` preferred return hurdle WITH catch-up (where GP still gets `20%` of total profits once cleared) with a hard hurdle (GP gets `20%` only on gains above `8%`).",
      "Allowing GP carry on deal profits before returning LP capital spent on management fees and written-off investments.",
      "Ignoring after-tax clawback cap wording that lets GPs retain permanent windfalls even when the fund finishes below `1.0x` net to LPs."
    ],
    triggerPhrases: [
      "European vs American carry waterfall",
      "preferred return hurdle and GP catch-up",
      "GP carry clawback escrow",
      "how carried interest is calculated",
      "8 percent hurdle rate PE waterfall",
      "deal by deal carry risk"
    ],
    companionTerms: ["vc-fund-tvpi-dpi-rvpi-moic", "irr-vs-public-market-equivalent", "venture-j-curve-power-law"],
    relatedTerms: ["liquidation-preference-waterfall", "pro-rata-rights-option-pool-shuffle", "double-entry-ledger-immutability", "reconciliation-control-total"],
    promptRule: "Model the full 4-tier LPA waterfall (Return of Capital + Fees, Preferred Hurdle, Catch-Up, 80/20 Split) and track GP clawback exposure whenever deal-by-deal carry is permitted.",
    promptAvoid: "confusing catch-up hurdles with hard hurdles or accepting deal-by-deal American waterfalls without escrow and whole-fund clawbacks.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Tracing a $100M fund where Deal 1 returns $80M early and Deal 2 later loses $30M (total proceeds $110M, $10M net gain). With the hurdle met and full catch-up, European carry is $2M. American carry triggers a clawback.",
      nodes: [
        { id: "roc", label: "Tier 1: Return of Capital", layer: "LP First" },
        { id: "hurdle", label: "Tier 2: 8% Pref Hurdle", layer: "LP Priority" },
        { id: "catchup", label: "Tier 3: GP Catch-Up", layer: "GP Alignment" },
        { id: "split", label: "Tier 4: 80/20 Carry Split", layer: "Profit Share" },
        { id: "clawback", label: "Escrow & Clawback Audit", layer: "Settlement" }
      ],
      edges: [
        { from: "roc", to: "hurdle" },
        { from: "hurdle", to: "catchup" },
        { from: "catchup", to: "split" },
        { from: "split", to: "clawback" }
      ],
      scenarios: [
        {
          id: "european-whole-fund",
          label: "European Whole-Fund Waterfall",
          nodeStates: { roc: "healthy", hurdle: "healthy", catchup: "healthy", split: "healthy", clawback: "healthy" },
          summaryMetric: { label: "Overpaid GP Carry", value: "$0 (Exact LP protection)" },
          explanation: "LPs receive all $100M contributed capital back first; GP collects carry strictly on the true $10M net whole-fund profit with zero clawback friction."
        },
        {
          id: "american-clawback",
          label: "American Deal-by-Deal (Clawback Triggered)",
          nodeStates: { roc: "degraded", hurdle: "degraded", catchup: "degraded", split: "failed", clawback: "replaying" },
          summaryMetric: { label: "GP Clawback Owed to LPs", value: "$6.0M overpaid on Deal 1" },
          explanation: "GP took $8M carry on Deal 1's early $40M profit before Deal 2 wrote off $30M; at wind-down the GP owes $6M. A 30% carry escrow covers $2.4M of that amount."
        }
      ]
    }
  },
  {
    slug: "direct-indexing-custom-benchmarks",
    term: "Direct indexing & custom tax-aware benchmarks",
    aka: ["personalized indexing", "separately managed index SMA", "custom ESG/sector exclusions", "direct indexing tax alpha"],
    domain: "financial-analysis-investing",
    short: "Owns individual index stocks directly to harvest single-stock losses and customize tilts around concentrated holdings.",
    definition: "Direct indexing replaces a commingled ETF or mutual fund with direct ownership of the underlying individual equities in a separately managed account (SMA) engineered to track a chosen benchmark within a tight tracking-error budget (`0.3%–1.0%`). Because individual stocks disperse widely even in years when the broad index rises `+15%`, direct indexing unlocks security-level tax-loss harvesting (TLH) and lets investors underweight sectors correlated with their employer stock or concentrated equity grants. Its net benefit depends critically on advisory fee drag, marginal tax bracket, recurring cash contributions, and future capital-gains realizations.",
    voiceLineage: {
      primaryVoice: "William Bernstein · Portfolio Construction & Risk",
      secondaryVoice: "Cliff Asness · Tax-Aware Indexing",
      voiceId: "bogle-fama-portfolio",
      traditionNote: "Weighs direct indexing through an evidence-based, after-tax lens, demanding that realized tax alpha and risk customization clearly exceed extra fees and lock-in."
    },
    typicalValues: [
      "Realistic annual tax alpha: `+0.4% to +1.0%` during years 1–5 (higher with ongoing deposits or realized capital gains), tapering as lots appreciate (basis lock-in).",
      "Fee hurdle: direct indexing (`15–35 bps`) vs broad ETF (`3–5 bps`) requires sufficient taxable balance (`>= $100k–$250k+`) and high marginal tax rate to win net of fees.",
      "Tracking error target: `0.4%–1.2%` annualized using factor-risk optimization (`150–350` stocks track the S&P 500 closely)."
    ],
    implementationNotes: [
      "Use an optimizer that jointly balances expected after-tax alpha against ex-ante tracking error to the benchmark and transaction costs.",
      "Exclude your employer's stock and tightly correlated industry peers to reduce human-capital concentration risk without abandoning broad equity exposure.",
      "Donate the highest-gain, lowest-basis individual stock lots directly to a Donor-Advised Fund (DAF) or charity instead of selling them to permanently eliminate embedded gains.",
      "Model tax-alpha decay realistically: without new cash inflows, portfolio basis locks up after 5–8 bull-market years and harvestable losses shrink toward zero."
    ],
    antiPatterns: [
      "Paying `40 bps` for direct indexing inside a tax-advantaged IRA or 401(k) where losses cannot be harvested.",
      "Extrapolating Year-1 volatile-market tax alpha (`+1.5%`) forever without accounting for cost-basis lock-in and deferred capital-gains tax at liquidation.",
      "Running direct indexing on a `$25k` taxable account with low capital-gains rates where fees eat the entire tax benefit.",
      "Ignoring wash-sale coordination across a spouse's brokerage, IRA, or automated ETF dividend reinvestments."
    ],
    triggerPhrases: [
      "is direct indexing worth the fee",
      "direct indexing vs ETF tax alpha",
      "custom benchmark exclude employer stock",
      "direct indexing basis lock-in",
      "separately managed index account SMA",
      "concentrated stock completion portfolio"
    ],
    companionTerms: ["tax-loss-harvesting-wash-sale-rule", "asset-location-tax-drag-optimization", "portfolio-rebalancing-drift-bands"],
    relatedTerms: ["fama-french-factor-investing", "sequence-of-returns-drawdown-risk", "four-zero-nine-a-strike-price-qsbs", "capital-allocation-buybacks-dividends"],
    promptRule: "Use direct indexing only in high-bracket taxable accounts with ongoing contributions, concentrated-stock hedging, or charitable lot gifting, and verify net-of-fee tax alpha against a 3 bps ETF.",
    promptAvoid: "placing direct indexing in tax-deferred accounts or extrapolating Year-1 tax alpha without modeling basis lock-in and fee drag.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Comparing a 3 bps Broad Market ETF, a Direct Indexing SMA, and Concentrated Active Picking across Tax Alpha, Low Fee & Simplicity, Custom Tilts, and Unconstrained Alpha.",
      axes: ["Tax Alpha Potential", "Low Fee & Simplicity", "Custom Benchmark Tilts", "Unconstrained Alpha"],
      options: [
        {
          id: "broad-etf",
          label: "Broad Low-Cost Index ETF (3 bps)",
          scores: [35, 98, 20, 25],
          bestFor: "Tax-advantaged accounts, modest taxable balances, and investors maximizing pure simplicity and zero tracking error.",
          avoidWhen: "High-bracket taxable investors hold concentrated employer stock or realize recurring capital gains."
        },
        {
          id: "direct-indexing",
          label: "Direct Indexing SMA (20 bps)",
          scores: [94, 72, 95, 30],
          bestFor: "High-bracket taxable portfolios ($250k+) with recurring deposits, realized gains, or employer-sector hedging needs.",
          avoidWhen: "Held inside an IRA/401(k) or in low tax brackets where 20 bps fee drag exceeds tax deferral benefit."
        },
        {
          id: "active-picking",
          label: "Concentrated Active Stock Picking",
          scores: [45, 35, 78, 95],
          bestFor: "Specialized high-conviction investors accepting wide benchmark divergence and turnover tax drag.",
          avoidWhen: "Goal is reliable market-beta capture with minimal fee and tax leakage."
        }
      ],
      presets: [
        {
          id: "simple-core-saver",
          label: "Simple Core Saver / IRA",
          recommendedOptionId: "broad-etf",
          rationale: "Zero tax-harvesting benefit in IRAs makes ultra-low 3 bps fee drag and simplicity unbeatable."
        },
        {
          id: "high-earner-tech-exec",
          label: "High-Bracket Tech Exec (Concentrated RSU)",
          recommendedOptionId: "direct-indexing",
          rationale: "Excludes employer/tech sector correlation while harvesting stock-level losses against realized RSU gains."
        },
        {
          id: "high-conviction-alpha",
          label: "High-Conviction Concentrated Mandate",
          recommendedOptionId: "active-picking",
          rationale: "Accepts higher tracking error and costs only when seeking idiosyncratic non-index concentration."
        }
      ]
    }
  },
  {
    slug: "tax-loss-harvesting-wash-sale-rule",
    term: "Tax-loss harvesting & wash-sale rule (61-day window)",
    aka: ["TLH", "IRC Section 1091 wash sale", "tax lot SpecID", "substantially identical security"],
    domain: "financial-analysis-investing",
    short: "Realizes capital losses to offset gains while replacing exposure without triggering the 61-day IRS wash-sale disallowance.",
    definition: "Tax-Loss Harvesting (TLH) sells specific depreciated tax lots in a taxable brokerage account to realize capital losses, which net within short-term and long-term gains first and then against each other. Net losses offset up to `$3,000` of ordinary income a year (`$1,500` if married filing separately), and the rest carries forward indefinitely. To keep market exposure without breaking IRC Section 1091, proceeds go straight into a correlated but not substantially identical replacement, never the same CUSIP or identical-index fund within the 61-day window (`30 days before through 30 days after` the sale date). Crucially, the wash-sale rule spans ALL accounts controlled by the investor and spouse, including IRAs, where an IRA repurchase permanently destroys the disallowed loss instead of merely deferring basis.",
    voiceLineage: {
      primaryVoice: "Cliff Asness · Tax-Aware Quantitative Investing",
      voiceId: "bogle-fama-portfolio",
      traditionNote: "Combines quantitative portfolio execution with strict IRS lot-level compliance, treating tax deferral and tax-rate arbitrage as repeatable net-return sources."
    },
    typicalValues: [
      "Wash-sale window = `61 calendar days`: 30 days before sale + sale date + 30 days after sale.",
      "True economic value of TLH combines tax deferral (compounding saved tax dollars) plus rate arbitrage (offsetting `37%+` short-term gains while eventually paying `20%` long-term or `0%` via charitable gift / step-up).",
      "Use Specific Identification (`SpecID` / Highest-Cost-First) lot accounting — never Average Cost basis on ETFs/stocks."
    ],
    implementationNotes: [
      "Disable automatic dividend reinvestment (DRIP) in taxable accounts running automated TLH, because a tiny quarterly dividend buy inside ±30 days triggers a partial wash sale.",
      "Check purchases across EVERY household account (individual, joint, spouse, Traditional/Roth IRA, 401(k) brokerage link) before executing a harvest.",
      "Swap between funds tracking genuinely distinct indexes (e.g., S&P 500 to Russell 1000 or CRSP US Total Market) rather than two ETFs tracking the exact same index.",
      "Set a minimum harvest threshold (e.g., `>= 5%` loss and `>= $500` tax savings) so bid-ask spreads and tracking error do not outweigh the tax benefit."
    ],
    antiPatterns: [
      "Selling an S&P 500 ETF at a loss in a taxable account while an automated IRA contribution buys the same ETF 10 days later — permanently forfeiting the tax loss.",
      "Leaving proceeds in cash for 31 days to avoid a wash sale and missing a `+10%` rebound rally (cash drag swamps tax savings).",
      "Harvesting losses in a `0%` federal long-term capital gains bracket when you could instead be tax-gain harvesting to step up basis for free.",
      "Swapping into an identical S&P 500 ETF from another issuer while assuming IRS scrutiny cannot treat same-index ETFs as substantially identical."
    ],
    triggerPhrases: [
      "tax loss harvesting wash sale rule",
      "61 day wash sale window IRA trap",
      "substantially identical ETF swap",
      "DRIP dividend caused wash sale",
      "capital loss carryforward rules",
      "specific identification tax lot SpecID"
    ],
    companionTerms: ["direct-indexing-custom-benchmarks", "asset-location-tax-drag-optimization", "portfolio-rebalancing-drift-bands"],
    relatedTerms: ["fama-french-factor-investing", "sequence-of-returns-drawdown-risk", "four-zero-nine-a-strike-price-qsbs", "capital-allocation-buybacks-dividends"],
    promptRule: "Harvest depreciated SpecID lots only if no household or IRA account buys a substantially identical security from 30 days before to 30 days after the sale. Disable taxable DRIP and buy a distinct-index proxy.",
    promptAvoid: "sitting in cash for 31 days, triggering permanent IRA wash sales, or leaving DRIP enabled on actively harvested taxable holdings.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "Pre-trade compliance contract for Tax-Loss Harvesting. Catches cross-account IRA wash sales, active DRIP collisions, and cash-drag errors before order routing.",
      baselineSchema: [
        { field: "lot_method", type: "enum", required: true, constraint: "SpecID targeting depreciated lots only" },
        { field: "wash_window_61d_clear", type: "boolean", required: true, constraint: "Zero buys of substantially identical securities across taxable + spouse + IRA in ±30d" },
        { field: "replacement_distinct_index", type: "boolean", required: true, constraint: "Correlated proxy tracking a distinct benchmark index" },
        { field: "drip_disabled_taxable", type: "boolean", required: true, constraint: "Auto-dividend reinvestment off to avoid accidental micro-buys" },
        { field: "immediate_reinvestment", type: "boolean", required: true, constraint: "Same-day swap to prevent 31-day cash drag" }
      ],
      mutations: [
        {
          id: "clean-index-swap",
          label: "SpecID S&P 500 to CRSP Total Market swap",
          diffSummary: "Harvests -$18,400 short-term loss lot; ±30d clean across all household & IRA accounts; DRIP off; reinvested same second into distinct total-market index.",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "Saves ~$6,800 in federal tax if the full loss offsets short-term gains taxed at 37%, while preserving 0.99 market beta correlation."
        },
        {
          id: "ira-wash-sale-trap",
          label: "Spouse Roth IRA auto-buys same ETF 12 days later",
          diffSummary: "Taxable harvest executes cleanly, but spouse's Roth IRA recurring contribution buys the exact sold ETF 12 days afterward.",
          severity: "breaking",
          failingChecks: [
            "wash_window_61d_clear: Roth IRA purchase inside +30d window violates IRC Section 1091 across household accounts"
          ],
          downstreamImpact: "IRS Revenue Ruling 2008-5 permanently disallows the taxable loss with NO basis step-up in the Roth IRA."
        },
        {
          id: "cash-sit-31-days",
          label: "Sell and hold cash for 31 days to avoid wash sale",
          diffSummary: "No replacement proxy bought; portfolio sits 100% uninvested during volatile rebound month while DRIP remains on for another lot.",
          severity: "breaking",
          failingChecks: [
            "immediate_reinvestment: 31-day cash gap introduces severe uncompensated market-timing risk",
            "drip_disabled_taxable: quarterly dividend payout on day 18 triggers partial wash sale"
          ],
          downstreamImpact: "Missing a 6% market bounce costs 3x more than the harvested tax savings."
        }
      ]
    }
  },
  {
    slug: "asset-location-tax-drag-optimization",
    term: "Asset location",
    aka: ["tax-efficient fund placement", "taxable vs Traditional vs Roth placement", "tax-adjusted asset allocation", "after-tax rebalancing"],
    domain: "financial-analysis-investing",
    short: "Places tax-inefficient income assets in tax-deferred shelters and tax-efficient equities in taxable or Roth accounts.",
    definition: "Asset allocation decides WHAT mix of equities, bonds, and alternatives to hold across your entire household portfolio, while Asset Location decides WHERE each asset sits across Taxable, Traditional Tax-Deferred (401k/IRA), and Tax-Free (Roth) accounts to minimize lifetime tax drag. Tax-inefficient assets that throw off ordinary-income distributions (corporate bonds, REITs, high-turnover active/factor funds) often fit inside Traditional tax-deferred accounts, whereas tax-efficient broad equity ETFs fit well in Taxable accounts (benefiting from qualified dividends, foreign tax credits, and loss harvesting) and higher-growth assets can benefit from tax-free compounding inside Roth accounts. Importantly, allocation weights must be evaluated on an after-tax basis because `$100k` in a Traditional IRA carries an embedded future tax liability unlike `$100k` in Roth.",
    voiceLineage: {
      primaryVoice: "John Bogle · Low-Cost Index Investing",
      secondaryVoice: "William Bernstein · After-Tax Asset Allocation",
      voiceId: "bogle-fama-portfolio",
      traditionNote: "Extends Bogle's relentless focus on keeping what you earn by treating annual tax drag with the same rigor as fund expense ratios."
    },
    typicalValues: [
      "Asset-location gains can be negative versus another placement. Results depend on returns, future tax rates, withdrawal timing and account balances.",
      "Tax drag ordering (highest to lowest): Taxable Bonds / REITs / High-Turnover Active > High-Dividend Value > Broad US/Intl Index ETFs > Municipal Bonds.",
      "After-tax dollar equivalence: `$100k` Traditional IRA at `25%` future tax rate equals `$75k` of true after-tax purchasing power (vs `$100k` Roth)."
    ],
    implementationNotes: [
      "Treat all household accounts (Taxable, Traditional, Roth) as one unified portfolio when setting target equity/bond weights rather than mirroring 60/40 inside every account.",
      "Place REITs, TIPS, high-yield/corporate bonds, and active multi-factor funds in Traditional tax-deferred accounts first.",
      "Hold broad-market total-stock ETFs (or municipal bonds for high-bracket bond needs) in Taxable accounts, and allocate foreign equities to Taxable when the Foreign Tax Credit outweighs non-qualified dividend drag.",
      "Weight each account on an after-tax basis (`Roth * 1.0`, `Traditional * (1 - future_tax_rate)`) so hidden embedded taxes do not silently skew risk exposure."
    ],
    antiPatterns: [
      "Mirroring an identical 60/40 stock/bond mix in every single account, paying top ordinary-income tax on bond interest in Taxable while sheltering tax-efficient ETFs in the IRA.",
      "Holding municipal bonds inside an IRA or 401(k), accepting lower tax-exempt yields inside an already tax-sheltered wrapper.",
      "Filling Roth space with low-yield cash or short-term Treasuries while holding high-expected-return equities in a heavily taxed account.",
      "Ignoring embedded tax liability in Traditional IRAs when computing true after-tax equity/bond exposure."
    ],
    triggerPhrases: [
      "asset location taxable vs Roth vs 401k",
      "where to put bonds vs stocks for taxes",
      "should I put REITs in IRA or taxable",
      "mirroring 60 40 across accounts mistake",
      "tax drag optimization portfolio",
      "municipal bonds in IRA mistake"
    ],
    companionTerms: ["tax-loss-harvesting-wash-sale-rule", "direct-indexing-custom-benchmarks", "portfolio-rebalancing-drift-bands"],
    relatedTerms: ["fama-french-factor-investing", "sequence-of-returns-drawdown-risk", "four-zero-nine-a-strike-price-qsbs", "capital-allocation-buybacks-dividends"],
    promptRule: "Optimize household asset location as one unified after-tax portfolio: put ordinary-income bonds/REITs in Traditional, highest-growth assets in Roth, and tax-efficient equity ETFs or munis in Taxable.",
    promptAvoid: "mirroring identical stock/bond splits in every account or placing tax-exempt municipal bonds inside tax-deferred retirement accounts.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Routing the exact same $1M 70/30 portfolio across Taxable, Traditional IRA, and Roth accounts. Sheltering bonds can reduce current tax drag. Check after-tax risk and future withdrawal taxes.",
      nodes: [
        { id: "target", label: "Nominal 70/30 Stock/Bond Mix", layer: "Policy" },
        { id: "taxable", label: "Taxable Brokerage ($450k)", layer: "Taxable" },
        { id: "trad", label: "Traditional 401k/IRA ($350k)", layer: "Tax-Deferred" },
        { id: "roth", label: "Roth IRA ($200k)", layer: "Tax-Free" },
        { id: "drag", label: "Annual Tax Drag Audit", layer: "After-Tax Yield" }
      ],
      edges: [
        { from: "target", to: "taxable" },
        { from: "target", to: "trad" },
        { from: "target", to: "roth" },
        { from: "taxable", to: "drag" },
        { from: "trad", to: "drag" },
        { from: "roth", to: "drag" }
      ],
      scenarios: [
        {
          id: "optimal-location",
          label: "Tax-Efficient Placement Example",
          nodeStates: { target: "healthy", taxable: "healthy", trad: "healthy", roth: "healthy", drag: "healthy" },
          summaryMetric: { label: "Annual Tax Drag", value: "0.14% (34 bps saved/yr in this example)" },
          explanation: "Taxable holds broad low-turnover Equity ETFs ($450k); Traditional shields all $300k Corporate Bonds/REITs + $50k Equities; Roth compounds $200k highest-growth Equities tax-free."
        },
        {
          id: "naive-mirror",
          label: "Naive 70/30 Mirrored in Every Account",
          nodeStates: { target: "healthy", taxable: "failed", trad: "degraded", roth: "degraded", drag: "failed" },
          summaryMetric: { label: "Annual Tax Drag", value: "0.48% ($4,800 a year, $3,400 more than the efficient example)" },
          explanation: "Taxable holds $135k of corporate bonds/REITs taxed at 37% ordinary income while Roth holds $60k of low-yield bonds instead of equities."
        }
      ]
    }
  },
  {
    slug: "fama-french-factor-investing",
    term: "Fama-French factor investing & return attribution",
    aka: ["Fama-French five-factor model", "smart beta factors", "SMB HML RMW CMA momentum", "factor alpha attribution"],
    domain: "financial-analysis-investing",
    short: "Explains equity returns via systematic factors (Market, Size, Value, Profitability, Investment, Momentum) over active hype.",
    definition: "The Fama-French five-factor model (and Carhart momentum extension) decomposes portfolio excess returns into systematic, empirically persistent factor premia: Market Beta (`Mkt-Rf`), Size (`SMB` — small minus big), Value (`HML` — cheap minus expensive), Profitability (`RMW` — robust minus weak), Investment (`CMA` — conservative minus aggressive), plus Momentum (`UMD`). Much of what expensive active managers market as stock-picking alpha collapses to static factor tilts that investors can harvest transparently at low cost. However, every factor endures multi-year or even decade-long underperformance regimes, so reaping factor premia requires strict discipline against performance chasing.",
    voiceLineage: {
      primaryVoice: "Eugene Fama · Asset Pricing & Factor Models",
      secondaryVoice: "Cliff Asness · Empirical Factor Investing",
      voiceId: "bogle-fama-portfolio",
      traditionNote: "Stands at the core of empirical asset pricing, separating compensated systematic factor exposures from true idiosyncratic manager alpha."
    },
    typicalValues: [
      "5-Factor regression: `R_p - R_f = α + β_mkt(Mkt-Rf) + s·SMB + h·HML + r·RMW + c·CMA + ε`.",
      "Historical long-run annualized premia (gross, U.S./global): Value `~2%–4%`, Profitability `~2%–3%`, Momentum `~4%–6%`, all with wide `5–10` year drawdowns.",
      "Require `t-stat > 3.0` (and out-of-sample persistence across geographies/asset classes) before trusting a claimed new factor in the factor zoo."
    ],
    implementationNotes: [
      "Run multi-factor return attribution on any active fund before paying `> 50 bps` fees — verify whether positive excess return survives after controlling for Beta, Size, Value, Quality, and Momentum.",
      "Combine negatively correlated factors (such as Value + Momentum + Profitability) to smooth multi-year tracking error and raise portfolio Sharpe ratio.",
      "Control turnover and trading costs explicitly — small-cap momentum strategies can lose their entire theoretical paper premium to bid-ask spreads and short-term capital gains.",
      "Check factor implementation intensity (tilt strength per unit of fee) so closet-index smart-beta funds do not charge active fees for trivial factor loading."
    ],
    antiPatterns: [
      "Paying `1.0%` active management fees for a fund whose Fama-French regression shows `α = -0.6%` and simple `0.4` Value + `0.3` Quality exposure.",
      "Abandoning a Value or Small-Cap tilt after 3–5 years of underperformance right before the factor spread mean-reverts.",
      "Data-mining a backtested factor from the 400+ academic factor zoo with no economic rationale or out-of-sample international validation.",
      "Evaluating a 1.3-beta growth fund against a 1.0-beta benchmark without adjusting for market beta exposure."
    ],
    triggerPhrases: [
      "Fama French five factor model",
      "factor investing value momentum quality",
      "is active manager alpha just factor beta",
      "SMB HML RMW CMA attribution",
      "smart beta factor zoo overfitting",
      "why value investing underperforms for years"
    ],
    companionTerms: ["direct-indexing-custom-benchmarks", "portfolio-rebalancing-drift-bands", "asset-location-tax-drag-optimization"],
    relatedTerms: ["irr-vs-public-market-equivalent", "sequence-of-returns-drawdown-risk", "multiple-testing-fdr-bonferroni", "regression-to-the-mean"],
    promptRule: "Decompose active returns with a Fama-French + Momentum regression before paying active fees, combine diversifying factors net of turnover/tax costs, and size tilts for multi-year drawdowns.",
    promptAvoid: "paying high active fees for disguised static factor beta or mining unvalidated backtest factors from the factor zoo.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "An active value manager delivered +11.4% excess return (+2.4% over the +9.0% market). Factor attribution reveals +2.9% came from cheap factor tilts while true alpha after the 0.9% fee was -0.5%.",
      modes: [
        {
          id: "factor-attribution",
          label: "Fama-French Factor Decomposition",
          rollup: "sum",
          reconciliationNote: "Market beta (+9.0%) + systematic Size/Value/Profitability tilts (+2.9%) + net manager skill/fee (-0.5%) sum exactly to +11.4%.",
          root: {
            label: "Total Portfolio Excess Return",
            value: "+11.4%",
            children: [
              { label: "Market Beta (1.0x Mkt-Rf)", value: "+9.0%", badge: "Market" },
              { label: "Value Tilt (HML)", value: "+1.4%", badge: "Factor" },
              { label: "Profitability Tilt (RMW)", value: "+1.1%", badge: "Factor" },
              { label: "Size Tilt (SMB)", value: "+0.4%", badge: "Factor" },
              { label: "Net True Alpha (after 0.9% fee)", value: "-0.5%", badge: "Fee Drag" }
            ]
          }
        },
        {
          id: "naive-alpha-view",
          label: "Unadjusted Benchmark View (Illusion)",
          rollup: "sum",
          reconciliationNote: "Without factor regression, +2.4% outperformance is misattributed entirely to manager stock-picking skill.",
          root: {
            label: "Total Portfolio Excess Return",
            value: "+11.4%",
            children: [
              { label: "Broad Market Benchmark", value: "+9.0%", badge: "Index" },
              { label: "Claimed Active Stock-Picking Alpha", value: "+2.4%", badge: "Unadjusted" }
            ]
          }
        }
      ]
    }
  },
  {
    slug: "portfolio-rebalancing-drift-bands",
    term: "Portfolio rebalancing",
    aka: ["tolerance band rebalancing", "5/25 rebalancing rule", "opportunistic rebalancing", "cash-flow rebalancing"],
    domain: "financial-analysis-investing",
    short: "Uses tolerance bands and incoming cash flows to cap equity risk drift without triggering excessive taxes or turnover.",
    definition: "Left unmanaged, higher-returning equities steadily expand beyond their target weight until a `60/40` portfolio quietly becomes an `80/20` portfolio right before a bear market. Rebalancing restores risk discipline by selling overweight assets and buying underweight ones, either on a fixed calendar schedule, via threshold drift bands (such as `±5%` absolute or Larry Swedroe's `5/25` rule — `±5%` absolute or `±25%` relative, whichever is tighter), or opportunistically through new deposits and dividends. In taxable accounts, combining cash-flow rebalancing with tax-sheltered IRA trades and `5%` threshold bands captures nearly all risk-control benefits while cutting realized capital-gains drag sharply.",
    voiceLineage: {
      primaryVoice: "John Bogle · Disciplined Indexing & Risk Control",
      secondaryVoice: "William Bernstein · Rebalancing Mechanics",
      voiceId: "bogle-fama-portfolio",
      traditionNote: "Treats rebalancing primarily as a risk-control and behavioral discipline tool, tuned to keep transaction costs and tax realization minimal."
    },
    typicalValues: [
      "Absolute band rule: rebalance when any major asset class drifts `±5` percentage points from target (e.g., `60%` equity triggers at `65%` or `55%`).",
      "`5/25` hybrid band rule: trigger at `min(±5% absolute, ±25% relative)` — prevents a `10%` small-cap sleeve from drifting to `15%` (`+50%` relative).",
      "Rebalancing frequency sweet spot: annual calendar or `5%` threshold bands outperform monthly rebalancing net of taxes and momentum capture."
    ],
    implementationNotes: [
      "Direct contributions and dividends toward underweight assets. Fund withdrawals from overweight assets first, subject to taxes and liquidity.",
      "Execute necessary sell-to-rebalance trades inside tax-advantaged accounts (401k/IRA) whenever possible to avoid capital gains.",
      "When selling inside taxable accounts, pick specific lots with the highest cost basis (or harvested losses) and rebalance only back to the band edge rather than all the way to target.",
      "Automate drift monitoring daily or bi-weekly with `±5%` bands so sharp intra-year crashes (like March 2020) trigger disciplined buying automatically."
    ],
    antiPatterns: [
      "Rebalancing weekly or monthly in a taxable account, generating heavy short-term capital gains while fighting equity momentum.",
      "Never rebalancing during a 5-year bull market so a retiree's `60/40` allocation silently drifts to `78/22` right before a `-35%` crash.",
      "Suspending rebalancing during a bear market out of fear — forfeiting the exact volatility-harvesting moment the policy was built for.",
      "Ignoring transaction fees and bid-ask spreads on tiny `0.5%` drift trades."
    ],
    triggerPhrases: [
      "portfolio rebalancing threshold bands",
      "5/25 rebalancing rule",
      "calendar vs threshold rebalancing",
      "tax efficient rebalancing strategy",
      "how often should I rebalance my portfolio",
      "cash flow rebalancing dividends"
    ],
    companionTerms: ["asset-location-tax-drag-optimization", "sequence-of-returns-drawdown-risk", "tax-loss-harvesting-wash-sale-rule"],
    relatedTerms: ["direct-indexing-custom-benchmarks", "fama-french-factor-investing", "regression-to-the-mean", "margin-of-safety-intrinsic-value"],
    promptRule: "Control risk drift using `±5%` or `5/25` tolerance bands, route incoming cash flows and tax-sheltered trades first, and never rebalance blindly on high-frequency taxable calendars.",
    promptAvoid: "monthly taxable rebalancing that triggers unnecessary capital gains or letting equity weights drift unchecked into a downturn.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Comparing three rebalancing policies across Risk-Drift Control, Taxable Tax Efficiency, Crash Opportunism, and Behavioral Simplicity.",
      axes: ["Risk-Drift Control", "Tax Efficiency", "Crash Opportunism", "Operational Simplicity"],
      options: [
        {
          id: "calendar-annual",
          label: "Annual Fixed Calendar Rebalance",
          scores: [74, 72, 48, 96],
          bestFor: "Tax-sheltered retirement accounts and hands-off investors wanting one predictable date per year.",
          avoidWhen: "Sharp intra-year drawdowns occur and recover between annual dates, missing opportunistic buys."
        },
        {
          id: "threshold-5-25",
          label: "Threshold Bands (5% / 25% Rule)",
          scores: [95, 82, 94, 70],
          bestFor: "Unified household portfolios monitoring drift bi-weekly to buy sharp crashes and cap equity risk.",
          avoidWhen: "Tight 1% bands are mistakenly chosen in taxable accounts, causing excessive turnover."
        },
        {
          id: "cashflow-only",
          label: "Cash-Flow & Dividend-Only Rebalance",
          scores: [62, 98, 55, 84],
          bestFor: "High-savings accumulation portfolios with large low-basis taxable gains where selling is costly.",
          avoidWhen: "Portfolio size dwarfs annual contributions so cash flows alone can no longer contain drift."
        }
      ],
      presets: [
        {
          id: "simple-ira-autopilot",
          label: "Hands-Off IRA Autopilot",
          recommendedOptionId: "calendar-annual",
          rationale: "Inside tax-sheltered accounts, an annual calendar rule gives clean discipline with near-zero effort."
        },
        {
          id: "institutional-discipline",
          label: "Strict Risk & Crash Discipline",
          recommendedOptionId: "threshold-5-25",
          rationale: "Tolerance bands immediately catch intra-year crashes while avoiding pointless trades during calm markets."
        },
        {
          id: "low-basis-taxable",
          label: "Large Low-Basis Taxable Accumulation",
          recommendedOptionId: "cashflow-only",
          rationale: "Redirecting new savings and dividends keeps tax realization at zero while nudging weights toward target."
        }
      ]
    }
  },
  {
    slug: "sequence-of-returns-drawdown-risk",
    term: "Sequence-of-returns risk & withdrawal guardrails",
    aka: ["sequence risk", "safe withdrawal rate SWR", "retirement red zone", "Guyton-Klinger guardrails"],
    domain: "financial-analysis-investing",
    short: "Early bear markets during active withdrawals permanently deplete shares even when long-run average returns look healthy.",
    definition: "Sequence-of-returns risk is the asymmetric danger that poor returns strike in the first `5–10` years of portfolio withdrawals (or late accumulation), forcing sales of depressed assets to fund fixed spending so the portfolio cannot recover when the bull market returns. Two portfolios with the exact same `7%` annualized 30-year return produce radically different outcomes under a `4%` inflation-adjusted withdrawal: early gains leave massive terminal wealth, whereas an early `-35%` drawdown can exhaust capital by Year 18. Mitigating sequence risk requires dynamic spending guardrails (cutting inflation adjustments or trimming spending `5%–10%` after severe drawdowns), a `2–5` year short-duration bond/TIPS liability buffer, or a rising-equity bond-tent glidepath through the retirement transition.",
    voiceLineage: {
      primaryVoice: "William Bernstein · Retirement Risk & Portfolio Survival",
      voiceId: "bogle-fama-portfolio",
      traditionNote: "Centers on Bernstein's survival-first planning principle: average returns fail retirees because path-dependent withdrawals turn early volatility into irreversible depletion."
    },
    typicalValues: [
      "Critical vulnerability window: `5` years before through `10` years after withdrawals begin (the retirement red zone).",
      "Baseline static 30-year Safe Withdrawal Rate (Trinity/Bengen): `3.5%–4.0%` real on `50/50–75/25` diversified portfolios; dynamic guardrails safely raise starting rates by `+0.5%–0.8%`.",
      "Bond-tent / cash-buffer sizing: `3–5` years of net portfolio withdrawals in TIPS/short Treasuries prevents forced equity liquidation in a bear market."
    ],
    implementationNotes: [
      "Stress-test withdrawal plans with historical rolling-cohort simulations (1929, 1966, 1973, 2000) and Monte Carlo runs with fat-tailed correlated drawdowns — never a straight-line average return.",
      "Implement explicit spending guardrails (e.g., skip CPI inflation raises after negative portfolio years; trim discretionary spend `10%` if current withdrawal rate breaches `5.2%`).",
      "Fund a dedicated `3–5` year TIPS ladder or short-duration bond tent entering retirement so fixed spending draws from safe assets during equity bear markets.",
      "Coordinate Roth conversions and capital-gains harvesting in early low-income retirement years to lower future RMD tax spikes."
    ],
    antiPatterns: [
      "Modeling retirement longevity with a constant `7%` annual return spreadsheet that hides path-dependent early crash depletion.",
      "Committing to a rigid inflation-adjusted `5%` withdrawal rate with zero flexibility to pause discretionary spending during a `-40%` equity drawdown.",
      "Holding 100% equities into Day 1 of retirement with no bond tent, or panicking into 100% cash and locking in inflation erosion.",
      "Ignoring the compounding impact of `1.0%+` advisory and fund fees, which directly reduces Safe Withdrawal Rate by roughly half the fee rate."
    ],
    triggerPhrases: [
      "sequence of returns risk",
      "safe withdrawal rate 4 percent rule",
      "early retirement crash depletion",
      "dynamic withdrawal guardrails",
      "bond tent rising equity glidepath",
      "why average return fails in retirement"
    ],
    companionTerms: ["portfolio-rebalancing-drift-bands", "asset-location-tax-drag-optimization", "margin-of-safety-intrinsic-value"],
    relatedTerms: ["fama-french-factor-investing", "direct-indexing-custom-benchmarks", "tax-loss-harvesting-wash-sale-rule", "power-law-heavy-tail-clt"],
    promptRule: "Stress-test withdrawal plans across adverse early-return historical sequences rather than constant average returns, and pair a 3–5 year safe bond tent with flexible spending guardrails.",
    promptAvoid: "projecting retirement survival with straight-line average return assumptions or enforcing rigid fixed withdrawals through deep early bear markets.",
    demoConfig: {
      archetype: "funnel-flow-sankey",
      caption: "Remaining real principal on a $1,000k portfolio hit by a -30% Year-1/2 bear market while withdrawing $45k annually real. Fixed withdrawals bleed principal to $280k by Year 15; a bond tent + 10% spending guardrail preserves $740k.",
      modes: [
        {
          id: "rigid-withdrawal-crash",
          label: "Rigid $45k Fixed Withdrawal (No Guardrails)",
          headlineMetric: { label: "Year-15 Real Principal Left", value: "$280k (28%)" },
          steps: [
            { label: "Start of Retirement ($1,000k)", count: 1000, pctOfStart: 100 },
            { label: "Year 2 After -30% Crash + Forced Sales ($640k)", count: 640, pctOfStart: 64, dropoffNote: "Selling depressed equities locks in permanent share loss" },
            { label: "Year 8 Mid-Horizon ($460k)", count: 460, pctOfStart: 46, dropoffNote: "Withdrawal rate climbs to 9.8% of remaining balance" },
            { label: "Year 15 Near-Depletion ($280k)", count: 280, pctOfStart: 28, dropoffNote: "On track to run out by Year 20 despite 7% avg return" }
          ]
        },
        {
          id: "bond-tent-guardrails",
          label: "4-Yr Bond Tent + Dynamic Guardrails",
          headlineMetric: { label: "Year-15 Real Principal Left", value: "$740k (74%)" },
          steps: [
            { label: "Start of Retirement ($1,000k)", count: 1000, pctOfStart: 100 },
            { label: "Year 2 After -30% Crash ($820k)", count: 820, pctOfStart: 82, dropoffNote: "Spending drawn from TIPS tent; equities untouched" },
            { label: "Year 8 Post-Recovery ($780k)", count: 780, pctOfStart: 78, dropoffNote: "Temporary 10% guardrail cut preserved equity shares" },
            { label: "Year 15 Sustainable Capital ($740k)", count: 740, pctOfStart: 74, dropoffNote: "Full 30+ year horizon remains safely funded" }
          ]
        }
      ]
    }
  },
  {
    slug: "net-present-value-vs-irr",
    term: "Net present value (NPV) vs. IRR",
    aka: [
      "npv vs irr",
      "capital budgeting decision",
      "internal rate of return",
      "discounted cash flow project analysis",
      "incremental irr"
    ],
    domain: "financial-analysis-investing",
    short: "Discount the cash flows a project adds; when options compete, choose higher NPV over higher IRR.",
    definition: "Net present value is the sum of a project's incremental cash flows from today on, including what you must still invest, with later ones discounted to today. IRR is the discount rate that makes that sum zero, so it is a percentage and says nothing about size. Accept an independent project when its NPV is positive, and leave out money already spent. When you can pick only one option, or when cash flows change sign more than once, decide on NPV, because IRR can favor a smaller gain or have more than one answer.",
    voiceLineage: {
      primaryVoice: "Aswath Damodaran · Capital Budgeting",
      voiceId: "damodaran-buffett",
      traditionNote: "This idea belongs to the corporate finance tradition of judging an investment by the value it adds today, using only the cash flows that the decision changes."
    },
    typicalValues: [
      "NPV = sum of CF_t / (1 + r)^t, where t = 0 is today and r is the discount rate for one period.",
      "Independent project: accept when NPV is above 0. Mutually exclusive projects: take the highest positive NPV.",
      "Cash flows of -1,000, +2,300 and -1,320, one year apart, have two IRRs: 10% and 20%.",
      "If mutually exclusive projects have different lives and will be repeated, compare equivalent annual annuities instead of raw NPV."
    ],
    implementationNotes: [
      "Forecast cash flows with the project and without it, and use the difference. Include taxes, working capital, lost sales of existing products and the value of assets you could have used elsewhere.",
      "Remove sunk costs, meaning money that is already spent and cannot be recovered whichever way you decide.",
      "Choose a discount rate that matches the risk of the project, and keep nominal cash flows with nominal rates.",
      "In Excel, NPV() treats its first value as one period away. Add today's cash flow outside the function, as in =NPV(10%, B2:B6) + B1.",
      "For competing projects, also compute the IRR of the larger minus the smaller. If both use the same discount rate and the extra cash flows change sign once, the larger is better when that IRR is above the rate."
    ],
    antiPatterns: [
      "Ranking mutually exclusive projects by IRR, which can pick a small project that adds less value.",
      "Subtracting past research or study costs from NPV, which can reject a project that adds value from today onward.",
      "Counting all revenue of a new product, including sales it takes from existing products, which overstates NPV.",
      "Putting today's investment inside the Excel NPV() range, which discounts every cash flow by one period too many.",
      "Subtracting interest from cash flows that are discounted at WACC, which counts the cost of debt twice."
    ],
    triggerPhrases: [
      "npv and irr give different answers",
      "which project should we choose, higher irr or higher npv",
      "should i include money already spent in the npv",
      "irr returns two different values",
      "how to decide if an investment is worth it",
      "excel npv result looks wrong",
      "compare two projects of different size"
    ],
    companionTerms: [
      "dcf-wacc-terminal-value-sensitivity",
      "roic-vs-wacc-value-creation",
      "capital-allocation-buybacks-dividends"
    ],
    relatedTerms: [
      "irr-vs-public-market-equivalent",
      "ebitda-vs-free-cash-flow",
      "margin-of-safety-intrinsic-value",
      "working-capital-cash-conversion-cycle"
    ],
    promptRule: "Count incremental cash flows from today on, today's outlay included, discounted at a rate that matches their risk. Among exclusive projects, pick the highest positive NPV, over a common horizon if they repeat, and show IRR beside it.",
    promptAvoid: "ranking competing projects by IRR, counting sunk costs, or trusting one IRR when cash flows change sign more than once.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Only one project can be funded, and the discount rate is 10%. Large already had an $800 study that cannot be recovered. IRR and sunk costs both point to Small. NPV from today points to Large.",
      leftTable: {
        name: "projects",
        columns: ["project", "already_spent", "cost_now", "cash_in_year_1"],
        rows: [
          ["Small", 0, 1000, 1500],
          ["Large", 800, 10000, 12000]
        ]
      },
      modes: [
        {
          id: "rank-by-irr",
          label: "Rank by IRR",
          sqlSnippet: "SELECT project,\n  ROUND(100.0 * cash_in_year_1 / cost_now - 100, 1) AS irr_pct\nFROM projects\nORDER BY irr_pct DESC;",
          outputColumns: ["project", "irr_pct"],
          outputRows: [
            ["Small", "50.0"],
            ["Large", "20.0"]
          ],
          status: "error",
          metricReadout: {
            label: "Project chosen",
            value: "Small",
            delta: "Gives up $545.45 of NPV"
          },
          highlightRows: [0]
        },
        {
          id: "npv-with-sunk-cost",
          label: "NPV with sunk cost included",
          sqlSnippet: "SELECT project,\n  ROUND(cash_in_year_1 / 1.10 - cost_now - already_spent, 2) AS npv\nFROM projects\nORDER BY npv DESC;",
          outputColumns: ["project", "npv"],
          outputRows: [
            ["Small", 363.64],
            ["Large", 109.09]
          ],
          status: "error",
          metricReadout: {
            label: "Project chosen",
            value: "Small",
            delta: "The $800 is gone either way"
          },
          highlightRows: [0]
        },
        {
          id: "npv-incremental",
          label: "NPV from today onward",
          sqlSnippet: "SELECT project,\n  ROUND(cash_in_year_1 / 1.10 - cost_now, 2) AS npv\nFROM projects\nORDER BY npv DESC;",
          outputColumns: ["project", "npv"],
          outputRows: [
            ["Large", 909.09],
            ["Small", 363.64]
          ],
          status: "ok",
          metricReadout: {
            label: "Project chosen",
            value: "Large",
            delta: "+$545.45 NPV vs. Small"
          },
          highlightRows: [0]
        },
        {
          id: "incremental-irr",
          label: "Check: IRR of Large minus Small",
          sqlSnippet: "SELECT\n  l.cost_now - s.cost_now AS extra_cost,\n  l.cash_in_year_1 - s.cash_in_year_1 AS extra_cash,\n  ROUND(100.0 * (l.cash_in_year_1 - s.cash_in_year_1)\n    / (l.cost_now - s.cost_now) - 100, 1) AS incremental_irr_pct\nFROM projects l\nCROSS JOIN projects s\nWHERE l.project = 'Large' AND s.project = 'Small';",
          outputColumns: ["extra_cost", "extra_cash", "incremental_irr_pct"],
          outputRows: [
            [9000, 10500, "16.7"]
          ],
          status: "ok",
          metricReadout: {
            label: "Incremental IRR",
            value: "16.7%",
            delta: "Above the 10% rate, so Large wins"
          }
        }
      ]
    }
  },
  {
    slug: "burn-rate",
    term: "Burn rate",
    aka: ["cash burn", "gross burn", "net burn", "monthly cash burn"],
    domain: "financial-analysis-investing",
    short: "Burn rate measures how quickly a company spends cash, before or after counting cash coming in.",
    definition: "Burn rate is the amount of cash a company uses over a period, usually a month. Gross burn counts cash spent on operations, while net burn subtracts operating cash received. Accounting losses can include expenses that use no cash, so they can give a misleading estimate of how long cash will last. Use gross burn to track spending and net burn to estimate cash runway.",
    voiceLineage: {
      primaryVoice: "Aswath Damodaran · Burn rate",
      voiceId: "damodaran-buffett",
      traditionNote: "Corporate finance distinguishes cash movements from reported earnings when assessing how long a business can fund its operations."
    },
    typicalValues: [
      "Gross operating burn equals cash paid for operations during the month.",
      "Net operating burn equals gross operating burn minus operating cash received.",
      "Estimated runway in months equals available cash divided by positive average monthly net burn, assuming the rate stays constant.",
      "When net burn is zero or negative, the constant-rate calculation gives no finite cash exhaustion date."
    ],
    implementationNotes: [
      "Choose complete calendar months and collect actual payments and receipts from cash records.",
      "Separate operating transactions from financing proceeds and identify unusual payments.",
      "Calculate gross and net burn for each month, then average net burn across a stated period.",
      "Divide available cash by positive average monthly net burn and label the result as an estimate.",
      "Build a month-by-month cash forecast when planned hiring, purchases or collections will change the rate."
    ],
    antiPatterns: [
      "Using gross burn for runway while customers keep paying understates how long cash will last.",
      "Subtracting unpaid invoices from spending understates net burn because the cash has yet to arrive.",
      "Counting investment proceeds as operating receipts makes fundraising look like an improvement in operations.",
      "Using accounting losses as cash burn lets noncash expenses distort the runway estimate.",
      "Dividing by zero or negative net burn produces an undefined or misleading runway."
    ],
    triggerPhrases: [
      "how fast are we burning cash",
      "gross burn vs net burn",
      "how many months of cash do we have left",
      "calculate startup runway",
      "why is cash burn different from net loss",
      "does fundraising count as cash coming in"
    ],
    companionTerms: ["accrual-vs-cash-accounting", "unit-economics-burn-multiple"],
    relatedTerms: [
      "three-statement-financial-linkage",
      "working-capital-cash-conversion-cycle",
      "ebitda-vs-free-cash-flow",
      "liquidity"
    ],
    promptRule: "Calculate gross and net operating burn from cash transactions. Estimate runway using available cash and positive average monthly net burn, stating the averaging period and assumptions.",
    promptAvoid: "accounting losses, financing proceeds or gross spending as substitutes for net operating burn",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "The company has 240,000 in available cash. If last month's payments and collections continue, ignoring collections gives 4 months of runway instead of 12.",
      leftTable: {
        name: "cash",
        columns: ["available", "paid", "collected"],
        rows: [
          [240000, 60000, 40000]
        ]
      },
      modes: [
        {
          id: "gross",
          label: "Ignore customer collections",
          sqlSnippet: "SELECT available / paid AS runway_months\nFROM cash;",
          outputColumns: ["runway_months"],
          outputRows: [
            [4]
          ],
          status: "error",
          metricReadout: {
            label: "Estimated runway",
            value: "4 months",
            delta: "Assumes collections stop"
          },
          highlightRows: [0]
        },
        {
          id: "net",
          label: "Use net cash burn",
          sqlSnippet: "SELECT available / (paid - collected) AS runway_months\nFROM cash\nWHERE paid > collected;",
          outputColumns: ["runway_months"],
          outputRows: [
            [12]
          ],
          status: "ok",
          metricReadout: {
            label: "Estimated runway",
            value: "12 months",
            delta: "240,000 divided by 20,000"
          }
        }
      ]
    }
  },
  {
    slug: "cap-table",
    term: "Cap table",
    aka: [
      "capitalization table",
      "capitalisation table",
      "equity ownership table",
      "fully diluted cap table"
    ],
    domain: "financial-analysis-investing",
    short: "A cap table records who owns company shares and who holds rights to receive shares later.",
    definition: "A cap table is a record of a company's shareholders, their shares and other securities that can become shares. Outstanding ownership measures shares currently held, while fully diluted ownership models what each holder would own after assumed exercises and conversions. Leaving out options or convertible securities can overstate an existing shareholder's stake. State which securities and unused option reserves count before comparing percentages.",
    voiceLineage: {
      primaryVoice: "Aswath Damodaran · Cap table",
      voiceId: "damodaran-buffett",
      traditionNote: "Equity valuation accounts for competing claims on a business before assigning a share of its value to any holder."
    },
    typicalValues: [
      "Outstanding ownership equals a holder's outstanding shares divided by total outstanding shares on the same basis.",
      "Fully diluted ownership uses the holder's modeled common shares divided by total modeled common shares.",
      "Include ungranted option reserves when the agreed definition of fully diluted shares includes them.",
      "Reconcile each ownership view to 100% before rounding, including any reserve shown separately."
    ],
    implementationNotes: [
      "Choose an effective date and reconcile each holder's shares by class against issuance and transfer records.",
      "Record outstanding options, warrants and convertible instruments separately from issued shares.",
      "Read the conversion terms and document any assumptions needed to calculate common share equivalents.",
      "Separate granted options from the unused reserve and state whether the reserve enters the diluted total.",
      "Calculate outstanding and fully diluted percentages separately, then reconcile both totals."
    ],
    antiPatterns: [
      "Labeling outstanding ownership as fully diluted overstates existing holders' stakes when additional shares could be issued.",
      "Adding granted options to a reserve that already includes them double-counts potential shares.",
      "Treating the amount invested in a convertible note as a share count produces an invalid ownership percentage.",
      "Counting preferred shares alongside their converted common shares inflates the diluted denominator.",
      "Leaving the conversion assumptions undocumented makes the modeled ownership impossible to reproduce."
    ],
    triggerPhrases: [
      "who owns what percentage of the company",
      "build a startup capitalization table",
      "fully diluted vs outstanding shares",
      "how do options affect founder ownership",
      "include convertible notes in cap table",
      "does the unused option pool count"
    ],
    companionTerms: ["cap-table-post-money-safe-dilution", "pro-rata-rights-option-pool-shuffle"],
    relatedTerms: [
      "liquidation-preference-waterfall",
      "four-zero-nine-a-strike-price-qsbs",
      "enterprise-value-vs-equity-value"
    ],
    promptRule: "Show outstanding and fully diluted ownership separately. Model each security under documented conversion terms, state the unused pool treatment and reconcile each view to 100%.",
    promptAvoid: "omitted convertibles, double-counted options or ownership percentages with an unstated denominator",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "The founder holds 6,000 of 8,000 outstanding shares. This diluted scenario adds 500 option shares, 500 unused reserve shares and 1,000 shares from an assumed note conversion.",
      modes: [
        {
          id: "incomplete",
          label: "Mistake: call outstanding shares fully diluted",
          root: {
            label: "Incomplete diluted total",
            value: "8000",
            children: [
              {
                label: "Founder",
                value: "6000",
                badge: "75%"
              },
              {
                label: "Investor",
                value: "2000",
                badge: "25%"
              }
            ]
          },
          reconciliationNote: "These percentages describe outstanding shares. The claimed diluted total omits 2,000 potential shares.",
          rollup: "sum"
        },
        {
          id: "diluted",
          label: "Include all modeled shares",
          root: {
            label: "Fully diluted shares",
            value: "10000",
            children: [
              {
                label: "Founder",
                value: "6000",
                badge: "60%"
              },
              {
                label: "Investor",
                value: "2000",
                badge: "20%"
              },
              {
                label: "Granted options",
                value: "500",
                badge: "5%"
              },
              {
                label: "Unused option reserve",
                value: "500",
                badge: "5%"
              },
              {
                label: "Note holder after conversion",
                value: "1000",
                badge: "10%"
              }
            ]
          },
          reconciliationNote: "The scenario includes the unused reserve and assumes the note converts into 1,000 shares. The founder's 6,000 shares represent 60% of the diluted total.",
          rollup: "sum"
        }
      ]
    }
  }
];

