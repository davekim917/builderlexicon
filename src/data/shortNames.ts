/**
 * What people call a term out loud. Shown wherever the drawings are, with the full name under "Also called" on the
 * term's page. Agents, search and links keep the full name.
 */
export const SHORT_NAMES: Readonly<Record<string, string>> = {
  'n-plus-one-query-problem': 'N+1 queries',
  'service-slo-error-budget': 'Error budget',
  'service-circuit-breaker-bulkhead': 'Circuit breaker',
  'replication-lag-read-your-writes': 'Replication lag',
  'canary-blue-green-rollout': 'Canary release',
  'cap-pacelc-tradeoffs': 'CAP theorem',
  'zero-trust-least-privilege': 'Zero trust',
  'tail-latency-hedged-requests': 'Tail latency',
  'structured-observability-unknown-unknowns': 'Observability',
  'immutable-infrastructure-declarative-iac': 'Immutable infrastructure',
  'vector-clocks-lamport-timestamps': 'Vector clocks',
  'mtls-service-mesh-identity': 'Mutual TLS',
  'multi-region-active-active-vs-passive': 'Active-active vs. passive',
  'graceful-degradation-static-stability': 'Graceful degradation',
  'pod-disruption-budget-autoscaling': 'Pod disruption budget',
  'multi-window-burn-rate-alerting': 'Burn-rate alert',
  'red-use-golden-signals-metrics': 'Golden signals',
  'disaster-recovery-rpo-rto-game-days': 'RPO and RTO',
  'tail-based-vs-head-based-sampling': 'Tail-based sampling',
  'database-sharding-shard-key': 'Sharding',
  'bot-traffic-telemetry-filtering': 'Bot traffic',
  'sbom-dependency-pinning-lockfiles': 'Supply chain attack',
  'row-level-security-rls': 'Row-level security',
  'cap-table-post-money-safe-dilution': 'SAFE dilution',
};
