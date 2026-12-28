# Design notes

## Shipped look (Well Said)

Watercolor meadow scene (inline SVG with `feTurbulence`/`feDisplacementMap` for soft edges and a paper-grain filter), fixed behind the page. Cream cards with uneven radii. Caveat for titles, Nunito for body. Palette in `src/style.css` `:root`. Original artwork; inspired by soft pastoral animation, with no characters, scenes or names from any studio.

## Explorations (design/canvas/, Claude Design format)

| File | Direction |
|---|---|
| `Main.dc.html` | A · Focus studio: big question, ring timer, live transcript with first sentence highlighted |
| `Guided.dc.html` | B · Guided coach: stepper (Pick → Pause → Speak → Review → Rehearse); review maps the answer onto P/R/O cards |
| `Scorecard.dc.html` | C · Scorecard: dark progress report, time to first point, filler trend, streak (sample data) |
| `Meadow.dc.html` | D · Watercolor meadow: the style that shipped |
| `Fonts.dc.html` | Six font pairings; owner chose #2 Caveat + Nunito |

Layout direction is still open (`DECISIONS.md` D13). Screenshots in `design/screenshots/`. Live canvas (owner-only): https://claude.ai/artifact/YbsTX4DtErQfMCN8Wf4Wx3

The `.dc.html` files need the Claude Design runtime (`support.js`) to render; treat them as reference markup outside it.
