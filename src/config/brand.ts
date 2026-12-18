/**
 * Single brand / base-URL configuration. Every surface (SSR, API, MCP, SKILL.md, CLI,
 * Prompt Builder) builds links from the *request origin* at runtime and falls back to
 * PRODUCTION_ORIGIN only when no origin is known (e.g. static docs), so *.workers.dev
 * previews and datalexicon.dev both self-reference correctly.
 */
export const BRAND = {
  name: 'DataLexicon',
  slug: 'datalexicon',
  domain: 'datalexicon.dev',
  productionOrigin: 'https://datalexicon.dev',
  tagline: 'Every data & AI term, shown live.',
  description:
    'Plain-English definitions, tactile micro-demos, and agent anti-patterns for data & AI work — copy into your prompt or connect the free remote MCP server so your AI builds it right the first time.',
  mcpServerName: 'datalexicon',
  cliFile: 'datalexicon.mjs',
  heartsStorageKey: 'datalexicon:hearted:v1',
  themeStorageKey: 'datalexicon:theme:v1',
  version: '1.0.0',
  author: {
    name: 'David Kim',
    workUrl: 'https://davekim.dev/work',
    callUrl: 'https://cal.com/davekim/ai-readiness-intro-call',
  },
} as const;

export function normalizeOrigin(origin: string | undefined | null): string {
  if (!origin) return BRAND.productionOrigin;
  return origin.replace(/\/+$/, '');
}

export function originUrls(originInput?: string | null) {
  const origin = normalizeOrigin(originInput);
  return {
    origin,
    mcp: `${origin}/mcp`,
    skill: `${origin}/SKILL.md`,
    termsJson: `${origin}/api/terms.json`,
    domainsJson: `${origin}/api/domains.json`,
    cli: `${origin}/cli/${BRAND.cliFile}`,
    term: (slug: string) => `${origin}/terms/${slug}`,
    termJson: (slug: string) => `${origin}/api/terms/${slug}.json`,
  };
}
