/**
 * Single brand / base-URL configuration. Every surface (SSR, API, MCP, SKILL.md, CLI,
 * Prompt Builder) builds links from the *request origin* at runtime and falls back to
 * PRODUCTION_ORIGIN only when no origin is known (e.g. static docs), so *.workers.dev
 * previews and builderlexicon.com both self-reference correctly.
 */
export const BRAND = {
  name: 'BuilderLexicon',
  slug: 'builderlexicon',
  domain: 'builderlexicon.com',
  productionOrigin: 'https://builderlexicon.com',
  legacyDomains: ['datalexicon.dev', 'www.datalexicon.dev'] as const,
  tagline: 'Every builder term, shown live.',
  description:
    'Plain-English definitions, live micro-demos, and agent anti-patterns for builders across data, AI, software engineering, system design, product, and UX. Copy terms into your prompt or connect the free remote MCP server so your AI builds it right the first time.',
  mcpServerName: 'builderlexicon',
  cliFile: 'builderlexicon.mjs',
  heartsStorageKey: 'builderlexicon:hearted:v1',
  themeStorageKey: 'builderlexicon:theme:v1',
  version: '2.0.0',
  author: {
    name: 'Dave Kim',
    url: 'https://davekim.dev/',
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
