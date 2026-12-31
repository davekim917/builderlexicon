import type { ComponentType } from 'react';
import { CacheStampede } from './CacheStampede';
import { NPlusOne } from './NPlusOne';
import { PayOnce } from './PayOnce';
import { PromptInjection } from './PromptInjection';
import { ShiftLeft } from './ShiftLeft';

/** Terms with a demo made for them. Every other term uses the shared layout its `demoConfig` names. */
export const SCENES: Readonly<Record<string, ComponentType>> = {
  'cache-stampede-singleflight': CacheStampede,
  'api-idempotency-keys': PayOnce,
  'prompt-injection-boundaries': PromptInjection,
  'n-plus-one-query-problem': NPlusOne,
  'shift-left': ShiftLeft,
};
