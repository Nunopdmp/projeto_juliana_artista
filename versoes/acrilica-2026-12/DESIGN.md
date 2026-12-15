---
name: Albuquerque Rosa (protótipo em acrílica)
description: Um caderno de física com tinta por cima. The page is a 5 mm graph-paper notebook with pencil physics and technical dimension lines; opaque acrylic is laid with a knife on top of the math, only where a hand would put it.
colors:
  papel: "#F3F4F1"
  grade: "#8FA9CC"
  lapis: "#4A4F57"
  gesso: "#EAECEC"
  texto: "#1E2630"
  texto-suave: "#3A4350"
  placeholder: "#4E5664"
  magenta: "#A8165A"
  magenta-fundo: "#7E0E43"
  ftalo: "#1B4A86"
  ftalo-fundo: "#14335F"
  amarelo: "#F0A81A"
  verde-ftalo: "#11695A"
  siena: "#9A4220"
  branco-titanio: "#F4F3EF"
  no-azul: "#FFFFFF"
  no-azul-suave: "#E2EAF4"
  selecao: "#F6D27E"
typography:
  display:
    fontFamily: "Alegreya Sans, Gill Sans, Trebuchet MS, sans-serif"
    fontSize: "clamp(3.4rem, 7.6vw, 6rem)"
    fontWeight: 800
    lineHeight: 0.9
    letterSpacing: "-0.02em"
  display-phone:
    fontFamily: "Alegreya Sans, Gill Sans, Trebuchet MS, sans-serif"
    fontSize: "clamp(3rem, 15.4vw, 5rem)"
    fontWeight: 800
    lineHeight: 0.9
  headline:
    fontFamily: "Alegreya Sans, Gill Sans, Trebuchet MS, sans-serif"
    fontSize: "clamp(2.5rem, 5vw, 4.25rem)"
    fontWeight: 800
    lineHeight: 0.98
    letterSpacing: "-0.012em"
  headline-small:
    fontFamily: "Alegreya Sans, Gill Sans, Trebuchet MS, sans-serif"
    fontSize: "clamp(2.2rem, 4vw, 3.4rem)"
    fontWeight: 800
    lineHeight: 0.98
  title:
    fontFamily: "Alegreya Sans, Gill Sans, Trebuchet MS, sans-serif"
    fontSize: "clamp(1.75rem, 2.6vw, 2.35rem)"
    fontWeight: 800
    lineHeight: 0.98
  lead:
    fontFamily: "Alegreya Sans, Gill Sans, Trebuchet MS, sans-serif"
    fontSize: "1.35rem"
    fontWeight: 400
    lineHeight: 1.38
  action:
    fontFamily: "Alegreya Sans, Gill Sans, sans-serif"
    fontSize: "1.3rem"
    fontWeight: 800
    lineHeight: 1.2
  body:
    fontFamily: "Alegreya Sans, Gill Sans, Trebuchet MS, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 400
    lineHeight: 1.45
  body-phone:
    fontFamily: "Alegreya Sans, Gill Sans, Trebuchet MS, sans-serif"
    fontSize: "1.1875rem"
    fontWeight: 400
    lineHeight: 1.45
  caption:
    fontFamily: "Alegreya Sans, Gill Sans, Trebuchet MS, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.32
  aside:
    fontFamily: "Alegreya Sans, Gill Sans, Trebuchet MS, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.4
  lapis:
    fontFamily: "Kalam, Segoe Print, Bradley Hand, cursive"
    fontSize: "1.15rem"
    fontWeight: 400
    lineHeight: 1.15
  cota:
    fontFamily: "Kalam, Segoe Print, Bradley Hand, cursive"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1
---

# Design System: Albuquerque Rosa, protótipo em acrílica

An alternative prototype of the home page, to compare with the watercolour site in `site/`. That site and the root `DESIGN.md` are unchanged.

The world comes from the artist herself, used only as inspiration and never written on the page: years of exact sciences, now Engineering Physics, and an art she taught herself by seeing and assimilating.

## Overview

The page is one notebook page of 5 mm graph paper. A physicist's pencil works on it: short notes in plain school notation, small sketches, and technical-drawing dimension lines giving every work its real size. Opaque acrylic lands on top of the math, laid with a palette knife, but only where a hand would put it: the shop's phthalo field, the magenta action stroke, the yellow price-ladder layers and the colour-test card. Paint is never wallpaper. There are no cards, borders, CSS gradients or fake washes.

## Colors

- **Papel** is a cool white notebook page, and **Grade** is its printed blue-grey 5 mm grid (`img/caderno.webp`, an 800 px tile shown at 400 px). The grid stays faint (36% ink) so text reads over it.
- **Lápis** (#4A4F57) is graphite. It is used only for the pencil notes, the dimension lines and the card label, never for body copy.
- **Texto / Texto-suave** are Payne's grey inks.
- **Magenta** is for actions: the knife-stroke button, link underlines, the focus ring and the active scrape tool. **Magenta-fundo** is for error text.
- **Ftalo** is the page's one committed colour region: the shop sits on a knife-laid phthalo field. On desktop the field is `campo-loja.webp` (2880×2000, 2×). On phones it is `campo-loja-alto.webp`, generated at the section's own aspect ratio and shown with `cover`. Text on it is white, and its secondary text is `no-azul-suave`. Its focus ring is yellow.
- **Gesso** is only the canvas board of the colour-test card.
- **Tubes:** phthalo blue, magenta, cadmium yellow, phthalo green, burnt sienna and titanium white. They are provisional until Juliana's real tube colours are photographed.

**The Paint-in-Place Rule.** Paint exists only where a hand would put it: the shop field, the action stroke, the ladder layers and the test card. The visitor paints only on the test card. Text never sits on paint, except white text on the phthalo field, which is checked at 5.7:1 or better against the field's 99th-percentile luminance.

## Typography

- **Alegreya Sans**, self-hosted at 400, 500 and 800 plus an italic 400. Its weight is the knife's weight: 800 for the name, headings, prices and actions, 400 for text. Italic is kept for the asides about the prototype.
- **Kalam 400** is the pencil, and is used for nothing else. It has no Greek glyphs, so the notes use Latin school notation (T = 1/f, i = r, E = d · V · g). It stands in for Juliana's own handwriting until a scan exists.

## Layout

The page keeps the 12-column grid and side margins (`--pad`) of the watercolour site. In the hero, the painting spans the three rows on the right. The left column holds the name, the intro, the actions, and then the colour-test card with its tray. Works are placed at different sizes and offsets, never as an even grid. Every work carries a width dimension line under it and a height dimension line on its right side. On phones, the full-bleed works drop the vertical line and show "width × height" on the horizontal one. The price ladder shows the same work growing from print to original, aligned at the base.

## Elevation & Depth

Depth comes from painted relief: light from the upper left on knife ridges and lips, and the knife-cut edges of the works. The colour-test card is the only object pinned on the page. It carries one soft, offset shadow and a slight rotation, like a board clipped into a notebook.

## Shapes

Paint edges are knife edges: nearly straight sides, torn starts and a raised lip at the end. Pencil marks are lines. Content has no CSS radius; the colour chip in the card label is the only exception.

## Components

- **Colour-test card (signature):** `canvas.prova__tela`, WebGL2 at device resolution, on a gesso canvas board. Drag (mouse) or finger (touch) lays opaque paint with lit relief. The load fades with distance, so the stroke ends dry. A click lays a dab. Raspar thins the top layer to show the one under it, and Limpar sweeps the card clean. Three opening strokes are laid on load; with reduced motion they land at once. Without WebGL2 the board stays and the tray hides.
- **Seeing and assimilating:** clicking or tapping a work loads the knife with the colour under the pointer. The card's label says so ("clique/toque numa obra para pegar a cor dela"), and a chip beside it shows the colour on the blade.
- **Knife cursor:** an authored SVG palette knife next to the pointer, shown over the card and over the works. Its paint is the loaded colour, and it fades as the load runs out.
- **Tray:** six raster knife dabs (`img/pingo-<hex>.webp`), plus Raspar (a toggle with `aria-pressed`) and Limpar, all on one row on phones.
- **Pencil note (`.nota`):** Kalam with graphite colour, `aria-hidden`, slightly rotated, placed beside a work. It may carry a small SVG sketch drawn in 1.1–1.4 px strokes. Its physics must be correct.
- **Dimension line (`.cota`):** extension ticks and a dimension line drawn with CSS borders in graphite, with the measurement in Kalam on a paper-coloured gap. The figure caption repeats the size as text for screen readers.
- **Works:** opaque, each ending in a knife-cut painted edge.
- **Button:** a raster magenta knife stroke with white text. On hover a second coat sweeps in from the left using `clip-path`.
- **Ladder layer:** a yellow knife stroke that grows in both length and body: 1.2, 1.9 and 2.8rem tall, from a dry scrape (print) to thick impasto (original). It reveals itself fully on hover or focus.
- **Input:** one ink line, no box. **Links:** ink text with a magenta underline.

## Do's and Don'ts

**Do:**
- Regenerate rasters with `python ferramentas/preparar_acrilica.py referencias/placeholders/acrilica versoes/acrilica-2026-12 [caderno tela campo botao degrau pingo obras]`. With no list, everything is regenerated; the shop fields take several minutes.
- Swap in Juliana's canvases, her real sizes, her tube colours and a scan of her handwriting.
- Keep every pencil formula physically correct.

**Don't:**
- Write the artist's biography on the page.
- Let the visitor paint outside the test card.
- Fake paint with CSS gradients, shadows or SVG highlights.
- Load images into the WebGL canvas at runtime; it breaks under `file://`, which is why the weave relief and colour grids live in `js/tintas-acrilica.js`.
- Use Greek letters in Kalam.
- Present the placeholder works or the handwriting font as Juliana's.
