import type { DomainSlug } from '../data/types';

/**
 * Small drawings for browsing: one idea each, on a 96 by 96 grid, with no words in them.
 * Classes: none is an ink line, `m` a quiet line, `d` a quiet dashed line, `f` ink fill, `g` quiet fill.
 */
const n = (v: number) => String(Math.round(v * 10) / 10);
const cls = (c: string) => (c ? ` class="${c}"` : '');
const P = (d: string, c = '') => `<path d="${d}"${cls(c)}/>`;
const C = (x: number, y: number, r = 3.5, c = 'f') => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}"${cls(c)}/>`;
const R = (x: number, y: number, w: number, h: number, c = '') => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="2"${cls(c)}/>`;
const each = <T>(xs: readonly T[], f: (x: T, i: number) => string) => xs.map(f).join('');
const times = (k: number, f: (i: number) => string) => Array.from({ length: k }, (_, i) => f(i)).join('');
const polar = (a: number, r: number): [number, number] => [48 + r * Math.cos((a * Math.PI) / 180), 48 + r * Math.sin((a * Math.PI) / 180)];
const arc = (a: number, b: number, r: number, c = '') => {
  const [x1, y1] = polar(a, r);
  const [x2, y2] = polar(b, r);
  return P(`M${n(x1)} ${n(y1)}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${n(x2)} ${n(y2)}`, c);
};
const link = (a: readonly number[], b: readonly number[], c = 'm') => P(`M${n(a[0])} ${n(a[1])}L${n(b[0])} ${n(b[1])}`, c);

const ring = [20, 75, 118, 200, 262, 318].map((a) => polar(a, 31));
const penta = [270, 342, 54, 126, 198].map((a) => polar(a, 31));

export const TERM_TILES: Readonly<Record<string, string>> = {
  // The check that stood at the far end now stands next to the first step.
  'shift-left': P('M12 60H84', 'm') + each([18, 38, 58, 78], (x, i) => C(x, 60, 4, i ? 'g' : 'f')) + P('M68 34V78', 'd') + `<rect x="24.5" y="34" width="7" height="44" rx="3.5" class="f"/>` + P('M68 22C58 12 38 12 28 22', 'd'),
  'service-slo-error-budget': P('M14 20L82 76', 'd') + P('M14 20H28L38 44H46L58 76H82') + C(58, 76),
  'high-cardinality-wide-events': times(5, (r) => times(9, (c) => (r === 2 ? R(13 + c * 8, 44, 5.5, 8, 'f') : c < 3 ? R(13 + c * 8, 14 + r * 15, 5.5, 8, 'g') : ''))),
  'service-circuit-breaker-bulkhead': P('M12 54H34M62 54H84') + P('M34 54L57 32') + C(34, 54) + C(62, 54),
  'distributed-backpressure-flow-control': P('M28 32V80H68V32') + each([72, 62, 52, 42], (y) => P(`M35 ${y}H61`)) + each([36, 48, 60], (x) => C(x, 18, 3, 'g')),
  'raft-consensus-leader-election': each(penta.slice(1), (p) => link(penta[0], p)) + each(penta, (p, i) => (i ? C(p[0], p[1], 5, 'o') : C(p[0], p[1], 7))),
  'replication-lag-read-your-writes': P('M32 16V80M58 16V80', 'd') + P('M12 42H32V22H84') + P('M12 76H58V56H84', 'm'),
  'consistent-hashing-ring': C(48, 48, 31, 'm') + each(ring, (p) => C(p[0], p[1], 5)) + each([40, 152, 230, 292], (a) => C(...polar(a, 31), 2.5, 'g')),
  'distributed-tracing-context-propagation': each([[14, 82, 18], [20, 60, 33], [26, 44, 48], [48, 74, 63], [60, 70, 78]], ([a, b, y], i) => P(`M${a} ${y}H${b}`, i === 3 ? 'w' : 'wm')),
  'canary-blue-green-rollout': times(16, (i) => C(21 + (i % 4) * 18, 21 + Math.floor(i / 4) * 18, i === 10 ? 6.5 : 4, i === 10 ? 'f' : 'g')),
  'chaos-engineering-blast-radius': times(16, (i) => (i === 5 ? '' : C(21 + (i % 4) * 18, 21 + Math.floor(i / 4) * 18, 3, 'g'))) + C(39, 39, 14, 'd') + P('M34 34L44 44M44 34L34 44'),
  'cap-pacelc-tradeoffs': P('M48 18L80 74') + P('M48 18L16 74', 'd') + P('M16 74H80', 'd') + C(48, 18, 6) + C(80, 74, 6) + C(16, 74, 6, 'o'),
  'zero-trust-least-privilege': each([[16, 16], [54, 16], [16, 54], [54, 54]], ([x, y]) => R(x, y, 26, 26) + C(x + 13, y + 13, 3.5)),
  'tail-latency-hedged-requests': P('M80 14V82', 'd') + each([34, 28, 40, 80, 31], (x, i) => P(`M14 ${20 + i * 14}H${x}`, i === 3 ? 'w' : 'wm')),
  'cache-stampede-singleflight': P('M12 42H26M70 42H84') + each([[30, 14], [42, 20], [54, 12], [66, 22], [36, 30], [50, 32], [60, 34], [44, 44], [54, 48], [40, 56]], ([x, y]) => C(x, y, 2.6)) + times(21, (i) => C(24 + (i % 7) * 8, 82 - Math.floor(i / 7) * 8, 2.6)),
  'multi-tenant-noisy-neighbor-isolation': R(14, 24, 68, 48, 'm') + R(18, 28, 46, 40, 'f') + each([68.5, 73, 77.5], (x) => P(`M${x} 30V66`, 'm')),
  'structured-observability-unknown-unknowns': times(16, (i) => R(14 + (i % 4) * 18, 14 + Math.floor(i / 4) * 18, 14, 14, i === 6 ? 'f' : i === 9 || i === 3 ? 'g' : 'm')) + P('M50 26H74V50H50Z', 'd'),
  'l7-load-balancing-health-checks': P('M12 48H34M34 48L62 22M34 48L62 48') + P('M34 48L62 74', 'd') + C(34, 48) + R(62, 14, 20, 16) + R(62, 40, 20, 16) + R(62, 66, 20, 16, 'd'),
  'immutable-infrastructure-declarative-iac': R(14, 22, 38, 38, 'd') + R(42, 36, 40, 40, 'k'),
  'split-brain-quorum-fencing': P('M52 12V84', 'd') + P('M18 28L38 48L18 68Z') + each([[18, 28], [38, 48], [18, 68]], ([x, y]) => C(x, y, 5)) + P('M72 34V62', 'm') + C(72, 34, 5, 'o') + C(72, 62, 5, 'o'),
  'leader-lease-clock-drift': P('M44 16V80M54 16V80', 'd') + P('M12 34H54', 'w') + P('M44 62H84', 'wm'),
  'vector-clocks-lamport-timestamps': P('M20 14V82M48 14V82M76 14V82', 'm') + P('M20 26L48 40M48 52L76 66M76 30L48 72') + each([[20, 26], [48, 40], [48, 52], [76, 66], [76, 30], [48, 72]], ([x, y]) => C(x, y)),
  'crdt-conflict-free-replication': P('M12 48H24C38 48 36 24 48 24S58 48 72 48H84') + P('M24 48C38 48 36 72 48 72S58 48 72 48', 'm') + C(48, 24) + C(48, 72, 3.5, 'g') + C(72, 48, 5.5),
  'gossip-protocol-membership': (() => {
    const p = [[20, 26], [46, 16], [74, 28], [30, 52], [60, 50], [22, 78], [50, 80], [78, 72]];
    return each([[0, 1], [0, 3], [3, 4]], ([a, b]) => link(p[a], p[b], '')) + each([[1, 2], [4, 7], [3, 5], [4, 6]], ([a, b]) => link(p[a], p[b], 'd')) + each(p, ([x, y], i) => C(x, y, 4.5, [0, 1, 3, 4].includes(i) ? 'f' : 'o'));
  })(),
  'merkle-tree-anti-entropy-sync': P('M48 18L28 46M28 46L18 76M68 46L58 76M68 46L78 76', 'm') + P('M48 18L68 46L58 76') + C(48, 18, 5) + C(28, 46, 4, 'g') + C(68, 46, 5) + C(18, 76, 4, 'g') + C(38, 76, 4, 'g') + P('M28 46L38 76', 'm') + C(58, 76, 5) + C(78, 76, 4, 'g'),
  'cache-invalidation-write-through-behind': R(16, 14, 64, 26) + R(16, 56, 64, 26) + times(4, (i) => R(22 + i * 14, 21, 10, 12, 'g')) + times(4, (i) => R(22 + i * 14, 63, 10, 12, i === 2 ? 'f' : 'g')) + P('M55 40V56', 'd'),
  'lsm-tree-vs-b-tree-storage': each([[16, 18], [32, 34], [50, 50], [68, 66]], ([w, y], i) => R(14, y, w, 9, i === 0 ? 'f' : '')),
  'write-ahead-log-durability': times(4, (i) => R(12 + i * 15, 20, 11, 14, 'f')) + R(72, 20, 11, 14, 'd') + P('M18 42V52H48V60', 'm') + R(24, 60, 48, 22, 'm'),
  'edge-cdn-stale-while-revalidate': C(48, 48, 32, 'd') + each([0, 60, 120, 180, 240], (a) => C(...polar(a, 32), 4.5)) + link(polar(300, 32), polar(300, 9), '') + C(...polar(300, 32), 4.5) + C(48, 48, 9),
  'object-storage-eventual-consistency-etags': R(56, 34, 28, 28) + P('M12 24L54 42') + P('M12 72L40 60', 'm') + P('M37 53L43 67') + C(70, 48),
  'bloom-filter-negative-lookup': P('M48 22L22 60M48 22L46 60') + P('M48 22L70 60', 'd') + C(48, 20, 4.5) + times(6, (i) => R(12 + i * 12, 62, 10, 14, i === 0 || i === 2 ? 'f' : 'm')),
  'anycast-dns-georouting-failover': each([[24, 28], [72, 24], [66, 70]], ([x, y]) => C(x, y, 12, 'm') + C(x, y, 4.5)) + P('M36 62L28 38') + C(36, 64, 3),
  'tcp-head-of-line-http3-quic': times(3, (r) => times(5, (c) => (r === 1 && c === 1 ? '' : C(18 + c * 15, 24 + r * 24, 4.5, r === 1 && c > 1 ? 'o' : 'f')))) + P('M27 42V54M39 42V54', 'd'),
  'mtls-service-mesh-identity': P('M34 42H62M34 54H62') + R(12, 34, 22, 28) + R(62, 34, 22, 28) + C(23, 48) + C(73, 48),
  'retry-storm-adaptive-concurrency': P('M12 70H84', 'd') + P('M12 74L22 64L30 74L40 52L48 72L58 36L66 66L80 14'),
  'cell-based-architecture-blast-radius': times(9, (i) => R(14 + (i % 3) * 24, 14 + Math.floor(i / 3) * 24, 20, 20, i === 5 ? 'f' : 'm')),
  'multi-region-active-active-vs-passive': C(28, 58, 16, '') + C(68, 58, 16, 'm') + C(28, 58, 5) + C(68, 58, 5, 'o') + P('M28 14V36') + P('M68 14V36', 'd'),
  'graceful-degradation-static-stability': P('M32 24V82', 'd') + P('M12 24H32V40H52V54H84') + C(32, 24, 3.5),
  'kubernetes-requests-limits-oomkill': P('M12 28H84M12 58H84', 'd') + P('M12 72C22 72 24 28 36 28H54C64 28 62 50 84 50'),
  'pod-disruption-budget-autoscaling': times(6, (i) => R(16 + (i % 3) * 23, 18 + Math.floor(i / 3) * 24, 18, 18, i < 4 ? 'f' : 'd')) + P('M16 72V78H80V72'),
  'cold-start-serverless-vs-long-lived': P('M12 26H46', 'd') + P('M46 26H82', 'w') + P('M14 48H50', 'w') + P('M14 70H50', 'w'),
  'blue-green-vs-rolling-update-risks': times(5, (i) => C(18 + i * 15, 30, 5, 'f')) + times(5, (i) => C(18 + i * 15, 66, 5, i < 2 ? 'f' : 'o')),
  'multi-window-burn-rate-alerting': P('M12 56H46L56 20L66 56H84') + P('M12 68V74H84V68', 'm') + P('M48 78V84H64V78'),
  'red-use-golden-signals-metrics': P('M14 32L22 24L30 34L40 18') + P('M56 34H64L68 16L72 34H82') + P('M14 78C24 78 28 60 40 58') + P('M56 60H66V72H74V78H82') + P('M48 12V84M12 48H84', 'd'),
  'continuous-profiling-flamegraphs': each([[14, 68, 68], [14, 44, 54], [62, 18, 54], [20, 30, 40], [66, 8, 40], [28, 14, 26], [31, 7, 12]], ([x, w, y], i) => R(x, y, w, 11, i > 4 || i === 3 ? 'f' : 'm')),
  'blameless-postmortem-five-whys-trap': each([[20, 18], [20, 38], [20, 58]], ([x, y]) => P(`M${x} ${y}C44 ${y} 44 78 66 78`)) + each([18, 38, 58], (y) => C(20, y, 5)) + P('M20 78H66', 'm') + C(20, 78, 5, 'g') + C(72, 78, 7),
  'disaster-recovery-rpo-rto-game-days': P('M12 48H84', 'm') + P('M43 43L53 53M53 43L43 53') + C(24, 48, 4.5) + C(76, 48, 4.5) + P('M24 34V28H46V34') + P('M50 62V68H76V62'),
  'tail-based-vs-head-based-sampling': each([26, 34, 22, 78, 30, 24, 66], (x, i) => P(`M14 ${18 + i * 10}H${x}`, x > 60 ? '' : 'm')) + C(78, 48) + C(66, 78),
  'cloud-finops-egress-unit-economics': R(14, 14, 38, 68, 'f') + R(56, 14, 26, 30, 'm') + R(56, 48, 26, 16, 'm') + R(56, 68, 11, 14, 'm') + R(71, 68, 11, 14, 'm'),
  'secret-rotation-short-lived-credentials': times(6, (i) => arc(-90 + i * 60 + 6, -90 + (i + 1) * 60 - 6, 31, i === 0 ? 'w' : 'm')) + C(48, 48),
  'database-sharding-shard-key': each([18, 10, 58, 14], (h, i) => R(14 + i * 18, 16, 14, 64, 'm') + R(14 + i * 18, 80 - h, 14, h, 'f')),
};

const NAMES = /\b(api|aws|cdn|cpu|db|dns|grpc|http|ip|k8s|kv|mtls|nat|oom|p99|rpo|rto|s3|slo|sql|tcp|tls|ttl|vpn|wal)s?\b/g;
/** Phrases are stored the way people type them. Under a drawing they read as a sentence. */
export const sentence = (s: string) => {
  const t = s.replace(NAMES, (m, w: string) => (w === 'mtls' ? 'mTLS' : w === 'grpc' ? 'gRPC' : w === 'k8s' || w === 'p99' ? m : m.replace(w, w.toUpperCase())));
  return t.charAt(0).toUpperCase() + t.slice(1);
};

/** One drawing for each topic, taken from an idea inside it. */
export const TOPIC_TILES: Readonly<Record<DomainSlug, string>> = {
  'machine-learning-deep-learning': P('M12 70C34 72 36 26 84 24') + each([[22, 30], [36, 22], [30, 46], [50, 16]], ([x, y]) => C(x, y, 4, 'o')) + each([[52, 62], [66, 46], [70, 70], [46, 80], [80, 54]], ([x, y]) => C(x, y, 4)),
  'ai-engineering-llms': P('M20 60C20 26 76 26 76 60M34 60C34 40 76 38 76 60', '') + P('M48 60C48 48 76 48 76 60', 'm') + times(5, (i) => R(14 + i * 14, 64, 11, 14, i === 4 ? 'f' : 'm')),
  'agentic-systems-evals': arc(-60, 240, 28) + C(...polar(-60, 28), 5) + each([30, 120, 210], (a) => C(...polar(a, 28), 4)) + C(48, 48, 3, 'g'),
  'ontology-knowledge-graphs': each([[22, 24, 50, 44], [50, 44, 78, 28], [50, 44, 44, 76], [44, 76, 74, 66]], ([a, b, c, d]) => P(`M${a} ${b}L${c} ${d}`, 'm')) + R(15, 17, 14, 14) + C(50, 44, 8) + C(78, 28, 5) + R(37, 69, 14, 14) + C(74, 66, 5),
  'frontend-ui-engineering': R(14, 18, 68, 60) + P('M14 30H82', 'm') + R(22, 38, 20, 32, 'f') + P('M50 42H74M50 52H74M50 62H64', 'm'),
  'backend-apis-architecture': R(12, 36, 22, 24) + R(62, 14, 22, 20, 'm') + R(62, 38, 22, 20, 'f') + R(62, 62, 22, 20, 'm') + P('M34 48H62') + P('M48 48V24H62M48 48V72H62', 'm') + C(48, 48),
  'systems-design-infra': P('M12 48H30M30 48L56 22M30 48H56') + P('M30 48L56 74', 'd') + C(30, 48) + each([22, 48], (y) => R(56, y - 9, 28, 18) + C(64, y, 2.5)) + R(56, 65, 28, 18, 'd'),
  'security-appsec': P('M56 14H82V82H14V14H40') + P('M28 44V28H68V68H28V60', 'm') + C(48, 48, 4.5),
  'product-management': P('M14 14V82H82', 'm') + P('M14 48H82M48 14V82', 'd') + each([[62, 26, 7], [30, 34, 5], [68, 64, 5], [28, 68, 4], [38, 24, 4]], ([x, y, r], i) => C(x, y, r, i ? 'g' : 'f')),
  'ui-ux-design': R(14, 20, 42, 20, 'm') + R(14, 54, 42, 22, 'f') + P('M60 56L60 78L66 73L70 82L74 80L70 71L78 71Z', 'k'),
  'ai-image-video-generation': times(49, (i) => {
    const x = i % 7;
    const y = Math.floor(i / 7);
    const inside = Math.hypot(x - 3, y - 3) < 2.4;
    const noise = ((i * 37) % 11) / 11;
    const k = x / 6;
    return C(15 + x * 11, 15 + y * 11, 1 + 3.4 * (noise * (1 - k) + (inside || x + y > 8 ? 1 : 0) * k), 'f');
  }),
  'motion-visual-design': P('M12 78C18 20 32 20 38 78C42 42 54 42 58 78C61 60 68 60 71 78', 'm') + P('M12 82H84') + C(24, 33, 6) + C(48, 51, 6, 'g') + C(65, 65, 6, 'g'),
  'data-engineering': each([26, 30, 78, 22, 28], (x, i) => P(`M14 ${20 + i * 14}H${x}`, i === 2 ? 'w' : 'wm')),
  'data-modeling-architecture': P('M38 38L26 26M58 38L70 26M38 58L26 70M58 58L70 70', 'm') + R(36, 36, 24, 24, 'f') + each([[12, 12], [68, 12], [12, 68], [68, 68]], ([x, y]) => R(x, y, 16, 16)),
  'analytics-engineering': P('M34 30L60 20M34 30L60 38M34 30L60 56', 'm') + P('M34 68L60 76', 'm') + R(14, 23, 20, 13, 'f') + R(14, 61, 20, 13, 'm') + each([13, 31, 49], (y) => R(60, y, 22, 13, 'f')) + R(60, 69, 22, 13, 'm'),
  'data-governance-contracts-quality': P('M12 30H84M12 56H84', 'd') + P('M12 42L22 38L32 46L42 40L52 44L60 78L68 40L84 43') + C(60, 78, 4.5),
  'statistics-experimentation-causal': P('M10 76C30 76 28 24 40 24S50 76 70 76', 'm') + P('M26 76C46 76 44 24 56 24S66 76 86 76') + P('M10 76H86', 'm'),
  'forecasting-time-series': P('M12 62L22 48L32 58L42 40L52 48') + P('M52 48L84 18M52 48L84 70', 'm') + P('M52 48L84 44', 'd') + C(52, 48, 4.5),
  'product-behavior-analytics': each([64, 44, 26, 14], (w, i) => R(48 - w / 2, 16 + i * 17, w, 12, i ? 'm' : 'f')),
  'customer-segmentation-churn-clv': times(5, (r) => times(5 - r, (c) => R(14 + c * 14, 14 + r * 14, 11, 11, c === 0 ? 'f' : c === 1 ? 'g' : 'm'))),
  'ecommerce-retail-marketing-analytics': P('M44 52H16M44 52V80', 'd') + P('M14 14V82H84', 'm') + P('M22 18C26 50 46 62 82 66') + C(41, 51, 4.5),
  'data-visualization': times(9, (i) => P(`M${14 + (i % 3) * 25} ${30 + Math.floor(i / 3) * 24}l6 ${-((i * 5) % 12)}l6 ${((i * 7) % 9) - 3}l6 ${-((i * 3) % 10)}`, i === 4 ? '' : 'm')),
  'financial-analysis-investing': R(14, 30, 11, 50, 'f') + R(29, 16, 11, 14, 'm') + R(44, 16, 11, 26, 'm') + R(59, 42, 11, 14, 'm') + R(74, 56, 11, 24, 'f') + P('M25 30H29M40 16H44M55 42H59M70 56H74', 'm'),
  'algorithmic-quant-trading':
    each([10, 20, 28, 34], (w, i) => R(14, 40 - i * 8, w, 5, 'g')) + each([14, 22, 34, 30], (w, i) => R(82 - w, 52 + i * 8, w, 5, 'f')) + P('M12 48.5H84', 'd'),
  'game-dev-graphics': P('M34 20L58 30L62 56L40 70L16 54L14 32Z') + P('M34 20L36 44L58 30M36 44L62 56M36 44L40 70M36 44L16 54M36 44L14 32', 'm') + P('M74 62L86 80H64Z'),
};
