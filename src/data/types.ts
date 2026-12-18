export type DomainId =
  | 'analytics-engineering'
  | 'data-engineering'
  | 'product-retention-analytics'
  | 'ml-forecasting'
  | 'agentic-ai-engineering';

export interface Domain {
  id: DomainId;
  /** URL-safe slug (identical to id; kept separate for API stability). */
  slug: DomainId;
  name: string;
  shortName: string;
  description: string;
  /** WCAG AA accent on light surfaces. */
  accent: string;
  /** Light tint background for badges and wells. */
  tint: string;
  /** Accent tuned for dark surfaces. */
  accentDark: string;
}

export interface Term {
  slug: string;
  term: string;
  aka: string[];
  domain: DomainId;
  /** One-line summary for cards and search results. */
  short: string;
  definition: string;
  typicalValues: string[];
  implementationNotes: string[];
  antiPatterns: string[];
  relatedTerms: string[];
  /** Phrases a vague human request might contain that should surface this term. */
  triggerPhrases: string[];
  /** Terms that almost always need to be named alongside this one. */
  companionTerms: string[];
  /** Key into the demo registry (src/components/demos/index.ts). */
  demoId: string;
  /** Short label for the interactive mechanism, shown on cards. */
  demoLabel: string;
  /** Static framing for the demo; the live caption updates as controls move. */
  whatYouAreSeeing: string;
  /** Compact single-line standard used in prompts: "do X; Avoid: Y". */
  promptRule: string;
  promptAvoid: string;
}
