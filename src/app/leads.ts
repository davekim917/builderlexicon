/** The demos good enough to open the homepage, one a day, in the order they take turns. */
export const LEADS: readonly { slug: string; line: string }[] = [
  { slug: 'passkeys-webauthn-phishing-resistance', line: 'Why a fake bank page can’t steal a key.' },
  { slug: 'simpsons-paradox', line: 'How the better page can lose the test.' },
  { slug: 'context-compaction-summarization', line: 'Why your AI agent does the same job twice.' },
  { slug: 'prompt-injection-boundaries', line: 'How a stranger’s email can give your AI assistant orders.' },
  { slug: 'cache-stampede-singleflight', line: 'What happens when a busy page loses its saved copy.' },
  { slug: 'dark-patterns-deceptive-ux', line: 'One tap to join, six to leave.' },
  { slug: 'api-idempotency-keys', line: 'Why a lost receipt can charge your card twice.' },
  { slug: 'bot-traffic-telemetry-filtering', line: 'Why your best day ever can look like a broken shop.' },
  { slug: 'sbom-dependency-pinning-lockfiles', line: 'How one tiny part can give away all your passwords.' },
  { slug: 'n-plus-one-query-problem', line: 'How a list of 12 orders turns into 13 trips to the database.' },
  { slug: 'row-level-security-rls', line: 'What happens when someone goes around your app.' },
  { slug: 'kv-cache-prompt-caching', line: 'How one small change makes every AI message cost more.' },
  { slug: 'shift-left', line: 'Why it pays to find a mistake early.' },
  { slug: 'cap-table-post-money-safe-dilution', line: 'How three small promises cost you half your company.' },
  { slug: 'token-bucket-rate-limiting', line: 'How one busy app shuts everyone else out.' },
];

const DAY = 86_400_000;
/** The demo for a moment in time. It changes at midnight UTC and is the same for everyone that day. */
export const leadAt = (ms: number): string => LEADS[Math.floor(ms / DAY) % LEADS.length].slug;

/** The demos whose turn comes after this one. */
export const nextLeads = (slug: string, n: number): readonly string[] => {
  const i = LEADS.findIndex((l) => l.slug === slug);
  return Array.from({ length: n }, (_, k) => LEADS[(i + 1 + k) % LEADS.length].slug);
};
