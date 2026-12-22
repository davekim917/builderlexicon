import { renderToString } from 'react-dom/server';
import { BRAND, originUrls } from '../config/brand';
import { App, type AppProps } from '../app/App';
import { jsonForScript } from '../lib/lexicon';
import { BUNDLE_HASH } from '../generated/clientBundle';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Applied before first paint so dark-mode users never see a light flash; outside the React root.
const THEME_SCRIPT = `try{var t=localStorage.getItem('${BRAND.themeStorageKey}');if(t==='dark'||t==='light')document.documentElement.dataset.theme=t}catch(e){}`;

const OG_IMAGE_ALT = `${BRAND.name}: ${BRAND.tagline} A fanout join demo: one order totals 300 instead of 100 after a join, next to the fixed query.`;

export interface PageMeta {
  title: string;
  description: string;
  canonical: string;
  jsonLd: unknown[];
}

export function renderPage(props: AppProps, meta: PageMeta): string {
  const body = renderToString(<App {...props} />);
  const v = BUNDLE_HASH;
  const ogImage = `${originUrls(props.origin).origin}/og.png`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(meta.title)}</title>
<meta name="description" content="${esc(meta.description)}">
<meta name="author" content="${esc(BRAND.author.name)}">
<link rel="canonical" href="${esc(meta.canonical)}">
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
<meta name="theme-color" content="#F7F5F0" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#111113" media="(prefers-color-scheme: dark)">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="alternate" type="text/markdown" href="/SKILL.md" title="${BRAND.name} SKILL.md">
<link rel="alternate" type="application/json" href="/api/terms.json" title="${BRAND.name} terms JSON">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap">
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
