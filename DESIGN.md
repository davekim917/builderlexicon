---
name: BuilderLexicon
description: A quiet reference: small drawings to browse by, and demos that play. Ink on a cool ground, dark by default; red and green mean wrong and fixed, and appear nowhere else.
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

Browsing and explaining are separate jobs.

- **Browse with small drawings** (`src/lib/tiles.ts` for topics, `src/data/tiles/` for terms). One idea each, drawn on a 96 by 96 grid, with no words or colour inside. The homepage has one per topic, a topic page one per term. Every term has one; a test refuses a term without it. A page gets only the drawings it shows. Reference: Easing Graphs.
- **Explain with a demo you can play** (`src/components/demos/scenes/`). A scene is made for its term and told as a short story: how it normally goes, what changes, what goes wrong, what fixes it. In Cache Stampede every dot is one person's request, few enough to follow. Terms without a scene use the shared layouts. Reference: samwho.dev.

A term's page runs: one line, the demo, the full meaning, what to do.

## Drawings

- Ink for the point being made, grey for what surrounds it, dashes for what is missing or expected.
- Two weights only: a 2 unit line and a 7 unit bar. Round corners and ends.
- It has to say something about its own term. If it would suit the term next to it as well, redraw it.

## Scenes

`Story.tsx` plays them: numbered steps, one or two sentences on what is happening, the drawing, then play and scrub.

- **Someone who has never heard the word should be able to say what it means after watching once.** Start with things going right, so there is something to compare the trouble with. Say the name on screen at the moment it happens.
- Check that before shipping: hide the name, show stills to readers who have not seen the page, and ask them for the problem, the cause and the fix. If one is missing or wrong, change the scene.
- Three things on stage at most, each with its name and what it does. One count for each side of the story.
- Use numbers small enough to see. Forty-eight dots explain a stampede better than 5,000.
- Boxes, names, counts and things in flight come from `kit.tsx`, so every scene reads the same way.
- `src/app/leads.ts` lists the scenes good enough to open the homepage. They take turns, one a day, changing at midnight UTC.
- Position is a function of the clock alone, so a scene can be played, scrubbed or shown as a still.
- It plays once when it comes into view. With reduced motion on, nothing plays and each step opens on how it ends.

## Rules

- **Colour means something.** Red is the state that goes wrong, green is the one that holds. Amber is a warning inside a demo. Nothing in the chrome is coloured, topics included.
- **Dark first.** The pages open dark, because the drawings read best there. Light is one click away and is remembered. Light is a cool grey ground with a near-white page, never cream.
- **Three surfaces.** Ground (header, topics, footer), paper (the page), plate (anything live: drawings, demos, the lookup answer). No shadows except on things that float.
- **One typeface.** Special Gothic, condensed inside drawings and table heads. Iosevka is for code only, never as a "technical" accent. Both are served from this site.
- **Nothing under 14px** outside a drawing.
- **State is a shape as well as a colour.** Selected options invert or gain a filled dot.

## Phone

- The search row stays at the top; the row with the name scrolls away.
- A topic shows one term a row, the drawing beside its name.
- Live panels run edge to edge.
- Charts measure their own width (`useChartWidth`) and draw at real pixels, so labels keep their size. A pipeline turns to run top to bottom, and bars turn on their side, when the labels would not fit.
- Tables wrap at underscores first. One still too wide scrolls, with a shadow on the side that has more.

## Words

Plain and specific. No labels above headings, no dashes as a tic (`src/lib/prose.ts`), no claims about results. Under each drawing is something a person says when they hit the problem (`src/data/cardPhrases.ts`). No thin arrows in the wording or on buttons.
