---
name: BuilderLexicon
description: A quiet reference where the drawings carry the page. Ink on a cool ground, dark by default; red and green mean wrong and fixed, and appear nowhere else.
colors:
  ground-dark: "#121416"
  paper-dark: "#181b1d"
  plate-dark: "#212528"
  lift-dark: "#2b3034"
  ink-dark: "#eef0f1"
  text-dark: "#c5cacd"
  mute-dark: "#9ca3a8"
  bad-dark: "#e0614f"
  ok-dark: "#3fa877"
  ground: "#e6eaec"
  paper: "#fbfcfc"
  plate: "#eff2f3"
  lift: "#dfe4e7"
  ink: "#15191b"
  text: "#3c4347"
  mute: "#5c646a"
  bad: "#c9402f"
  ok: "#22835a"
typography:
  display: { fontFamily: "Special Gothic", fontSize: "34px", fontWeight: 600, lineHeight: 1.15 }
  heading: { fontFamily: "Special Gothic", fontSize: "22px", fontWeight: 600, lineHeight: 1.25 }
  title: { fontFamily: "Special Gothic", fontSize: "18px", fontWeight: 600, lineHeight: 1.3 }
  body: { fontFamily: "Special Gothic", fontSize: "16px", fontWeight: 400, lineHeight: 1.5 }
  small: { fontFamily: "Special Gothic", fontSize: "14px", fontWeight: 400, lineHeight: 1.45 }
  code: { fontFamily: "Iosevka", fontSize: "15px", fontWeight: 400, lineHeight: 1.5 }
rounded:
  control: "5px"
  plate: "8px"
---

# BuilderLexicon design

`src/app/styles.css` is the source of truth for values. This page says why they are what they are.

## The idea

Every term has a live demo, so every term can have a drawing made from that demo's own data (`src/lib/figures.ts`). The page around the drawings stays quiet so they can be read. Three earlier directions were turned down for being too loud for a reference people come back to.

## Rules

- **Colour means something.** Red is the state that goes wrong, green is the one that holds. Amber is a warning inside a demo. Nothing in the chrome is coloured, topics included.
- **Dark first.** The pages open dark, because the drawings read best there. Light is one click away and is remembered. Light is a cool grey ground with a near-white page, never cream.
- **Three surfaces.** Ground (header, topics, footer), paper (the page), plate (anything live: drawings, demos, the lookup answer). No shadows except on things that float.
- **One typeface.** Special Gothic, condensed inside drawings and table heads. Iosevka is for code only, never as a "technical" accent. Both are served from this site.
- **Nothing under 14px** outside a drawing.
- **State is a shape as well as a colour.** Selected options invert or gain a filled dot.

## Phone

- The search row stays at the top; the row with the name scrolls away.
- Live panels run edge to edge.
- Charts measure their own width (`useChartWidth`) and draw at real pixels, so labels keep their size. A pipeline turns to run top to bottom, and bars turn on their side, when the labels would not fit.
- Tables wrap at underscores first. One still too wide scrolls, with a shadow on the side that has more.

## Words

Plain and specific. No labels above headings, no dashes as a tic (`src/lib/prose.ts`), no claims about results. Each card quotes something a person says when they hit the problem (`src/data/cardPhrases.ts`).
