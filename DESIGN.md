---
name: BuilderLexicon
description: The builder's reference lexicon, shown live. Warm paper, crisp ink, instrument-grade detail, tactile instrument-panel design system for builderlexicon.com.
colors:
  canvas: "#f7f5f0"
  card: "#ffffff"
  well: "#efece4"
  border: "#e3dfd6"
  border-strong: "#d3cec2"
  ink: "#161618"
  ink-2: "#5a5954"
  ink-3: "#8a877f"
  ok: "#047857"
  ok-tint: "#ecfdf5"
  warn: "#b45309"
  warn-tint: "#fffbeb"
  bad: "#b91c1c"
  bad-tint: "#fef2f2"
  heart: "#d03b52"
  canvas-dark: "#111113"
  card-dark: "#18181b"
  well-dark: "#0c0c0e"
  border-dark: "#27272a"
  border-strong-dark: "#3a3a40"
  ink-dark: "#f4f2ec"
  ink-2-dark: "#b4b1a8"
  ink-3-dark: "#85827a"
  ok-dark: "#4fd1a1"
  warn-dark: "#f2a950"
  bad-dark: "#ff7b72"
  domain-data-engineering: "#B45309"
  domain-data-modeling-architecture: "#9A3412"
  domain-analytics-engineering: "#1D4ED8"
  domain-data-governance-contracts-quality: "#4338CA"
  domain-statistics-experimentation-causal: "#7E22CE"
  domain-forecasting-time-series: "#BE185D"
  domain-machine-learning-deep-learning: "#C2410C"
  domain-ai-engineering-llms: "#0F766E"
  domain-agentic-systems-evals: "#0E7490"
  domain-product-behavior-analytics: "#047857"
  domain-customer-segmentation-churn-clv: "#15803D"
  domain-ecommerce-retail-marketing-analytics: "#A16207"
  domain-data-engineering-dark: "#F2A950"
  domain-data-modeling-architecture-dark: "#FDBA74"
  domain-analytics-engineering-dark: "#7AA2FF"
  domain-data-governance-contracts-quality-dark: "#A5B4FC"
  domain-statistics-experimentation-causal-dark: "#D8B4FE"
  domain-forecasting-time-series-dark: "#F9A8D4"
  domain-machine-learning-deep-learning-dark: "#FF8A5B"
  domain-ai-engineering-llms-dark: "#4FD8C8"
  domain-agentic-systems-evals-dark: "#67E8F9"
  domain-product-behavior-analytics-dark: "#4FD1A1"
  domain-customer-segmentation-churn-clv-dark: "#86EFAC"
  domain-ecommerce-retail-marketing-analytics-dark: "#FACC15"
typography:
  display:
    fontFamily: "'Plus Jakarta Sans', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: "clamp(34px, 5.2vw, 56px)"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "'Plus Jakarta Sans', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: "clamp(26px, 4vw, 36px)"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.025em"
  title:
    fontFamily: "'Plus Jakarta Sans', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: "18.5px"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.025em"
  body:
    fontFamily: "'Plus Jakarta Sans', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "'Plus Jakarta Sans', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: "13px"
    fontWeight: 600
    lineHeight: 1
  mono:
    fontFamily: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: "11.5px"
    fontWeight: 400
    fontFeature: "'tnum'"
  wordmark:
    fontFamily: "'Plus Jakarta Sans', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: "17px"
    fontWeight: 800
    letterSpacing: "-0.03em"
rounded:
  code: "5px"
  kbd: "6px"
  nav: "8px"
  sm: "9px"
  control: "10px"
  field: "11px"
  md: "14px"
  overlay: "18px"
  pill: "999px"
spacing:
  xs: "4px"
  sm: "6px"
  md: "8px"
  lg: "14px"
  xl: "20px"
  gutter-mobile: "16px"
  header-h: "56px"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.canvas}"
    rounded: "{rounded.control}"
    padding: "0 16px"
    height: "40px"
    typography: "{typography.label}"
  button-secondary:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "0 16px"
    height: "40px"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "0 16px"
    height: "40px"
  card-cta:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.canvas}"
    rounded: "{rounded.sm}"
    padding: "0 10px 0 12px"
    height: "36px"
  term-card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "16px 16px 14px"
  term-card-dark:
    backgroundColor: "{colors.card-dark}"
    textColor: "{colors.ink-dark}"
    rounded: "{rounded.md}"
    padding: "16px 16px 14px"
  domain-label:
    backgroundColor: "transparent"
    textColor: "{colors.ink-2}"
    padding: "3px 0"
  filter-pill:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink-2}"
    rounded: "{rounded.pill}"
    padding: "0 12px"
    height: "36px"
  filter-pill-pressed:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.canvas}"
    rounded: "{rounded.pill}"
    padding: "0 12px"
    height: "36px"
  search-box:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.field}"
    padding: "0 10px 0 13px"
    height: "46px"
  voice-trigger:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink-2}"
    rounded: "{rounded.field}"
    padding: "0 14px"
    height: "46px"
  connect-card:
    backgroundColor: "{colors.card}"
    rounded: "{rounded.md}"
    padding: "8px"
  prompt-preview:
    backgroundColor: "{colors.well}"
    textColor: "{colors.ink-2}"
    rounded: "{rounded.control}"
    padding: "12px 14px"
    typography: "{typography.mono}"
  palette:
    backgroundColor: "{colors.card}"
    rounded: "{rounded.md}"
    width: "min(640px, 100%)"
---

# Design System: BuilderLexicon

Source of truth: `src/app/styles.css`, `src/data/domains.ts`, and `src/components/demos/cardCta.ts` in `davekim917/builderlexicon`. Every token below is read from those files. The product reset changes positioning and a few chrome details, not the look.

## Overview

**Creative North Star: "The Builder's Bench Manual"**

BuilderLexicon looks like a well-kept working reference that sits open on a practitioner's bench: warm paper (`#f7f5f0`), crisp near-black ink (`#161618`), white cards with hairline borders, and JetBrains Mono for slugs, commands, and demo readouts. The stylesheet's own header calls it a "Tactile Instrument Panel", and that is still the right description. Demos behave like small instruments (sliders, readouts, wells), and the surrounding chrome stays quiet so the terms and their live demos carry the page. Dave likes this existing aesthetic, so BuilderLexicon keeps it. The rebrand is a refinement in place, not a new visual world.

What changes is the scope, not the surface. BuilderLexicon is the umbrella lexicon and remote MCP server (`https://builderlexicon.com/mcp`) for builders across data, AI, software engineering, system design, product, and UX, built to grow through community submissions. BuilderLexicon is a pure product for builders to use: no consulting pitch, no lead-gen block, no sales links. The only author credit on the page is a quiet "Built by Dave" link in the footer. The twelve existing data and AI domains are the founding corpus. The design already has a way to absorb new disciplines: every domain owns one accent, and that accent shows up only as a small dot beside the domain name. New domains for software engineering, system design, or UX each get a dot of their own and slot into the same filter row, cards, and domain pages without any layout change.

The confirmed anti-references are the AI-slop tells Dave asked to strip (decorative arrow suffixes on CTAs, colored left-edge stripes on cards and captions, tinted static badge stickers, middle-dot eyebrow lists with term counts, `01/02/03` step numerals), sterile SaaS card grids with uniform heavy shadows, and the "second default" template of cream paper, terracotta, and italic serif. The incumbent warm palette is kept because it is the incumbent, and it stays crisp-ink and sans-serif rather than drifting toward that template.

**Key Characteristics:**
- Warm paper canvas, white cards, near-black ink; dark theme is warm off-white ink on near-black charcoal.
- Plus Jakarta Sans for everything readable, JetBrains Mono for slugs, commands, counts, and demo labels.
- Domain identity lives in one small colored dot plus a plain text label, never in a tinted badge or an edge stripe.
- Flat-to-lightly-lifted surfaces: hairline borders plus a 1px lift at rest, a soft shadow only on hover and on floating layers.
- Tactile, fast feedback: 160ms press to `scale(0.97)`, hover gated to fine pointers, no animation on keyboard-initiated overlays.
- Evergreen static copy: counts appear only when they describe live search or filter results or the visitor's own saved terms.

## Colors

A warm neutral paper-and-ink palette, with color used sparingly: one dot per domain, semantic tones inside demos, and a single rose for the saved-heart state.

### Primary
- **Ink** (`--ink` `#161618`; dark `#f4f2ec`): primary text, primary button fill, pressed filter pills, focus ring on the search box, wordmark.
- **Paper** (`--canvas` `#f7f5f0`; dark `#111113`): page background, header, sticky filter bar (at 88% with blur), text on ink fills.

### Neutral
- **Card** (`--card` `#ffffff`; dark `#18181b`): term cards, connect card, search box, pills, popovers, palette, sheets.
- **Well** (`--well` `#efece4`; dark `#0c0c0e`): recessed surfaces: prompt preview, command boxes, tab track, hover fill on nav links and icon buttons, active voice trigger.
- **Hairline** (`--border` `#e3dfd6`; dark `#27272a`): default 1px borders and section rules.
- **Strong Hairline** (`--border-strong` `#d3cec2`; dark `#3a3a40`): button and kbd borders, card hover border, the 14px step separators.
- **Ink Secondary** (`--ink-2` `#5a5954`; dark `#b4b1a8`): subheads, card descriptions, domain labels, nav links, step text. Measured contrast: 7.02:1 on card, 6.44:1 on canvas, 5.95:1 on well (light).
- **Ink Tertiary** (`--ink-3` `#8a877f`; dark `#85827a`): reserved for non-essential or decorative marks and placeholders. In light mode it measures 3.59:1 on card and 3.29:1 on canvas, which fails AA for text. Dark mode passes (4.62:1 on card). Card voice credits (`.card-voice`) currently use `--ink-3` and move to `--ink-2`.

### Semantic
- **OK** (`--ok` `#047857`, tint `#ecfdf5`; dark `#4fd1a1`): correct or passing states inside demos.
- **Warn** (`--warn` `#b45309`, tint `#fffbeb`; dark `#f2a950`): caution states inside demos.
- **Bad** (`--bad` `#b91c1c`, tint `#fef2f2`; dark `#ff7b72`): failure states inside demos and the failed copy-button border.
- **Heart** (`#d03b52`): filled saved-heart icon and the heart on the Saved filter pill only.

### Domain dot accents
Each domain sets `--a-l` (light), `--t-l` (tint), and `--a-d` (dark) inline; the stylesheet maps them to `--accent` / `--accent-tint`. Light accents are AA on `#ffffff` and `#f7f5f0`; dark accents are AA on the dark card.

| Domain | Light | Dark |
|---|---|---|
| Data Engineering | `#B45309` | `#F2A950` |
| Data Modeling & Architecture | `#9A3412` | `#FDBA74` |
| Analytics Engineering | `#1D4ED8` | `#7AA2FF` |
| Data Governance, Contracts & Quality | `#4338CA` | `#A5B4FC` |
| Statistics, Experimentation & Causal | `#7E22CE` | `#D8B4FE` |
| Forecasting & Time Series | `#BE185D` | `#F9A8D4` |
| Machine Learning & Deep Learning | `#C2410C` | `#FF8A5B` |
| AI Engineering & LLMs | `#0F766E` | `#4FD8C8` |
| Agentic Systems & Evals | `#0E7490` | `#67E8F9` |
| Product & Behavior Analytics | `#047857` | `#4FD1A1` |
| Customer Segmentation, Churn & CLV | `#15803D` | `#86EFAC` |
| E-commerce, Retail & Marketing Analytics | `#A16207` | `#FACC15` |

Future domains (software engineering, system design, UX, and community additions) each get one light and one dark accent that clears the same AA floors, and they use it only as a dot. Domain tints (`--accent-tint`) stay available to demo internals; they are not used as badge fills.

### Named Rules
**The Single-Dot Domain Rule.** A domain is identified by one dot (8px rounded square in lists and filters, 6px circle on cards) next to its name in `--ink-2`. Never a tinted pill fill, never a colored stripe, never a colored heading.

**The Warm Ink Rule.** Text is ink on paper, never pure black on pure white and never gray-on-gray below 4.5:1. Any text a reader needs, including card voice credits and slugs that carry meaning, uses `--ink` or `--ink-2`.

**The Selection Rule.** `::selection` is `color-mix(in srgb, var(--ink) 16%, var(--canvas))` with `color: var(--ink)`, and inputs use `caret-color: var(--ink)`, so selection and caret follow the theme.

## Typography

**Display / Body Font:** Plus Jakarta Sans (weights 400, 500, 600, 700, 800), fallbacks `ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif`. Geometric, friendly, and tight at display sizes.
**Mono Font:** JetBrains Mono (weights 400, 500, 600, 700), fallbacks `ui-monospace, SFMono-Regular, Menlo, monospace`. Used for slugs, command boxes, prompt preview, kbd hints, demo badges, card voice credits, and footer machine links.

### Hierarchy
- **Display** (700, `clamp(34px, 5.2vw, 56px)`, 1.1, `-0.025em`): hero H1 only. `text-wrap: balance`, `margin: 0 0 16px`.
- **Headline** (700, `clamp(26px, 4vw, 36px)`, 1.1, `-0.025em`): term page title and domain page H1.
- **Title** (700, 18.5px, 1.2, `-0.025em`): term card titles. `text-wrap: balance`, `overflow-wrap: anywhere` so long headwords such as "Gross-Margin & Discount-Rate Adjusted CLV" wrap cleanly next to short ones like "MER". Domain group headings are 20px.
- **Body** (400, 15px, 1.55; 14.5px under 768px): page default. Hero subhead is 16.5px `--ink-2`, max-width 560px. Card description is 14px `--ink-2`. Descriptions use `text-wrap: pretty`.
- **Label** (600, 12–13.5px): buttons (600 14px), pills (600 13px), domain labels (600 12px), nav links (600 13.5px), steps (500 12.5px).
- **Mono** (400–600, 11–12.5px): slugs 11.5px, voice credits 11px, prompt preview 12px, command code 11.5px.

Measure: running prose stays within 65–75ch; the hero subhead is capped at 560px. All numbers use `tabular-nums` (`.tabular`, `.mono`, `output`). The H1 starts the hero: no eyebrow or kicker sits above any heading.

## Layout

- **Containers:** `.wrap` max-width 1240px; `.wrap-narrow` max-width 920px (term pages, 404). Side padding 20px, dropping to 16px under 768px.
- **Header:** 56px tall (`--header-h`), hairline bottom border, wordmark left, nav right.
- **Hero:** two columns `minmax(0, 1.05fr) minmax(0, 1fr)`, gap 40px, padding 44px top and 36px bottom. Collapses to one column at `max-width: 960px` with a 26px gap and 28px top padding.
- **Sticky filter bar:** `position: sticky; top: 0`, translucent canvas with `saturate(1.4) blur(10px)`, hairlines top and bottom, inner padding 10px vertical and 8px gap. Row 1: search box (flex) plus voice trigger. Row 2: domain pills, wrapping into balanced rows on desktop and becoming one horizontally scrollable, snap-aligned strip under 768px.
- **Card grid:** `repeat(auto-fill, minmax(min(100%, 340px), 1fr))`, 14px gap, so 3 columns at 1440px, 2 on tablet, 1 at 390px. First page renders 36 cards, then "Show more terms" adds 36 at a time.
- **Breakpoints in use:** 960px (hero stacks), 767px (mobile layout, 44px touch targets, nav links hidden), 480px (steps stack vertically), 400px (SKILL.md nav link hidden). Review sizes: 1440×900 desktop and 390×844 mobile, light and dark.
- **Vertical rhythm:** domain groups start 30px below the previous block with a 14px gap under the heading; `main` ends with 120px bottom padding to clear the saved-terms tray; footer padding 26px top, 110px bottom.
- **Spacing scale in use:** 4, 6, 8, 10, 12, 14, 16, 20, 24px.

## Elevation & Depth

Mostly flat, with tonal layering (paper, card, well) and hairline borders. Shadows are small and functional.

**Shadow Vocabulary**
- `--lift`: `0 1px 2px rgba(22, 22, 24, 0.04)` (dark `0 1px 2px rgba(0, 0, 0, 0.3)`). Resting lift on cards, search box, voice trigger, connect card, tab indicator.
- `--lift-2`: `0 8px 28px rgba(22, 22, 24, 0.1), 0 1px 2px rgba(22, 22, 24, 0.06)` (dark `0 10px 30px rgba(0, 0, 0, 0.5)`). Card hover, and floating layers: command palette, voice popover, sheets.
- Instrument well inset: `inset 0 1px 3px rgba(22, 22, 24, 0.07), inset 0 0 0 1px rgba(255, 255, 255, 0.35)` (dark `inset 0 1px 4px rgba(0, 0, 0, 0.6)`). Demo stages only.

**The Single-Elevation Rule.** A surface gets a hairline border plus at most one shadow level. Resting cards use border + `--lift`; hover and overlays use `--lift-2`. Never pair a heavy border with a wide soft shadow, and never stack shadows to make a card "pop".

In dark mode, depth comes mainly from tone (`#0c0c0e` well, `#111113` canvas, `#18181b` card) with borders at `#27272a`; shadows only separate floating layers from the page.

## Shapes

- **Radii:** cards, connect card, palette 14px (`--radius`); small controls 9px (`--radius-sm`: icon buttons, card CTA, command boxes); buttons, tabs, inputs in demos 10px; search box and voice trigger 11px; sheets and large surfaces 18px; code chips 5px; kbd 6px; nav links 8px.
- **Pills (999px):** only interactive filter controls: domain filter pills and the Saved pill. Never a static colored badge.
- **Dots:** `.dot` is an 8px square with 2px radius filled with the domain accent; the card domain label uses a 6px circle at 0.9 opacity.
- **Separators:** 1px solid hairlines between sections; the card footer uses a 1px dashed hairline; the prompt steps use 14×1px hairline rules between items.
- **No one-sided accent bars.** No `border-left` stripes or `::before` edge bands on cards, captions, callouts, or quotes. (Structural panel edges, such as the studio sheet's `border-left` hairline, are panel boundaries, not accents.)

## Components

Motion tokens (documented here because frontmatter cannot hold them): `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`, `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)`, `--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1)`. UI transitions stay under 300ms. Press feedback is `scale(0.97)` over 160ms on `.press`. Hover styles live inside `@media (hover: hover) and (pointer: fine)`. Keyboard-initiated overlays (⌘K palette, Enter-opened studio, keyboard-opened voice menu) open and close in 0ms via `data-instant`. `prefers-reduced-motion: reduce` drops movement and keeps 150ms opacity and color cues. Never `transition: all`, never `ease-in` on UI, never entrances from `scale(0)`. Focus is `:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px }`.

shadcn/ui is not installed (the app is React 19 with hand-written CSS), so the mapping below is behavioral: if Tinker adopts primitives later, match these behaviors rather than restyling.

### Navigation & Brand Chrome
- **Wordmark:** grid mark plus "BuilderLexicon", 800 weight, 17px (16px under 768px), `-0.03em`, 9px gap, min-height 44px.
- **Nav:** "Lexicon" and "MCP & API" (hidden under 768px), "SKILL.md" in mono (hidden under 400px), and the theme toggle (36px icon button, 44px on mobile). Nothing else: no author pill, no byline, no outbound links in the header.
- **Optional:** a "Suggest a term" nav link in the same `.nav-link` style, placed after "MCP & API". No badge, no icon, no accent color.
- **States:** nav hover (fine pointer) fills `--well` and moves text to `--ink`; press `scale(0.97)`; focus ring as global.

### Hero & Evergreen Prompt/Connect Strip
- **Hero copy:** H1, then subhead, then the agent setup (`.hero-agent`: 16.5px H2, one Claude Code command row, a no-key line and a button that opens the Connect agent tab), then the domain list (`.hero-domains`: dot + short name links, 13px `--ink-2`, wrap, 8px/14px gaps). No eyebrow above the H1, and no counts in the domain list.
- **Connect card:** 8px padding card holding a three-tab track ("Find terms" / "Copy prompt" / "Connect agent") on `--well` with a sliding indicator (180ms `--ease-out`).
- **Prompt steps:** "Heart terms", "Copy prompt", "Paste into your agent" as an ordered list, 12.5px, 500, `--ink-2`, separated by 14×1px hairlines; stacks vertically under 480px with no separators. No numerals.
- **Prompt preview:** mono 12px on `--well`, max-height 190px, scrollable. Copy button reads "Copy for your agent" and may append the visitor's own saved count, e.g. "(3)", because that is user state. Foot note: "No API key · No sign-up".
- **Connect agent tab:** command rows for Claude Code, Cursor, Codex, and generic Streamable HTTP, each with a copy button; links to `/SKILL.md`, `/api/terms.json`, `/cli/…`; note "6 tools · 2 prompts · read-only · no key" (fixed tool and prompt counts, not a term count).

### Search & Filter Bar
- **Search box** (≈ shadcn Command input): 46px tall, 11px radius, card fill, hairline, `--lift`. Placeholder "Filter terms, aliases, symptoms…". The ⌘K hint sits at the right on desktop; while typing it is replaced by the live match count in mono tabular figures, which is allowed because it is a live result. Under 768px the ⌘K hint is hidden.
- **Focus:** `:focus-within` sets border `--ink-2` plus `outline: 2px solid var(--ink); outline-offset: 2px`; the inner input drops its own outline.
- **⌘K palette** (≈ shadcn Command + Dialog): 640px max width, 14px radius, `--lift-2`, opens with no animation because it is keyboard-initiated.
- **Domain filter pills:** 36px (44px on mobile), 999px, card fill, hairline, 600 13px `--ink-2`, dot + short name, no counts. Pressed: ink fill, canvas text, dot outlined 1.5px in canvas. Hover (fine pointer, unpressed): border `--ink-3`, text `--ink`.
- **Saved pill:** heart icon + "Saved (n)", where n is the visitor's own saved count (user state, allowed).
- **Voice filter** (≈ shadcn Popover on desktop, Drawer/Sheet on mobile): trigger 46px, 11px radius, reads "All voices" with no count when unfiltered, or "Voice: <name>" plus that voice's live result count when active. Popover scales from its trigger corner (`--transform-origin: top left` or `top right`); keyboard open/close is instant. Mobile sheet has a drag handle and a "Filter by voice" title.
- **Result bar:** shows "N terms" only after the visitor narrows the list (search, voice, or Saved). The unfiltered catalog and domain totals are not shown. "Reset filters" appears when two or more filters are active.
- **Pagination line:** under the grid, "Showing N" with the number of cards currently rendered, plus "Show more terms (+n)". It never quotes the catalog total (see the copy spec).

### Term Card
- **Anatomy (top to bottom):** top row with domain label left and heart button right; headword title; mono slug; short description; mono voice credit; dashed-hairline footer with demo-archetype badge left and the archetype-mapped card CTA right.
- **Surface:** card fill, 1px `--border`, 14px radius, `--lift`, padding `16px 16px 14px`. No `::before` stripe.
- **Domain label (`.domain-pill`):** 6px round dot + short name, 12px, 600, `--ink-2`, no background, no radius, padding `3px 0`.
- **Title:** 18.5px, 1.2, balanced wrap. **Description:** 14px `--ink-2`, `margin: 8px 0 14px`, pretty wrap. **Voice credit (`.card-voice`):** 11px mono, `--ink-2` (moved from `--ink-3` for AA).
- **Card CTA (`.card-cta`, replaces the old generic label):** ink fill, canvas text, 36px tall (44px on mobile), 9px radius, 600 13px, `padding: 0 10px 0 12px`, label plus a 12px inline SVG chevron in a reserved slot. The label is verb-first, 2–3 words, and names what the visitor will actually operate in that term's demo. It is chosen from the term's `demoConfig.archetype`, for example "Tune the curve" for the curve slider or "Step the loop" for the agent loop tracer. The full mapping and the `getCardCtaLabel()` contract are in `src/components/demos/cardCta.ts`. Fallback when a term has no demo or an unknown archetype: "Open entry".
- **Card CTA affordance:** the chevron is an SVG (Lucide `chevron-right` path), never a Unicode `→` character. At rest it sits at 0.6 opacity. On card hover, CTA hover, or CTA focus (fine pointer) it moves to full opacity and `translateX(2px)` over 160ms `--ease-out`. The slot is always reserved, so hover never changes the button's width.
- **States:** hover (fine pointer) lifts `translateY(-2px)`, border `--border-strong`, shadow `--lift-2`, over 200ms `--ease-out`; title link underlines on hover; press on the card CTA and heart `scale(0.97)` over 160ms `--ease-out`; heart pressed turns `#d03b52` with icon `scale(1.08)`; the card CTA shows the global `:focus-visible` ring (2px `--accent`, 2px offset). Reduced motion removes the lift, the press scale, and the chevron shift, and keeps the opacity change.

### Interactive Demo Studio & `.demo-caption`
- **Studio:** right slide-over on desktop (`min(580px, 100vw)`, hairline left edge as panel boundary), bottom sheet on mobile (max-width 760px, 18px top radii, `--lift-2`), drawer easing `--ease-drawer`. Opens instantly when triggered from the keyboard.
- **Demo stage:** the archetype's recessed instrument well holds the interactive demo; controls meet 44px targets on mobile.
- **`.demo-caption`:** 13.5px, 1.55, `--ink-2`, `padding: 0`, pretty wrap, `strong` in `--ink`. No `border-left`.
- **Studio label:** `<demo label>` in mono small beside the live dot (no prefix). It is an in-panel label, not an eyebrow above a page heading.

### Community Submission Entry Point
- **Placement:** a quiet text link "Suggest a term" in the footer links row, optionally in the header nav, and inside the empty search result message.
- **Style:** same as surrounding links (footer: mono 11.5px; inline: underlined with 3px offset). No banner, no badge, no promotional panel, no popup.
- **Copy:** "Suggest a term". It opens the project's public contribution channel (GitHub issue form) once that URL exists; until then the link is not rendered.

### Term Page End & Footer
- **Term page end:** nothing follows the entry. A standalone `/terms/:slug` page ends on the entry itself (related terms are the last section of `TermDetail`), then the footer. Nothing replaces the removed consulting block.
- **Footer:** top hairline, 13px `--ink-2`. Credit: exactly "Built by Dave", where "Dave" links to `https://davekim.dev` (homepage only). No pitch sentence, no work-page link, no booking link, no arrow. Machine links row in mono 11.5px: `SKILL.md`, `/api/terms.json`, `/api/domains.json`, `/cli/…`, "MCP: https://builderlexicon.com/mcp", and optionally "Suggest a term".

## Do's and Don'ts

### Do:
- **Do** keep the incumbent warm paper (`#f7f5f0`), white cards, ink (`#161618`), Plus Jakarta Sans, and JetBrains Mono exactly as tokenized above.
- **Do** identify domains with one dot plus a plain `--ink-2` label (8px rounded-square dot in lists and filters, 6px circle on cards).
- **Do** use `--ink` or `--ink-2` for any text that carries meaning; card voice credits use `--ink-2` so they clear 4.5:1.
- **Do** show counts only for live search or filter results and the visitor's own saved terms ("Saved (n)", "Copy for your agent (n)", typed-query match count, narrowed result bar).
- **Do** keep CTA labels verb-first and plain: the archetype-mapped card CTA labels ("Tune the curve", "Trace the DAG", and so on), "Back to BuilderLexicon", "Show more terms".
- **Do** keep press feedback at `scale(0.97)` over 160ms `--ease-out`, gate hovers behind `(hover: hover) and (pointer: fine)`, and open keyboard-initiated overlays in 0ms.
- **Do** keep one elevation per surface: hairline + `--lift` at rest, `--lift-2` on hover and floating layers.
- **Do** give pills only to interactive controls (filter pills, Saved) and keep 44px touch targets under 768px.
- **Do** use `text-wrap: balance` on titles and `text-wrap: pretty` on descriptions and captions, and `tabular-nums` on every number.
- **Do** credit the author on the page only in the footer, as "Built by Dave" linking to `https://davekim.dev`. Metadata (`meta author`, JSON-LD creator) keeps the public name "Dave Kim".

### Don't:
- **Don't** add decorative arrows to CTAs or links (`→`, `←`, `↗`).
- **Don't** add left-edge stripes: no `.term-card::before` band, no `.demo-caption` `border-left`, no colored quote bars.
- **Don't** render static tinted badges; `.domain-pill` has no background, no radius, and no accent-colored text.
- **Don't** place eyebrows or kickers above headings, including middle-dot lists such as "DATA & AI LEXICON · … · FREE MCP" or "DOMAIN · … · LIVE DEMOS".
- **Don't** hardcode catalog or domain totals in static UI, hero, meta, OG, badges, filter pills, the unfiltered voice trigger, or the default pagination line.
- **Don't** use `01/02/03` step numerals or uniform shadowed card grids.
- **Don't** drift into the cream + terracotta + italic serif template, and don't introduce a new palette, typeface, or layout for the rebrand.
- **Don't** use `transition: all`, `ease-in` on UI, or entrances from `scale(0)`.
- **Don't** add consulting pitches, lead-gen blocks, booking links, or work-page links anywhere on BuilderLexicon.
- **Don't** use popups, interstitials, or promotional banners for community submissions.
- **Don't** put a byline in the header; elsewhere keep the public name "Dave Kim", and don't mention client names, internal schemas, pricing, or invented metrics anywhere.
