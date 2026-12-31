/** Places to read more, each opened and checked against the term before it was added. */
export interface Source {
  title: string;
  by: string;
  year?: number;
  url: string;
  about: string;
}

export const SOURCES: Readonly<Record<string, readonly Source[]>> = {
  'cache-stampede-singleflight': [
    {
      title: 'Scaling Memcache at Facebook',
      by: 'Nishtala and others, NSDI',
      year: 2013,
      url: 'https://www.usenix.org/conference/nsdi13/technical-sessions/presentation/nishtala',
      about: 'Leases that let one request refill a key while the rest wait or take the old value.',
    },
    {
      title: 'Optimal Probabilistic Cache Stampede Prevention',
      by: 'Vattani, Chierichetti and Lowenstein, VLDB',
      year: 2015,
      url: 'https://www.vldb.org/pvldb/vol8/p886-vattani.pdf',
      about: 'Refreshing a key at random just before it expires, so it never runs out for everyone at once.',
    },
    {
      title: 'singleflight',
      by: 'Go package documentation',
      url: 'https://pkg.go.dev/golang.org/x/sync/singleflight',
      about: 'The small library that makes duplicate calls share one result.',
    },
  ],
  'shift-left': [
    {
      title: 'Shift-left testing',
      by: 'Wikipedia',
      url: 'https://en.wikipedia.org/wiki/Shift-left_testing',
      about: 'Where the name comes from, and four ways teams test earlier.',
    },
    {
      title: 'What Is Shifting Left?',
      by: 'Confluent',
      url: 'https://www.confluent.io/learn/what-is-shift-left/',
      about: 'The same idea for data: check and clean it close to where it is made.',
    },
  ],
  'agent-harness': [
    { title: "How Claude Code works", by: "Anthropic", url: "https://code.claude.com/docs/en/how-claude-code-works", about: "It explains how the harness manages tools, context and permissions around the model." },
  ],
  'few-shot-prompting': [
    { title: "Prompt design strategies", by: "Google", url: "https://ai.google.dev/gemini-api/docs/prompting-strategies", about: "It compares prompts with and without examples and shows why consistent formatting matters." },
    { title: "Prompting best practices", by: "Anthropic", url: "https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices", about: "It explains how relevant, varied examples help prevent models from copying unintended patterns." },
  ],
  'retrieval-augmented-generation': [
    { title: "Retrieval augmented generation (RAG) and indexes in Microsoft Foundry", by: "Microsoft", url: "https://learn.microsoft.com/en-us/azure/foundry/concepts/retrieval-augmented-generation?view=foundry-classic", about: "It walks through finding source material, adding it to the question and generating a cited response." },
    { title: "Retrieval-Augmented Generation (RAG) Evaluators for Generative AI", by: "Microsoft", url: "https://learn.microsoft.com/en-us/azure/foundry/concepts/evaluation-evaluators/rag-evaluators", about: "It distinguishes the quality of retrieved documents from how well the response follows the supplied evidence." },
  ],
  'vector-database': [
    { title: "pgvector: Open-source vector similarity search for Postgres", by: "pgvector contributors", url: "https://github.com/pgvector/pgvector", about: "It documents vector storage in PostgreSQL, distance operators, exact search and the speed and recall tradeoffs of approximate indexes." },
    { title: "Check data freshness", by: "Pinecone", url: "https://docs.pinecone.io/guides/data/check-data-freshness", about: "It explains why Pinecone queries can lag behind writes and how to check whether changes are visible." },
  ],
  'compositing': [
    { title: "Compositing and Blending Level 1", by: "W3C", url: "https://www.w3.org/TR/compositing-1/", about: "The specification explains layer compositing and gives the equations for straight and premultiplied color." },
    { title: "Importing and interpreting footage items in After Effects", by: "Adobe", url: "https://helpx.adobe.com/after-effects/desktop/work-with-footage-items/import-and-interpret-footage-items/importing-interpreting-footage-items.html", about: "Adobe shows how incorrect alpha interpretation produces visible halos and how to correct it." },
  ],
  'backtesting': [
    { title: "Strategies", by: "TradingView", url: "https://www.tradingview.com/pine-script-docs/concepts/strategies/", about: "The Pine Script guide explains historical order execution, commissions, slippage and out-of-sample testing." },
    { title: "Research Guide", by: "QuantConnect", url: "https://www.quantconnect.com/docs/v2/writing-algorithms/key-concepts/research-guide", about: "The guide shows how lookahead bias, survivorship bias and repeated strategy selection distort backtests." },
  ],
  'liquidity': [
    { title: "Understanding the CME Liquidity Tool Methodology", by: "CME Group", url: "https://www.cmegroup.com/education/articles-and-reports/understanding-the-cme-liquidity-tool-methodology", about: "CME explains how to measure book depth and calculate trading costs across price levels for a given order size." },
    { title: "Types of Orders", by: "U.S. Securities and Exchange Commission", url: "https://www.investor.gov/introduction-investing/investing-basics/how-stock-markets-work/types-orders", about: "The guide explains the execution price uncertainty of market orders and the price restrictions on limit orders." },
  ],
  'maximum-drawdown': [
    { title: "maxdrawdown: Compute maximum drawdown for one or more price series", by: "MathWorks", url: "https://www.mathworks.com/help/finance/maxdrawdown.html", about: "MathWorks explains percentage drawdown and shows how to identify the beginning and end of the largest decline." },
    { title: "Objectives", by: "QuantConnect", url: "https://www.quantconnect.com/docs/v2/cloud-platform/optimization/objectives", about: "The drawdown section gives the peak-to-trough formula and illustrates the time ordering on an equity curve." },
  ],
  'mean-reversion': [
    { title: "15.4 Discovering Cointegrated Pairs", by: "Daniel P. Palomar", url: "https://portfoliooptimizationbook.com/book/15.4-discovering-pairs.html", about: "Explains how unit root tests and half-life estimates help assess whether a spread returns to its mean." },
    { title: "Pairs Trading: A Change Point Perspective", by: "Baojun Dou, Shakeel Gavioli-Akilagun, Sudhir Tiwari and Qiwei Yao", url: "https://arxiv.org/abs/2612.35567", about: "Studies how to detect changes in the strength of mean reversion and decide when to pause a strategy." },
  ],
  'paper-trading': [
    { title: "Paper Trading", by: "Alpaca", url: "https://docs.alpaca.markets/us/docs/paper-trading", about: "Describes how Alpaca simulates orders and which live execution effects its paper account leaves out." },
    { title: "Placing Orders", by: "Alpaca", url: "https://docs.alpaca.markets/us/docs/orders-at-alpaca", about: "Explains order submission, buying power and the states an order can pass through before completion." },
  ],
  'position-sizing': [
    { title: "Proper Position Size", by: "CME Group", url: "https://www.cmegroup.com/education/courses/trade-and-risk-management/proper-position-size", about: "Shows how account risk, stop distance and tick value determine the number of contracts to trade." },
    { title: "Stop Orders: Factors to Consider During Volatile Markets", by: "FINRA", url: "https://www.finra.org/investors/insights/stop-orders-factors-consider-during-volatile-markets", about: "Explains why the execution price of a stop order can differ substantially from its trigger price." },
  ],
  'rest-api': [
    { title: "Chapter 5: Representational State Transfer (REST)", by: "Roy Thomas Fielding", url: "https://ics.uci.edu/~fielding/pubs/dissertation/rest_arch_style.htm", about: "Defines REST through constraints including stateless requests, resource identification and links that guide client interactions." },
    { title: "RFC 9110: HTTP Semantics", by: "Roy T. Fielding, Mark Nottingham and Julian Reschke", url: "https://www.rfc-editor.org/rfc/rfc9110.html", about: "Specifies HTTP methods, safe and idempotent operations, response status codes and the Location header." },
  ],
  'average-revenue-per-user': [
    { title: "Average revenue per user (ARPU)", by: "AppsFlyer", url: "https://www.appsflyer.com/glossary/arpu/", about: "Explains how the reporting period and user population determine the revenue average." },
    { title: "Average revenue per paying user (ARPPU)", by: "AppsFlyer", url: "https://www.appsflyer.com/glossary/arppu/", about: "Explains how restricting the denominator to paying users changes the question the metric answers." },
  ],
  'churn-rate': [
    { title: "Report: Customer Churn Rate", by: "ChartMogul", url: "https://help.chartmogul.com/article/203-chart-customer-churn-rate", about: "Shows how the starting customer count, new subscriptions and reactivations affect measured churn." },
    { title: "Monthly to Annual Churn Rate Calculator", by: "MaxLTV", url: "https://maxltv.ai/churn-rate-calculator/", about: "Works through monthly retention compounding and the error from multiplying monthly churn by 12." },
  ],
  'anomaly-detection': [
    { title: "Using CloudWatch anomaly detection", by: "Amazon Web Services", url: "https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/CloudWatch_Anomaly_Detection.html", about: "Explains how historical baselines, threshold width and excluded training periods affect anomaly detection." },
  ],
  'schema-drift': [
    { title: "Schema drift in mapping data flow", by: "Microsoft", url: "https://learn.microsoft.com/en-us/azure/data-factory/concepts-data-flow-schema-drift", about: "Describes how added, removed and changed source fields affect data pipelines." },
    { title: "Schema Evolution and Compatibility for Schema Registry on Confluent Platform", by: "Confluent", url: "https://docs.confluent.io/platform/current/schema-registry/fundamentals/schema-evolution.html", about: "Explains how reader requirements and schema formats determine which structural changes are compatible." },
  ],
  'data-lake': [
    { title: "What is a Data Lake?", by: "Amazon Web Services", url: "https://aws.amazon.com/what-is/data-lake/", about: "Explains why lakes retain original formats and how cataloging helps people discover stored data." },
    { title: "AWS Serverless Data Analytics Pipeline", by: "Amazon Web Services", url: "https://docs.aws.amazon.com/pdfs/whitepapers/latest/aws-serverless-data-analytics-pipeline/aws-serverless-data-analytics-pipeline.pdf#page=17", about: "Shows how a lake catalog can record physical locations, schemas, field definitions and data owners." },
  ],
  'data-mart': [
    { title: "What is a Data Mart?", by: "Amazon Web Services", url: "https://aws.amazon.com/what-is/data-mart/", about: "Explains the departmental scope of a mart and the different ways teams can supply its data." },
    { title: "Conformed Facts", by: "Kimball Group", url: "https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/conformed-fact/", about: "Explains when measures across tables need identical definitions and when they need different names." },
  ],
  'data-warehouse': [
    { title: "Introduction to Data Warehousing Concepts", by: "Oracle", url: "https://docs.oracle.com/en/database/oracle/oracle-database/18/dwhsg/introduction-data-warehouse-concepts.html", about: "Explains historical analysis, integration across sources and the reasons for separating analytical workloads from transactions." },
    { title: "Working with DB instance read replicas", by: "Amazon Web Services", url: "https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_ReadRepl.html", about: "Describes how Amazon RDS read replicas can serve reporting queries and why their results can lag behind the primary database." },
  ],
  'foreign-key': [
    { title: "Constraints: Foreign Keys", by: "PostgreSQL Global Development Group", url: "https://www.postgresql.org/docs/current/ddl-constraints.html#DDL-CONSTRAINTS-FK", about: "Explains foreign key declarations, nullable references, delete actions and why PostgreSQL leaves indexing the referencing columns to the table designer." },
  ],
  'primary-key': [
    { title: "5.5. Constraints", by: "PostgreSQL Global Development Group", url: "https://www.postgresql.org/docs/current/ddl-constraints.html", about: "The PostgreSQL documentation explains how primary keys enforce uniqueness and non-null values across one or more columns." },
    { title: "Database design basics", by: "Microsoft", url: "https://support.microsoft.com/en-us/access/database-design-basics", about: "The guide explains how to choose an identifier that stays stable when other record details change." },
  ],
  'heatmap': [
    { title: "seaborn.heatmap", by: "Michael Waskom and the seaborn contributors", url: "https://seaborn.pydata.org/generated/seaborn.heatmap.html", about: "The documentation shows how a heatmap maps matrix values to colors and how to set limits, annotations and missing-cell masks." },
    { title: "seaborn.clustermap", by: "Michael Waskom and the seaborn contributors", url: "https://seaborn.pydata.org/generated/seaborn.clustermap.html", about: "The examples show how row scaling and clustering change the patterns visible in a heatmap." },
  ],
  'histogram': [
    { title: "1.3.3.14. Histogram", by: "NIST/SEMATECH", url: "https://www.itl.nist.gov/div898/handbook/eda/section3/histogra.htm", about: "The handbook explains histogram construction and the difference between relative counts and probability density." },
    { title: "Histograms and frequency polygons", by: "ggplot2 authors", url: "https://ggplot2.tidyverse.org/reference/geom_histogram.html", about: "The documentation demonstrates how bin widths, boundaries and unequal intervals affect the displayed distribution." },
  ],
  'scatter-plot': [
    { title: "1.3.3.26. Scatter Plot", by: "NIST/SEMATECH", url: "https://www.itl.nist.gov/div898/handbook/eda/section3/scatterp.htm", about: "The handbook explains paired coordinates, common relationship shapes and why a scatter plot cannot establish causation." },
  ],
  'stacked-bar-chart': [
    { title: "Parts of a whole: Stacked bar charts", by: "Office for National Statistics", url: "https://service-manual.ons.gov.uk/data-visualisation/chart-types/stacked-bar-charts", about: "The guide explains how to choose between absolute and percentage stacks and why middle segments are difficult to compare." },
  ],
  'click-through-rate': [
    { title: "Clickthrough rate (CTR): Definition", by: "Google Ads Help", url: "https://support.google.com/google-ads/answer/2615875?hl=en", about: "Google defines CTR using clicks and impressions and gives a worked percentage example." },
    { title: "Clicks and Sessions Discrepancy for Google Ads and Google Analytics: Troubleshoot", by: "Google Ads Help", url: "https://support.google.com/google-ads/answer/14452452?hl=en-en", about: "Google explains why repeated ad clicks and website sessions can produce different counts." },
  ],
  'conversion-rate': [
    { title: "Behavior reports", by: "Shopify Help Center", url: "https://help.shopify.com/en/manual/reports-and-analytics/shopify-reports/report-types/default-reports/behaviour-reports", about: "Shopify explains why sessions with completed checkouts can differ from the number of orders." },
    { title: "How Amplitude computes conversions through funnels", by: "Amplitude", url: "https://amplitude.com/docs/analytics/charts/funnel-analysis/funnel-analysis-how-amplitude-computes-conversions", about: "Amplitude explains how entry events, conversion windows and counting units determine who qualifies as converted." },
  ],
  'return-on-ad-spend': [
    { title: "ROAS: How to Calculate Return on Ad Spend (2026)", by: "Shopify", url: "https://www.shopify.com/blog/roas", about: "Shopify explains the revenue-to-spend formula and how product and fulfillment costs determine break-even ROAS." },
    { title: "Understand your Conversion Lift based on users measurement data", by: "Google Ads Help", url: "https://support.google.com/google-ads/answer/14102450?hl=en", about: "Google distinguishes attributed ROAS from incremental ROAS measured with treatment and control groups." },
  ],
  'burn-rate': [
    { title: "How to calculate startup burn rate", by: "Matthew Speiser, Mercury", url: "https://mercury.com/blog/calculate-startup-cash-burn-rate", about: "It explains gross and net cash burn, which transactions to exclude and when a constant runway estimate can mislead." },
    { title: "Startup Board Financial Package: Q4 Checklist", by: "Kruze Consulting", url: "https://kruzeconsulting.com/blog/startup-board-financial-package-q4/", about: "It shows how startup accountants present operating cash spending, customer collections and average net burn together." },
  ],
  'cap-table': [
    { title: "What is a cap table? A founder's guide", by: "The Carta Team", url: "https://carta.com/learn/startups/equity-management/cap-table/", about: "It explains the ownership records, security types and conversion scenarios that belong in a cap table." },
    { title: "Fully Diluted Shares", by: "Cooley GO", url: "https://www.cooleygo.com/glossary/fully-diluted-shares/", about: "It explains how to calculate diluted ownership and why unused equity reserves depend on the context." },
  ],
  'moving-average': [
    { title: "Single Moving Average", by: "NIST/SEMATECH e-Handbook of Statistical Methods", url: "https://www.itl.nist.gov/div898/handbook/pmc/section4/pmc421.htm", about: "It gives the trailing moving average formula and works through a window that advances one observation at a time." },
    { title: "6.2 Moving averages", by: "Rob J Hyndman and George Athanasopoulos", url: "https://otexts.com/fpp2/moving-averages.html", about: "It explains centered averages and shows how window length affects the smoothness of a historical trend." },
  ],
  'seasonality': [
    { title: "2 Time series graphics", by: "Rob J Hyndman and George Athanasopoulos", url: "https://otexts.com/fpp2/graphics.html", about: "It distinguishes seasonality from irregular cycles and explains how observation frequency determines seasonal periods." },
    { title: "Seasonality", by: "NIST/SEMATECH e-Handbook of Statistical Methods", url: "https://www.itl.nist.gov/div898/handbook/pmc/section4/pmc443.htm", about: "It shows how seasonal subseries plots, box plots and autocorrelation reveal recurring patterns." },
  ],
  'event-loop': [
    { title: "HTML Standard: Event loops", by: "WHATWG", url: "https://html.spec.whatwg.org/multipage/webappapis.html#event-loops", about: "The browser processing model specifies task selection, microtask checkpoints and rendering opportunities." },
    { title: "HTML Standard: Timers and user prompts", by: "WHATWG", url: "https://html.spec.whatwg.org/multipage/timers-and-user-prompts.html", about: "The timer algorithms explain callback ordering and why scheduling microtasks can prevent the browser from doing other work." },
  ],
  'lazy-loading': [
    { title: "Browser-level image lazy loading for the web", by: "Addy Osmani, Houssein Djirdeh, Mathias Bynens and Barry Pollard", url: "https://web.dev/articles/browser-level-image-lazy-loading", about: "The guide explains native image loading instructions, viewport proximity and the importance of image dimensions." },
    { title: "Optimize Largest Contentful Paint", by: "Philip Walton and Barry Pollard", url: "https://web.dev/articles/optimize-lcp", about: "The guide shows how early resource discovery and loading decisions affect when the main content appears." },
  ],
  'state-management': [
    { title: "Sharing State Between Components", by: "React team", url: "https://react.dev/learn/sharing-state-between-components", about: "React's guide shows how a common parent can own shared state and let children request changes through event handlers." },
    { title: "Choosing the State Structure", by: "React team", url: "https://react.dev/learn/choosing-the-state-structure", about: "The examples show how redundant values and duplicated objects create synchronization problems." },
  ],
  'web-components': [
    { title: "HTML Standard: Custom elements", by: "WHATWG", url: "https://html.spec.whatwg.org/multipage/custom-elements.html", about: "The standard defines custom element registration, lifecycle callbacks and the APIs for participating in native forms." },
    { title: "Custom Element best practices", by: "Google web.dev", url: "https://web.dev/articles/custom-elements-best-practices", about: "The checklist explains how to design attributes, properties and events that host applications can use consistently." },
  ],
  'delta-time': [
    { title: "Idle and Physics Processing", by: "Godot Engine", url: "https://docs.godotengine.org/en/stable/tutorials/scripting/idle_and_physics_processing.html", about: "Explains how elapsed seconds let movement calculations account for changing frame rates." },
    { title: "CharacterBody2D", by: "Godot Engine", url: "https://docs.godotengine.org/en/stable/classes/class_characterbody2d.html", about: "Documents the velocity units expected by move_and_slide() and the mistake of multiplying that velocity by delta." },
  ],
  'pathfinding': [
    { title: "Heuristics", by: "Amit Patel", url: "https://theory.stanford.edu/~amitp/GameProgramming/Heuristics.html", about: "Explains how movement costs, grid directions and heuristic estimates affect the routes A* finds." },
    { title: "Using NavigationAgents", by: "Godot Engine", url: "https://docs.godotengine.org/en/stable/tutorials/navigation/navigation_using_navigationagents.html", about: "Shows how agents follow paths and why frequent path requests can cause jitter." },
  ],
  'raycasting': [
    { title: "Ray-casting", by: "Godot Engine", url: "https://docs.godotengine.org/en/stable/tutorials/physics/ray-casting.html", about: "Covers ray endpoints, coordinate spaces, collision masks, self-exclusion and picking objects with a camera." },
    { title: "RayCast3D", by: "Godot Engine", url: "https://docs.godotengine.org/en/stable/classes/class_raycast3d.html", about: "Explains how a ray finds the closest eligible collision and how exceptions change the result." },
  ],
  'loss-function': [
    { title: "Linear regression: Loss", by: "Google Machine Learning Crash Course", url: "https://developers.google.com/machine-learning/crash-course/linear-regression/loss", about: "Derives absolute and squared losses and explains how their treatment of large errors affects the choice of objective." },
    { title: "Logistic regression: Loss and regularization", by: "Google Machine Learning Crash Course", url: "https://developers.google.com/machine-learning/crash-course/logistic-regression/loss-regularization", about: "Explains why logistic regression uses log loss and how individual penalties combine into a training objective." },
  ],
  'feedback-loop': [
    { title: "Leverage Points: Places to Intervene in a System", by: "Donella Meadows", url: "https://donellameadows.org/archives/leverage-points-places-to-intervene-in-a-system/", about: "The essay explains reinforcing and correcting feedback, response delays and a water-level control example." },
  ],
  'graph-database': [
    { title: "Graph database concepts", by: "Neo4j", url: "https://neo4j.com/docs/getting-started/appendix/graphdb-concepts/", about: "The guide introduces nodes, relationships, paths and queries that follow connections." },
    { title: "WITH Queries (Common Table Expressions)", by: "PostgreSQL Global Development Group", url: "https://www.postgresql.org/docs/current/queries-with.html", about: "The documentation explains recursive SQL, duplicate elimination and how to handle cycles." },
  ],
  'knowledge-graph': [
    { title: "Introducing the Knowledge Graph: things, not strings", by: "Amit Singhal, Google", url: "https://blog.google/products-and-platforms/products/search/introducing-knowledge-graph-things-not/", about: "Google explains how its knowledge graph distinguishes entities with the same name and connects related facts." },
    { title: "RDF 1.1 Concepts and Abstract Syntax", by: "W3C", url: "https://www.w3.org/TR/rdf-concepts/", about: "The standard explains how identifiers and named relationships express facts in an RDF graph." },
  ],
  'bounce-rate': [
    { title: "[GA4] Engagement rate and bounce rate", by: "Google Analytics Help", url: "https://support.google.com/analytics/answer/12195621?hl=en", about: "Google defines engaged sessions and explains how engagement rate and bounce rate complement each other." },
    { title: "Metrics definitions", by: "Plausible Analytics", url: "https://plausible.io/docs/metrics-definitions", about: "Plausible explains its page-view and custom-event rules and why single-page sites need careful interpretation." },
  ],
  'funnel-analysis': [
    { title: "How Amplitude computes funnels", by: "Amplitude", url: "https://amplitude.com/docs/analytics/charts/funnel-analysis/funnel-analysis-how-amplitude-computes", about: "It explains how event order, repeated actions and entry conditions affect who counts in a funnel." },
    { title: "Interpret your funnel analysis", by: "Amplitude", url: "https://amplitude.com/docs/analytics/charts/funnel-analysis/funnel-analysis-interpret", about: "It shows how to read conversion between steps and distinguish the largest absolute loss from the largest percentage loss." },
  ],
  'feature-flag': [
    { title: "Feature Toggles (aka Feature Flags)", by: "Pete Hodgson", url: "https://martinfowler.com/articles/feature-toggles.html", about: "It distinguishes release, experiment and operational switches and explains the maintenance cost of keeping them." },
    { title: "The off variation", by: "LaunchDarkly", url: "https://launchdarkly.com/docs/home/flags/off-variation", about: "It explains how LaunchDarkly distinguishes the configured off variation from the fallback supplied in application code." },
  ],
  'product-market-fit': [
    { title: "Levels of PMF", by: "First Round", url: "https://www.firstround.com/levels", about: "It examines customer satisfaction, demand and the ability to serve a growing market through concrete business examples." },
    { title: "The Road to a $100M Company Doesn’t Start with Product", by: "Brian Balfour", url: "https://brianbalfour.com/essays/market-product-fit/", about: "It explains how to define a market and combine customer feedback with retention and evidence of organic demand." },
  ],
  'multi-factor-authentication': [
    { title: "Multifactor Authentication Cheat Sheet", by: "OWASP Cheat Sheet Series", url: "https://cheatsheetseries.owasp.org/cheatsheets/Multifactor_Authentication_Cheat_Sheet.html", about: "It explains factor independence, phishing resistance, SMS risks, push fatigue and safeguards for recovery and factor replacement." },
  ],
  'single-sign-on': [
    { title: "Digital Identity Guidelines: Federation and Assertions", by: "National Institute of Standards and Technology", url: "https://pages.nist.gov/800-63-4/sp800-63c.html", about: "It explains how providers and apps establish separate sessions and communicate account changes." },
    { title: "OpenID Connect Core 1.0 incorporating errata set 2", by: "OpenID Foundation", url: "https://www.openid.net/specs/openid-connect-core-1_0.html", about: "It specifies how to validate an ID token and why the issuer and subject together identify a user." },
  ],
  'central-limit-theorem': [
    { title: "The Normal Curve, the Central Limit Theorem, and Markov's and Chebychev's Inequalities for Random Variables", by: "Philip B. Stark, University of California, Berkeley", url: "https://www.stat.berkeley.edu/~stark/SticiGui/Text/clt.htm", about: "It demonstrates how sample size and population skewness affect the normal approximation for sample means." },
    { title: "Binomial Distribution", by: "NIST/SEMATECH e-Handbook of Statistical Methods", url: "https://www.itl.nist.gov/div898/handbook/eda/section3/eda366i.htm", about: "It gives the exact probabilities for counts of successes used in the conversion example." },
  ],
  'linear-regression': [
    { title: "Linear Least Squares Regression", by: "NIST/SEMATECH e-Handbook of Statistical Methods", url: "https://www.itl.nist.gov/div898/handbook/pmd/section1/pmd141.htm", about: "It explains what makes a regression model linear and how least squares estimates its coefficients." },
    { title: "Time series regression models", by: "Rob J. Hyndman and George Athanasopoulos", url: "https://otexts.com/fpp3/regression.html", about: "It covers multiple predictors, residual checks, model selection and the limits of causal interpretation." },
  ],
  'null-hypothesis': [
    { title: "Hypothesis Testing: Does Chance explain the Results?", by: "Philip B. Stark, University of California, Berkeley", url: "https://www.stat.berkeley.edu/~stark/SticiGui/Text/testing.htm", about: "It explains competing hypotheses, significance levels, p-values and the errors a test can make." },
    { title: "Quantitative Techniques", by: "NIST/SEMATECH e-Handbook of Statistical Methods", url: "https://www.itl.nist.gov/div898/handbook/eda/section3/eda35.htm", about: "It explains how hypothesis tests relate to confidence intervals and why small samples can miss important differences." },
  ],
  'p-value': [
    { title: "Critical values and p values", by: "NIST/SEMATECH", url: "https://www.itl.nist.gov/div898/handbook/prc/section1/prc131.htm", about: "Defines the tail probability under the null hypothesis and explains why the rejection threshold belongs in the test plan." },
    { title: "American Statistical Association Releases Statement on Statistical Significance and P-Values", by: "American Statistical Association", url: "https://www.amstat.org/asa/files/pdfs/p-valuestatement.pdf", about: "Explains why a p-value cannot establish the probability that a hypothesis is true or that chance caused a result." },
  ],
  'standard-deviation': [
    { title: "Measures of Scale", by: "NIST/SEMATECH", url: "https://www.itl.nist.gov/div898/handbook/eda/section3/eda356.htm", about: "Explains the sample standard deviation formula, its sensitivity to extreme observations and alternatives for heavy-tailed data." },
    { title: "Aggregate Functions", by: "PostgreSQL Global Development Group", url: "https://www.postgresql.org/docs/current/functions-aggregate.html", about: "Documents the separate PostgreSQL functions for sample and population standard deviation." },
  ],
  'autoscaling': [
    { title: "Autoscaling guidance", by: "Microsoft Azure Architecture Center", url: "https://learn.microsoft.com/en-us/azure/architecture/best-practices/auto-scaling/", about: "Explains how startup time, capacity limits and downstream bottlenecks affect scaling decisions." },
    { title: "Scaling policy based on Amazon SQS", by: "Amazon Web Services", url: "https://docs.aws.amazon.com/autoscaling/ec2/userguide/as-using-sqs-queue.html", about: "Shows how to calculate backlog per instance and choose a target from acceptable queue delay and processing time." },
  ],
  'high-availability': [
    { title: "Make all things redundant", by: "Microsoft Azure Architecture Center", url: "https://learn.microsoft.com/en-gb/azure/architecture/guide/design-principles/redundancy", about: "Explains how to identify single points of failure and provide redundant application and database components." },
    { title: "Architecture strategies for designing a reliability testing strategy", by: "Microsoft Azure Well-Architected Framework", url: "https://learn.microsoft.com/en-us/azure/well-architected/reliability/Testing-strategy", about: "Describes how to test complete failover, client disruptions, surviving capacity and the return to normal operation." },
  ],
  'message-queue': [
    { title: "RabbitMQ tutorial - Work Queues", by: "RabbitMQ", url: "https://www.rabbitmq.com/tutorials/tutorial-two-python", about: "The tutorial shows how a queue holds background jobs and how manual acknowledgments allow recovery after a worker dies." },
    { title: "Streams and Superstreams (Partitioned Streams)", by: "RabbitMQ", url: "https://www.rabbitmq.com/docs/streams", about: "The guide explains how a retained message log lets multiple readers revisit messages after consumption." },
  ],
  'call-to-action': [
    { title: "Button", by: "GOV.UK Design System", url: "https://design-system.service.gov.uk/components/button/", about: "The guidance explains how to choose a main call to action and distinguish it from secondary actions." },
    { title: "Button", by: "U.S. Web Design System", url: "https://designsystem.digital.gov/components/button/", about: "The guidance shows how short labels beginning with verbs help people understand what a button will do." },
  ],
  'design-system': [
    { title: "Introducing patterns", by: "U.S. Web Design System", url: "https://designsystem.digital.gov/patterns/intro/", about: "The page explains how patterns bring components, design tokens and accessibility guidance together around user tasks." },
    { title: "Contribution criteria", by: "GOV.UK Design System", url: "https://design-system.service.gov.uk/community/contribution-criteria/", about: "The criteria show how a design system reviews proposed additions and sets expectations for ownership, documentation and support." },
  ],
  'usability-testing': [
    { title: "Using moderated usability testing", by: "Government Digital Service", url: "https://www.gov.uk/service-manual/user-research/using-moderated-usability-testing", about: "The guide explains how to recruit likely users, write tasks without hints and observe participants without unnecessary interruptions." },
    { title: "Usability benchmarking a website or whole service", by: "Government Digital Service", url: "https://www.gov.uk/service-manual/measuring-success/usability-benchmarking-a-website-or-whole-service", about: "The guide shows how to define successful completion and identify attempts where someone mistakenly believes the task is finished." },
  ],
  'user-flow': [
    { title: "User Flow Templates & Examples", by: "Miro", url: "https://miro.com/templates/user-flow/", about: "It explains how to map a task using starting points, actions, decisions and outcomes." },
    { title: "What is a Wireframe for an App?", by: "Miro", url: "https://miro.com/wireframe/what-is-a-wireframe-for-an-app/", about: "Its checklist covers alternate entry points, back navigation, error recovery and confirmation screens." },
  ],
  'wireframe': [
    { title: "What is a wireframe? A guide for non-designers", by: "Peldi Guilizzoni, Balsamiq", url: "https://balsamiq.com/blog/what-are-wireframes/", about: "It illustrates how wireframes show screen structure and how the level of detail changes what reviewers can assess." },
    { title: "Ten principles of effective wireframes", by: "Billy Carlson, Balsamiq", url: "https://balsamiq.com/blog/ten-principles-effective-wireframes/", about: "It explains why teams should compare rough layouts, annotate unclear behavior and test ideas with users before polishing them." },
  ],
};
