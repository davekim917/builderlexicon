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
