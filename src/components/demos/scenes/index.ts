import type { ComponentType } from 'react';
import { BotTraffic } from './BotTraffic';
import { CacheStampede } from './CacheStampede';
import { Compaction } from './Compaction';
import { DarkPattern } from './DarkPattern';
import { Dilution } from './Dilution';
import { NPlusOne } from './NPlusOne';
import { OwnRows } from './OwnRows';
import { Passkey } from './Passkey';
import { PayOnce } from './PayOnce';
import { PromptCache } from './PromptCache';
import { PromptInjection } from './PromptInjection';
import { RateLimit } from './RateLimit';
import { ShiftLeft } from './ShiftLeft';
import { Simpson } from './Simpson';
import { SupplyChain } from './SupplyChain';

/** Terms with a demo made for them. Every other term uses the shared layout its `demoConfig` names. */
export const SCENES: Readonly<Record<string, ComponentType>> = {
  'cache-stampede-singleflight': CacheStampede,
  'api-idempotency-keys': PayOnce,
  'prompt-injection-boundaries': PromptInjection,
  'n-plus-one-query-problem': NPlusOne,
  'shift-left': ShiftLeft,
  'passkeys-webauthn-phishing-resistance': Passkey,
  'bot-traffic-telemetry-filtering': BotTraffic,
  'dark-patterns-deceptive-ux': DarkPattern,
  'row-level-security-rls': OwnRows,
  'token-bucket-rate-limiting': RateLimit,
  'simpsons-paradox': Simpson,
  'sbom-dependency-pinning-lockfiles': SupplyChain,
  'context-compaction-summarization': Compaction,
  'kv-cache-prompt-caching': PromptCache,
  'cap-table-post-money-safe-dilution': Dilution,
};
