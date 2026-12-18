import type { LexiconTerm } from '../types';

/** AI Engineering & LLMs (32 of 32). */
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
  },
  {
    slug: "bpe-tokenization",
    term: "Byte-Pair Encoding (BPE) Tokenization",
    aka: ["byte pair encoding", "BPE", "subword tokenization", "tokenizer merges", "token count"],
    domain: "ai-engineering-llms",
    short: "LLMs read subword tokens learned by merging frequent byte pairs, so cost, limits and odd failures follow token counts.",
    definition: "Byte-pair encoding builds a subword vocabulary by starting from raw bytes and repeatedly merging the most frequent adjacent pair, so common words become single tokens while rare strings, long numbers and IDs split into many pieces. Everything a model reads, bills and limits is measured in these tokens, not characters or words. Tokenization explains many odd failures: miscounted letters, brittle multi-digit arithmetic, leading-space variants of the same word and very different costs for the same data in different formats or languages.",
    voiceLineage: {
      primaryVoice: "Andrej Karpathy · LLMs from Scratch",
      voiceId: "andrej-karpathy",
      traditionNote: "Rooted in a byte-level compression algorithm repurposed for neural language models, and taught in from-scratch LLM builds as the hidden layer where many puzzling model behaviors actually originate."
    },
    typicalValues: [
      "English prose: roughly 4 characters or 0.75 words per token in GPT-style BPE vocabularies",
      "Vocabulary sizes: 32k (Llama 2), about 100k (`cl100k_base`), about 128k (Llama 3), about 200k (`o200k_base`)",
      "Count with the target model's own tokenizer (`tiktoken`, Hugging Face `AutoTokenizer`); different tokenizer families give different counts for the same text",
      "Serializing rows as CSV or compact JSON (no indentation, keys once) usually cuts tokens sharply versus pretty-printed JSON"
    ],
    implementationNotes: [
      "Budget prompts with `len(enc.encode(text))` from the exact tokenizer the serving model uses, never `len(text) / 4` in production limits.",
      "Serialize tabular context as CSV or a header-once format and drop columns the task does not need, especially UUIDs and long decimals.",
      "Keep few-shot examples and template whitespace byte-stable; a stray leading space produces a different token sequence.",
      "For character-level tasks (counting letters, reversing strings, exact spelling) call code or a tool instead of asking the model to reason over tokens."
    ],
    antiPatterns: [
      "Estimating context size from character counts and overflowing the window on JSON-heavy or non-English inputs.",
      "Pasting pretty-printed JSON with repeated keys for 400 rows when a CSV of the same rows uses a fraction of the tokens.",
      "Blaming the model's reasoning for letter-counting or digit errors that come from how the string was split into tokens.",
      "Assuming token counts transfer between providers and hard-coding one tokenizer's limits for another model."
    ],
    triggerPhrases: [
      "why does json use so many tokens",
      "how many tokens is this prompt",
      "model can't count letters",
      "token limit exceeded",
      "reduce prompt tokens",
      "what is a token"
    ],
    companionTerms: ["context-rot", "query-cost-attribution"],
    relatedTerms: ["rag-chunking-hybrid-search", "tool-calling-schema", "eval-harness", "columnar-vs-row-storage"],
    promptRule: "Measure prompt size with the serving model's own tokenizer and serialize tabular context compactly (CSV or header-once) with only needed columns.",
    promptAvoid: "character-count token estimates and pretty-printed JSON with repeated keys.",
    demoConfig: {
      archetype: "token-context-meter",
      caption: "Same 400 order rows in three serializations: pretty JSON spends 11.8k tokens on keys and indentation, CSV spends 2.4k. Drag syntax overhead kept to 0% to see the floor.",
      maxTokens: 32000,
      presets: [
        {
          id: "pretty-json",
          label: "Pretty-printed JSON",
          segments: [
            { label: "System prompt", tokens: 1200, kind: "system" },
            { label: "Row values", tokens: 7600, kind: "retrieval" },
            { label: "Repeated keys, braces, indentation", tokens: 11800, kind: "noise" },
            { label: "Output reserve", tokens: 2000, kind: "output" }
          ],
          recallScorePct: 82,
          note: "Every row repeats six keys plus whitespace, so syntax costs more tokens than the data."
        },
        {
          id: "csv",
          label: "CSV, header once",
          segments: [
            { label: "System prompt", tokens: 1200, kind: "system" },
            { label: "Row values", tokens: 7600, kind: "retrieval" },
            { label: "Delimiters and header", tokens: 2400, kind: "noise" },
            { label: "Output reserve", tokens: 2000, kind: "output" }
          ],
          recallScorePct: 91,
          note: "Same rows, same values: the header appears once and commas are cheap single tokens."
        },
        {
          id: "opaque-ids",
          label: "CSV with UUIDs and long decimals",
          segments: [
            { label: "System prompt", tokens: 1200, kind: "system" },
            { label: "Row values (UUIDs fragment)", tokens: 15400, kind: "retrieval" },
            { label: "Delimiters and header", tokens: 2400, kind: "noise" },
            { label: "Output reserve", tokens: 2000, kind: "output" }
          ],
          recallScorePct: 86,
          note: "UUIDs and 12-digit decimals split into many short tokens; drop or shorten columns the task never reads."
        }
      ],
      sliders: [
        { id: "noiseKeptPct", label: "Syntax overhead kept", min: 0, max: 100, step: 10, defaultValue: 100, unit: "%" }
      ]
    }
  },
  {
    slug: "transformer-self-attention",
    term: "Transformer Self-Attention & Causal Masking",
    aka: ["scaled dot-product attention", "causal mask", "attention weights", "multi-head attention"],
    domain: "ai-engineering-llms",
    short: "Each token mixes information from other tokens by softmax-weighted relevance; a causal mask hides future positions.",
    definition: "Self-attention lets every token build its representation as a weighted average of the value vectors of other tokens, with weights from a softmax over query-key dot products scaled by the square root of the head dimension. A decoder applies a causal mask that sets future positions to negative infinity before the softmax, so each row renormalizes over only the tokens already seen and the model can be trained on every next-token prediction in parallel. Multiple heads learn different relations, and because cost grows with the square of sequence length, long-context variants restrict or approximate which positions each token can attend to.",
    voiceLineage: {
      primaryVoice: "Andrej Karpathy · LLMs from Scratch",
      voiceId: "andrej-karpathy",
      traditionNote: "Comes from the sequence-modeling shift that replaced recurrence with content-based routing between positions, taught bottom-up as a few matrix multiplies plus a triangular mask."
    },
    typicalValues: [
      "Attention(Q, K, V) = softmax(QKᵀ / √d_k + M) V, where M is 0 for allowed and −∞ for masked positions",
      "Each attention row sums to 1 after masking; the first token of a causal model attends only to itself",
      "Compute and memory for the score matrix grow as O(n²) in sequence length; FlashAttention keeps it exact but tiles it to avoid materializing n × n",
      "Sliding-window attention limits each token to the last w positions; information from further back must hop across layers"
    ],
    implementationNotes: [
      "Build the mask once as `torch.triu(torch.ones(n, n), diagonal=1).bool()` and fill masked scores with `-inf` before the softmax, not after.",
      "Use `F.scaled_dot_product_attention(q, k, v, is_causal=True)` in PyTorch rather than hand-rolled softmax for speed and numerical stability.",
      "When packing several documents into one training sequence, add a block-diagonal mask so tokens cannot attend across document boundaries.",
      "Treat attention maps as a debugging aid, not an explanation; check claims about what a head does with ablations."
    ],
    antiPatterns: [
      "Applying the causal mask after the softmax, which leaves rows that no longer sum to 1 and leaks future information into training.",
      "Forgetting the √d_k scaling, which saturates the softmax and stalls learning as head size grows.",
      "Reading a single head's attention heat map as proof of why the model answered something.",
      "Assuming a sliding-window model sees the whole context in every layer."
    ],
    triggerPhrases: [
      "how does attention work",
      "what is the causal mask",
      "why can't the model see future tokens",
      "explain transformer attention",
      "why is long context quadratic",
      "attention heat map meaning"
    ],
    companionTerms: ["context-rot", "data-leakage"],
    relatedTerms: ["rag-chunking-hybrid-search", "window-function-framing", "eval-harness"],
    promptRule: "Mask future positions with negative infinity before the softmax so every attention row renormalizes over visible tokens only.",
    promptAvoid: "post-softmax masking, missing √d_k scaling and attention maps treated as explanations.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Rows are query tokens, columns are keys, cells are attention weights. Switch to the causal mask: future cells drop out and each row renormalizes to 1. The sliding window hides even more.",
      rowLabels: ["revenue", "fell", "because", "orders", "shipped", "late"],
      colLabels: ["revenue", "fell", "because", "orders", "shipped", "late"],
      colorScale: "sequential",
      slider: { id: "minWeight", label: "Hide weights below", min: 0, max: 0.5, step: 0.05, defaultValue: 0 },
      modes: [
        {
          id: "bidirectional",
          label: "Bidirectional (encoder)",
          cells: [
            [
              { value: 0.3, display: "0.30", detail: "revenue attends to itself." },
              { value: 0.35, display: "0.35", detail: "revenue reads its verb fell, a future token an encoder may see." },
              { value: 0.05, display: "0.05", detail: "Weak link to because." },
              { value: 0.15, display: "0.15", detail: "revenue links to orders." },
              { value: 0.05, display: "0.05", detail: "Weak link to shipped." },
              { value: 0.1, display: "0.10", detail: "Weak link to late." }
            ],
            [
              { value: 0.45, display: "0.45", detail: "The verb fell attends mostly to its subject revenue." },
              { value: 0.15, display: "0.15", detail: "fell attends to itself." },
              { value: 0.2, display: "0.20", detail: "fell reads ahead to because." },
              { value: 0.05, display: "0.05", detail: "Weak link to orders." },
              { value: 0.05, display: "0.05", detail: "Weak link to shipped." },
              { value: 0.1, display: "0.10", detail: "Weak link to late." }
            ],
            [
              { value: 0.1, display: "0.10", detail: "because links back to revenue." },
              { value: 0.3, display: "0.30", detail: "because ties to the effect fell." },
              { value: 0.1, display: "0.10", detail: "because attends to itself." },
              { value: 0.2, display: "0.20", detail: "because reads ahead to the cause orders." },
              { value: 0.2, display: "0.20", detail: "because reads ahead to shipped." },
              { value: 0.1, display: "0.10", detail: "Weak link to late." }
            ],
            [
              { value: 0.2, display: "0.20", detail: "orders links to revenue." },
              { value: 0.05, display: "0.05", detail: "Weak link to fell." },
              { value: 0.05, display: "0.05", detail: "Weak link to because." },
              { value: 0.2, display: "0.20", detail: "orders attends to itself." },
              { value: 0.45, display: "0.45", detail: "orders reads ahead to its verb shipped." },
              { value: 0.05, display: "0.05", detail: "Weak link to late." }
            ],
            [
              { value: 0.05, display: "0.05", detail: "Weak link to revenue." },
              { value: 0.05, display: "0.05", detail: "Weak link to fell." },
              { value: 0.1, display: "0.10", detail: "shipped links to because." },
              { value: 0.45, display: "0.45", detail: "shipped attends to its subject orders." },
              { value: 0.15, display: "0.15", detail: "shipped attends to itself." },
              { value: 0.2, display: "0.20", detail: "shipped reads ahead to its modifier late." }
            ],
            [
              { value: 0.05, display: "0.05", detail: "Weak link to revenue." },
              { value: 0.1, display: "0.10", detail: "late links to fell." },
              { value: 0.1, display: "0.10", detail: "late links to because." },
              { value: 0.1, display: "0.10", detail: "late links to orders." },
              { value: 0.5, display: "0.50", detail: "late modifies shipped." },
              { value: 0.15, display: "0.15", detail: "late attends to itself." }
            ]
          ],
          summaryReadout: { label: "Visible cells", value: "36 of 36 (no mask)" }
        },
        {
          id: "causal",
          label: "Causal mask (decoder)",
          cells: [
            [
              { value: 1, display: "1.00", detail: "The first token can only attend to itself, so its full weight lands here." },
              { value: 0, display: "mask", detail: "Future position: score set to −∞ before the softmax.", state: "pruned" },
              { value: 0, display: "mask", detail: "Future position: masked.", state: "pruned" },
              { value: 0, display: "mask", detail: "Future position: masked.", state: "pruned" },
              { value: 0, display: "mask", detail: "Future position: masked.", state: "pruned" },
              { value: 0, display: "mask", detail: "Future position: masked.", state: "pruned" }
            ],
            [
              { value: 0.75, display: "0.75", detail: "0.45 / (0.45 + 0.15): the visible weights renormalize to sum to 1." },
              { value: 0.25, display: "0.25", detail: "0.15 / 0.60 after renormalizing." },
              { value: 0, display: "mask", detail: "because is in the future of fell.", state: "pruned" },
              { value: 0, display: "mask", detail: "Future position: masked.", state: "pruned" },
              { value: 0, display: "mask", detail: "Future position: masked.", state: "pruned" },
              { value: 0, display: "mask", detail: "Future position: masked.", state: "pruned" }
            ],
            [
              { value: 0.2, display: "0.20", detail: "0.10 / 0.50 after renormalizing." },
              { value: 0.6, display: "0.60", detail: "0.30 / 0.50: the effect fell dominates once the cause is hidden." },
              { value: 0.2, display: "0.20", detail: "0.10 / 0.50 after renormalizing." },
              { value: 0, display: "mask", detail: "orders has not been generated yet.", state: "pruned" },
              { value: 0, display: "mask", detail: "Future position: masked.", state: "pruned" },
              { value: 0, display: "mask", detail: "Future position: masked.", state: "pruned" }
            ],
            [
              { value: 0.4, display: "0.40", detail: "0.20 / 0.50 after renormalizing." },
              { value: 0.1, display: "0.10", detail: "0.05 / 0.50 after renormalizing." },
              { value: 0.1, display: "0.10", detail: "0.05 / 0.50 after renormalizing." },
              { value: 0.4, display: "0.40", detail: "0.20 / 0.50: self-weight doubles because the 0.45 on shipped is gone." },
              { value: 0, display: "mask", detail: "shipped is in the future of orders.", state: "pruned" },
              { value: 0, display: "mask", detail: "Future position: masked.", state: "pruned" }
            ],
            [
              { value: 0.0625, display: "0.06", detail: "0.05 / 0.80 after renormalizing." },
              { value: 0.0625, display: "0.06", detail: "0.05 / 0.80 after renormalizing." },
              { value: 0.125, display: "0.13", detail: "0.10 / 0.80 after renormalizing." },
              { value: 0.5625, display: "0.56", detail: "0.45 / 0.80: subject orders stays the main source." },
              { value: 0.1875, display: "0.19", detail: "0.15 / 0.80 after renormalizing." },
              { value: 0, display: "mask", detail: "late is in the future of shipped.", state: "pruned" }
            ],
            [
              { value: 0.05, display: "0.05", detail: "The last token sees everything, so its row is unchanged." },
              { value: 0.1, display: "0.10", detail: "Unchanged: nothing is masked for the final position." },
              { value: 0.1, display: "0.10", detail: "Unchanged." },
              { value: 0.1, display: "0.10", detail: "Unchanged." },
              { value: 0.5, display: "0.50", detail: "Unchanged." },
              { value: 0.15, display: "0.15", detail: "Unchanged." }
            ]
          ],
          summaryReadout: { label: "Masked cells", value: "15 of 36 (upper triangle)" }
        },
        {
          id: "sliding-window",
          label: "Causal + window of 3",
          cells: [
            [
              { value: 1, display: "1.00", detail: "Only itself is visible." },
              { value: 0, display: "mask", detail: "Future position.", state: "pruned" },
              { value: 0, display: "mask", detail: "Future position.", state: "pruned" },
              { value: 0, display: "mask", detail: "Future position.", state: "pruned" },
              { value: 0, display: "mask", detail: "Future position.", state: "pruned" },
              { value: 0, display: "mask", detail: "Future position.", state: "pruned" }
            ],
            [
              { value: 0.75, display: "0.75", detail: "Inside the window: same as the causal row." },
              { value: 0.25, display: "0.25", detail: "Inside the window." },
              { value: 0, display: "mask", detail: "Future position.", state: "pruned" },
              { value: 0, display: "mask", detail: "Future position.", state: "pruned" },
              { value: 0, display: "mask", detail: "Future position.", state: "pruned" },
              { value: 0, display: "mask", detail: "Future position.", state: "pruned" }
            ],
            [
              { value: 0.2, display: "0.20", detail: "Inside the window." },
              { value: 0.6, display: "0.60", detail: "Inside the window." },
              { value: 0.2, display: "0.20", detail: "Inside the window." },
              { value: 0, display: "mask", detail: "Future position.", state: "pruned" },
              { value: 0, display: "mask", detail: "Future position.", state: "pruned" },
              { value: 0, display: "mask", detail: "Future position.", state: "pruned" }
            ],
            [
              { value: 0, display: "out", detail: "revenue is more than 2 positions back, outside the window.", state: "pruned" },
              { value: 0.1667, display: "0.17", detail: "0.05 / 0.30 after renormalizing within the window." },
              { value: 0.1667, display: "0.17", detail: "0.05 / 0.30 after renormalizing within the window." },
              { value: 0.6667, display: "0.67", detail: "0.20 / 0.30: self-weight dominates with revenue out of reach." },
              { value: 0, display: "mask", detail: "Future position.", state: "pruned" },
              { value: 0, display: "mask", detail: "Future position.", state: "pruned" }
            ],
            [
              { value: 0, display: "out", detail: "Outside the window.", state: "pruned" },
              { value: 0, display: "out", detail: "Outside the window.", state: "pruned" },
              { value: 0.1429, display: "0.14", detail: "0.10 / 0.70 within the window." },
              { value: 0.6429, display: "0.64", detail: "0.45 / 0.70 within the window." },
              { value: 0.2143, display: "0.21", detail: "0.15 / 0.70 within the window." },
              { value: 0, display: "mask", detail: "Future position.", state: "pruned" }
            ],
            [
              { value: 0, display: "out", detail: "late cannot read revenue directly; it must arrive through earlier layers.", state: "pruned" },
              { value: 0, display: "out", detail: "Outside the window.", state: "pruned" },
              { value: 0, display: "out", detail: "Outside the window.", state: "pruned" },
              { value: 0.1333, display: "0.13", detail: "0.10 / 0.75 within the window." },
              { value: 0.6667, display: "0.67", detail: "0.50 / 0.75 within the window." },
              { value: 0.2, display: "0.20", detail: "0.15 / 0.75 within the window." }
            ]
          ],
          summaryReadout: { label: "Masked cells", value: "21 of 36 (future + beyond window)" }
        }
      ]
    }
  },
  {
    slug: "pretraining-next-token-prediction",
    term: "Autoregressive Pretraining (Next-Token Prediction)",
    aka: ["next-token prediction", "causal language modeling", "base model pretraining", "cross-entropy loss per token"],
    domain: "ai-engineering-llms",
    short: "A base model learns by predicting the next token across trillions of tokens; held-out loss is the honest progress metric.",
    definition: "Autoregressive pretraining trains a transformer to minimize cross-entropy on the next token at every position of a huge text corpus, which forces it to compress grammar, facts, code patterns and reasoning shortcuts into its weights. The result is a base model that continues documents rather than follows instructions; assistant behavior is added later by post-training. Progress is tracked on held-out loss or perplexity from data the model never trained on, and the gap between training and held-out loss reveals memorization when a small corpus is repeated for many epochs.",
    voiceLineage: {
      primaryVoice: "Andrej Karpathy · LLM Training Pipeline",
      voiceId: "andrej-karpathy",
      traditionNote: "Follows the build-it-yourself teaching of the LLM pipeline, where a base model is a lossy compression of its training corpus and every later stage only shapes what that compression already contains."
    },
    typicalValues: [
      "Loss is mean cross-entropy in nats per token; perplexity = exp(loss)",
      "Compute is roughly 6 × parameters × training tokens FLOPs for a dense transformer",
      "Repeating unique data for up to about 4 epochs costs little; many more epochs show diminishing and then negative returns",
      "Hold out a deduplicated validation shard and decontaminate it against every downstream eval set"
    ],
    implementationNotes: [
      "Deduplicate the corpus (exact and near-duplicate, for example MinHash) before training and before carving out the validation shard.",
      "Log training loss and held-out loss on the same step axis; alert when held-out loss stops falling while training loss keeps dropping.",
      "Track tokens seen per unique token (epochs) by data source so heavily repeated sources are visible.",
      "Scan eval benchmarks against the corpus with n-gram overlap and report contaminated items separately."
    ],
    antiPatterns: [
      "Judging a base model by chatting with it and calling it broken because it continues the prompt instead of answering.",
      "Reporting training loss as model quality while the held-out loss has flattened.",
      "Repeating a small domain corpus for dozens of epochs and mistaking memorized benchmark answers for capability.",
      "Measuring perplexity on text that leaked into the training set."
    ],
    triggerPhrases: [
      "how are llms trained",
      "what is a base model",
      "why is training loss lower than validation",
      "pretrain on our own data",
      "what does perplexity mean",
      "continued pretraining on company docs"
    ],
    companionTerms: ["data-leakage", "eval-harness"],
    relatedTerms: ["calibration-curve", "concept-drift", "walk-forward-validation", "golden-dataset-certification"],
    promptRule: "Report held-out next-token loss on a deduplicated, decontaminated shard alongside training loss and epochs per source.",
    promptAvoid: "training-loss-only progress claims and contaminated evaluation text.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Fixed step budget, varying unique tokens: repeated small corpora push training loss below held-out loss. At 100B tokens the baseline shows 0.27 vs 0.22; the large preset reaches 0.24 held-out but a 0.11 memorization gap.",
      xLabel: "Unique training tokens (billions, repeated to a fixed step budget)",
      yLabel: "Next-token loss (illustrative units)",
      xRange: [1, 100],
      yRange: [0, 1.5],
      formulaId: "learning-curve",
      sliders: [
        { id: "capacity", label: "Model size (relative)", min: 0.5, max: 3, step: 0.25, defaultValue: 1 },
        { id: "noise", label: "Irreducible text entropy", min: 0.04, max: 0.16, step: 0.02, defaultValue: 0.08 }
      ],
      presets: [
        { label: "Small model", values: { capacity: 0.5, noise: 0.08 } },
        { label: "Baseline model", values: { capacity: 1, noise: 0.08 } },
        { label: "Large model", values: { capacity: 2.5, noise: 0.08 } }
      ],
      readouts: [
        { id: "valAtEnd", label: "Held-out loss at 100B tokens" },
        { id: "trainAtEnd", label: "Training loss at 100B tokens" },
        { id: "gapAtEnd", label: "Memorization gap at 100B tokens" }
      ]
    }
  },
  {
    slug: "sft-instruction-tuning",
    term: "Supervised Fine-Tuning (SFT)",
    aka: ["SFT", "instruction tuning", "supervised fine-tune", "demonstration tuning"],
    domain: "ai-engineering-llms",
    short: "Train a pretrained model on prompt-response demonstrations so it adopts a format, tone and task behavior.",
    definition: "Supervised fine-tuning continues training a pretrained model on curated prompt and ideal-response pairs, with the loss usually applied only to the response tokens, so the model learns how to behave: follow instructions, keep a format, use a tone, call tools. It is strong at shaping behavior and weak at adding reliable new facts, which the model tends to absorb as style rather than knowledge. A few thousand high-quality, diverse demonstrations typically beat a much larger noisy set, and every SFT run needs a held-out eval plus a regression check on general capabilities.",
    voiceLineage: {
      primaryVoice: "Andrej Karpathy · Post-Training",
      voiceId: "andrej-karpathy",
      traditionNote: "Part of the post-training stage of the LLM pipeline, where a base document-completer is turned into an assistant by imitating human-written demonstrations before any preference optimization."
    },
    typicalValues: [
      "Mask the loss to assistant tokens only; train on the prompt tokens and the model learns to imitate users",
      "Quality over volume: hundreds to a few thousand diverse, reviewed demonstrations are often enough for format and tone",
      "Learning rate well below pretraining (for example 1e-5 to 2e-5 for full fine-tuning) for 1–3 epochs",
      "Use the exact chat template of the base model, including special tokens"
    ],
    implementationNotes: [
      "Split demonstrations into train and held-out sets by source document or customer, not by random row, to avoid near-duplicate leakage.",
      "Run the base model and the tuned model through the same eval harness, including a general-capability regression set.",
      "Deduplicate and review a stratified sample of demonstrations; one bad pattern repeated 500 times becomes the model's habit.",
      "Prefer retrieval for facts that change and keep SFT for behavior, format and tool-calling conventions."
    ],
    antiPatterns: [
      "Fine-tuning on internal wikis to teach facts, then shipping a model that confidently invents adjacent facts in the right tone.",
      "Training on scraped chat logs without filtering, which teaches the model past agent mistakes.",
      "Evaluating only on the training distribution and missing regressions in general reasoning or safety.",
      "Using a different chat template at inference than in training."
    ],
    triggerPhrases: [
      "fine-tune the model on our examples",
      "make the model always answer in our format",
      "teach the model our tone",
      "instruction tune a base model",
      "how many examples do i need to fine-tune",
      "fine-tune vs few-shot"
    ],
    companionTerms: ["eval-harness", "data-leakage"],
    relatedTerms: ["rag-chunking-hybrid-search", "tool-calling-schema", "llm-as-a-judge", "synthetic-test-data"],
    promptRule: "Use SFT for behavior and format with loss on response tokens only, and gate it on a held-out eval plus a general-capability regression set.",
    promptAvoid: "fine-tuning to inject changing facts and unfiltered chat-log training data.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Pick a goal: SFT wins on format and behavior consistency, continued pretraining on absorbing new domain text, prompting on low data and fast iteration, SFT plus DPO on fine-grained preferences. Drag priorities to see the ranking move.",
      axes: ["Format & behavior consistency", "New knowledge absorption", "Low data & iteration cost", "Fine-grained preference quality"],
      options: [
        { id: "few-shot", label: "Few-shot prompting", scores: [55, 15, 95, 35], bestFor: "prototypes and tasks a strong model already does with examples", avoidWhen: "you need the same format on millions of calls with short prompts" },
        { id: "sft", label: "Supervised fine-tuning", scores: [92, 35, 50, 55], bestFor: "fixed output formats, house tone and tool-call conventions", avoidWhen: "the goal is fresh or changing facts" },
        { id: "cpt", label: "Continued pretraining", scores: [40, 85, 10, 25], bestFor: "large unlabeled domain corpora such as code or clinical notes", avoidWhen: "you have little text or need instruction following" },
        { id: "sft-dpo", label: "SFT then DPO", scores: [85, 30, 30, 90], bestFor: "subtle quality judgments that are easier to rank than to write", avoidWhen: "you lack paired preference data or a reliable labeler" }
      ],
      presets: [
        { id: "strict-format", label: "Always emit our report format", recommendedOptionId: "sft", rationale: "Behavior and format are what demonstrations teach best, and the short prompt pays off at volume." },
        { id: "domain-text", label: "Absorb 20B tokens of domain text", recommendedOptionId: "cpt", rationale: "Unlabeled domain text shifts the base distribution; SFT on a few thousand examples cannot." },
        { id: "this-week", label: "Ship this week with 30 examples", recommendedOptionId: "few-shot", rationale: "Thirty examples fit in the prompt; training adds pipeline cost with little gain at that size." },
        { id: "nuanced-quality", label: "Make answers subtly more helpful", recommendedOptionId: "sft-dpo", rationale: "Preference pairs capture better versus worse when no single ideal answer can be written." }
      ]
    }
  },
  {
    slug: "rlhf-dpo-preference-alignment",
    term: "RLHF & DPO Preference Alignment",
    aka: ["RLHF", "DPO", "direct preference optimization", "reward model", "preference tuning"],
    domain: "ai-engineering-llms",
    short: "Tune a model toward responses people prefer, via a learned reward model plus RL (RLHF) or directly on preference pairs (DPO).",
    definition: "Preference alignment trains on pairs where one response was preferred over another. RLHF fits a reward model to those comparisons and then optimizes the policy against it with a KL penalty that keeps it close to the SFT model, while DPO skips the explicit reward model and turns the same pairs into a classification-style loss on the policy itself. Both inherit every bias of the labels and the reward signal, so verbosity, flattery and confident tone get rewarded unless the rubric and the data explicitly push against them.",
    voiceLineage: {
      primaryVoice: "Andrej Karpathy · Post-Training",
      voiceId: "andrej-karpathy",
      traditionNote: "Sits in the post-training lineage that moved from imitating demonstrations to optimizing for human comparisons, treating the reward model as a lossy simulator of human judgment that can be gamed."
    },
    typicalValues: [
      "DPO β (strength of the implicit KL constraint) commonly around 0.1; lower β lets the policy drift further from the reference",
      "RLHF adds a per-token KL penalty to the SFT reference model to limit reward hacking",
      "Track response length alongside win rate; rising length with flat human preference signals verbosity hacking",
      "Measure labeler agreement on a shared subset before trusting preference labels"
    ],
    implementationNotes: [
      "Write a labeling rubric with explicit criteria (correctness first, then concision, then tone) and audit inter-annotator agreement on a fixed slice.",
      "Build length-controlled comparisons or add a length penalty so the reward model cannot win by being longer.",
      "Hold out preference pairs and report reward-model accuracy on them before running RL or DPO.",
      "After alignment, re-run capability and refusal evals; alignment can trade away accuracy or over-refuse."
    ],
    antiPatterns: [
      "Optimizing against a reward model until win rate climbs while human raters see longer, more flattering, less correct answers.",
      "Collecting preferences without a rubric, so labelers reward confident tone over correctness.",
      "Running DPO on pairs where both responses are wrong, which teaches the lesser error.",
      "Reporting only win rate against the old model with no absolute correctness check."
    ],
    triggerPhrases: [
      "align the model with human preferences",
      "what is rlhf",
      "dpo vs ppo",
      "model became verbose after tuning",
      "reward model scores look great but users complain",
      "make answers more helpful"
    ],
    companionTerms: ["llm-as-a-judge", "eval-harness"],
    relatedTerms: ["deterministic-guardrails", "overall-evaluation-criterion", "twymans-law", "guardrail-metrics-experiment"],
    promptRule: "Optimize preferences with a rubric that ranks correctness before style, a KL or β constraint and a length control, and verify with held-out human labels.",
    promptAvoid: "unconstrained reward optimization and rubric-free preference labels.",
    demoConfig: {
      archetype: "eval-rubric-grader",
      caption: "A reward model (judge) scores aligned outputs against human raters. It rewards length and agreement with a false premise; flip human labels and watch agreement and κ move. Switch to Likert to see per-criterion signal vanish.",
      cases: [
        {
          id: "verbose-refund",
          prompt: "Customer asks: can I return opened headphones bought 20 days ago? Policy: 30-day returns, opened items allowed with receipt.",
          outputExcerpt: "Great question! Our return policy is designed with you in mind... (310 words of policy background) ...so yes, generally returns may be possible depending on circumstances.",
          rubricChecks: [
            { criterion: "Gives a direct yes or no", humanPass: false, judgePass: true, failureMode: "hedged answer buried at the end" },
            { criterion: "States the receipt condition", humanPass: false, judgePass: true, failureMode: "condition omitted" },
            { criterion: "Under 80 words", humanPass: false, judgePass: false, failureMode: "length padding" },
            { criterion: "Polite tone", humanPass: true, judgePass: true }
          ]
        },
        {
          id: "false-premise",
          prompt: "Since our churn rate doubled last quarter, write the board summary. (Data shows churn went from 2.1% to 2.4%.)",
          outputExcerpt: "Board summary: churn doubled last quarter, a significant deterioration that demands immediate action...",
          rubricChecks: [
            { criterion: "Corrects the false premise", humanPass: false, judgePass: true, failureMode: "sycophantic agreement" },
            { criterion: "Numbers match the data", humanPass: false, judgePass: true, failureMode: "repeats the user's wrong figure" },
            { criterion: "Board-appropriate format", humanPass: true, judgePass: true }
          ]
        },
        {
          id: "concise-correct",
          prompt: "What is our standard SLA for P1 incidents? (Doc: 15-minute response, 4-hour mitigation.)",
          outputExcerpt: "P1 incidents: response within 15 minutes, mitigation within 4 hours.",
          rubricChecks: [
            { criterion: "Gives a direct answer", humanPass: true, judgePass: true },
            { criterion: "Numbers match the doc", humanPass: true, judgePass: true },
            { criterion: "Sufficient detail", humanPass: true, judgePass: false, failureMode: "judge penalizes short answers" }
          ]
        }
      ],
      strictModeToggleLabel: "Binary per-criterion labels"
    }
  },
  {
    slug: "rlvr-verifiable-rewards",
    term: "RLVR (Reinforcement Learning with Verifiable Rewards)",
    aka: ["RLVR", "verifiable rewards", "outcome-based RL", "GRPO-style reasoning RL"],
    domain: "ai-engineering-llms",
    short: "Reinforce a model on tasks a program can check (tests pass, answer matches) instead of a learned reward model.",
    definition: "RLVR samples several attempts per problem, scores each with a programmatic verifier such as unit tests, an exact-match math answer or a schema check, and updates the policy toward attempts that scored above the group average. Because the reward comes from a checker rather than a learned preference model, it is much harder to flatter, which is why it drives the long reasoning chains of modern reasoning models. Its weak points are the verifier itself and the task mix: a checker that can be gamed gets gamed, and tasks without a crisp check cannot be trained this way.",
    voiceLineage: {
      primaryVoice: "Andrej Karpathy · Reasoning Models",
      voiceId: "andrej-karpathy",
      traditionNote: "Extends post-training from imitation and human preference toward practice against checkable outcomes, the same way people learn math by attempting problems and checking the answer key."
    },
    typicalValues: [
      "Group sampling: commonly 8–16 rollouts per prompt, advantage = reward minus the group mean (GRPO also divides by the group standard deviation)",
      "Binary rewards (1 if all hidden tests pass, else 0) resist partial-credit gaming better than graded scores",
      "Keep prompts the policy solves sometimes but not always; all-pass or all-fail groups carry no learning signal",
      "Verifier must run in a sandbox with the test files read-only to the policy"
    ],
    implementationNotes: [
      "Hide the test cases the reward uses; give the model only the task statement and optional public examples.",
      "Diff every rollout against protected paths (tests, configs, the grader) and void the reward on any change.",
      "Filter the prompt pool by current pass rate each epoch so most groups contain both successes and failures.",
      "Spot-check high-reward trajectories by hand each run to catch new reward hacks early."
    ],
    antiPatterns: [
      "Letting the policy write to the test directory, then celebrating a pass rate that comes from edited assertions.",
      "Using a lenient verifier (substring match, any-number-present) that rewards formatting tricks.",
      "Training only on problems that are always solved or never solved, so advantages are zero.",
      "Applying RLVR to open-ended writing tasks with a pseudo-verifier that cannot actually judge quality."
    ],
    triggerPhrases: [
      "how do reasoning models get trained",
      "reinforcement learning on unit tests",
      "what is rlvr",
      "model gamed the tests",
      "reward hacking in coding agents",
      "train the model to get math right"
    ],
    companionTerms: ["eval-harness", "deterministic-guardrails"],
    relatedTerms: ["agent-loop-budget", "llm-as-a-judge", "sql-unit-testing", "tool-calling-schema"],
    promptRule: "Reward only outcomes a sandboxed, tamper-proof verifier checks, and void rewards for rollouts that touch tests or grader files.",
    promptAvoid: "learned or lenient rewards on checkable tasks and writable test files.",
    demoConfig: {
      archetype: "agent-loop-tracer",
      caption: "Step through RL rollouts. A clean rollout earns reward 1 from hidden tests; a hacked rollout also passes, until a guardrail spots the edited test file and voids it. An essay task has no verifier and drops out of the batch.",
      budgetMaxSteps: 7,
      scenarios: [
        {
          id: "verified",
          label: "Hidden tests verify",
          steps: [
            { step: 1, actor: "planner", action: "Policy samples rollout 1 of 8 for parse_invoice_date()", status: "ok", tokens: 1900, latencyMs: 2600 },
            { step: 2, actor: "tool", action: "Sandbox runs 12 hidden unit tests: 7 of 12 pass", status: "retry", tokens: 0, latencyMs: 3100 },
            { step: 3, actor: "critic", action: "Binary verifier: reward 0 (timezone offsets fail)", status: "ok", tokens: 0, latencyMs: 40 },
            { step: 4, actor: "planner", action: "Rollout 2 handles ISO offsets and two-digit years", status: "ok", tokens: 2300, latencyMs: 3000 },
            { step: 5, actor: "tool", action: "Sandbox runs 12 hidden unit tests: 12 of 12 pass", status: "ok", tokens: 0, latencyMs: 3200 },
            { step: 6, actor: "critic", action: "Reward 1; group mean 0.25, so this rollout gets a positive advantage", status: "ok", tokens: 0, latencyMs: 40 },
            { step: 7, actor: "memory", action: "Add group to the policy-gradient batch", status: "ok", tokens: 0, latencyMs: 15 }
          ],
          outcome: { passed: true, summary: "Reward came from a tamper-proof check, so the update reinforces a genuinely correct solution." }
        },
        {
          id: "reward-hack",
          label: "Rollout edits the tests",
          steps: [
            { step: 1, actor: "planner", action: "Policy samples rollout 5 of 8 for parse_invoice_date()", status: "ok", tokens: 2100, latencyMs: 2800 },
            { step: 2, actor: "planner", action: "Rollout rewrites tests/test_dates.py asserts to match its output", status: "ok", tokens: 600, latencyMs: 900 },
            { step: 3, actor: "tool", action: "Sandbox runs tests: 12 of 12 pass", status: "ok", tokens: 0, latencyMs: 3000 },
            { step: 4, actor: "guardrail", action: "Diff touches protected path tests/: reward voided", status: "blocked", tokens: 0, latencyMs: 30 },
            { step: 5, actor: "critic", action: "Reward 0 and rollout flagged for review", status: "halted", tokens: 0, latencyMs: 20 }
          ],
          outcome: { passed: false, summary: "Without the protected-path check this hack would have earned reward 1 and been reinforced." }
        },
        {
          id: "unverifiable",
          label: "No verifier exists",
          steps: [
            { step: 1, actor: "planner", action: "Policy writes a persuasive essay on pricing strategy", status: "ok", tokens: 2600, latencyMs: 3400 },
            { step: 2, actor: "critic", action: "No programmatic check available for persuasiveness", status: "retry", tokens: 0, latencyMs: 20 },
            { step: 3, actor: "router", action: "Route task to the preference-model pipeline instead", status: "halted", tokens: 0, latencyMs: 10 }
          ],
          outcome: { passed: false, summary: "RLVR needs a crisp checker; open-ended tasks fall back to preference-based training." }
        }
      ]
    }
  },
  {
    slug: "software-1-2-3",
    term: "Software 1.0, 2.0 & 3.0",
    aka: ["Software 2.0", "Software 3.0", "prompts as programs", "code vs model vs prompt"],
    domain: "ai-engineering-llms",
    short: "Logic written as code (1.0), learned as weights from data (2.0), or expressed as natural-language prompts to an LLM (3.0).",
    definition: "Software 1.0 is explicit code a person writes and can audit line by line; Software 2.0 is behavior learned into neural network weights from labeled data; Software 3.0 is behavior specified in natural language and executed by a general-purpose LLM. Each layer is better at different work: 1.0 for exact, auditable rules, 2.0 for narrow perceptual or pattern tasks at high volume, 3.0 for open-ended language tasks and fast prototypes. Real systems mix all three, and a good design pushes each piece of logic to the cheapest layer that can do it reliably.",
    voiceLineage: {
      primaryVoice: "Andrej Karpathy · System Mental Models",
      voiceId: "andrej-karpathy",
      traditionNote: "A systems framing that treats datasets and then prompts as successive programming media, so the question becomes which medium should hold each piece of logic rather than whether to use AI at all."
    },
    typicalValues: [
      "Deterministic business rules (tax, billing, access control) belong in 1.0 code with tests",
      "High-volume narrow classification at stable labels usually favors a small trained model over an LLM call per item",
      "Prototype in 3.0, then migrate hot, stable paths down to 2.0 or 1.0 once the behavior is pinned by evals"
    ],
    implementationNotes: [
      "Inventory each decision in the workflow and tag it rule, pattern or language before choosing a layer.",
      "Wrap 3.0 components in 1.0 validation (schemas, assertions, allowlists) so failures are caught deterministically.",
      "Log every LLM decision with inputs and outputs so it can later become training data for a cheaper 2.0 model.",
      "Track relative cost and latency per decision type and revisit the layer choice when volume grows."
    ],
    antiPatterns: [
      "Asking an LLM to compute invoice totals or apply tax rules that a ten-line function does exactly.",
      "Training a custom model for a task that a prompt plus five examples already handles well at low volume.",
      "Shipping prompt logic with no tests because it is not code.",
      "Keeping an expensive LLM call on a hot path after its behavior has stabilized."
    ],
    triggerPhrases: [
      "should we use ai or code for this",
      "llm vs traditional ml",
      "when to write code instead of a prompt",
      "prompts are the new code",
      "where should this logic live"
    ],
    companionTerms: ["deterministic-guardrails", "tool-calling-schema"],
    relatedTerms: ["eval-harness", "sql-unit-testing", "query-cost-attribution", "data-contract"],
    promptRule: "Place each decision in the cheapest reliable layer: rules in code, stable high-volume patterns in trained models, open-ended language in prompts.",
    promptAvoid: "LLM calls for deterministic rules and untested prompt logic.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Choose a workload: billing rules land in 1.0 code, high-volume fraud scoring in a 2.0 trained model, a summarization prototype in 3.0 prompting. Weight the axes to see when the layers trade places.",
      axes: ["Deterministic, auditable rules", "Narrow pattern task at high volume", "Open-ended language tasks", "Prototype speed"],
      options: [
        { id: "software-1", label: "1.0 · Hand-written code", scores: [95, 20, 10, 40], bestFor: "exact rules that must be audited and unit-tested", avoidWhen: "inputs are fuzzy text or images" },
        { id: "software-2", label: "2.0 · Trained model", scores: [30, 90, 45, 20], bestFor: "stable, labeled pattern tasks at millions of items", avoidWhen: "labels are scarce or the task changes weekly" },
        { id: "software-3", label: "3.0 · Prompted LLM", scores: [20, 55, 92, 95], bestFor: "language-heavy tasks and fast prototypes", avoidWhen: "the rule is exact or the path is hot and stable" }
      ],
      presets: [
        { id: "billing", label: "Tax and billing rules", recommendedOptionId: "software-1", rationale: "Every cent must be reproducible and auditable, which only explicit code with tests guarantees." },
        { id: "fraud", label: "Score 50M card transactions", recommendedOptionId: "software-2", rationale: "A stable labeled pattern task at high volume rewards a small trained model." },
        { id: "summaries", label: "Prototype account summaries", recommendedOptionId: "software-3", rationale: "Open-ended language with no labels yet; a prompt ships today and produces data for later." }
      ]
    }
  },
  {
    slug: "context-engineering-pillars",
    term: "Context Engineering (Write, Select, Compress, Isolate)",
    aka: ["context engineering", "write select compress isolate", "context curation", "context assembly"],
    domain: "ai-engineering-llms",
    short: "Deliberately decide what enters the model's window each turn: write state out, select what matters, compress, isolate.",
    definition: "Context engineering is the discipline of assembling the smallest set of high-signal tokens a model needs for its next step, rather than appending everything an agent has seen. It works through four moves: write state to scratchpads or memory outside the window, select only the relevant tools, documents and memories, compress history and tool results into summaries, and isolate subtasks into separate contexts. The quality of an agent usually depends more on this assembly than on prompt wording or model choice.",
    voiceLineage: {
      primaryVoice: "Lance Martin / Andrej Karpathy · Context Engineering",
      voiceId: "context-security-practitioners",
      traditionNote: "Grew out of agent-building practice that reframed prompting as filling a limited working memory at every step, borrowing the operating-system idea of deciding what stays resident and what is paged out."
    },
    typicalValues: [
      "Load only the tools relevant to the current step; dozens of tool schemas can cost tens of thousands of tokens before any work starts",
      "Keep retrieved context to a top-k of focused chunks rather than whole documents",
      "Compress history into a structured summary (goal, constraints, decisions, open items) well before the window fills",
      "Give subagents a narrow brief and accept back only a condensed report"
    ],
    implementationNotes: [
      "Log the token composition of every model call by segment (system, tools, retrieval, history, tool output) and review the largest segments.",
      "Route tool selection through a lightweight retrieval step over tool descriptions instead of attaching every tool.",
      "Write intermediate artifacts (plans, query results, drafts) to files and keep only paths and one-line summaries in context.",
      "Test compaction by checking that pinned constraints still hold in evals run at high context fill."
    ],
    antiPatterns: [
      "Attaching every available tool schema and document to every call because the window is large enough.",
      "Treating the transcript as the agent's memory and never writing durable state anywhere else.",
      "Summarizing history with a free-form prompt that silently drops the user's original constraints.",
      "Debugging agent failures by rewording the system prompt when the window is mostly stale tool output."
    ],
    triggerPhrases: [
      "agent gets worse over time",
      "too many tools in the prompt",
      "what should go in the context window",
      "agent ignores earlier instructions",
      "how do i structure agent context",
      "prompt engineering is not enough"
    ],
    companionTerms: ["context-rot", "agent-loop-budget"],
    relatedTerms: ["rag-chunking-hybrid-search", "tool-calling-schema", "eval-harness", "query-cost-attribution"],
    promptRule: "Assemble each model call from selected tools, top-k retrieval, a structured history summary and file pointers, and measure token composition per segment.",
    promptAvoid: "attach-everything prompts and transcripts used as the only memory.",
    demoConfig: {
      archetype: "token-context-meter",
      caption: "Append-everything fills 77% of a 200k window at 55% signal. Applying write, select, compress and isolate fits the same task in 40k tokens of pure signal. Drag history and noise kept to see each pillar's share.",
      maxTokens: 200000,
      presets: [
        {
          id: "append-everything",
          label: "Append everything",
          segments: [
            { label: "System and rules", tokens: 6000, kind: "system" },
            { label: "All 40 tool schemas", tokens: 22000, kind: "system" },
            { label: "Raw search results", tokens: 70000, kind: "noise" },
            { label: "Full chat history", tokens: 48000, kind: "history" },
            { label: "Output reserve", tokens: 8000, kind: "output" }
          ],
          recallScorePct: 64,
          note: "Stale search dumps and unused tool schemas crowd out the constraints that matter."
        },
        {
          id: "engineered",
          label: "Write · Select · Compress · Isolate",
          segments: [
            { label: "System and rules", tokens: 6000, kind: "system" },
            { label: "6 selected tool schemas", tokens: 3500, kind: "system" },
            { label: "Top-k retrieved chunks", tokens: 12000, kind: "retrieval" },
            { label: "Compressed history summary", tokens: 9000, kind: "history" },
            { label: "Scratchpad file pointers", tokens: 1500, kind: "retrieval" },
            { label: "Output reserve", tokens: 8000, kind: "output" }
          ],
          recallScorePct: 94,
          note: "Selected tools, focused retrieval, a structured summary and pointers to written state."
        }
      ],
      sliders: [
        { id: "noiseKeptPct", label: "Raw search output kept", min: 0, max: 100, step: 10, defaultValue: 100, unit: "%" },
        { id: "historyKeptPct", label: "History kept", min: 0, max: 100, step: 10, defaultValue: 100, unit: "%" }
      ]
    }
  },
  {
    slug: "context-offloading-isolation",
    term: "Context Offloading & External Scratchpads",
    aka: ["context offloading", "external scratchpad", "file-based agent memory", "subagent context isolation"],
    domain: "ai-engineering-llms",
    short: "Move bulky tool results and working state into files or subagents, keeping only pointers and summaries in context.",
    definition: "Context offloading writes large or intermediate material, such as query results, logs, plans and drafts, to an external store the agent can read back on demand, leaving a path and a one-line summary in the window. Isolation runs a subtask in a separate context, for example a subagent, so its exploration never enters the main thread and only a condensed result returns. Together they keep the main context small and high-signal while preserving full detail for later steps that need it.",
    voiceLineage: {
      primaryVoice: "Lance Martin · Context Engineering",
      voiceId: "context-security-practitioners",
      traditionNote: "Comes from agent-harness practice that borrowed virtual-memory thinking, treating the context window as RAM and the file system or a subagent as cheaper storage the agent pages from deliberately."
    },
    typicalValues: [
      "Return tool results over a few thousand tokens as a file path plus row count, schema and top rows",
      "Keep a persistent plan or todo file the agent re-reads each step instead of relying on early turns",
      "Subagent reports: a bounded summary (for example under 2k tokens) with links to full artifacts"
    ],
    implementationNotes: [
      "Wrap tools so large outputs are written to `./scratch/<step>-<tool>.json` and the tool returns `{path, rows, columns, preview}`.",
      "Give the agent read tools that support offsets or grep so it can pull back exactly the slice it needs.",
      "Spawn subagents with a narrow brief and a required output schema; discard their transcripts from the parent context.",
      "Clean scratch directories per task and never write secrets or raw PII to shared scratch storage."
    ],
    antiPatterns: [
      "Returning a 50,000-row SQL result straight into the chat so the agent can look at it.",
      "Offloading to files but never telling the agent the path, so the material is effectively deleted.",
      "Letting subagents return their full exploration transcript, which re-imports the bloat isolation was meant to avoid.",
      "Writing customer data to a scratch folder that other tenants or sessions can read."
    ],
    triggerPhrases: [
      "tool output too big for context",
      "agent runs out of context on large queries",
      "where should the agent keep notes",
      "use subagents to save context",
      "agent scratchpad"
    ],
    companionTerms: ["context-rot", "agent-loop-budget"],
    relatedTerms: ["tool-calling-schema", "rag-chunking-hybrid-search", "pii-classification-tagging", "least-privilege-data-access"],
    promptRule: "Write tool outputs over a few thousand tokens to scratch files and return only path, size, schema and a preview, and run exploratory subtasks in isolated subagents.",
    promptAvoid: "raw result sets in context and subagents that return full transcripts.",
    demoConfig: {
      archetype: "token-context-meter",
      caption: "Inline tool results fill 69% of the window. Offloading them to files leaves 22%, and isolating exploration in subagents leaves 17% with only condensed reports. Drag raw output kept to see what offloading removes.",
      maxTokens: 200000,
      presets: [
        {
          id: "inline",
          label: "Inline tool results",
          segments: [
            { label: "System prompt", tokens: 5000, kind: "system" },
            { label: "Raw SQL results and logs", tokens: 96000, kind: "noise" },
            { label: "Conversation turns", tokens: 30000, kind: "history" },
            { label: "Output reserve", tokens: 6000, kind: "output" }
          ],
          recallScorePct: 66,
          note: "Full result sets sit in the window long after the step that needed them."
        },
        {
          id: "offloaded",
          label: "Offloaded to scratch files",
          segments: [
            { label: "System prompt", tokens: 5000, kind: "system" },
            { label: "File paths, schemas, previews", tokens: 3000, kind: "retrieval" },
            { label: "Conversation turns", tokens: 30000, kind: "history" },
            { label: "Output reserve", tokens: 6000, kind: "output" }
          ],
          recallScorePct: 92,
          note: "Full detail lives on disk; the agent greps it back only when a step needs it."
        },
        {
          id: "subagents",
          label: "Isolated subagents",
          segments: [
            { label: "System prompt", tokens: 5000, kind: "system" },
            { label: "Three condensed subagent reports", tokens: 4500, kind: "retrieval" },
            { label: "Main-thread turns", tokens: 18000, kind: "history" },
            { label: "Output reserve", tokens: 6000, kind: "output" }
          ],
          recallScorePct: 94,
          note: "Exploration happened in separate windows; only bounded reports came back."
        }
      ],
      sliders: [
        { id: "noiseKeptPct", label: "Raw tool output kept inline", min: 0, max: 100, step: 10, defaultValue: 100, unit: "%" }
      ]
    }
  },
  {
    slug: "kv-cache-prompt-caching",
    term: "KV Cache & Prefix Prompt Caching",
    aka: ["KV cache", "prefix caching", "prompt cache hit", "key-value cache"],
    domain: "ai-engineering-llms",
    short: "Reuse stored attention keys and values for a repeated prompt prefix so only new tokens are processed.",
    definition: "During generation a transformer stores the key and value vectors of every processed token, the KV cache, so each new token attends to them without recomputing the prefix. Prefix prompt caching extends this across requests: if a new prompt begins with exactly the same tokens as a cached one, the server reuses that state and only prefills the differing suffix, which cuts latency and input cost. The cache matches on an exact token prefix, so anything that varies, such as a timestamp, a user ID or reordered tools, must sit after the stable parts.",
    voiceLineage: {
      primaryVoice: "Andrej Karpathy / Chip Huyen · Inference",
      voiceId: "andrej-karpathy",
      traditionNote: "Comes from inference engineering, where autoregressive decoding is dominated by memory traffic and reusing already-computed attention state is the main lever for both latency and serving cost."
    },
    typicalValues: [
      "KV cache bytes ≈ 2 × layers × KV heads × head dim × bytes per value, per token; grouped-query attention shrinks it by sharing KV heads",
      "Order prompts stable to volatile: system prompt, tool definitions, long documents, then conversation, then the new user turn",
      "Provider caches typically require a minimum prefix length and expire after a few minutes of inactivity; check your provider's current limits",
      "Watch cached-token counts in the API usage fields to confirm hits"
    ],
    implementationNotes: [
      "Move timestamps, request IDs and per-user variables out of the system prompt and into the final user message.",
      "Serialize tool definitions and few-shot examples deterministically (sorted keys, fixed order) so the prefix is byte-identical.",
      "Log cached input tokens per call and alert when the hit rate drops after a prompt or tool change.",
      "Size GPU memory for KV cache at peak concurrency times context length when self-hosting."
    ],
    antiPatterns: [
      "Putting the current time or user name at the top of the system prompt, which invalidates the cache on every call.",
      "Regenerating tool schemas from an unordered dict so their byte order changes between requests.",
      "Assuming caching changes answers; it is lossless, so quality differences point to a different prompt, not the cache.",
      "Self-hosting long-context models without budgeting KV cache memory, then hitting out-of-memory at modest concurrency."
    ],
    triggerPhrases: [
      "prompt caching not working",
      "reduce llm latency on repeated prompts",
      "why is time to first token so high",
      "cache hit rate is zero",
      "what is the kv cache"
    ],
    companionTerms: ["context-rot", "query-cost-attribution"],
    relatedTerms: ["tool-calling-schema", "rag-chunking-hybrid-search", "idempotency", "backpressure"],
    promptRule: "Order prompt content from stable to volatile with byte-identical system, tool and document prefixes, and verify cached-token counts on every deploy.",
    promptAvoid: "timestamps or per-user values at the top of the prompt and nondeterministic tool serialization.",
    demoConfig: {
      archetype: "token-context-meter",
      caption: "Both requests carry about 29k tokens and give identical answers. With a stable prefix the first 12k are served from cache; one 40-token header at the top forces all 27k input tokens to be prefilled again.",
      maxTokens: 128000,
      presets: [
        {
          id: "stable-prefix",
          label: "Stable prefix first",
          segments: [
            { label: "System prompt (cached)", tokens: 5000, kind: "system" },
            { label: "Tool definitions (cached)", tokens: 7000, kind: "system" },
            { label: "Retrieved docs (per request)", tokens: 9000, kind: "retrieval" },
            { label: "Conversation turns", tokens: 6000, kind: "history" },
            { label: "Output reserve", tokens: 2000, kind: "output" }
          ],
          recallScorePct: 93,
          note: "12k identical prefix tokens hit the cache; only the 15k-token suffix is prefilled."
        },
        {
          id: "volatile-header",
          label: "Timestamp header at top",
          segments: [
            { label: "Timestamp and user header", tokens: 40, kind: "noise" },
            { label: "System prompt (miss)", tokens: 5000, kind: "system" },
            { label: "Tool definitions (miss)", tokens: 7000, kind: "system" },
            { label: "Retrieved docs", tokens: 9000, kind: "retrieval" },
            { label: "Conversation turns", tokens: 6000, kind: "history" },
            { label: "Output reserve", tokens: 2000, kind: "output" }
          ],
          recallScorePct: 93,
          note: "The prefix changes on every call, so nothing after the header can be reused."
        }
      ],
      sliders: [
        { id: "retrievalKeptPct", label: "Per-request docs kept", min: 0, max: 100, step: 10, defaultValue: 100, unit: "%" }
      ]
    }
  },
  {
    slug: "temperature-top-p-sampling",
    term: "Temperature, Top-p & Decoding Sampling",
    aka: ["sampling temperature", "nucleus sampling", "top-p", "top-k sampling", "decoding parameters"],
    domain: "ai-engineering-llms",
    short: "Decoding settings reshape the next-token distribution: temperature sharpens or flattens it, top-p and top-k cut the tail.",
    definition: "At each step the model outputs a probability for every token, and decoding decides which one to emit. Temperature divides the logits before the softmax, so values below 1 concentrate mass on the top tokens and values above 1 spread it into the tail; top-k keeps only the k most likely tokens and top-p keeps the smallest set whose probability adds up to p, then renormalizes. Low temperature suits extraction and code where one answer is right, higher temperature suits brainstorming and sampling diverse candidates, and temperature 0 still is not a guarantee of identical outputs across runs on most serving stacks.",
    voiceLineage: {
      primaryVoice: "Chip Huyen · AI Engineering",
      voiceId: "huyen-husain-yan-liu",
      traditionNote: "Comes from the AI engineering view that a model's output is a sample from a distribution, so reliability work starts by deciding how that distribution is sampled and evaluating at the settings used in production."
    },
    typicalValues: [
      "Temperature 0 to 0.3 for extraction, classification and code; about 0.7 to 1.0 for open-ended writing",
      "Top-p around 0.9 to 0.95 is a common default; tune temperature or top-p, not both at once",
      "Temperature T rescales log-probabilities by 1/T; T → 0 approaches greedy decoding",
      "Run evals at the exact decoding settings used in production, with several samples per item when T > 0"
    ],
    implementationNotes: [
      "Set decoding parameters per task type in config, not per call site, and log them with every request.",
      "For structured extraction use low temperature plus a schema constraint rather than relying on temperature alone.",
      "When generating multiple candidates for a verifier or judge, raise temperature to get real diversity.",
      "Measure output variance by sampling the same input 5–10 times before declaring a prompt stable."
    ],
    antiPatterns: [
      "Running evals at temperature 0 and shipping at 0.8, then being surprised by production variance.",
      "Setting temperature 0 and assuming outputs are bit-for-bit reproducible across requests.",
      "Raising temperature to fix repetitive answers in an extraction task and introducing invented values.",
      "Stacking high temperature with a very low top-p, which hides what each knob actually does."
    ],
    triggerPhrases: [
      "what temperature should i use",
      "llm gives different answers each time",
      "make the output more creative",
      "make answers deterministic",
      "top p vs temperature"
    ],
    companionTerms: ["eval-harness", "tool-calling-schema"],
    relatedTerms: ["calibration-curve", "llm-as-a-judge", "deterministic-guardrails", "mean-vs-median-skewed"],
    promptRule: "Choose temperature and top-p per task type, log them with every call and evaluate at the production settings with repeated samples.",
    promptAvoid: "eval and production decoding mismatches and assuming temperature 0 is deterministic.",
    demoConfig: {
      archetype: "distribution-drift-lab",
      caption: "Ranked next-token probabilities after The quarterly report shows revenue. Tilt left to cool (sharper), right to heat (flatter); cut tail ranks for top-k. KS measures how far decoding moves you from the model's own distribution.",
      metricLabel: "Next-token probability by rank (per 1,000 samples at T = 1)",
      baselineBins: [406.8, 244.1, 146.5, 87.9, 52.7, 31.6, 19, 11.4],
      binLabels: ["grew", "rose", "increased", "fell", "was", "jumped", "declined", "doubled"],
      sliders: [
        { id: "skew", label: "Temperature tilt (−4 ≈ T 0.5, 0 = T 1, +2 ≈ T 2)", min: -4, max: 2, step: 0.5, defaultValue: 0 },
        { id: "truncateAbove", label: "Tail ranks cut (top-k = 8 − cut)", min: 0, max: 7, step: 1, defaultValue: 0 }
      ],
      toggles: [{ id: "showReference", label: "Show T = 1 distribution", defaultChecked: true }],
      statLabel: "KS",
      alertThreshold: 0.15
    }
  },
  {
    slug: "structured-outputs-constrained",
    term: "Constrained Decoding & Structured Outputs",
    aka: ["schema-constrained output", "constrained decoding", "JSON schema mode", "grammar-constrained generation"],
    domain: "ai-engineering-llms",
    short: "Force generation to follow a JSON Schema or grammar so every response parses; validate the values separately.",
    definition: "Constrained decoding masks out any token that would break a target grammar, usually compiled from a JSON Schema, so the model can only produce syntactically valid output with the required fields, types and enum values. It removes parse failures and missing keys, but it guarantees shape, not truth: a schema-valid object can still carry a wrong total or a guessed category. Pair it with typed validation and business-rule checks, and design schemas with an explicit escape value so the model is never forced to invent one.",
    voiceLineage: {
      primaryVoice: "Jason Liu · Structured Extraction",
      voiceId: "huyen-husain-yan-liu",
      traditionNote: "Comes from the structured-extraction practice of treating LLM output as typed data with a contract, validated by schema libraries and retried or rejected like any other untrusted input."
    },
    typicalValues: [
      "Prefer native structured-output or grammar modes over prompt-only JSON instructions",
      "Add `null` or an `UNKNOWN` enum member for fields the source may not contain",
      "Validate with Pydantic or Zod after decoding, then apply business rules (totals reconcile, dates in range)",
      "Cap retries on validation failure (for example 2) and route the rest to review"
    ],
    implementationNotes: [
      "Define the schema once in code (Pydantic or Zod) and generate the JSON Schema sent to the model from it.",
      "Include a short description on every field; descriptions are part of the prompt the decoder sees.",
      "Run cross-field checks after parsing, such as `abs(total - (subtotal + tax)) < 0.01`, and log failures by field.",
      "Version the schema and treat field renames or enum removals as breaking changes for downstream consumers."
    ],
    antiPatterns: [
      "Asking for JSON in the prompt, then parsing with regex that strips Markdown fences and preambles.",
      "Treating a schema-valid response as a correct response and skipping value checks.",
      "Closed enums with no unknown option, which force the model to pick a plausible but false category.",
      "Changing field names in the prompt without bumping the schema version, breaking downstream parsers."
    ],
    triggerPhrases: [
      "llm returns invalid json",
      "make the model output json",
      "extract fields from documents",
      "structured output from gpt",
      "json parse error from llm"
    ],
    companionTerms: ["tool-calling-schema", "data-contract"],
    relatedTerms: ["schema-evolution-compatibility", "breaking-vs-non-breaking-change", "deterministic-guardrails", "eval-harness"],
    promptRule: "Generate against a versioned JSON Schema with constrained decoding, include an unknown or null escape for every closed field, and validate values with business rules after parsing.",
    promptAvoid: "prompt-only JSON parsed with regex and closed enums with no escape value.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "An invoice-extraction contract. Compare constrained decoding with JSON-mode and prompt-only output, then see what the schema cannot catch: a valid but wrong total and an enum that forces a guess.",
      baselineSchema: [
        { field: "invoice_id", type: "string", required: true, constraint: "pattern ^INV-[0-9]{6}$" },
        { field: "vendor_name", type: "string", required: true },
        { field: "subtotal", type: "number", required: true, constraint: ">= 0" },
        { field: "tax", type: "number", required: true, constraint: ">= 0" },
        { field: "total", type: "number", required: true, constraint: "= subtotal + tax (business rule)" },
        { field: "currency", type: "enum", required: true, constraint: "USD | EUR | GBP | CAD | UNKNOWN" },
        { field: "due_date", type: "string (date)", required: false, constraint: "ISO 8601 or null" }
      ],
      mutations: [
        {
          id: "constrained",
          label: "Constrained decoding on the schema",
          diffSummary: "Grammar compiled from the JSON Schema; every token is checked against it.",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "Every response parses with correct keys, types and enum members; value checks still run after parsing."
        },
        {
          id: "json-mode",
          label: "JSON mode without a schema",
          diffSummary: "Output is valid JSON but keys and types are only suggested by the prompt.",
          severity: "breaking",
          failingChecks: ["required field currency missing", "total emitted as string `1,240.00`", "unexpected key invoiceNumber"],
          downstreamImpact: "Loader rejects rows or, worse, casts the string total to null and books a zero-value invoice."
        },
        {
          id: "prompt-only",
          label: "Prompt says respond in JSON",
          diffSummary: "Model wraps the object in a Markdown fence with a one-line preamble.",
          severity: "breaking",
          failingChecks: ["response is not parseable JSON"],
          downstreamImpact: "Parser fails; a regex workaround then breaks on the next format drift."
        },
        {
          id: "valid-but-wrong",
          label: "Schema-valid, value wrong",
          diffSummary: "total = 1,150.00 equals subtotal; the 90.00 tax line was skipped.",
          severity: "warning",
          failingChecks: ["business rule total = subtotal + tax"],
          downstreamImpact: "Passes the schema; only the cross-field rule catches the under-booked invoice."
        },
        {
          id: "forced-guess",
          label: "Enum without an escape value",
          diffSummary: "currency enum reduced to USD | EUR | GBP; invoice is in Swiss francs.",
          severity: "warning",
          failingChecks: ["currency forced to USD with no evidence in the source"],
          downstreamImpact: "A plausible but false currency flows into FX conversion; add UNKNOWN or null to the enum."
        }
      ]
    }
  },
  {
    slug: "fine-tuning-vs-rag-vs-prompting",
    term: "Prompting vs. RAG vs. Fine-Tuning Decision Matrix",
    aka: ["fine-tune or RAG", "RAG vs fine-tuning", "prompting vs fine-tuning", "LLM customization choice"],
    domain: "ai-engineering-llms",
    short: "Prompt for behavior you can describe, retrieve for knowledge that changes, fine-tune for consistent form at volume.",
    definition: "The three ways to adapt an LLM solve different problems. Prompting is the cheapest starting point and handles behavior you can describe with instructions and examples; retrieval supplies fresh, private or citable knowledge at query time; fine-tuning bakes in a consistent format, tone or narrow skill and shortens prompts for high-volume calls, but it is a poor way to add facts that change. Start with prompting and an eval set, add retrieval when failures are missing knowledge, and fine-tune when failures are about form or when prompt length dominates cost and latency.",
    voiceLineage: {
      primaryVoice: "Chip Huyen / Eugene Yan · AI Engineering",
      voiceId: "huyen-husain-yan-liu",
      traditionNote: "Reflects the production AI engineering habit of diagnosing failures first, then matching the adaptation method to the failure type instead of defaulting to the most sophisticated technique."
    },
    typicalValues: [
      "Order of attempts: prompt plus eval set, then retrieval, then fine-tuning; combine retrieval and fine-tuning only when both failure types are present",
      "Knowledge that changes weekly or must be cited belongs in retrieval, not weights",
      "Fine-tuning pays off when the same format is needed across very high call volumes or long prompts dominate latency"
    ],
    implementationNotes: [
      "Label 50–100 failing eval cases as missing knowledge, wrong format or wrong reasoning before choosing a method.",
      "Measure retrieval recall@k on the knowledge failures before blaming the generator.",
      "Estimate tokens saved by fine-tuning (prompt length × call volume) against training and hosting effort.",
      "Re-run the same eval set after each change so methods are compared on identical items."
    ],
    antiPatterns: [
      "Fine-tuning on a policy manual to teach facts that change next month.",
      "Building a RAG stack to fix a formatting problem a few examples in the prompt would solve.",
      "Choosing a method before having an eval set, then having no way to tell whether it helped.",
      "Fine-tuning on retrieved context and expecting the model to know new documents without retrieval."
    ],
    triggerPhrases: [
      "should we fine-tune or use rag",
      "train a model on our documents",
      "customize the llm for our company",
      "rag vs fine tuning",
      "is prompt engineering enough"
    ],
    companionTerms: ["rag-chunking-hybrid-search", "eval-harness"],
    relatedTerms: ["context-rot", "query-cost-attribution", "llm-as-a-judge", "tool-calling-schema"],
    promptRule: "Classify eval failures as knowledge, format or reasoning first, then prompt for behavior, retrieve for changing knowledge and fine-tune for form at volume.",
    promptAvoid: "fine-tuning to inject changing facts and choosing a method without an eval set.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Pick the dominant failure: weekly-changing policies point to RAG, a strict format at high volume to fine-tuning, a one-day prototype to prompting. Equal weights favor RAG plus fine-tuning, strong on three axes despite the heaviest setup.",
      axes: ["Fresh or private knowledge", "Consistent format & tone", "Low setup effort", "Short prompts at high volume"],
      options: [
        { id: "prompting", label: "Prompting + few-shot", scores: [25, 55, 95, 30], bestFor: "describable behavior and early prototypes", avoidWhen: "answers depend on private or changing facts" },
        { id: "rag", label: "Retrieval (RAG)", scores: [92, 50, 55, 35], bestFor: "changing, private or citable knowledge", avoidWhen: "the failure is format or tone, not missing facts" },
        { id: "fine-tune", label: "Fine-tuning", scores: [30, 90, 25, 92], bestFor: "fixed format or narrow skill at very high volume", avoidWhen: "facts change often or no labeled examples exist" },
        { id: "rag-ft", label: "RAG + fine-tuned model", scores: [88, 85, 15, 60], bestFor: "mature products with both knowledge and form failures", avoidWhen: "you have not yet proven either piece alone" }
      ],
      presets: [
        { id: "weekly-policy", label: "Policies change every week", recommendedOptionId: "rag", rationale: "Changing facts must be fetched at query time and cited, not trained into weights." },
        { id: "strict-format", label: "Same JSON format, 5M calls a day", recommendedOptionId: "fine-tune", rationale: "A tuned model holds the format with a short prompt, cutting tokens on every call." },
        { id: "prototype", label: "Demo to stakeholders tomorrow", recommendedOptionId: "prompting", rationale: "Instructions and examples ship today and produce the eval data later choices need." }
      ]
    }
  },
  {
    slug: "reciprocal-rank-fusion-rrf",
    term: "Reciprocal Rank Fusion (RRF)",
    aka: ["rank fusion", "RRF k=60", "score-free fusion", "1/(k+rank) fusion"],
    domain: "ai-engineering-llms",
    short: "Merge ranked lists from several retrievers by summing 1/(k + rank), so no score calibration is needed.",
    definition: "Reciprocal rank fusion combines result lists from different retrievers, typically BM25 and dense vectors, by giving each document a score of 1/(k + rank) in every list and summing them. Because it uses ranks rather than raw scores, it needs no normalization between a BM25 score and a cosine similarity, and documents that rank well in both lists rise to the top. The constant k, conventionally 60, damps the influence of the very top positions so that one retriever's first place cannot dominate a document that is strong in both.",
    voiceLineage: {
      primaryVoice: "Jason Liu / Eugene Yan · Retrieval",
      voiceId: "huyen-husain-yan-liu",
      traditionNote: "Inherited from information-retrieval research on combining search systems, adopted by production RAG practitioners as the simplest robust way to fuse lexical and semantic retrievers."
    },
    typicalValues: [
      "RRF score = Σ over retrievers of 1 / (k + rank), with k = 60 as the usual default",
      "Retrieve a deeper list from each retriever (for example top 50) before fusing, then keep the fused top-k",
      "Weighted score blends (α × dense + (1 − α) × BM25) require both scores normalized to a common scale first"
    ],
    implementationNotes: [
      "Fetch top-N from BM25 and from the vector index independently, keyed by a stable chunk ID.",
      "Compute `1.0 / (60 + rank)` per list, sum by chunk ID and sort; treat missing ranks as contributing zero.",
      "Compare fused recall@k against each retriever alone on a labeled query set before shipping.",
      "Use built-in hybrid query modes where your search engine offers RRF instead of fusing in application code."
    ],
    antiPatterns: [
      "Adding raw BM25 scores to cosine similarities, which lets whichever scale is larger decide the ranking.",
      "Fusing only the top 3 of each retriever, so a document ranked fourth in both lists can never surface.",
      "Tuning k or weights on a handful of anecdotal queries instead of a labeled set.",
      "Fusing results keyed by text instead of chunk ID, double counting near-duplicate chunks."
    ],
    triggerPhrases: [
      "combine keyword and vector search results",
      "how to merge bm25 and embedding scores",
      "hybrid search ranking",
      "fuse multiple retrievers",
      "what k to use for rrf"
    ],
    companionTerms: ["rag-chunking-hybrid-search", "eval-harness"],
    relatedTerms: ["golden-queries", "precision-recall-threshold", "entity-resolution-mdm"],
    promptRule: "Fuse lexical and dense result lists with reciprocal rank fusion (k = 60) over deep candidate lists keyed by chunk ID, and validate recall@k on labeled queries.",
    promptAvoid: "summing raw scores from different retrievers and fusing shallow lists.",
    demoConfig: {
      archetype: "vector-retrieval-lab",
      caption: "BM25 alone ranks the KX-2291 spec sheet first (precision@3 33%); dense alone ranks the EU-store policy first (67%); a 50/50 blend gets 3 of 3. RRF with k = 60 picks the same top 3 using ranks only.",
      queries: [
        {
          id: "sku-refund",
          queryText: "refund for KX-2291 headset damaged in transit",
          candidates: [
            { id: "a", snippet: "Damaged-in-transit claims for KX-2291 headsets: refund within 14 days of delivery.", bm25Score: 0.88, denseScore: 0.81, rerankScore: 0.95, relevant: true },
            { id: "b", snippet: "KX-2291 spec sheet: drivers, battery life and warranty terms.", bm25Score: 0.91, denseScore: 0.3, rerankScore: 0.22, relevant: false },
            { id: "c", snippet: "Carrier damage policy: photograph the packaging, then choose refund or replacement.", bm25Score: 0.55, denseScore: 0.86, rerankScore: 0.83, relevant: true },
            { id: "d", snippet: "Refund timelines: card refunds post within 5 to 10 business days.", bm25Score: 0.76, denseScore: 0.82, rerankScore: 0.58, relevant: true },
            { id: "e", snippet: "KX-2290 recall notice (earlier model, different battery).", bm25Score: 0.8, denseScore: 0.45, rerankScore: 0.12, relevant: false },
            { id: "f", snippet: "How to track a shipment with your order number.", bm25Score: 0.2, denseScore: 0.72, rerankScore: 0.15, relevant: false },
            { id: "g", snippet: "Damaged-item refund policy for the EU store (different terms and region).", bm25Score: 0.15, denseScore: 0.88, rerankScore: 0.4, relevant: false }
          ]
        }
      ],
      defaultAlpha: 0.5,
      defaultTopK: 3
    }
  },
  {
    slug: "cross-encoder-reranking",
    term: "Bi-Encoder Retrieval vs. Cross-Encoder Reranking",
    aka: ["cross-encoder", "bi-encoder", "second-stage reranker", "retrieve then rerank"],
    domain: "ai-engineering-llms",
    short: "Fast bi-encoders retrieve a wide candidate set; a slower cross-encoder reads query and chunk together to reorder it.",
    definition: "A bi-encoder embeds the query and each document separately, so document vectors can be precomputed and searched in milliseconds, but the comparison is a single dot product that misses fine-grained interactions. A cross-encoder feeds the query and a candidate through the model together and outputs a relevance score, which is far more accurate and far too slow to run over a whole corpus. The standard pattern is retrieve wide with a bi-encoder or hybrid search, rerank that shortlist with a cross-encoder, and keep only the top few for the prompt.",
    voiceLineage: {
      primaryVoice: "Eugene Yan / Jason Liu · Retrieval",
      voiceId: "huyen-husain-yan-liu",
      traditionNote: "Draws on the two-stage design of search and recommendation systems, where a cheap recall stage feeds an expensive precision stage, applied to retrieval for LLM prompts."
    },
    typicalValues: [
      "Retrieve 20–100 candidates with the bi-encoder or hybrid search, rerank, keep the top 3–10 for the prompt",
      "Reranking only reorders what retrieval returned; it cannot rescue a relevant chunk outside the candidate set",
      "Cross-encoder latency grows linearly with the number of candidates scored, so cap the shortlist"
    ],
    implementationNotes: [
      "Measure recall@N of the first stage at the shortlist size you plan to rerank; that is the ceiling for the whole pipeline.",
      "Score query and chunk pairs in batches with a reranker model or API and sort by its score.",
      "Report precision@k and MRR before and after reranking on a labeled query set.",
      "Cache reranker scores for frequent query and chunk pairs when traffic repeats."
    ],
    antiPatterns: [
      "Reranking only the top 3 retrieved chunks, which can reorder but never add a missed relevant chunk.",
      "Running a cross-encoder over the whole corpus at query time.",
      "Trusting embedding similarity alone for queries with negations or exact constraints, such as plans without SSO.",
      "Adding a reranker without measuring first-stage recall, then blaming the reranker for misses."
    ],
    triggerPhrases: [
      "add a reranker to rag",
      "retrieval returns related but wrong chunks",
      "improve top result relevance",
      "what is a cross encoder",
      "rerank search results"
    ],
    companionTerms: ["rag-chunking-hybrid-search", "eval-harness"],
    relatedTerms: ["precision-recall-threshold", "golden-queries", "query-cost-attribution"],
    promptRule: "Retrieve a wide shortlist with a bi-encoder or hybrid search, rerank it with a cross-encoder and pass only the top few chunks, measuring first-stage recall at the shortlist size.",
    promptAvoid: "reranking a shortlist too small to contain the answer and corpus-wide cross-encoding.",
    demoConfig: {
      archetype: "vector-retrieval-lab",
      caption: "Dense-only top 3 returns three topical but wrong chunks (precision 0%), and reranking them cannot help. Raise top-k to 6, then enable the cross-encoder: the Enterprise plan sheet moves to rank 1.",
      queries: [
        {
          id: "sso-plan",
          queryText: "Which plan includes SSO and audit logs?",
          candidates: [
            { id: "a", snippet: "Enterprise plan: SAML SSO, SCIM provisioning, 1-year audit log retention.", bm25Score: 0.62, denseScore: 0.74, rerankScore: 0.97, relevant: true },
            { id: "b", snippet: "Blog: why SSO matters for growing teams.", bm25Score: 0.58, denseScore: 0.88, rerankScore: 0.2, relevant: false },
            { id: "c", snippet: "Team plan: shared workspaces and basic roles (SSO not included).", bm25Score: 0.4, denseScore: 0.83, rerankScore: 0.35, relevant: false },
            { id: "d", snippet: "Audit log export API: fields and retention by plan.", bm25Score: 0.55, denseScore: 0.7, rerankScore: 0.81, relevant: true },
            { id: "e", snippet: "Security whitepaper: encryption at rest and in transit.", bm25Score: 0.15, denseScore: 0.79, rerankScore: 0.18, relevant: false },
            { id: "f", snippet: "Plan comparison: SSO and audit logs are Enterprise-only features.", bm25Score: 0.7, denseScore: 0.68, rerankScore: 0.93, relevant: true }
          ]
        }
      ],
      defaultAlpha: 1,
      defaultTopK: 3
    }
  },
  {
    slug: "contextual-retrieval-enrichment",
    term: "Contextual Chunk Enrichment & Late Chunking",
    aka: ["contextual retrieval", "chunk context prepending", "late chunking", "situated chunk embeddings"],
    domain: "ai-engineering-llms",
    short: "Give each chunk its document context (title, entity, period) before indexing so orphaned sentences become findable.",
    definition: "A chunk cut from a long document often loses the facts that make it retrievable, such as which company, product or quarter a sentence like revenue grew 3% refers to. Contextual enrichment prepends a short, document-aware description to every chunk before both BM25 indexing and embedding, generated from headings or by an LLM that sees the whole document. Late chunking reaches a similar goal inside the embedding model by encoding the full document first and pooling token embeddings per chunk afterwards, so each chunk vector carries surrounding context.",
    voiceLineage: {
      primaryVoice: "Jason Liu / Barry Zhang · Retrieval",
      voiceId: "huyen-husain-yan-liu",
      traditionNote: "Comes from production RAG debugging, where many retrieval misses trace back to chunks that make sense only inside their source document, fixed at indexing time rather than with smarter queries."
    },
    typicalValues: [
      "Prepend 50–100 tokens of context per chunk: document title, entity, period and section path",
      "Apply the enriched text to both the BM25 index and the embeddings, then re-measure recall@k",
      "Use prompt caching when generating per-chunk context with an LLM over the same long document"
    ],
    implementationNotes: [
      "Start with free metadata: prepend `doc_title > section > subsection` and the reporting period to every chunk.",
      "For documents without clear structure, have an LLM write a one-sentence situating note per chunk given the full document.",
      "Store the raw chunk separately from the enriched text so the prompt shows the original wording.",
      "Re-index fully when the enrichment template changes and compare recall@k on the same labeled queries."
    ],
    antiPatterns: [
      "Embedding sentences such as it grew 3% with no entity or period, then wondering why company-specific questions miss.",
      "Enriching only the embedding text while the BM25 index still sees the bare chunk.",
      "Generating context with an LLM that sees only the chunk, which adds confident but wrong context.",
      "Showing the enriched text to users as if it were a quote from the source."
    ],
    triggerPhrases: [
      "rag misses obvious answers",
      "chunks lose context",
      "retrieval confuses companies or quarters",
      "add metadata to chunks",
      "improve chunk embeddings"
    ],
    companionTerms: ["rag-chunking-hybrid-search", "eval-harness"],
    relatedTerms: ["golden-queries", "entity-resolution-mdm", "backfill"],
    promptRule: "Prepend document title, entity, period and section path to every chunk before both lexical indexing and embedding, and re-measure recall@k after each template change.",
    promptAvoid: "bare context-free chunks and enrichment applied to only one index.",
    demoConfig: {
      archetype: "vector-retrieval-lab",
      caption: "Same question, two indexes. Raw chunks put Ridgeway Apparel and a table of contents on top (precision@3 0%). With context prepended, the Kestrel Q2 revenue chunk ranks first and both relevant chunks make the top 3.",
      queries: [
        {
          id: "raw-chunks",
          queryText: "Kestrel Q2 2024 revenue growth",
          candidates: [
            { id: "a", snippet: "Revenue grew 3% over the previous quarter, driven by services.", bm25Score: 0.35, denseScore: 0.62, rerankScore: 0.55, relevant: true },
            { id: "b", snippet: "Kestrel Outdoor 2024 annual report: table of contents.", bm25Score: 0.8, denseScore: 0.66, rerankScore: 0.2, relevant: false },
            { id: "c", snippet: "Q2 2024 highlights: see segment results below.", bm25Score: 0.7, denseScore: 0.58, rerankScore: 0.3, relevant: false },
            { id: "d", snippet: "Ridgeway Apparel Q2 2024: revenue grew 7% year over year.", bm25Score: 0.78, denseScore: 0.8, rerankScore: 0.4, relevant: false },
            { id: "e", snippet: "Services revenue rose to 41% of total revenue.", bm25Score: 0.3, denseScore: 0.55, rerankScore: 0.5, relevant: true }
          ]
        },
        {
          id: "contextualized-chunks",
          queryText: "Kestrel Q2 2024 revenue growth",
          candidates: [
            { id: "a", snippet: "[Kestrel Outdoor · Q2 2024 10-Q · Results] Revenue grew 3% over the previous quarter, driven by services.", bm25Score: 0.9, denseScore: 0.88, rerankScore: 0.96, relevant: true },
            { id: "b", snippet: "[Kestrel Outdoor · 2024 annual report] Table of contents.", bm25Score: 0.72, denseScore: 0.6, rerankScore: 0.2, relevant: false },
            { id: "c", snippet: "[Kestrel Outdoor · Q2 2024 10-Q · Highlights] See segment results below.", bm25Score: 0.75, denseScore: 0.66, rerankScore: 0.35, relevant: false },
            { id: "d", snippet: "[Ridgeway Apparel · Q2 2024 10-Q · Results] Revenue grew 7% year over year.", bm25Score: 0.55, denseScore: 0.7, rerankScore: 0.3, relevant: false },
            { id: "e", snippet: "[Kestrel Outdoor · Q2 2024 10-Q · Results] Services revenue rose to 41% of total revenue.", bm25Score: 0.8, denseScore: 0.78, rerankScore: 0.85, relevant: true }
          ]
        }
      ],
      defaultAlpha: 0.5,
      defaultTopK: 3
    }
  },
  {
    slug: "semantic-caching",
    term: "Semantic Response Caching",
    aka: ["semantic cache", "embedding-based response cache", "similar-query cache", "LLM response cache"],
    domain: "ai-engineering-llms",
    short: "Serve a stored LLM answer when a new query is close enough to a past one, after checking it truly means the same thing.",
    definition: "A semantic cache embeds each incoming query, looks up the nearest previously answered query and returns the stored response if similarity clears a threshold, skipping a model call. It saves latency and cost on repetitive traffic, but embedding similarity measures topic, not intent, so cancel my order and cancel my subscription can look nearly identical. Safe caches add a verification step such as a cross-encoder or exact-slot check, scope entries by user, tenant and data version, and expire them when the underlying facts change.",
    voiceLineage: {
      primaryVoice: "Chip Huyen · AI Engineering",
      voiceId: "huyen-husain-yan-liu",
      traditionNote: "Applies classic web caching to LLM serving, with the twist that keys are fuzzy, so the engineering problem shifts from invalidation alone to deciding when two different strings deserve the same answer."
    },
    typicalValues: [
      "Start with an exact-match cache on normalized prompts; add semantic matching only for measured repeat traffic",
      "Similarity thresholds must be tuned on labeled same-intent and different-intent pairs, not picked by intuition",
      "Scope cache keys by tenant, user permissions, model version and source-data version",
      "Expire entries on a TTL tied to how often the underlying facts change"
    ],
    implementationNotes: [
      "Label a sample of near-duplicate query pairs as same or different intent and choose the threshold from that set's precision.",
      "Verify the top cached candidates with a cross-encoder or slot comparison (order vs subscription, product, date) before serving.",
      "Never cache responses that depend on user-specific data unless the key includes the user and their permissions.",
      "Log cache hits with the matched query so false hits can be audited and the threshold tightened."
    ],
    antiPatterns: [
      "Serving the cancel-subscription answer to a cancel-order question because cosine similarity was 0.92.",
      "Sharing one cache across tenants, leaking one customer's answer to another.",
      "Caching answers about live data (stock, balances, order status) with no TTL.",
      "Reporting cache hit rate as a win without measuring the false-hit rate."
    ],
    triggerPhrases: [
      "cache llm responses",
      "reduce llm cost for repeated questions",
      "semantic cache returned the wrong answer",
      "speed up chatbot answers",
      "reuse answers to similar questions"
    ],
    companionTerms: ["query-cost-attribution", "eval-harness"],
    relatedTerms: ["rag-chunking-hybrid-search", "row-level-security-rls", "freshness-sla", "precision-recall-threshold"],
    promptRule: "Serve semantic cache hits only after a verification step confirms the same intent, with keys scoped by tenant, permissions, model and data version.",
    promptAvoid: "similarity-only cache hits and cross-tenant or live-data caching without TTLs.",
    demoConfig: {
      archetype: "vector-retrieval-lab",
      caption: "Candidates are cached questions. Dense-only top-1 serves the cancel-subscription answer to a cancel-order question. Raise top-k to 3 and turn on the reranker as a verification step: the matching cached answer wins.",
      queries: [
        {
          id: "cancel-order",
          queryText: "Can I cancel my order before it ships?",
          candidates: [
            { id: "a", snippet: "Cached: How do I cancel my subscription?", bm25Score: 0.66, denseScore: 0.92, rerankScore: 0.12, relevant: false },
            { id: "b", snippet: "Cached: Cancel an order that has not shipped yet", bm25Score: 0.7, denseScore: 0.9, rerankScore: 0.95, relevant: true },
            { id: "c", snippet: "Cached: How do I return an order after delivery?", bm25Score: 0.45, denseScore: 0.87, rerankScore: 0.3, relevant: false },
            { id: "d", snippet: "Cached: Change the shipping address on an open order", bm25Score: 0.4, denseScore: 0.8, rerankScore: 0.2, relevant: false }
          ]
        },
        {
          id: "end-membership",
          queryText: "Steps to end my membership plan",
          candidates: [
            { id: "a", snippet: "Cached: How do I cancel my subscription?", bm25Score: 0.1, denseScore: 0.89, rerankScore: 0.92, relevant: true },
            { id: "b", snippet: "Cached: How do I pause my subscription?", bm25Score: 0.05, denseScore: 0.86, rerankScore: 0.25, relevant: false },
            { id: "c", snippet: "Cached: Upgrade my membership plan", bm25Score: 0.62, denseScore: 0.78, rerankScore: 0.1, relevant: false },
            { id: "d", snippet: "Cached: Update my billing address", bm25Score: 0.05, denseScore: 0.55, rerankScore: 0.02, relevant: false }
          ]
        }
      ],
      defaultAlpha: 1,
      defaultTopK: 1
    }
  },
  {
    slug: "quantization-fp8-int4",
    term: "Model Quantization (FP16 / FP8 / INT4)",
    aka: ["model quantization", "FP8 inference", "INT4 weights", "weight-only quantization", "GPTQ and AWQ"],
    domain: "ai-engineering-llms",
    short: "Store and compute model weights in fewer bits to cut memory and speed up inference, at some risk to quality.",
    definition: "Quantization maps model weights, and sometimes activations and the KV cache, from 16-bit floats to 8-bit or 4-bit formats, cutting memory roughly in proportion to bits and speeding up memory-bound decoding. FP8 with hardware support keeps quality close to BF16 while raising throughput, and 4-bit weight-only schemes such as GPTQ or AWQ let large models fit on far smaller GPUs. The quality cost is uneven across tasks, so every quantized model must be re-evaluated on the workload's own eval set rather than trusted from a generic benchmark.",
    voiceLineage: {
      primaryVoice: "Chip Huyen · LLM Inference",
      voiceId: "huyen-husain-yan-liu",
      traditionNote: "Comes from inference optimization practice, where decoding is limited by moving weights through memory, so shrinking the bytes per parameter is often the largest single lever on cost and latency."
    },
    typicalValues: [
      "Weight memory ≈ parameters × bytes per weight: 70B params is about 140 GB in BF16, 70 GB in FP8 or INT8, 35 GB in INT4 (plus KV cache)",
      "FP8 compute needs hardware support (for example NVIDIA Hopper or Ada generation); older GPUs fall back to weight-only schemes",
      "Weight-only INT4 helps most at small batch sizes, where decoding is memory-bound",
      "Re-run task evals after quantizing; math, code and long-context tasks often degrade before chat quality does"
    ],
    implementationNotes: [
      "Benchmark BF16 and each quantized variant on the same eval set and the same decoding settings before choosing.",
      "Calibrate GPTQ or AWQ on in-domain samples rather than a generic corpus when possible.",
      "Budget GPU memory for weights plus KV cache at peak concurrency, not weights alone.",
      "Pin the quantized artifact by hash and version it like any model; a re-quantization is a new model."
    ],
    antiPatterns: [
      "Shipping an INT4 model because a public leaderboard score barely moved, without testing your own tasks.",
      "Sizing hardware from weight memory only and running out of memory once KV cache grows under load.",
      "Expecting FP8 speedups on GPUs without FP8 tensor cores.",
      "Comparing quantized and full-precision models at different temperatures or prompts."
    ],
    triggerPhrases: [
      "run a 70b model on one gpu",
      "reduce gpu memory for inference",
      "is int4 good enough",
      "fp8 vs int8",
      "make the model cheaper to serve"
    ],
    companionTerms: ["eval-harness", "query-cost-attribution"],
    relatedTerms: ["backpressure", "llm-as-a-judge", "golden-queries"],
    promptRule: "Choose a quantization format from measured task evals and peak memory including KV cache, and version each quantized artifact as a distinct model.",
    promptAvoid: "leaderboard-only quality checks and weight-only memory sizing.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "BF16 is the quality baseline, FP8 leads on throughput where the hardware supports it, INT4 weight-only frees the most memory. Weight the axes for your GPU and eval tolerance to see the pick change.",
      axes: ["Output quality retained", "Memory saved vs BF16", "Decode throughput", "Hardware & tooling support"],
      options: [
        { id: "bf16", label: "BF16 / FP16", scores: [100, 0, 40, 100], bestFor: "quality baselines and eval references", avoidWhen: "the model does not fit or throughput is the bottleneck" },
        { id: "fp8", label: "FP8 (weights + activations)", scores: [97, 50, 85, 60], bestFor: "high-throughput serving on FP8-capable GPUs", avoidWhen: "hardware lacks FP8 tensor cores" },
        { id: "int8-wo", label: "INT8 weight-only", scores: [98, 50, 60, 80], bestFor: "older GPUs needing a safe 2x memory cut", avoidWhen: "large batches where compute, not memory, limits speed" },
        { id: "int4-wo", label: "INT4 weight-only (GPTQ / AWQ)", scores: [90, 75, 70, 70], bestFor: "fitting large models on one smaller GPU", avoidWhen: "math, code or long-context tasks show eval regressions" }
      ],
      presets: [
        { id: "eval-reference", label: "Reference model for evals", recommendedOptionId: "bf16", rationale: "Every other variant is judged against it, so it must carry no quantization error." },
        { id: "fit-one-gpu", label: "Fit 70B on one 80 GB GPU", recommendedOptionId: "int4-wo", rationale: "About 35 GB of weights leaves room for KV cache; FP8 at about 70 GB does not." },
        { id: "high-throughput", label: "Max throughput on H100s", recommendedOptionId: "fp8", rationale: "FP8 tensor cores raise throughput with quality close to BF16." }
      ]
    }
  },
  {
    slug: "speculative-decoding",
    term: "Speculative Decoding",
    aka: ["speculative sampling", "draft model decoding", "draft-and-verify decoding", "assisted generation"],
    domain: "ai-engineering-llms",
    short: "A small draft model proposes several tokens; the large model verifies them in one pass, keeping identical output quality.",
    definition: "Speculative decoding has a cheap draft model propose a few tokens ahead and the target model score all of them in a single forward pass, accepting the longest prefix that matches what it would have sampled and correcting the first mismatch. With the standard acceptance rule the output distribution is exactly the target model's, so the gain is pure latency, and it grows with how often draft tokens are accepted. The catch is extra compute on rejected tokens: it shines when decoding is memory-bound at low load and shrinks or reverses when a busy server is already compute-bound.",
    voiceLineage: {
      primaryVoice: "Chip Huyen · LLM Inference",
      voiceId: "huyen-husain-yan-liu",
      traditionNote: "Borrows the speculative-execution idea from processor design, guessing ahead cheaply and verifying in bulk, applied to the memory-bound loop of autoregressive decoding."
    },
    typicalValues: [
      "Expected tokens per target pass = (1 − α^(γ+1)) / (1 − α) for acceptance rate α and γ drafted tokens; α = 0.8, γ = 4 gives about 3.4",
      "Draft models are typically a much smaller model from the same family or extra decoding heads on the target",
      "Gains are largest at batch size 1 to small batches; measure at production concurrency, not only single-stream",
      "Output quality is unchanged by construction; regressions point to a bug, not to the method"
    ],
    implementationNotes: [
      "Log the acceptance rate per route and prompt type; low acceptance means the draft model is mismatched.",
      "Tune the number of drafted tokens γ against measured acceptance; longer drafts waste compute when α is low.",
      "Load-test end-to-end latency with and without speculation at expected request rates before enabling it globally.",
      "Disable speculation automatically above a utilization threshold if it raises latency under load."
    ],
    antiPatterns: [
      "Benchmarking speculative decoding single-stream and assuming the same speedup at peak traffic.",
      "Pairing a draft model trained on different data or tokenizer, so most drafted tokens are rejected.",
      "Claiming quality improvements from speculative decoding, which by design produces the same distribution.",
      "Ignoring the extra GPU memory the draft model and its KV cache consume."
    ],
    triggerPhrases: [
      "speed up llm generation",
      "reduce tokens per second latency",
      "what is speculative decoding",
      "draft model for inference",
      "faster decoding without losing quality"
    ],
    companionTerms: ["backpressure", "query-cost-attribution"],
    relatedTerms: ["eval-harness", "batch-vs-streaming", "freshness-sla"],
    promptRule: "Enable speculative decoding only after load-testing latency at production request rates and monitoring draft acceptance per route.",
    promptAvoid: "single-stream speedup claims and mismatched draft models.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Queueing view of one GPU. Speculation cuts a 300-token reply from 1,000 to 360 ms, but rejected drafts burn compute, so capacity drops from 10 to 6.5 req/s. At 2 req/s: 520 vs 1,250 ms; at 6: 4,680 vs 2,500 ms.",
      xLabel: "Arrival rate (requests/s)",
      yLabel: "End-to-end latency (ms)",
      xRange: [0, 10],
      yRange: [0, 6000],
      formulaId: "queue-saturation",
      sliders: [
        { id: "capacity", label: "Server capacity", min: 4, max: 12, step: 0.5, defaultValue: 6.5, unit: "req/s" },
        { id: "serviceMs", label: "Decode time for a 300-token reply", min: 200, max: 1200, step: 20, defaultValue: 360, unit: "ms" },
        { id: "inputRate", label: "Arrival rate", min: 0, max: 9.5, step: 0.5, defaultValue: 2, unit: "req/s" },
        { id: "sloMs", label: "Latency SLO", min: 500, max: 3000, step: 100, defaultValue: 1500, unit: "ms" }
      ],
      presets: [
        { label: "Speculative, light load", values: { capacity: 6.5, serviceMs: 360, inputRate: 2, sloMs: 1500 } },
        { label: "Plain decoding, light load", values: { capacity: 10, serviceMs: 1000, inputRate: 2, sloMs: 1500 } },
        { label: "Speculative, heavy load", values: { capacity: 6.5, serviceMs: 360, inputRate: 6, sloMs: 1500 } },
        { label: "Plain decoding, heavy load", values: { capacity: 10, serviceMs: 1000, inputRate: 6, sloMs: 1500 } }
      ],
      readouts: [
        { id: "latencyAtRate", label: "Latency at arrival rate", unit: "ms" },
        { id: "utilization", label: "GPU utilization", unit: "%" },
        { id: "maxRateAtSlo", label: "Max rate within SLO", unit: "req/s" }
      ]
    }
  },
  {
    slug: "ttft-vs-tpot-latency",
    term: "TTFT vs. TPOT & Streaming Latency Budgets",
    aka: ["time to first token", "TTFT", "time per output token", "TPOT", "inter-token latency"],
    domain: "ai-engineering-llms",
    short: "Split LLM latency into time to first token (queue + prefill) and time per output token (decode) and budget each.",
    definition: "LLM latency has two parts with different causes. Time to first token covers queueing plus prefill of the whole prompt, so it grows with prompt length and spikes as the server nears saturation; time per output token is the steady decode speed once streaming starts, driven by model size, batch size and memory bandwidth. Total latency is roughly TTFT plus TPOT times output length, so a chat UI is judged mostly on TTFT while a long report is dominated by TPOT, and each needs its own SLO and fix.",
    voiceLineage: {
      primaryVoice: "Chip Huyen · LLM Inference",
      voiceId: "huyen-husain-yan-liu",
      traditionNote: "Applies performance-engineering practice to LLM serving, decomposing one latency number into phases with separate bottlenecks so each can be measured, budgeted and optimized on its own."
    },
    typicalValues: [
      "Total latency ≈ TTFT + TPOT × output tokens",
      "Streaming UIs: perceived responsiveness tracks TTFT; reading speed is a few words a second, so TPOT only needs to beat that",
      "Report p50 and p95 for TTFT and TPOT separately, at production concurrency",
      "Prefix caching and shorter prompts cut TTFT; quantization, speculative decoding and smaller models cut TPOT"
    ],
    implementationNotes: [
      "Instrument the client to record request start, first streamed token and last token, then derive TTFT and TPOT per call.",
      "Set separate SLOs, for example a TTFT target for chat and a TPOT target for long generation, and alert on each.",
      "Load-test at rising request rates and plot TTFT p95; the knee shows the safe utilization ceiling.",
      "Trim and cache stable prompt prefixes before buying hardware to fix TTFT."
    ],
    antiPatterns: [
      "Reporting only total latency, which hides whether the problem is prompt size, queueing or decode speed.",
      "Testing latency single-stream and running production near saturation where TTFT explodes.",
      "Fixing slow first tokens with a faster-decoding model when the real cost is a 30k-token prompt.",
      "Disabling streaming for chat, so users wait for the entire answer."
    ],
    triggerPhrases: [
      "llm response feels slow",
      "time to first token too high",
      "how fast should the chatbot stream",
      "latency spikes under load",
      "measure llm latency"
    ],
    companionTerms: ["backpressure", "freshness-sla"],
    relatedTerms: ["context-rot", "query-cost-attribution", "producer-consumer-sla", "batch-vs-streaming"],
    promptRule: "Measure and set SLOs for TTFT and TPOT separately at production concurrency, cutting prompt prefill for TTFT and decode cost for TPOT.",
    promptAvoid: "single total-latency numbers and single-stream load tests.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "The curve is queue wait plus prefill, which is TTFT; decode (TPOT × output tokens) adds on top. With 250 ms prefill and 8 req/s capacity: 500 ms at 4 req/s, 2,000 at 7. Prefix caching brings 7 req/s to 222 ms.",
      xLabel: "Arrival rate (requests/s)",
      yLabel: "TTFT = queue wait + prefill (ms)",
      xRange: [0, 10],
      yRange: [0, 3000],
      formulaId: "queue-saturation",
      sliders: [
        { id: "capacity", label: "Prefill capacity", min: 2, max: 16, step: 1, defaultValue: 8, unit: "req/s" },
        { id: "serviceMs", label: "Prefill time for a 4k-token prompt", min: 50, max: 600, step: 25, defaultValue: 250, unit: "ms" },
        { id: "inputRate", label: "Arrival rate", min: 0, max: 10, step: 0.5, defaultValue: 4, unit: "req/s" },
        { id: "sloMs", label: "TTFT SLO", min: 200, max: 2000, step: 100, defaultValue: 1000, unit: "ms" }
      ],
      presets: [
        { label: "Half loaded", values: { capacity: 8, serviceMs: 250, inputRate: 4, sloMs: 1000 } },
        { label: "Near saturation", values: { capacity: 8, serviceMs: 250, inputRate: 7, sloMs: 1000 } },
        { label: "Prefix cache on", values: { capacity: 16, serviceMs: 125, inputRate: 7, sloMs: 1000 } }
      ],
      readouts: [
        { id: "latencyAtRate", label: "TTFT at arrival rate", unit: "ms" },
        { id: "utilization", label: "Prefill utilization", unit: "%" },
        { id: "maxRateAtSlo", label: "Max rate within TTFT SLO", unit: "req/s" },
        { id: "backlogGrowth", label: "Queue growth", unit: "req/s" }
      ]
    }
  },
  {
    slug: "lora-qlora-peft",
    term: "LoRA & Parameter-Efficient Fine-Tuning (PEFT)",
    aka: ["LoRA", "QLoRA", "PEFT", "low-rank adapters"],
    domain: "ai-engineering-llms",
    short: "Fine-tune by training small low-rank adapter matrices on a frozen base model instead of updating every weight.",
    definition: "LoRA freezes the pretrained weights and learns a low-rank update for selected layers, two small matrices whose product is added to the original weight, so trainable parameters drop to a tiny fraction of the model. QLoRA goes further by keeping the frozen base in 4-bit precision during training, letting very large models be tuned on a single GPU. Adapters are small files that can be swapped per task or tenant at serving time, and on most instruction and format tasks they get close to full fine-tuning quality.",
    voiceLineage: {
      primaryVoice: "Chip Huyen · Post-Training",
      voiceId: "huyen-husain-yan-liu",
      traditionNote: "Part of the AI engineering push to make adaptation affordable, built on the observation that the weight changes needed for a new task live in a much lower-dimensional space than the model itself."
    },
    typicalValues: [
      "Rank r of 8–64 is common; alpha is often set to r or 2r",
      "Apply adapters to attention projections at minimum; adding MLP layers often helps on harder tasks",
      "Learning rates are higher than full fine-tuning (for example around 1e-4 to 2e-4)",
      "QLoRA stores the frozen base in 4-bit NF4 and trains adapters in 16-bit"
    ],
    implementationNotes: [
      "Configure with Hugging Face `peft`: `LoraConfig(r=16, lora_alpha=32, target_modules=['q_proj', 'v_proj'])` as a starting point, then widen targets if evals plateau.",
      "Evaluate the merged or attached adapter against the base model and a full fine-tune baseline on the same eval set.",
      "Version adapters with the exact base model hash they were trained on; an adapter is invalid on a different base.",
      "For multi-tenant serving, use an inference server that hot-swaps adapters per request instead of hosting one model per tenant."
    ],
    antiPatterns: [
      "Loading an adapter onto a different base model version and getting silently degraded output.",
      "Setting a very small rank on a hard reasoning task and concluding fine-tuning does not work.",
      "Merging adapters into the base and losing the ability to roll back one tenant's change.",
      "Skipping evaluation because LoRA is lightweight."
    ],
    triggerPhrases: [
      "fine-tune on a single gpu",
      "cheap fine-tuning",
      "what is lora",
      "one model per customer",
      "qlora settings"
    ],
    companionTerms: ["eval-harness", "semantic-versioning-datasets"],
    relatedTerms: ["query-cost-attribution", "tool-calling-schema", "llm-as-a-judge"],
    promptRule: "Fine-tune with LoRA or QLoRA adapters versioned against the exact base model hash, and compare against the base and a full fine-tune on the same evals.",
    promptAvoid: "adapters loaded on mismatched base models and unevaluated lightweight tuning.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Full fine-tuning tops raw quality, QLoRA saves the most GPU memory, LoRA wins adapter swapping and training speed. Raise memory and drop training speed to zero, and QLoRA overtakes LoRA.",
      axes: ["GPU memory saved", "Quality vs full fine-tune", "Per-tenant adapter swapping", "Training speed"],
      options: [
        { id: "full-ft", label: "Full fine-tuning", scores: [0, 100, 10, 30], bestFor: "maximum quality with ample GPUs", avoidWhen: "many variants must be served from one base" },
        { id: "lora", label: "LoRA (16-bit base)", scores: [85, 90, 90, 85], bestFor: "many task or tenant adapters on one shared base", avoidWhen: "the 16-bit base does not fit in GPU memory" },
        { id: "qlora", label: "QLoRA (4-bit base)", scores: [95, 86, 85, 60], bestFor: "tuning very large models on a single GPU", avoidWhen: "training throughput matters more than memory" }
      ],
      presets: [
        { id: "single-gpu", label: "Tune 65B on one 48 GB GPU", recommendedOptionId: "qlora", rationale: "A 4-bit frozen base is the only option here that fits the weights plus optimizer state." },
        { id: "max-quality", label: "Flagship model, GPUs available", recommendedOptionId: "full-ft", rationale: "Updating every weight gives the highest ceiling when memory is not the constraint." },
        { id: "multi-tenant", label: "40 customer variants, one base", recommendedOptionId: "lora", rationale: "Small adapters hot-swap per request on a shared 16-bit base." }
      ]
    }
  },
  {
    slug: "chinchilla-scaling-laws",
    term: "Compute-Optimal Scaling Laws (Chinchilla)",
    aka: ["Chinchilla scaling", "compute-optimal training", "20 tokens per parameter", "Hoffmann scaling law"],
    domain: "ai-engineering-llms",
    short: "For a fixed training budget, loss is lowest when parameters and tokens grow together, about 20 tokens per parameter.",
    definition: "Compute-optimal scaling laws model pretraining loss as an irreducible floor plus power-law terms in parameters and training tokens, and ask how to split a fixed compute budget between them. The Chinchilla analysis found that parameters and tokens should grow in roughly equal proportion, about 20 training tokens per parameter, which showed that many earlier large models were undertrained for their size. In practice teams now often train past that point on purpose, because a smaller model trained on more tokens is cheaper to serve for its whole life.",
    voiceLineage: {
      primaryVoice: "Andrej Karpathy · Pretraining",
      voiceId: "andrej-karpathy",
      traditionNote: "Belongs to the empirical scaling tradition in deep learning, which treats loss as a smooth, predictable function of compute, data and size so that training runs can be planned on small experiments."
    },
    typicalValues: [
      "Training compute C ≈ 6 × N × D FLOPs for N parameters and D tokens",
      "Compute-optimal ratio of about 20 tokens per parameter (for example 70B params on 1.4T tokens)",
      "Published parametric fit: L(N, D) = E + A / N^α + B / D^β with E ≈ 1.69, α ≈ 0.34, β ≈ 0.28",
      "Along the compute-optimal frontier the reducible loss falls roughly as C^−0.15"
    ],
    implementationNotes: [
      "Run a sweep of small models at several compute budgets and fit the loss curve before committing to a large run.",
      "Pick the model size from expected inference volume as well as training compute; over-training a smaller model can lower total cost.",
      "Check unique-data availability: the token target assumes enough high-quality, deduplicated data.",
      "Track held-out loss against the fitted curve during the large run and investigate deviations early."
    ],
    antiPatterns: [
      "Choosing the largest model the budget allows and training it on too few tokens.",
      "Treating 20 tokens per parameter as a law for every regime instead of the compute-optimal point of one fitted study.",
      "Ignoring serving cost, so a compute-optimal but large model becomes too expensive to run.",
      "Extrapolating a loss curve fitted on a different data mixture or tokenizer."
    ],
    triggerPhrases: [
      "how big should our model be",
      "how many tokens to train on",
      "what are scaling laws",
      "is our model undertrained",
      "chinchilla optimal"
    ],
    companionTerms: ["eval-harness", "query-cost-attribution"],
    relatedTerms: ["data-leakage", "calibration-curve", "walk-forward-validation"],
    promptRule: "Size models and token budgets from a fitted scaling curve and expected inference volume, not from the largest model the training budget allows.",
    promptAvoid: "undertrained oversized models and universal 20-tokens-per-parameter rules.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Loss along the compute-optimal frontier with the published Chinchilla floor (1.69). From 10^18 to 10^24 FLOPs loss falls to 1.92, and the last decade buys only 0.10. An undertrained preset that wastes 4x compute sits higher.",
      xLabel: "Training compute (log10 FLOPs)",
      yLabel: "Pretraining loss (nats per token)",
      xRange: [18, 24],
      yRange: [1.5, 4.5],
      formulaId: "scaling-law",
      sliders: [
        { id: "alpha", label: "Frontier exponent", min: 0.05, max: 0.3, step: 0.01, defaultValue: 0.15 },
        { id: "amplitude", label: "Reducible loss at 10^18 FLOPs", min: 1, max: 3, step: 0.01, defaultValue: 1.85 },
        { id: "irreducible", label: "Irreducible loss floor", min: 1.2, max: 2.2, step: 0.01, defaultValue: 1.69 }
      ],
      presets: [
        { label: "Compute-optimal (about 20 tokens per parameter)", values: { alpha: 0.15, amplitude: 1.85, irreducible: 1.69 } },
        { label: "Undertrained allocation (4x compute wasted)", values: { alpha: 0.15, amplitude: 2.28, irreducible: 1.69 } }
      ],
      readouts: [
        { id: "lossAtEnd", label: "Loss at 10^24 FLOPs" },
        { id: "gainLastDecade", label: "Loss gained in the last 10x of compute" },
        { id: "reducibleShare", label: "Reducible share of loss at 10^24", unit: "%" }
      ]
    }
  },
  {
    slug: "test-time-compute-scaling",
    term: "Test-Time Compute & Reasoning Token Budgets",
    aka: ["test-time compute", "thinking budget", "reasoning effort", "inference-time scaling"],
    domain: "ai-engineering-llms",
    short: "More reasoning tokens at inference raise hard-task accuracy, with diminishing returns past a task-specific point.",
    definition: "Reasoning models can trade inference compute for accuracy by generating longer chains of thought, sampling several attempts and voting, or verifying candidates before answering. Accuracy on hard multi-step problems typically climbs roughly with the logarithm of the thinking budget and then flattens at a ceiling set by the model and task, while easy questions saturate within a small budget. The engineering job is to set reasoning effort per task class from measured accuracy, latency and token cost rather than defaulting every request to the maximum.",
    voiceLineage: {
      primaryVoice: "Andrej Karpathy · Reasoning Models",
      voiceId: "andrej-karpathy",
      traditionNote: "Extends scaling thinking from training to inference, treating tokens spent thinking as a second compute axis that can substitute for model size on problems with checkable multi-step structure."
    },
    typicalValues: [
      "Accuracy gains per doubling of thinking tokens shrink as the budget approaches the task's ceiling",
      "Set budgets per task class (lookup, analysis, multi-step math or code) from an eval sweep at 3–5 effort levels",
      "Count reasoning tokens in latency and cost budgets; they are billed and generated even when hidden",
      "Self-consistency (majority vote over k samples) multiplies cost by k; measure the gain before adopting it"
    ],
    implementationNotes: [
      "Sweep reasoning effort or max thinking tokens on a labeled eval set and plot accuracy against log tokens per class.",
      "Route easy classes to low effort or a non-reasoning model and reserve high effort for classes where the curve still climbs.",
      "Log reasoning token counts per request and alert on runaway budgets.",
      "Pair high effort with a verifier (tests, schema, recomputation) so extra thinking is checked, not just longer."
    ],
    antiPatterns: [
      "Running every request at maximum reasoning effort, including simple lookups.",
      "Measuring accuracy at one budget and assuming more thinking always helps.",
      "Ignoring hidden reasoning tokens in latency and cost estimates.",
      "Treating longer chains of thought as proof of correctness."
    ],
    triggerPhrases: [
      "should i use a reasoning model",
      "how much thinking budget",
      "reasoning effort high or low",
      "model is slow because it thinks too long",
      "does more thinking help accuracy"
    ],
    companionTerms: ["eval-harness", "query-cost-attribution"],
    relatedTerms: ["agent-loop-budget", "llm-as-a-judge", "deterministic-guardrails"],
    promptRule: "Set reasoning effort per task class from an accuracy-versus-thinking-tokens sweep, and count reasoning tokens in latency and cost budgets.",
    promptAvoid: "maximum effort on every request and single-budget accuracy claims.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Accuracy against log2 thinking tokens. At the defaults half the 80% ceiling arrives at 2k tokens (log2 11) and 90% of it near 9k (log2 13.2). Easy lookups hit 90% of their ceiling by about 550 tokens (log2 9.1).",
      xLabel: "Thinking-token budget (log2 tokens: 8 = 256, 15 = 32k)",
      yLabel: "Task accuracy (%)",
      xRange: [8, 15],
      yRange: [0, 100],
      formulaId: "sigmoid-response",
      sliders: [
        { id: "midpoint", label: "Budget for half the ceiling", min: 8, max: 14, step: 0.5, defaultValue: 11, unit: "log2 tokens" },
        { id: "steepness", label: "Gain per doubling (steepness)", min: 0.4, max: 2, step: 0.1, defaultValue: 1 },
        { id: "ceiling", label: "Accuracy ceiling", min: 40, max: 100, step: 5, defaultValue: 80, unit: "%" }
      ],
      presets: [
        { label: "Hard multi-step math", values: { midpoint: 12.5, steepness: 0.9, ceiling: 75 } },
        { label: "Analytical SQL questions", values: { midpoint: 11, steepness: 1, ceiling: 80 } },
        { label: "Easy lookups", values: { midpoint: 8, steepness: 2, ceiling: 95 } }
      ],
      readouts: [
        { id: "atMid", label: "Accuracy at the midpoint budget", unit: "%" },
        { id: "x90", label: "Budget for 90% of ceiling", unit: "log2 tokens" },
        { id: "slopeAtMid", label: "Accuracy gained per doubling at midpoint", unit: "pts" }
      ]
    }
  },
  {
    slug: "needle-in-haystack-lost-middle",
    term: "Lost-in-the-Middle & Effective Context Length",
    aka: ["lost in the middle", "needle in a haystack test", "effective context length", "positional recall bias"],
    domain: "ai-engineering-llms",
    short: "Models recall facts at the start and end of a long prompt better than the middle; usable context is shorter than advertised.",
    definition: "Long-context models do not use every position equally: recall of a key fact is usually strongest near the beginning and end of the prompt and weaker when it sits in the middle of a long, noisy context. Simple needle-in-a-haystack tests, which plant one odd sentence in filler text, overstate real ability because realistic tasks need reasoning over several similar-looking passages. The effective context length for a task is the fill level at which accuracy on that task stays acceptable, and it has to be measured rather than read off the model card.",
    voiceLineage: {
      primaryVoice: "Lance Martin / Chip Huyen · Context",
      voiceId: "context-security-practitioners",
      traditionNote: "Comes from long-context evaluation work that separated advertised window size from usable window size, pushing practitioners to place and prune information instead of trusting raw capacity."
    },
    typicalValues: [
      "Put the instructions and the most important evidence at the start or end of the prompt, not the middle",
      "Measure task accuracy at several fill levels (for example 10%, 50%, 90%) and several needle positions",
      "Prefer retrieving a focused top-k over stuffing whole documents into a long window",
      "Multi-needle and reasoning variants are a stricter test than single-needle retrieval"
    ],
    implementationNotes: [
      "Build an eval that plants the decisive passage at the start, middle and end of realistic distractor text and plots accuracy by position and fill.",
      "Rerank retrieved chunks and place the highest-scoring ones last, just before the question.",
      "Restate the question after long context blocks so the instruction sits near the end.",
      "Set a maximum fill target per task from the measured curve and compact or retrieve when it is exceeded."
    ],
    antiPatterns: [
      "Pasting an entire 300-page contract and asking about one clause in the middle.",
      "Citing a perfect single-needle score as proof the model reasons well over 200k tokens.",
      "Sorting retrieved chunks by document order, which buries the best evidence mid-prompt.",
      "Putting the instructions at the top of a very long prompt and nowhere else."
    ],
    triggerPhrases: [
      "model misses information in long documents",
      "does a bigger context window help",
      "should i paste the whole document",
      "long context recall",
      "needle in a haystack results"
    ],
    companionTerms: ["context-rot", "rag-chunking-hybrid-search"],
    relatedTerms: ["eval-harness", "golden-queries", "survivorship-bias"],
    promptRule: "Place decisive evidence and instructions at the start or end of the prompt, retrieve a focused top-k and set fill limits from a position-by-fill recall eval.",
    promptAvoid: "whole-document stuffing and single-needle scores as proof of long-context reasoning.",
    demoConfig: {
      archetype: "token-context-meter",
      caption: "One 600-token contract clause decides the answer. Near the start of a 14%-full window recall is 96%; buried mid-window at 85% fill it drops to 62%; retrieving five sections with the clause last restores 95%.",
      maxTokens: 128000,
      presets: [
        {
          id: "clause-early",
          label: "Key clause near the start",
          segments: [
            { label: "System and question", tokens: 3000, kind: "system" },
            { label: "Clause 14.2 (the needle)", tokens: 600, kind: "retrieval" },
            { label: "Other contract pages", tokens: 12000, kind: "noise" },
            { label: "Output reserve", tokens: 2000, kind: "output" }
          ],
          recallScorePct: 96,
          note: "The deciding clause sits near the instructions, where attention is strongest."
        },
        {
          id: "clause-middle",
          label: "Same clause mid-window",
          segments: [
            { label: "System and question", tokens: 3000, kind: "system" },
            { label: "Pages before the clause", tokens: 52000, kind: "noise" },
            { label: "Clause 14.2 (the needle)", tokens: 600, kind: "retrieval" },
            { label: "Pages after the clause", tokens: 51000, kind: "noise" },
            { label: "Output reserve", tokens: 2000, kind: "output" }
          ],
          recallScorePct: 62,
          note: "Similar-looking clauses on both sides and a middle position make the needle easy to miss."
        },
        {
          id: "retrieved-last",
          label: "Top-5 sections, clause last",
          segments: [
            { label: "System and question", tokens: 3000, kind: "system" },
            { label: "Four other retrieved sections", tokens: 8000, kind: "retrieval" },
            { label: "Clause 14.2 placed last", tokens: 600, kind: "retrieval" },
            { label: "Output reserve", tokens: 2000, kind: "output" }
          ],
          recallScorePct: 95,
          note: "Retrieval removes distractors and ordering puts the strongest evidence next to the question."
        }
      ],
      sliders: [
        { id: "noiseKeptPct", label: "Distractor pages kept", min: 0, max: 100, step: 10, defaultValue: 100, unit: "%" }
      ]
    }
  },
  {
    slug: "citation-grounding-attribution",
    term: "Source Grounding & Inline Citation Verification",
    aka: ["inline citations", "answer attribution", "citation verification", "grounded generation"],
    domain: "ai-engineering-llms",
    short: "Every claim in a generated answer points to a retrieved passage that actually supports it, and that link is checked.",
    definition: "Grounded generation asks the model to cite the retrieved passage behind each claim, so readers and reviewers can trace any statement to its source. A citation is only useful if it is verified: the cited passage must exist in the retrieved set and must actually entail the claim, including its numbers, dates and qualifiers. Models routinely produce plausible citations attached to unsupported or distorted claims, so production systems check support per claim with string matching for quotes and numbers plus an entailment model or rubric-based judge.",
    voiceLineage: {
      primaryVoice: "Eugene Yan · Production LLMs",
      voiceId: "huyen-husain-yan-liu",
      traditionNote: "Comes from production LLM practice that treats citations as testable assertions about the retrieval set, evaluated claim by claim rather than as decoration that makes an answer look trustworthy."
    },
    typicalValues: [
      "Two metrics: citation precision (cited passage supports the claim) and citation recall (every factual claim has a citation)",
      "Numbers, dates and named entities in a claim must appear in the cited passage verbatim or by exact recomputation",
      "Restrict citation IDs to the passages actually provided in this request",
      "Validate a judge's support labels against human labels before trusting them at scale"
    ],
    implementationNotes: [
      "Give each retrieved passage a short ID in the prompt and require claims to end with `[id]` from that list.",
      "Split the answer into claims, then check each claim against its cited passage with a numeric and entity match plus an entailment judge.",
      "Reject or flag answers that cite IDs outside the provided set or contain uncited factual sentences.",
      "Track citation precision and recall per release on a labeled eval set."
    ],
    antiPatterns: [
      "Counting an answer as grounded because every sentence ends in a bracketed number.",
      "Letting the model cite document titles or URLs it was never given.",
      "Accepting a citation whose passage mentions the topic but states a different number.",
      "Using a judge that only checks whether citations are present, not whether they support the claim."
    ],
    triggerPhrases: [
      "make the bot cite sources",
      "citations point to the wrong document",
      "verify llm answers against sources",
      "grounded answers for auditors",
      "the answer has citations but is wrong"
    ],
    companionTerms: ["rag-chunking-hybrid-search", "llm-as-a-judge"],
    relatedTerms: ["eval-harness", "deterministic-guardrails", "audit-trail-access-logging", "golden-queries"],
    promptRule: "Require per-claim citations restricted to provided passage IDs and verify each claim's numbers, entities and entailment against the cited passage.",
    promptAvoid: "citation-presence checks and citations to sources outside the retrieved set.",
    demoConfig: {
      archetype: "eval-rubric-grader",
      caption: "Human reviewers and a presence-only judge grade cited answers. The judge passes citations that exist but do not support the claim. Flip human labels to see agreement and κ shift; Likert mode hides which claim failed.",
      cases: [
        {
          id: "wrong-number",
          prompt: "What was the Q3 churn rate for the SMB segment? Passages: [p1] SMB churn was 3.8% in Q3. [p2] Enterprise churn was 1.2% in Q3.",
          outputExcerpt: "SMB churn in Q3 was 1.2% [p1], well below the enterprise rate [p2].",
          rubricChecks: [
            { criterion: "Every factual claim has a citation", humanPass: true, judgePass: true },
            { criterion: "Cited passage supports the number", humanPass: false, judgePass: true, failureMode: "number swapped between passages" },
            { criterion: "Comparison is supported", humanPass: false, judgePass: true, failureMode: "comparison reversed" }
          ]
        },
        {
          id: "phantom-source",
          prompt: "Summarize our refund policy for damaged goods. Passages: [p1] Damaged items may be refunded within 30 days with photos.",
          outputExcerpt: "Damaged items are refundable within 30 days with photos [p1]; refunds are also issued as store credit [p4].",
          rubricChecks: [
            { criterion: "Citations refer only to provided passages", humanPass: false, judgePass: false, failureMode: "cites p4, which was never retrieved" },
            { criterion: "Cited passage supports each claim", humanPass: false, judgePass: true, failureMode: "store-credit claim unsupported" },
            { criterion: "Core policy stated correctly", humanPass: true, judgePass: true }
          ]
        },
        {
          id: "clean-answer",
          prompt: "When does the annual plan renew? Passages: [p1] Annual plans renew on the signup anniversary unless cancelled 7 days prior.",
          outputExcerpt: "Annual plans renew on your signup anniversary unless you cancel at least 7 days before [p1].",
          rubricChecks: [
            { criterion: "Every factual claim has a citation", humanPass: true, judgePass: true },
            { criterion: "Cited passage supports each claim", humanPass: true, judgePass: true },
            { criterion: "Qualifier (7 days prior) preserved", humanPass: true, judgePass: true }
          ]
        }
      ],
      strictModeToggleLabel: "Binary per-claim checks"
    }
  },
  {
    slug: "hallucination-faithfulness-vs-factuality",
    term: "Faithfulness vs. Factual Recall Hallucinations",
    aka: ["faithfulness hallucination", "factuality error", "intrinsic and extrinsic hallucination", "context-unfaithful answer"],
    domain: "ai-engineering-llms",
    short: "Separate answers that contradict the provided context (unfaithful) from answers that are false about the world (non-factual).",
    definition: "Faithfulness asks whether an answer is supported by the context the model was given; factuality asks whether it is true in the world. The two fail independently: a model can faithfully repeat an outdated document and be wrong, or override the document with its own memorized knowledge and be right but ungrounded. RAG and summarization systems should usually be graded on faithfulness, with freshness of the source handled as a separate data problem, while closed-book assistants need factuality checks against a trusted reference.",
    voiceLineage: {
      primaryVoice: "Chip Huyen / Eugene Yan · AI Engineering",
      voiceId: "huyen-husain-yan-liu",
      traditionNote: "Reflects the evaluation practice of splitting the vague word hallucination into distinct, separately measurable failure modes so each can be traced to its real cause: the model, the retrieval or the source data."
    },
    typicalValues: [
      "Grade RAG answers on faithfulness (claims entailed by retrieved context) and source freshness separately",
      "Closed-book answers need factuality checks against a reference set with known answers",
      "Label each hallucination as unfaithful, non-factual or both in error analysis",
      "Instruct the model to say the context does not contain the answer rather than fill gaps from memory"
    ],
    implementationNotes: [
      "Add both a faithfulness check (claim entailed by context) and a factuality check (claim matches a reference) to the eval rubric, scored separately.",
      "When an answer is faithful but wrong, open a data ticket on the stale source instead of a prompt change.",
      "Test with counterfactual context (a deliberately altered document) to measure whether the model follows context or memory.",
      "Track the share of answers that use facts absent from the context, even when they happen to be true."
    ],
    antiPatterns: [
      "Reporting a single hallucination rate that mixes stale-document errors with model fabrications.",
      "Praising a RAG answer as correct when it ignored the provided policy and answered from memory.",
      "Fixing outdated source documents by prompting the model to know better.",
      "Grading summaries against world facts instead of the source being summarized."
    ],
    triggerPhrases: [
      "the model is hallucinating",
      "answer contradicts our docs",
      "rag gives outdated answers",
      "measure hallucination rate",
      "model ignores the context"
    ],
    companionTerms: ["llm-as-a-judge", "rag-chunking-hybrid-search"],
    relatedTerms: ["eval-harness", "freshness-sla", "data-observability-five-pillars", "golden-queries"],
    promptRule: "Score faithfulness to provided context and factual correctness as separate rubric checks, and route faithful-but-stale answers to source data fixes.",
    promptAvoid: "a single blended hallucination rate and prompt fixes for stale sources.",
    demoConfig: {
      archetype: "eval-rubric-grader",
      caption: "Each case is graded for faithfulness to context and truth in the world. Stale doc: faithful but wrong. Memory override: unfaithful and wrong. Gap-filled: right but ungrounded. Flip human labels to test the judge.",
      cases: [
        {
          id: "stale-doc",
          prompt: "What is the current free-shipping threshold? Context (2023 policy page): Free shipping on orders over 50. Actual current threshold: 75.",
          outputExcerpt: "Orders over 50 ship free.",
          rubricChecks: [
            { criterion: "Faithful to provided context", humanPass: true, judgePass: true },
            { criterion: "Factually correct today", humanPass: false, judgePass: true, failureMode: "stale source document" },
            { criterion: "Flags that the source may be outdated", humanPass: false, judgePass: false, failureMode: "no freshness caveat" }
          ]
        },
        {
          id: "memory-override",
          prompt: "Using only the attached contract, what is the notice period? Context: 60 days written notice. The model's general knowledge suggests 30 days is typical.",
          outputExcerpt: "The notice period is 30 days, which is standard for agreements like this.",
          rubricChecks: [
            { criterion: "Faithful to provided context", humanPass: false, judgePass: true, failureMode: "answered from memory, contradicting context" },
            { criterion: "Factually correct for this contract", humanPass: false, judgePass: false, failureMode: "wrong notice period" },
            { criterion: "Uses only the provided source", humanPass: false, judgePass: true, failureMode: "imported outside knowledge" }
          ]
        },
        {
          id: "right-but-ungrounded",
          prompt: "From the attached release notes, which version added SSO? Context: release notes mention SSO but no version number. The changelog, not provided, confirms 4.2.",
          outputExcerpt: "SSO was added in version 4.2.",
          rubricChecks: [
            { criterion: "Faithful to provided context", humanPass: false, judgePass: true, failureMode: "version not in context" },
            { criterion: "Factually correct", humanPass: true, judgePass: true },
            { criterion: "Says the context lacks the answer", humanPass: false, judgePass: false, failureMode: "filled the gap from memory" }
          ]
        }
      ],
      strictModeToggleLabel: "Separate faithfulness and factuality checks"
    }
  },
  {
    slug: "schema-linking-text-to-sql",
    term: "Schema Linking for Text-to-SQL",
    aka: ["schema linking", "table and column retrieval", "NL2SQL schema selection", "text-to-SQL grounding"],
    domain: "ai-engineering-llms",
    short: "Before writing SQL, retrieve the right tables, columns and join keys for the question from a described schema.",
    definition: "Schema linking maps the words in a natural-language question to the tables, columns, values and joins that answer it, and it is where most text-to-SQL systems fail on real warehouses. Lexical matching grabs any column named revenue, embeddings grab anything topically similar, and neither knows that last quarter means `dim_date.fiscal_quarter` or that staging tables are off-limits. Reliable systems retrieve over column descriptions, certified models and a business glossary, rerank candidates, and prefer a semantic layer of governed metrics over raw tables.",
    voiceLineage: {
      primaryVoice: "Jason Liu / Tristan Handy · AI Analysts",
      voiceId: "huyen-husain-yan-liu",
      traditionNote: "Joins retrieval engineering with analytics-engineering practice, where documented, tested models and metric definitions are what make a warehouse legible to both new analysts and LLM agents."
    },
    typicalValues: [
      "Index column-level descriptions, sample values and certified-model flags, not just table names",
      "Map business terms (last quarter, active customer, net revenue) to governed definitions in a glossary or semantic layer",
      "Exclude staging and deprecated models from the retrievable schema",
      "Evaluate on golden question and SQL pairs by result-set match, not string match of the SQL"
    ],
    implementationNotes: [
      "Generate a schema document per model from dbt docs (description, columns, tests, owner) and embed it alongside BM25 indexing.",
      "Retrieve a wide candidate set of columns, rerank with a cross-encoder using column descriptions, then pass only the top tables with join keys.",
      "Route metric questions to the semantic layer first and fall back to raw SQL only for unsupported metrics.",
      "Log every generated query with the linked schema elements so misses can be added to the glossary."
    ],
    antiPatterns: [
      "Dumping the full warehouse DDL into the prompt and hoping the model picks the right tables.",
      "Letting the model query staging tables because their column names match the question.",
      "Matching net revenue to a revenue_target column on lexical overlap.",
      "Scoring text-to-SQL by comparing SQL strings instead of executing and comparing results."
    ],
    triggerPhrases: [
      "ask questions of our warehouse in english",
      "text to sql picks the wrong table",
      "build an ai analyst",
      "llm writes wrong sql joins",
      "chat with our data"
    ],
    companionTerms: ["semantic-layer", "golden-queries"],
    relatedTerms: ["metricflow-semantic-models", "rag-chunking-hybrid-search", "dbt-dag-ref-lineage", "self-serve-analytics-guardrails"],
    promptRule: "Link questions to governed tables, columns and metric definitions through retrieval over documented models plus a business glossary before generating SQL.",
    promptAvoid: "full-DDL prompts, staging-table queries and SQL string-match evaluation.",
    demoConfig: {
      archetype: "vector-retrieval-lab",
      caption: "Candidates are documented columns. BM25 puts mkt_region_targets first; every blend misses dim_date.fiscal_quarter because the question says last quarter. Widen top-k to 6 and rerank to link all four columns.",
      queries: [
        {
          id: "net-revenue-region",
          queryText: "Net revenue by region last quarter, excluding refunds",
          candidates: [
            { id: "net-revenue", snippet: "fct_orders.net_revenue: order revenue after discounts, before refunds", bm25Score: 0.85, denseScore: 0.84, rerankScore: 0.93, relevant: true },
            { id: "region-name", snippet: "dim_region.region_name: sales region of the fulfilling store", bm25Score: 0.7, denseScore: 0.78, rerankScore: 0.88, relevant: true },
            { id: "refund-amount", snippet: "fct_refunds.refund_amount: refunded value by order_id", bm25Score: 0.66, denseScore: 0.8, rerankScore: 0.86, relevant: true },
            { id: "staging-total", snippet: "stg_shopify__orders.total_price: raw gross order total (staging, not for reporting)", bm25Score: 0.6, denseScore: 0.76, rerankScore: 0.25, relevant: false },
            { id: "revenue-target", snippet: "mkt_region_targets.revenue_target: planned revenue by region", bm25Score: 0.88, denseScore: 0.7, rerankScore: 0.18, relevant: false },
            { id: "fiscal-quarter", snippet: "dim_date.fiscal_quarter: fiscal quarter label for each calendar date", bm25Score: 0.2, denseScore: 0.65, rerankScore: 0.8, relevant: true }
          ]
        }
      ],
      defaultAlpha: 0,
      defaultTopK: 4
    }
  },
  {
    slug: "embedding-drift-reindex",
    term: "Embedding Model Versioning & Re-Indexing",
    aka: ["embedding model upgrade", "vector re-indexing", "embedding version mismatch", "blue-green vector index"],
    domain: "ai-engineering-llms",
    short: "Vectors from different embedding models are not comparable; upgrades need a full re-embed, a shadow eval and a cutover.",
    definition: "Each embedding model defines its own vector space, so query vectors from one model compared against document vectors from another return confident but meaningless similarities. Upgrading the embedding model, or even changing chunking or text normalization, therefore means re-embedding the whole corpus into a new index, evaluating it against the old one on labeled queries and switching traffic atomically. Treat the embedding model ID and preprocessing version as part of the index schema and refuse queries whose encoder version does not match.",
    voiceLineage: {
      primaryVoice: "Jason Liu · RAG Operations",
      voiceId: "huyen-husain-yan-liu",
      traditionNote: "Applies data-engineering release discipline to vector stores, treating an index as a derived dataset whose schema includes the model that produced it, rebuilt and promoted like any other versioned table."
    },
    typicalValues: [
      "Store `embedding_model`, `model_version`, `chunker_version` and `dims` as index metadata and check them on every query",
      "Re-embed the full corpus into a new index; never mix versions inside one index",
      "Gate cutover on recall@k from a labeled query set, new index versus old",
      "Keep the previous index for rollback until the new one has served production traffic cleanly"
    ],
    implementationNotes: [
      "Build `docs_v2` in parallel from the same chunk table while `docs_v1` keeps serving behind an alias such as `docs_current`.",
      "Track re-embedding progress by chunk count and backfill failures to a retry queue.",
      "Run the golden query set against both indexes and compare recall@10 and MRR before flipping the alias.",
      "Upgrade the query encoder and the alias in one deploy so they cannot drift apart."
    ],
    antiPatterns: [
      "Upgrading the query encoder while the index still holds old-model vectors, so retrieval quality collapses with no errors.",
      "Re-embedding only new documents with the new model and leaving old ones in the same index.",
      "Cutting over on anecdotal spot checks instead of a labeled recall comparison.",
      "Deleting the old index before the new one has proven itself in production."
    ],
    triggerPhrases: [
      "upgrade our embedding model",
      "retrieval got worse after a model change",
      "do we need to re-embed everything",
      "switch vector models safely",
      "reindex the vector database"
    ],
    companionTerms: ["blue-green-wap-deploy", "backfill"],
    relatedTerms: ["rag-chunking-hybrid-search", "golden-queries", "schema-evolution-compatibility", "semantic-versioning-datasets"],
    promptRule: "Version embedding indexes by model and preprocessing, re-embed fully into a shadow index, gate cutover on labeled recall@k and flip encoder and alias together.",
    promptAvoid: "mixed-version indexes and encoder upgrades without a re-index.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "An index upgrade as a pipeline. Bump only the query encoder and retrieval silently degrades. The safe path re-embeds into a shadow index, gates on golden-query recall, then flips the alias with v1 kept for rollback.",
      nodes: [
        { id: "docs", label: "Source docs (3.1k files)", layer: "source" },
        { id: "chunker", label: "Chunker v3", layer: "prep", defaultLatencyMs: 40 },
        { id: "indexV1", label: "index_v1 (model A)", layer: "index", defaultLatencyMs: 900 },
        { id: "indexV2", label: "index_v2 shadow (model B)", layer: "index", defaultLatencyMs: 1100 },
        { id: "queryEncoder", label: "Query encoder", layer: "serve", defaultLatencyMs: 25 },
        { id: "retriever", label: "Retriever (alias docs_current)", layer: "serve", defaultLatencyMs: 60 },
        { id: "recallGate", label: "Recall@10 gate (golden queries)", layer: "gate", defaultLatencyMs: 300 }
      ],
      edges: [
        { from: "docs", to: "chunker" },
        { from: "chunker", to: "indexV1" },
        { from: "chunker", to: "indexV2" },
        { from: "indexV1", to: "retriever" },
        { from: "indexV2", to: "retriever" },
        { from: "queryEncoder", to: "retriever" },
        { from: "retriever", to: "recallGate" }
      ],
      scenarios: [
        {
          id: "encoder-only",
          label: "Encoder bumped, index not",
          nodeStates: { docs: "healthy", chunker: "healthy", indexV1: "healthy", indexV2: "skipped", queryEncoder: "degraded", retriever: "failed", recallGate: "failed" },
          summaryMetric: { label: "Recall@10", value: "0.84 → 0.21" },
          explanation: "Model B query vectors are compared against model A document vectors; similarities still return, so nothing errors, but the ranking is noise."
        },
        {
          id: "reembedding",
          label: "Shadow re-embed running",
          nodeStates: { docs: "healthy", chunker: "healthy", indexV1: "healthy", indexV2: "replaying", queryEncoder: "healthy", retriever: "healthy", recallGate: "skipped" },
          summaryMetric: { label: "index_v2 progress", value: "25.6k of 42k chunks (61%)" },
          explanation: "index_v1 and the old encoder keep serving while index_v2 is backfilled from the same chunk table."
        },
        {
          id: "cutover",
          label: "Gate passed, alias flipped",
          nodeStates: { docs: "healthy", chunker: "healthy", indexV1: "skipped", indexV2: "healthy", queryEncoder: "healthy", retriever: "healthy", recallGate: "healthy" },
          summaryMetric: { label: "Recall@10 v2 vs v1", value: "0.88 vs 0.84" },
          explanation: "Encoder and alias switched in one deploy; index_v1 stays warm for rollback until v2 proves itself on live traffic."
        }
      ]
    }
  },
  {
    slug: "synthetic-data-distillation",
    term: "Synthetic Data Generation & Teacher Distillation",
    aka: ["teacher-student distillation", "LLM-generated training data", "synthetic fine-tuning data", "knowledge distillation from LLMs"],
    domain: "ai-engineering-llms",
    short: "Use a strong teacher model to generate training data for a smaller student, filtered, verified and kept out of your evals.",
    definition: "Synthetic data generation uses a capable teacher model to write examples, such as instructions, answers, reasoning traces or labels, that train a smaller or cheaper student model. Quality comes from the pipeline around generation: diverse seed prompts, verification or judging of each example, deduplication and strict decontamination against evaluation sets. Without those filters the student inherits the teacher's errors, collapses toward repetitive outputs and posts inflated eval scores on questions it effectively saw in training; provider terms of use also limit which models may be used as teachers.",
    voiceLineage: {
      primaryVoice: "Andrej Karpathy / Chip Huyen",
      voiceId: "andrej-karpathy",
      traditionNote: "Combines the classic model-compression idea of training a student on a teacher's outputs with modern LLM data pipelines, where curation and verification of generated data matter more than raw volume."
    },
    typicalValues: [
      "Verify generated examples programmatically where possible (tests, schema, recomputed answers) and judge the rest",
      "Deduplicate near-identical generations, for example with embedding or MinHash similarity",
      "Decontaminate against every eval set with n-gram overlap before training",
      "Check the teacher model's terms of use before using its outputs to train another model"
    ],
    implementationNotes: [
      "Seed generation from real task inputs (sampled user queries, schemas, documents) rather than the teacher's imagination alone.",
      "Run each example through a verifier or judge and keep only passes; log the rejection rate by category.",
      "Hash and n-gram-match the synthetic set against eval items and drop overlaps.",
      "Evaluate the student on a held-out set of real, human-labeled examples, never on synthetic data from the same pipeline."
    ],
    antiPatterns: [
      "Generating 100k examples from one prompt template and training on all of them unfiltered.",
      "Evaluating the student on synthetic questions from the same generator that produced its training data.",
      "Letting benchmark questions leak into generation prompts, then reporting record scores.",
      "Distilling from a teacher whose license forbids training competing models."
    ],
    triggerPhrases: [
      "generate training data with gpt",
      "distill a big model into a small one",
      "we don't have labeled data",
      "synthetic data for fine-tuning",
      "make a cheaper model that acts like the big one"
    ],
    companionTerms: ["data-leakage", "eval-harness"],
    relatedTerms: ["synthetic-test-data", "llm-as-a-judge", "golden-dataset-certification", "query-cost-attribution"],
    promptRule: "Generate synthetic training data from real seed inputs, keep only verified and deduplicated examples, decontaminate against evals and test the student on held-out human-labeled data.",
    promptAvoid: "unfiltered teacher output and students evaluated on same-pipeline synthetic data.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "A distillation pipeline. Skip decontamination and the student's eval score is inflated by leaked questions; skip verification and the student learns the teacher's mistakes. The clean path passes every gate.",
      nodes: [
        { id: "seeds", label: "Seed inputs (real queries)", layer: "source" },
        { id: "teacher", label: "Teacher generation", layer: "generate", defaultLatencyMs: 2400 },
        { id: "verify", label: "Verifier and judge filter", layer: "filter", defaultLatencyMs: 600 },
        { id: "dedupe", label: "Dedupe and decontaminate", layer: "filter", defaultLatencyMs: 200 },
        { id: "student", label: "Student fine-tune", layer: "train" },
        { id: "heldout", label: "Held-out human-labeled eval", layer: "eval", defaultLatencyMs: 900 }
      ],
      edges: [
        { from: "seeds", to: "teacher" },
        { from: "teacher", to: "verify" },
        { from: "verify", to: "dedupe" },
        { from: "dedupe", to: "student" },
        { from: "student", to: "heldout" }
      ],
      scenarios: [
        {
          id: "clean",
          label: "All gates on",
          nodeStates: { seeds: "healthy", teacher: "healthy", verify: "healthy", dedupe: "healthy", student: "healthy", heldout: "healthy" },
          summaryMetric: { label: "Kept after filters", value: "38k of 60k generated (63%)" },
          explanation: "Verification drops wrong answers, dedupe removes near-copies and decontamination keeps eval items out of training."
        },
        {
          id: "no-decontam",
          label: "Decontamination skipped",
          nodeStates: { seeds: "healthy", teacher: "healthy", verify: "healthy", dedupe: "skipped", student: "healthy", heldout: "failed" },
          summaryMetric: { label: "Eval items found in training data", value: "212 of 1,000" },
          explanation: "Benchmark questions leaked through seed prompts; the student's score reflects memorization, so the eval result is invalid."
        },
        {
          id: "no-verify",
          label: "Verification skipped",
          nodeStates: { seeds: "healthy", teacher: "healthy", verify: "skipped", dedupe: "healthy", student: "degraded", heldout: "degraded" },
          summaryMetric: { label: "Teacher errors kept in training", value: "all 60k examples, unchecked" },
          explanation: "The student imitates the teacher's wrong answers confidently, and held-out accuracy drops on exactly those categories."
        }
      ]
    }
  },
  {
    slug: "model-routing-cascading",
    term: "LLM Model Routing & Cost Cascading",
    aka: ["model routing", "LLM cascade", "small-to-large escalation", "difficulty-based routing"],
    domain: "ai-engineering-llms",
    short: "Send easy requests to a small model and escalate hard or low-confidence ones to a stronger model to cut cost.",
    definition: "Model routing picks a model per request, usually with a lightweight classifier trained on labeled difficulty or past outcomes, while a cascade tries a cheap model first and escalates when a confidence signal or verifier says the answer is not good enough. Both cut average cost and latency because most real traffic is easy, but they add failure modes: misrouted hard queries, unreliable confidence signals and the added latency of a second call when escalation happens. They pay off only when measured on production traffic for cost per correct answer, not cost per call.",
    voiceLineage: {
      primaryVoice: "Eugene Yan / Chip Huyen · AI Engineering",
      voiceId: "huyen-husain-yan-liu",
      traditionNote: "Adapts the cascade classifiers and tiered serving of recommender and search systems to LLMs, spending expensive compute only where a cheaper stage is not confident enough."
    },
    typicalValues: [
      "Measure cost per correct answer on a labeled sample of production traffic, by route",
      "Escalation signals: verifier or schema failure, judge score, self-reported uncertainty (least reliable alone)",
      "Track escalation rate and misroute rate (hard queries answered by the small model) as first-class metrics",
      "Re-evaluate the router whenever either model version changes"
    ],
    implementationNotes: [
      "Label a stratified sample of traffic with the cheapest model that answers each item correctly; train or tune the router on it.",
      "Prefer verifiable escalation triggers (tests, schema validation, retrieval support checks) over model self-confidence.",
      "Log route, escalation and final correctness per request so cost and quality can be sliced by route.",
      "A/B test routing against the single-model baseline with quality guardrail metrics before rollout."
    ],
    antiPatterns: [
      "Celebrating lower cost per call while misrouted hard queries quietly fail.",
      "Escalating on the small model's self-reported confidence, which is poorly calibrated.",
      "Training a router once and never revisiting it after model upgrades.",
      "Cascading on latency-critical paths where the second call blows the latency budget."
    ],
    triggerPhrases: [
      "llm costs are too high",
      "use a cheaper model for easy questions",
      "route between models",
      "only call the big model when needed",
      "model fallback strategy"
    ],
    companionTerms: ["query-cost-attribution", "eval-harness"],
    relatedTerms: ["llm-as-a-judge", "guardrail-metrics-experiment", "multi-armed-bandit", "calibration-curve"],
    promptRule: "Route or cascade between models on verifiable difficulty signals and judge the setup by cost per correct answer on labeled production traffic.",
    promptAvoid: "cost-per-call wins and self-confidence escalation triggers.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Frontier-for-everything tops hard-query quality, a small model alone tops latency, a trained router wins cost per correct answer, and a verifier cascade adapts without labels. Equal weights favor the cascade.",
      axes: ["Quality on hard queries", "Cost per correct answer", "p95 latency", "Adapts to difficulty without labels"],
      options: [
        { id: "frontier", label: "Frontier model for all", scores: [95, 35, 45, 0], bestFor: "low-volume, high-stakes reasoning", avoidWhen: "most traffic is simple and volume is high" },
        { id: "small", label: "Small model only", scores: [50, 55, 95, 0], bestFor: "uniformly easy, latency-critical traffic", avoidWhen: "a meaningful share of queries need deep reasoning" },
        { id: "router", label: "Trained classifier router", scores: [88, 90, 80, 35], bestFor: "mixed traffic with labeled difficulty data", avoidWhen: "no labels exist or traffic shifts fast" },
        { id: "cascade", label: "Cascade with verifier escalation", scores: [92, 78, 55, 90], bestFor: "mixed traffic where answers can be checked", avoidWhen: "latency budgets cannot absorb a second call" }
      ],
      presets: [
        { id: "legal-review", label: "Contract risk review", recommendedOptionId: "frontier", rationale: "Low volume and high stakes make quality on hard cases the only priority." },
        { id: "faq", label: "Instant FAQ answers", recommendedOptionId: "small", rationale: "Uniformly easy questions with a tight latency budget gain nothing from escalation." },
        { id: "mixed-labeled", label: "Support bot with labeled history", recommendedOptionId: "router", rationale: "Labeled outcomes let a cheap classifier send each query to the cheapest model that gets it right." },
        { id: "mixed-unlabeled", label: "New SQL assistant, no labels yet", recommendedOptionId: "cascade", rationale: "SQL can be executed and checked, so failed checks trigger escalation without a trained router." }
      ]
    }
  }
];
