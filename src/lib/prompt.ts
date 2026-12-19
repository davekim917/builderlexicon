/** Server-side Prompt Builder: resolves slugs against the full catalog, then formats (see promptCore). */
import { getTerm } from '../data/terms';
import type { LexiconTerm } from '../data/types';
import { formatPrompt, type PromptMode } from './promptCore';

export type { PromptMode };

export function buildPrompt(slugs: readonly string[], mode: PromptMode, origin?: string): string {
  return formatPrompt(slugs.map((s) => getTerm(s)).filter((t): t is LexiconTerm => Boolean(t)), mode, origin);
}
