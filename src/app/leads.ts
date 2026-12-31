/** The demos good enough to open the homepage, one a day, in the order they take turns. */
export const LEADS: readonly { slug: string; line: string }[] = [
  { slug: 'cache-stampede-singleflight', line: 'What happens when a busy page loses its saved copy.' },
  { slug: 'prompt-injection-boundaries', line: 'How a stranger’s email can give your AI assistant orders.' },
  { slug: 'api-idempotency-keys', line: 'Why a lost receipt can charge your card twice.' },
  { slug: 'shift-left', line: 'Why it pays to find a mistake early.' },
  { slug: 'n-plus-one-query-problem', line: 'How a list of 12 orders turns into 13 trips to the database.' },
];

const DAY = 86_400_000;
/** The demo for a moment in time. It changes at midnight UTC and is the same for everyone that day. */
export const leadAt = (ms: number): string => LEADS[Math.floor(ms / DAY) % LEADS.length].slug;
