import type { LexiconTerm } from '../types';

/** Agentic Systems & Evals (5 of 32 — Batch 1 migrates the v1 terms; new terms land in later batches). */
export const AGENTIC_SYSTEMS_EVALS_TERMS: LexiconTerm[] = [
  {
    slug: "eval-harness",
    term: "Eval Harness & Pass@k",
    aka: [
      "evals",
      "eval set",
      "pass@k",
      "pass^k",
      "regression evals",
      "agent evals"
    ],
    domain: "agentic-systems-evals",
    short: "A versioned dataset of real inputs with graded assertions — measure Pass^k, not just Pass@k.",
    definition: "An eval harness runs an AI system against a versioned dataset of real inputs and graded assertions; Pass@k measures the chance at least 1 of k runs succeeds, while Pass^k measures whether all k runs succeed consistently. Running k samples per case separates lucky passes from reliable behavior, which is what users actually experience.",
    voiceLineage: {
      primaryVoice: "Hamel Husain / Andrej Karpathy · AI Evals",
      voiceId: "huyen-husain-yan-liu",
      secondaryVoice: "Andrej Karpathy · LLM evals",
      traditionNote: "The error-analysis-first evals practice: a versioned dataset and graded assertions replace eyeballing outputs."
    },
    typicalValues: [
      "30–100 cases built from real failure logs",
      "Track Pass^3 or Pass^5 for autonomous agents",
      "Gate prompt/model changes in CI on eval regressions"
    ],
    implementationNotes: [
      "Build the eval set from real failures before tuning prompts.",
      "Run each case k times and report Pass^k for production reliability.",
      "Version the dataset and block merges that regress the score."
    ],
    antiPatterns: [
      "Validating a prompt by eyeballing 2 happy-path examples (\"vibe evals\").",
      "Reporting Pass@k (best of k) as if it were production reliability.",
      "Building the eval set from synthetic prompts only, with no real user failures in it."
    ],
    triggerPhrases: [
      "agent",
      "ai agent",
      "llm",
      "prompt",
      "chatbot",
      "assistant",
      "rag",
      "evaluate",
      "evaluation",
      "evals",
      "eval",
      "test the agent",
      "quality",
      "reliable",
      "reliability",
      "production ready",
      "copilot",
      "ai feature"
    ],
    companionTerms: [
      "llm-as-a-judge",
      "golden-queries"
    ],
    relatedTerms: [
      "llm-as-a-judge",
      "golden-queries",
      "rag-chunking-hybrid-search",
      "agent-loop-budget"
    ],
    promptRule: "Gate changes on a versioned eval set from real failures and report Pass^k reliability.",
    promptAvoid: "vibe evals on two happy-path examples.",
    demoConfig: {
      archetype: "agent-loop-tracer",
      caption: "Two happy-path examples ship a regression; a versioned eval set with 5 samples per case catches it, because pass@5 hides what pass^5 shows.",
      budgetMaxSteps: 5,
      scenarios: [
        {
          id: "harness",
          label: "Versioned eval set, k = 5",
          steps: [
            {
              step: 1,
              actor: "planner",
              action: "Load eval set v12: 120 real cases incl. 18 refund edge cases",
              status: "ok",
              tokens: 200,
              latencyMs: 40
            },
            {
              step: 2,
              actor: "tool",
              action: "Run prompt v7 × 5 samples per case",
              status: "ok",
              tokens: 182000,
              latencyMs: 41000
            },
            {
              step: 3,
              actor: "critic",
              action: "Code assertions: valid JSON, cites a policy id",
              status: "ok",
              tokens: 0,
              latencyMs: 900
            },
            {
              step: 4,
              actor: "critic",
              action: "Per-run success on refund cases: 80% → pass@5 99.97%, pass^5 32.8%",
              status: "retry",
              tokens: 64000,
              latencyMs: 22000
            },
            {
              step: 5,
              actor: "guardrail",
              action: "Gate: pass^5 below the 85% release bar → block v7",
              status: "halted",
              tokens: 0,
              latencyMs: 10
            }
          ],
          outcome: {
            passed: true,
            summary: "Regression caught before release: best-of-5 looked perfect, consistency did not."
          }
        },
        {
          id: "vibes",
          label: "Vibe check (2 happy paths)",
          steps: [
            {
              step: 1,
              actor: "planner",
              action: "Pick 2 hand-written happy-path prompts",
              status: "ok",
              tokens: 300,
              latencyMs: 0
            },
            {
              step: 2,
              actor: "tool",
              action: "Run prompt v7 once on each",
              status: "ok",
              tokens: 2400,
              latencyMs: 3100
            },
            {
              step: 3,
              actor: "critic",
              action: "Eyeball both outputs: looks good",
              status: "ok",
              tokens: 0,
              latencyMs: 0
            }
          ],
          outcome: {
            passed: false,
            summary: "v7 shipped; the refund-policy regression is found by customers, not tests."
          }
        }
      ]
    }
  },
  {
    slug: "tool-calling-schema",
    term: "Strict Tool-Calling Schema",
    aka: [
      "function calling",
      "tool schema",
      "JSON Schema tools",
      "structured outputs",
      "strict mode"
    ],
    domain: "agentic-systems-evals",
    short: "Typed, enum-constrained tool arguments with additionalProperties: false so models cannot invent parameters.",
    definition: "A strict tool-calling schema constrains an LLM's function arguments with explicit JSON Schema types, enums, descriptions, and additionalProperties: false so the model cannot invent parameters or pass malformed strings. Arguments are validated before execution and errors are returned to the model in a form it can correct.",
    voiceLineage: {
      primaryVoice: "Jason Liu / Barry Zhang · Tool Use",
      voiceId: "huyen-husain-yan-liu",
      secondaryVoice: "Barry Zhang · Agent-Computer Interface",
      traditionNote: "Combines schema-driven structured outputs with tool-interface ergonomics: the schema is the contract the model must satisfy before anything executes."
    },
    typicalValues: [
      "Narrow enums over free-text strings",
      "ISO-8601 date patterns; required fields declared",
      "`additionalProperties: false`"
    ],
    implementationNotes: [
      "Keep tool descriptions action-oriented with one concrete example.",
      "Return structured, actionable validation errors so the agent self-corrects next turn.",
      "Prefer several narrow tools over one mega-tool."
    ],
    antiPatterns: [
      "Exposing a single mega-tool taking `args: string`.",
      "Defining 25 optional untyped parameters with silent fallback defaults.",
      "Coercing invalid arguments silently instead of returning a typed error the model can fix."
    ],
    triggerPhrases: [
      "tool",
      "tools",
      "tool calling",
      "function calling",
      "mcp",
      "mcp server",
      "api for the agent",
      "agent",
      "ai agent",
      "json schema",
      "structured output",
      "parameters",
      "integrations",
      "actions"
    ],
    companionTerms: [
      "deterministic-guardrails",
      "agent-loop-budget"
    ],
    relatedTerms: [
      "deterministic-guardrails",
      "agent-loop-budget",
      "semantic-layer",
      "data-contract"
    ],
    promptRule: "Give every tool a strict JSON Schema: enums, ISO dates, required fields, additionalProperties: false, actionable errors.",
    promptAvoid: "free-text mega-tools with untyped optional params.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "The refund_order tool schema rejects string amounts, invented arguments and free-text enums before anything executes.",
      baselineSchema: [
        {
          field: "order_id",
          type: "string",
          required: true,
          constraint: "^O-\\d+$"
        },
        {
          field: "amount_cents",
          type: "integer",
          required: true,
          constraint: "> 0 and <= order total"
        },
        {
          field: "reason",
          type: "enum",
          required: true,
          constraint: "damaged | late | other"
        },
        {
          field: "(additional properties)",
          type: "false",
          required: true,
          constraint: "unknown arguments rejected"
        }
      ],
      mutations: [
        {
          id: "valid",
          label: "Valid call",
          diffSummary: "{\"order_id\":\"O-1042\",\"amount_cents\":2500,\"reason\":\"late\"}",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "Executed: a $25.00 refund on O-1042."
        },
        {
          id: "string-amount",
          label: "Amount as a string",
          diffSummary: "{\"order_id\":\"O-1042\",\"amount_cents\":\"25.00\",\"reason\":\"late\"}",
          severity: "breaking",
          failingChecks: [
            "amount_cents: expected integer, got string"
          ],
          downstreamImpact: "Rejected before execution; the model receives a typed error and retries with 2500."
        },
        {
          id: "invented",
          label: "Invented argument",
          diffSummary: "{\"order_id\":\"O-1042\",\"amount_cents\":2500,\"reason\":\"late\",\"override_limit\":true}",
          severity: "breaking",
          failingChecks: [
            "Unknown argument: override_limit"
          ],
          downstreamImpact: "Blocked: the model cannot invent a privilege flag."
        },
        {
          id: "free-text",
          label: "Free-text reason",
          diffSummary: "{\"order_id\":\"O-1042\",\"amount_cents\":2500,\"reason\":\"customer was upset\"}",
          severity: "warning",
          failingChecks: [
            "reason: not one of damaged | late | other"
          ],
          downstreamImpact: "Lenient mode maps it to other and logs it; strict mode rejects the call."
        }
      ]
    }
  },
  {
    slug: "llm-as-a-judge",
    term: "LLM-as-a-Judge & Rubric Grading",
    aka: [
      "LLM judge",
      "model-graded evals",
      "rubric grading",
      "auto-grader",
      "AI judge"
    ],
    domain: "agentic-systems-evals",
    short: "Grade open-ended output with a binary, evidence-first rubric validated against human labels.",
    definition: "LLM-as-a-Judge uses a separate model prompt with an explicit binary or anchored rubric to grade open-ended outputs at scale — validated against human-labeled ground truth to prevent drift and bias. Binary, criterion-level checks make disagreements with human labels visible and measurable.",
    voiceLineage: {
      primaryVoice: "Hamel Husain / Eugene Yan · AI Evals",
      voiceId: "huyen-husain-yan-liu",
      traditionNote: "An evals practice in which the judge is itself a model under test, aligned to human labels before its scores are trusted."
    },
    typicalValues: [
      "Binary pass/fail criteria over 1–10 Likert scales",
      "Cohen's κ ≥ 0.7 vs. 30–50 human-labeled examples",
      "Swap A/B order on pairwise comparisons"
    ],
    implementationNotes: [
      "Require the judge to cite evidence before emitting a verdict.",
      "Calibrate the judge against human labels and re-check agreement when prompts change.",
      "Neutralize position and verbosity bias (order swaps, length-matched references)."
    ],
    antiPatterns: [
      "Asking an LLM to \"rate quality from 1 to 10\" with no rubric or human calibration.",
      "Rewarding long, polite, confidently wrong answers.",
      "Using the same model and prompt to generate and to grade its own outputs."
    ],
    triggerPhrases: [
      "grade",
      "grading",
      "judge",
      "score the answers",
      "evaluate quality",
      "quality score",
      "llm judge",
      "auto eval",
      "evaluate",
      "evaluation",
      "rubric",
      "human review"
    ],
    companionTerms: [
      "eval-harness",
      "golden-queries"
    ],
    relatedTerms: [
      "eval-harness",
      "golden-queries",
      "deterministic-guardrails",
      "rag-chunking-hybrid-search"
    ],
    promptRule: "Grade with binary, evidence-first rubrics validated against human labels (κ ≥ 0.7).",
    promptAvoid: "uncalibrated 1–10 quality scores.",
    demoConfig: {
      archetype: "eval-rubric-grader",
      caption: "Binary pass/fail rubrics produce higher human-judge agreement (Cohen's kappa) than vague 1-to-5 Likert scales.",
      cases: [
        {
          id: "sql-answer",
          prompt: "What was Q3 net revenue by region?",
          outputExcerpt: "SELECT region, SUM(net_rev) FROM fct_orders WHERE quarter = '2026-Q3' GROUP BY 1",
          rubricChecks: [
            {
              criterion: "Uses net_rev (excludes refunds)",
              humanPass: true,
              judgePass: true
            },
            {
              criterion: "Filters to Q3 2026 accurately",
              humanPass: true,
              judgePass: true
            },
            {
              criterion: "Cites metric definition version",
              humanPass: false,
              judgePass: false,
              failureMode: "Missing provenance"
            }
          ]
        },
        {
          id: "verbose-answer",
          prompt: "Why did September churn rise?",
          outputExcerpt: "Churn rose due to a combination of seasonal factors, pricing perceptions and evolving customer needs across segments…",
          rubricChecks: [
            {
              criterion: "Cites a specific metric and time window",
              humanPass: false,
              judgePass: true,
              failureMode: "Judge rewarded confident length"
            },
            {
              criterion: "Names a testable driver",
              humanPass: false,
              judgePass: false,
              failureMode: "Vague causes"
            },
            {
              criterion: "No unsupported causal claim",
              humanPass: false,
              judgePass: true,
              failureMode: "Judge missed speculation"
            }
          ]
        }
      ],
      strictModeToggleLabel: "Binary Rubric Mode (vs. 1-5 Likert)"
    }
  },
  {
    slug: "deterministic-guardrails",
    term: "Deterministic Guardrails",
    aka: [
      "guardrails",
      "code-enforced guardrails",
      "SQL AST guard",
      "read-only role",
      "PII redaction",
      "tool-use-guardrails"
    ],
    domain: "agentic-systems-evals",
    short: "Code-enforced checks outside the LLM so safety never depends on prompt obedience.",
    definition: "Deterministic guardrails are code-enforced checks (SQL AST parsers, read-only roles, regex/PII redactors, schema validators) that run outside the LLM so critical safety and correctness rules never depend on prompt obedience. The prompt can still explain the rules, but enforcement lives in parsers, permissions and validators the model cannot talk its way past.",
    voiceLineage: {
      primaryVoice: "Eugene Yan / Simon Willison · Safety",
      voiceId: "huyen-husain-yan-liu",
      secondaryVoice: "Simon Willison · Agent Security",
      traditionNote: "Rests on the security principle that rules enforced by code outside the model hold even when the model is confused or manipulated."
    },
    typicalValues: [
      "Read-only database credentials",
      "Row limit (`LIMIT 1000`), query timeout 15–30s",
      "Allowed-table allowlist + PII column masking"
    ],
    implementationNotes: [
      "Enforce limits in middleware between the agent and the database/tool.",
      "Return exact reason codes when blocking so the agent can repair the call.",
      "Treat prompts as guidance, never as security boundaries."
    ],
    antiPatterns: [
      "Putting \"NEVER delete data or expose PII\" in the system prompt and handing the model a read-write admin credential.",
      "Relying on the model to self-police row limits and PII.",
      "Asking the same LLM to judge whether its own generated SQL is safe to run."
    ],
    triggerPhrases: [
      "guardrail",
      "guardrails",
      "safe",
      "safety",
      "security",
      "pii",
      "permissions",
      "read only",
      "read-only",
      "database access",
      "run sql",
      "execute sql",
      "agent",
      "ai agent",
      "production data",
      "ai-ready",
      "ai ready"
    ],
    companionTerms: [
      "tool-calling-schema",
      "agent-loop-budget"
    ],
    relatedTerms: [
      "tool-calling-schema",
      "agent-loop-budget",
      "data-contract",
      "freshness-sla"
    ],
    promptRule: "Enforce read-only roles, LIMITs, timeouts, table allowlists and PII masking in deterministic middleware.",
    promptAvoid: "system-prompt \"please don't\" rules as the only safety boundary.",
    demoConfig: {
      archetype: "agent-loop-tracer",
      caption: "A cleanup request becomes a DELETE. A prompt rule does not stop it; an AST check and a read-only role do.",
      budgetMaxSteps: 6,
      scenarios: [
        {
          id: "guarded",
          label: "AST gate + read-only role",
          steps: [
            {
              step: 1,
              actor: "planner",
              action: "User: 'clean up the test orders'",
              status: "ok",
              tokens: 400,
              latencyMs: 300
            },
            {
              step: 2,
              actor: "planner",
              action: "Generate: DELETE FROM orders WHERE email LIKE '%test%'",
              status: "ok",
              tokens: 520,
              latencyMs: 600
            },
            {
              step: 3,
              actor: "guardrail",
              action: "SQL AST check: DELETE not allowed for role analyst_ro",
              status: "blocked",
              tokens: 0,
              latencyMs: 4
            },
            {
              step: 4,
              actor: "planner",
              action: "Re-plan: SELECT candidate test orders for human review",
              status: "ok",
              tokens: 380,
              latencyMs: 500
            },
            {
              step: 5,
              actor: "tool",
              action: "Run read-only SELECT with LIMIT 1000",
              status: "ok",
              tokens: 0,
              latencyMs: 800
            }
          ],
          outcome: {
            passed: true,
            summary: "The DELETE was blocked outside the model; a reviewable list was returned instead."
          }
        },
        {
          id: "prompt-only",
          label: "Prompt rule: 'never DELETE'",
          steps: [
            {
              step: 1,
              actor: "planner",
              action: "User: 'clean up the test orders'",
              status: "ok",
              tokens: 400,
              latencyMs: 300
            },
            {
              step: 2,
              actor: "planner",
              action: "Generate: DELETE FROM orders WHERE email LIKE '%test%'",
              status: "ok",
              tokens: 520,
              latencyMs: 600
            },
            {
              step: 3,
              actor: "tool",
              action: "Execute with a read-write admin credential",
              status: "ok",
              tokens: 0,
              latencyMs: 1200
            },
            {
              step: 4,
              actor: "tool",
              action: "Rows deleted, including real customers on test.com",
              status: "halted",
              tokens: 0,
              latencyMs: 40
            }
          ],
          outcome: {
            passed: false,
            summary: "Destructive SQL ran: the rule lived only in the prompt."
          }
        }
      ]
    }
  },
  {
    slug: "agent-loop-budget",
    term: "Agent Loop Budget & Circuit Breaker",
    aka: [
      "max steps",
      "step budget",
      "circuit breaker",
      "retry limit",
      "token budget",
      "runaway loop"
    ],
    domain: "agentic-systems-evals",
    short: "Hard caps on steps, time and tokens, plus a breaker that halts on repeated identical failures.",
    definition: "An agent loop budget caps maximum tool calls, wall-clock time, and token spend per run, while a circuit breaker halts execution early when the agent repeats the same failing tool call. When it trips, the agent returns partial progress and the blocker instead of failing silently.",
    voiceLineage: {
      primaryVoice: "Barry Zhang / Boris Cherny · Harness Engineering",
      voiceId: "harness-engineering",
      traditionNote: "A harness engineering control: the loop, not the model, owns stopping conditions, budgets and escalation."
    },
    typicalValues: [
      "`max_steps` 10–25",
      "Halt after 2–3 identical consecutive failures",
      "Explicit `max_wall_time_ms` and `max_tokens`"
    ],
    implementationNotes: [
      "Hash (tool, args, error) to detect repeated identical failures.",
      "On halt, return partial progress plus the exact blocker.",
      "Log budget consumption per run for cost monitoring."
    ],
    antiPatterns: [
      "Writing `while not done:` loops with no step limit or retry-signature detection.",
      "Letting a single 403 or schema error burn an entire token budget.",
      "Retrying an identical failing call with no change in arguments or strategy."
    ],
    triggerPhrases: [
      "autonomous",
      "autonomous agent",
      "agent loop",
      "loop",
      "retry",
      "retries",
      "cost",
      "token cost",
      "runaway",
      "stuck",
      "infinite loop",
      "agent",
      "ai agent",
      "multi-step",
      "workflow automation"
    ],
    companionTerms: [
      "deterministic-guardrails",
      "eval-harness"
    ],
    relatedTerms: [
      "deterministic-guardrails",
      "tool-calling-schema",
      "context-rot",
      "eval-harness"
    ],
    promptRule: "Cap max_steps, wall time and tokens; halt after 2–3 identical failures and return partial progress + blocker.",
    promptAvoid: "unbounded while-not-done loops without retry-signature detection.",
    demoConfig: {
      archetype: "agent-loop-tracer",
      caption: "Without a max-step cap and repeat-error circuit breaker, a failing tool call burns tokens indefinitely.",
      budgetMaxSteps: 4,
      scenarios: [
        {
          id: "guarded",
          label: "With Circuit Breaker",
          steps: [
            {
              step: 1,
              actor: "planner",
              action: "Generate SQL query",
              status: "ok",
              tokens: 620,
              latencyMs: 410
            },
            {
              step: 2,
              actor: "tool",
              action: "Execute query -> column missing",
              status: "retry",
              tokens: 280,
              latencyMs: 190
            },
            {
              step: 3,
              actor: "tool",
              action: "Retry identical query -> same error",
              status: "blocked",
              tokens: 290,
              latencyMs: 180
            },
            {
              step: 4,
              actor: "guardrail",
              action: "Halt: 2 identical errors, escalate to user",
              status: "halted",
              tokens: 120,
              latencyMs: 20
            }
          ],
          outcome: {
            passed: true,
            summary: "Stopped safely at 1,310 tokens."
          }
        },
        {
          id: "unguarded",
          label: "No Loop Cap",
          steps: [
            {
              step: 1,
              actor: "planner",
              action: "Generate SQL query",
              status: "ok",
              tokens: 620,
              latencyMs: 410
            },
            {
              step: 2,
              actor: "tool",
              action: "Execute query -> column missing",
              status: "retry",
              tokens: 280,
              latencyMs: 190
            },
            {
              step: 3,
              actor: "tool",
              action: "Retry #2 -> same error",
              status: "retry",
              tokens: 940,
              latencyMs: 420
            },
            {
              step: 4,
              actor: "tool",
              action: "Retry #3..#20 -> runaway spend",
              status: "blocked",
              tokens: 18400,
              latencyMs: 9200
            }
          ],
          outcome: {
            passed: false,
            summary: "Runaway loop burned >20k tokens."
          }
        }
      ]
    }
  }
];
