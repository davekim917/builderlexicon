import type { ComponentType } from 'react';
import { CacheStampede } from './CacheStampede';

/** Terms with a demo made for them. Every other term uses the shared layout its `demoConfig` names. */
export const SCENES: Readonly<Record<string, ComponentType>> = {
  'cache-stampede-singleflight': CacheStampede,
};
