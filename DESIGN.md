---
name: Albuquerque Rosa
description: Uma folha de papel de aquarela. The whole page is one sheet of cold-press paper; works sit on it as paint and the pointer is a wet brush.
colors:
  papel: "#F7F6F2"
  texto: "#232C47"
  texto-suave: "#343D5B"
  texto-dica: "#4C546F"
  carmim: "#AA2C54"
  carmim-fundo: "#8E1F42"
  selecao: "#E3B9C8"
  mar: "#1C7080"
  cobalto: "#284696"
  ocre: "#C98A1E"
  verde-seiva: "#5F7F3A"
  branco: "#FFFFFF"
typography:
  display:
    fontFamily: "Ysabeau, Gill Sans, Optima, sans-serif"
    fontSize: "clamp(3.4rem, 7.6vw, 6rem)"
    fontWeight: 200
    lineHeight: 0.95
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Ysabeau, Gill Sans, Optima, sans-serif"
    fontSize: "clamp(2.5rem, 5vw, 4.25rem)"
    fontWeight: 300
    lineHeight: 1.02
    letterSpacing: "-0.015em"
  title:
    fontFamily: "Ysabeau, Gill Sans, Optima, sans-serif"
    fontSize: "clamp(1.7rem, 2.6vw, 2.3rem)"
    fontWeight: 400
    lineHeight: 1.02
  action:
    fontFamily: "Ysabeau, Gill Sans, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.2
  body:
    fontFamily: "Ysabeau, Gill Sans, Optima, sans-serif"
    fontSize: "1.1875rem"
    fontWeight: 400
    lineHeight: 1.5
  caption:
    fontFamily: "Ysabeau, Gill Sans, Optima, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.35
---

# Design System: Albuquerque Rosa

## Overview

The page is one continuous sheet of cold-press watercolour paper. There are no panels, cards, borders or shadows. Everything coloured is a wash of pigment, and everything else is ink on paper. The previous world (azulejo tile panel) is archived in `versoes/azulejos-2026-12/`.

## Colors

- **Papel** is a nearly neutral white with a lit grain (`img/papel.webp`, 640px seamless tile). It is never replaced by a flat colour.
- **Texto / Texto-suave** are indigo inks. Both were measured at 4.5:1 (median) over the heaviest paint a visitor can lay down.
- **Carmim** is for actions: the wash button, link underlines, focus ring, errors.
- **Mar, Cobalto, Carmim, Ocre, Verde-seiva** are the five pigments in the tray. Cobalto in three dilutions marks the price ladder.

**The Density Rule.** Paint never hides text. `uTeto` in `aquarela.js` caps pigment density at 0.46; raising it breaks text contrast.

## Typography

One family, Ysabeau, self-hosted and variable. Lightness comes from weight (200 display, 300 headings), not from small sizes. Italic is reserved for asides about the prototype and the paper itself.

## Layout

12-column grid with wide side margins (`--pad`); the left margin holds the pigment tray above 1100px. Works are placed at different sizes and offsets, never as an even grid. The price ladder shows the same work growing from print to original, aligned at the base.

## Elevation & Depth

None. Depth comes from paper grain, glazing (paint seen through transparent works) and pigment pooling at edges.

## Shapes

Edges are irregular, the way a wash dries. No CSS radius on content.

## Components

- **Sheet (signature):** `canvas.folha`, WebGL2. Hover lays a thin wash that fades; click or drag leaves paint; a tap paints on touch while dragging still scrolls. Passing over a work loads its local colour unless a pigment was chosen; clicking a work always does. Reduced motion: no hover paint, clicks land dry. Without WebGL2 the tray and invitation stay hidden.
- **Pigment tray:** five 44px buttons plus "Lavar o papel".
- **Vignette works:** ground removed, transparent paint on the page's paper. **Full-sheet works:** opaque with a painted edge. Both come from `ferramentas/preparar_imagens.py`.
- **Wash button:** carmine wash image, white text; hover fades in a second coat.
- **Input:** one ink line, no box.
- **Links:** ink text, carmine underline.

## Do's and Don'ts

**Do:** put works straight on the paper; caption every work; regenerate images with the script when Juliana's scans arrive.

**Don't:** add cards, shadows, flat colour blocks or CSS gradients as fake washes; load images into the canvas at runtime (it breaks under `file://`, which is why colours and grain live in `js/tintas.js`); ship the placeholder works as if they were Juliana's.
