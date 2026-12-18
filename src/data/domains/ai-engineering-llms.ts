import type { LexiconTerm } from '../types';

/** AI Engineering & LLMs (2 of 32 — Batch 1 migrates the v1 terms; new terms land in later batches). */
export const AI_ENGINEERING_LLMS_TERMS: LexiconTerm[] = [
  {
    slug: "rag-chunking-hybrid-search",
    term: "Hybrid Search & Chunking (RAG)",
    aka: [
      "hybrid search",
      "RAG",
      "retrieval augmented generation",
      "BM25",
      "reciprocal rank fusion",
      "RRF",
      "chunking"
    ],
    domain: "ai-engineering-llms",
    short: "Fuse BM25 keyword and vector retrieval with structure-aware chunks so exact IDs and concepts both match.",
    definition: "Hybrid search combines dense semantic vector similarity with exact keyword matching (BM25) via Reciprocal Rank Fusion (RRF), paired with structure-aware chunking so retrieval catches both conceptual matches and exact IDs/acronyms. Retrieval quality is measured with recall and precision at k on real queries before any prompt tuning.",
    voiceLineage: {
      primaryVoice: "Jason Liu / Eugene Yan · RAG",
      voiceId: "huyen-husain-yan-liu",
      traditionNote: "From the production retrieval practice of measuring recall first and combining lexical and semantic signals instead of trusting one embedding."
    },
    typicalValues: [
      "BM25 + dense embeddings fused via RRF, k = 60",
      "Chunks of 300–600 tokens with 10–15% overlap, split on headings/paragraphs",
      "Document title + section metadata on every chunk"
    ],
    implementationNotes: [
      "Default to hybrid retrieval plus an optional reranker.",
      "Chunk by semantic structure; never split code blocks or tables mid-way.",
      "Evaluate retrieval separately (recall@k on labeled queries) from generation."
    ],
    antiPatterns: [
      "Splitting Markdown/SQL files blindly every 500 characters, slicing code blocks and tables in half.",
      "Relying on vector-only search that misses exact SKU codes, metric names, or error IDs.",
      "Tuning the generation prompt to fix answers when the right chunk was never retrieved."
    ],
    triggerPhrases: [
      "rag",
      "retrieval",
      "search our docs",
      "knowledge base",
      "chat with docs",
      "chat with our docs",
      "vector database",
      "vector db",
      "embeddings",
      "semantic search",
      "chunking",
      "chunks",
      "documentation bot",
      "support bot",
      "hybrid search"
    ],
    companionTerms: [
      "eval-harness",
      "context-rot"
    ],
    relatedTerms: [
      "eval-harness",
      "context-rot",
      "llm-as-a-judge",
      "semantic-layer"
    ],
    promptRule: "Use hybrid BM25 + vector retrieval fused with RRF (k=60) over structure-aware 300–600-token chunks with metadata.",
    promptAvoid: "fixed-size character chunking and vector-only retrieval.",
    demoConfig: {
      archetype: "vector-retrieval-lab",
      caption: "Pure dense search misses exact SKU/error codes; blending BM25 + dense via Reciprocal Rank Fusion and a reranker lifts precision@k.",
      queries: [
        {
          id: "error-code",
          queryText: "Fix Snowflake error 100038 numeric value not recognized",
          candidates: [
            {
              id: "c1",
              snippet: "Error 100038 occurs when CAST encounters non-numeric strings; use TRY_TO_NUMBER.",
              bm25Score: 0.96,
              denseScore: 0.72,
              rerankScore: 0.98,
              relevant: true
            },
            {
              id: "c2",
              snippet: "Overview of Snowflake data types and floating-point precision.",
              bm25Score: 0.24,
              denseScore: 0.85,
              rerankScore: 0.31,
              relevant: false
            },
            {
              id: "c3",
              snippet: "Handling dirty CSV columns safely in staging models.",
              bm25Score: 0.41,
              denseScore: 0.78,
              rerankScore: 0.74,
              relevant: true
            }
          ]
        }
      ],
      defaultAlpha: 0.5,
      defaultTopK: 3
    }
  },
  {
    slug: "context-rot",
    term: "Context Rot & Compaction",
    aka: [
      "context window",
      "compaction",
      "context management",
      "context bloat",
      "long-context degradation"
    ],
    domain: "ai-engineering-llms",
    short: "Instruction-following drops as tool output fills the window; compaction keeps pinned state and decisions.",
    definition: "Context rot is the measurable drop in an LLM's instruction-following and recall as the context window fills with noisy tool outputs; compaction summarizes or prunes stale turns while preserving pinned state and decisions. Effective context is smaller than the advertised window, so long-running agents need explicit compaction and offloading.",
    voiceLineage: {
      primaryVoice: "Lance Martin / Andrej Karpathy · Context Engineering",
      voiceId: "context-security-practitioners",
      secondaryVoice: "Andrej Karpathy · Context Engineering",
      traditionNote: "Context engineering treats the window as a scarce working memory to curate, not a log to append to."
    },
    typicalValues: [
      "Compact proactively around 50–70% of window capacity",
      "Print counts, schemas and top-N rows — never full result sets",
      "Structured state summary: goals, constraints, verified facts, open tasks"
    ],
    implementationNotes: [
      "Trim tool outputs at the tool boundary (truncate, summarize, paginate).",
      "Keep a pinned, structured state block that survives compaction.",
      "Measure rule adherence at different context fills in your evals."
    ],
    antiPatterns: [
      "Appending full API/SQL responses into chat history indefinitely.",
      "Assuming a \"200k context window\" means 200k tokens of equal reasoning quality.",
      "Compacting by truncating the oldest turns, which deletes the original task constraints first."
    ],
    triggerPhrases: [
      "context window",
      "long conversation",
      "long running agent",
      "agent forgets",
      "forgets instructions",
      "memory",
      "tokens",
      "token usage",
      "large results",
      "logs",
      "long context",
      "agent",
      "ai agent"
    ],
    companionTerms: [
      "agent-loop-budget",
      "rag-chunking-hybrid-search"
    ],
    relatedTerms: [
      "agent-loop-budget",
      "rag-chunking-hybrid-search",
      "eval-harness",
      "tool-calling-schema"
    ],
    promptRule: "Trim tool outputs to counts/schemas/top-N and compact at 50–70% fill while pinning a structured state summary.",
    promptAvoid: "dumping full API/SQL responses into context.",
    demoConfig: {
      archetype: "token-context-meter",
      caption: "As raw tool logs crowd the middle of the window, instruction recall drops; structured compaction restores signal density.",
      maxTokens: 128000,
      presets: [
        {
          id: "bloated",
          label: "Uncompacted History (92% full)",
          segments: [
            {
              label: "System",
              tokens: 4000,
              kind: "system"
            },
            {
              label: "Raw Tool Logs",
              tokens: 88000,
              kind: "noise"
            },
            {
              label: "Turns",
              tokens: 22000,
              kind: "history"
            },
            {
              label: "Output",
              tokens: 4000,
              kind: "output"
            }
          ],
          recallScorePct: 61,
          note: "Stale JSON payloads bury earlier constraints."
        },
        {
          id: "compacted",
          label: "Compacted State (24% full)",
          segments: [
            {
              label: "System",
              tokens: 4000,
              kind: "system"
            },
            {
              label: "Distilled Facts",
              tokens: 9000,
              kind: "retrieval"
            },
            {
              label: "Recent Turns",
              tokens: 14000,
              kind: "history"
            },
            {
              label: "Output",
              tokens: 4000,
              kind: "output"
            }
          ],
          recallScorePct: 96,
          note: "High signal-to-noise ratio keeps constraint adherence sharp."
        }
      ],
      sliders: [
        {
          id: "noiseKeptPct",
          label: "Raw tool-log tokens kept",
          min: 0,
          max: 100,
          step: 10,
          defaultValue: 100,
          unit: "%"
        }
      ]
    }
  }
];
