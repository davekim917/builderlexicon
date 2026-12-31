import { renderToString } from 'react-dom/server';
import { BRAND, originUrls } from '../config/brand';
import { App, type AppProps } from '../app/App';
import { jsonForScript } from '../lib/lexicon';
import { BUNDLE_HASH } from '../generated/clientBundle';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Dark unless the visitor picked light. Applied before first paint so that choice never flashes; outside the React root.
const THEME_SCRIPT = `try{if(localStorage.getItem('${BRAND.themeStorageKey}')==='light')document.documentElement.dataset.theme='light'}catch(e){}`;

const OG_IMAGE_ALT = `${BRAND.name}: ${BRAND.tagline} A fanout join demo: one order totals 300 instead of 100 after a join, next to the fixed query.`;

export interface PageMeta {
  title: string;
  description: string;
  canonical: string;
  jsonLd: unknown[];
  /** Pages whose content exists only in the visitor's browser. */
  noindex?: boolean;
}

export function renderPage(props: AppProps, meta: PageMeta): string {
  const body = renderToString(<App {...props} />);
  const v = BUNDLE_HASH;
  const ogImage = `${originUrls(props.origin).origin}/og.png`;
  return `<!doctype html>
<html lang="en" data-theme="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(meta.title)}</title>
<meta name="description" content="${esc(meta.description)}">
<meta name="author" content="${esc(BRAND.author.name)}">
${meta.noindex ? '<meta name="robots" content="noindex">\n' : ''}<link rel="canonical" href="${esc(meta.canonical)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${BRAND.name}">
<meta property="og:title" content="${esc(meta.title)}">
<meta property="og:description" content="${esc(meta.description)}">
<meta property="og:url" content="${esc(meta.canonical)}">
<meta property="og:image" content="${esc(ogImage)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(OG_IMAGE_ALT)}">
<meta name="twitter:image:alt" content="${esc(OG_IMAGE_ALT)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${esc(ogImage)}">
<meta name="twitter:title" content="${esc(meta.title)}">
<meta name="twitter:description" content="${esc(meta.description)}">
<meta name="theme-color" content="#16181a">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="alternate" type="text/markdown" href="/SKILL.md" title="${BRAND.name} SKILL.md">
<link rel="alternate" type="application/json" href="/api/terms.json" title="${BRAND.name} terms JSON">
<link rel="preload" href="/fonts/special-gothic.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/app.css?v=${v}">
<script>${THEME_SCRIPT}</script>
${meta.jsonLd.map((j) => `<script type="application/ld+json">${jsonForScript(j)}</script>`).join('\n')}
</head>
<body>
<div id="root">${body}</div>
<script id="__BUILDERLEXICON__" type="application/json">${jsonForScript(props)}</script>
<script type="module" src="/assets/app.js?v=${v}"></script>
</body>
</html>`;
}
