---
name: Albuquerque Rosa
description: Painel de azulejos. Juliana Rosa's drawings and watercolours laid as a wall of square glazed tiles.
colors:
  cobalto: "#1E3FA6"
  cobalto-fundo: "#18338A"
  cobalto-claro: "#CAD5F6"
  vermelhao: "#E0552A"
  vermelhao-escuro: "#C2431B"
  vermelhao-fundo: "#A8381A"
  mar: "#2C8F98"
  mar-escuro: "#1C6870"
  mar-fundo: "#155259"
  rejunte: "#F9FBFC"
  esmalte: "#E7ECEF"
  esmalte-fundo: "#D7DFE5"
  anil: "#16204F"
  anil-suave: "#3E4A7C"
  branco: "#FFFFFF"
typography:
  display:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "min(11.5cqi, 6rem)"
    fontWeight: 800
    lineHeight: 0.92
    letterSpacing: "-0.03em"
    fontVariation: "'wdth' 125"
  headline:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "clamp(1.5rem, 7cqi, 2.8rem)"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.02em"
    fontVariation: "'wdth' 125"
  title:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "clamp(1.2rem, 8cqi, 2rem)"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.02em"
    fontVariation: "'wdth' 125"
  action:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "clamp(1.5rem, 9cqi, 2.6rem)"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.02em"
    fontVariation: "'wdth' 125"
  lead:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "clamp(1rem, 4.6cqi, 1.3rem)"
    fontWeight: 400
    lineHeight: 1.4
    fontVariation: "'wdth' 100"
  body:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
    fontVariation: "'wdth' 100"
  label:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "0.9rem"
    fontWeight: 500
    lineHeight: 1.5
    fontVariation: "'wdth' 100"
  caption:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "0.78rem"
    fontWeight: 400
    lineHeight: 1.3
    fontVariation: "'wdth' 100"
rounded:
  tile: "2px"
spacing:
  grout: "6px"
  grout-mobile: "5px"
  pad: "clamp(12px, 2vw, 28px)"
  tile-inset: "clamp(0.85rem, 6cqi, 1.6rem)"
  nav-height: "3rem"
  section-gap: "clamp(3.5rem, 9vw, 7.5rem)"
components:
  tile-glaze:
    backgroundColor: "{colors.esmalte}"
    textColor: "{colors.anil}"
    rounded: "{rounded.tile}"
    padding: "{spacing.tile-inset}"
  tile-glaze-hover:
    backgroundColor: "{colors.esmalte-fundo}"
  tile-cobalt:
    backgroundColor: "{colors.cobalto}"
    textColor: "{colors.branco}"
    rounded: "{rounded.tile}"
    padding: "{spacing.tile-inset}"
  tile-cobalt-hover:
    backgroundColor: "{colors.cobalto-fundo}"
  tile-sea:
    backgroundColor: "{colors.mar-escuro}"
    textColor: "{colors.branco}"
    rounded: "{rounded.tile}"
    padding: "{spacing.tile-inset}"
  tile-sea-hover:
    backgroundColor: "{colors.mar-fundo}"
  tile-action:
    backgroundColor: "{colors.vermelhao-escuro}"
    textColor: "{colors.branco}"
    typography: "{typography.action}"
    rounded: "{rounded.tile}"
    padding: "{spacing.tile-inset}"
  tile-action-hover:
    backgroundColor: "{colors.vermelhao-fundo}"
  tile-pattern:
    backgroundColor: "{colors.esmalte}"
    rounded: "{rounded.tile}"
    padding: "0"
  nav-tile:
    backgroundColor: "{colors.esmalte}"
    textColor: "{colors.anil}"
    typography: "{typography.label}"
    height: "{spacing.nav-height}"
    padding: "0 1rem"
  nav-tile-hover:
    backgroundColor: "{colors.cobalto}"
    textColor: "{colors.branco}"
  caption-plate:
    backgroundColor: "{colors.esmalte}"
    textColor: "{colors.anil}"
    typography: "{typography.caption}"
    padding: "0.5rem 0.75rem 0.55rem"
  input-email:
    backgroundColor: "{colors.esmalte}"
    textColor: "{colors.anil}"
    rounded: "{rounded.tile}"
    height: "3.1rem"
    padding: "0 1rem"
  button-submit:
    backgroundColor: "{colors.vermelhao-escuro}"
    textColor: "{colors.branco}"
    rounded: "{rounded.tile}"
    height: "3.1rem"
    padding: "0 1.3rem"
  button-submit-hover:
    backgroundColor: "{colors.vermelhao-fundo}"
---

# Design System: Albuquerque Rosa

## Overview

**Creative North Star: "The Wall the Builders Laid"**

Every page is a tile panel in the tradition of Athos Bulcão's azulejo walls. Content does not sit in cards on a page. It is laid as glazed tiles in a square grid, and the lighter grout between them is the page itself. An artwork takes a block of whole cells, the way a painted tile takes its place in a wall. Text, the name, actions and prices are single-colour tiles beside it. Between them sit pattern tiles: a multi-band Truchet module that turns a quarter turn when touched, as Bulcão let the builders choose each piece's orientation.

The surface is flat, cool and bright: glaze white, cobalt, a little sea teal, and vermilion taken from the betta fish in her watercolour. There is no sheen, bevel or shadow. Depth comes only from the grout lines and from the change between colour planes. The type is one family, Archivo, used at two widths. The expanded cut at heavy weight speaks for headings and actions. The normal width carries reading text. Density is that of a wall, not a page: few words per tile, with the tiles doing the arranging.

The world refuses the white-cube artist site, with its hero over a uniform grid of identical cards. Cream grounds and serif display faces also have no place here.

**Key Characteristics:**
- A square-cell grid of 6, 4 or 2 columns with a constant 6px grout (5px on mobile) in the lighter ground colour.
- On wide screens every panel shares one tile size, set so that the first panel's four rows fit in the first viewport.
- Flat glaze colour planes with a 2px corner. No gradients, bevels or shadows.
- Vermilion marks action. Cobalt fills whole tile regions. Deep ultramarine carries text.
- Archivo at 125% width and weight 800 for display. Archivo at 100% width for text.
- Pattern tiles rotate 90° per click with a long exponential ease-out.

## Colors

A cool glazed-tile palette: two near-whites for grout and glaze, a cobalt and an ultramarine for structure and text, a sea teal used sparingly, and one hot vermilion that means "act".

### Primary
- **Cobalt Glaze** (#1E3FA6): fills whole tile regions. These are the name tile, a section title tile, the edition step and the list form. White text sits on it. It is also the navigation hover fill and the text selection colour.
- **Deep Cobalt** (#18338A): the hover glaze for interactive cobalt tiles.
- **Pale Cobalt** (#CAD5F6): secondary text on cobalt tiles, such as descriptions under cobalt headings and form intros. It never appears on light grounds.

### Secondary
- **Betta Vermilion** (#E0552A): taken from the betta fish. It is the centre band of the pattern tile, the focus ring, the text caret and the invalid-field border. It is too light to carry white text, so it is never used as a filled action ground.
- **Fired Vermilion** (#C2431B): the fill of action tiles and the submit button, with white text.
- **Kiln Vermilion** (#A8381A): the hover fill for those actions.

### Tertiary
- **Sea Teal** (#2C8F98): the outer bands of the pattern tile. It is used only as a glaze stroke.
- **Deep Sea** (#1C6870): the fill of the release-list tile, with white text. It is also the colour of the small prototype notice in the nav strip.
- **Sea Floor** (#155259): the hover fill for the deep-sea tile.

### Neutral
- **Grout White** (#F9FBFC): the page ground. Because the grout is lighter than the tiles, the gaps read as joints rather than shadows.
- **Glaze White** (#E7ECEF): the default tile fill. It is used for text tiles, nav tiles, the caption plates on artworks, the email field and the pattern tile ground.
- **Shaded Glaze** (#D7DFE5): the hover fill for interactive glaze tiles, such as the price steps.
- **Ultramarine Ink** (#16204F): all body text on light grounds.
- **Soft Ultramarine** (#3E4A7C): secondary notes, captions marked as provisional, footer notes and the cart counter.
- **White** (#FFFFFF): text on cobalt, deep sea and vermilion tiles.

### Named Rules
**The Vermilion-Is-Action Rule.** A vermilion fill means a thing you can press: the shop tile and the submit button. A vermilion line means interaction state: the focus ring, the caret and the invalid border. Its one non-interactive appearance is the centre band of the pattern tile, where it is part of the glaze. Never fill an informational tile with vermilion.

**The Lighter Grout Rule.** The grout (#F9FBFC) is always lighter than the glaze (#E7ECEF). Joints never darken.

**The Flat Glaze Rule.** Every tile is one flat colour. Tiles carry no gradient, sheen, bevel, inner shadow or texture overlay. The single gradient in the build is a mask that fades the overflowing nav strip on mobile. It is a scroll cue, not a surface.

## Typography

**Display Font:** Archivo (with system-ui, sans-serif), self-hosted as a variable font with a width axis (62–125%) and a weight axis (100–900).
**Body Font:** Archivo at normal width (100%).

**Character:** One family is pulled to two widths. The expanded, heavy cut is wide and blocky like letters painted onto tile. The normal cut reads quietly beside the artwork.

### Hierarchy
- **Display** (800, 125% width, min(11.5cqi, 6rem), line-height 0.92, -0.03em): the wordmark "Albuquerque Rosa" in the cobalt name tile only.
- **Headline** (800, 125% width, around clamp(1.5rem, 7cqi, 2.8rem), line-height 1, -0.02em): section headings (h2). The size is set per panel from the tile's own width. A one-cell title tile uses clamp(1.25rem, 13cqi, 2.4rem). The four-cell shop title uses clamp(1.6rem, 6.4cqi, 3.4rem).
- **Title** (800, 125% width, clamp(1.2rem, 8cqi, 2rem), line-height 1): price-step names (h3), such as Print, Edição limitada and Original.
- **Action** (800, 125% width, clamp(1.5rem, 9cqi, 2.6rem), line-height 1): the label of the primary action tile.
- **Lead** (400, clamp(1rem, 4.6cqi, 1.3rem), line-height 1.4, max 34ch): the introductory sentence in a text tile.
- **Body** (400, 1rem, line-height 1.5, max 38–52ch inside tiles, 68ch in the footer): descriptions and paragraphs.
- **Label** (500, 0.9rem): nav tiles and form labels (0.85rem). Emphasised labels use 700, as in the list tile, prices and the arrow link.
- **Caption** (400, 0.78rem, line-height 1.3): artwork caption plates. The work's title sits above it at 700, 0.86rem.

### Named Rules
**The Two Widths Rule.** Headings, the wordmark and action labels are always 125% width at weight 800 with negative tracking. Reading text is always 100% width. Never use an intermediate width, and never use the expanded cut for running text.

**The Tile-Relative Type Rule.** Type inside a tile is sized in container units (cqi) of that tile and capped with clamp() or min(). Text grows and shrinks with the tile it is set in, not with the viewport.

## Layout

The layout is a wall of square cells. A panel is a CSS grid of `--cols` equal columns, with row height equal to column width, so every cell is square. Panels are placed with named grid areas. Each block spans whole cells (1×1, 2×1, 3×4 and so on), and nothing straddles a joint. Tiles are separated by the grout (6px, 5px under 700px), and the panel is inset by the page pad (clamp(12px, 2vw, 28px)).

- **Wide (≥ 701px):** a single tile size (`--tile-a`) governs every panel. It is the smaller of two values: the width share of a 6-column wall, which is capped at 1320px, and a quarter of the viewport height after the nav. As a result, the opening panel's four rows always fit in the first screen, and every later panel uses the same tile. The nav strip, the prototype note and the footer align to the same outer edges.
- **Tablet (≤ 1100px):** 4 columns. Panels are re-laid with new area maps, and desktop-only pattern tiles drop out.
- **Mobile (≤ 700px):** 2 columns with 5px grout. Rows become `minmax(tile, auto)` so text tiles can grow. The opening panel puts the artwork full width across two rows, then the name and the action, so that the work, the name and the shop fit in the first screen. The nav strip scrolls horizontally.
- **Rhythm:** panels are separated by a section gap of clamp(3.5rem, 9vw, 7.5rem). Within a panel, the only gap is the grout. Text tiles have an inset of clamp(0.85rem, 6cqi, 1.6rem) and align their content to the bottom edge.

**The One Wall Rule.** On wide screens, all panels use the same tile size (`--tile-a`). A new panel never defines its own cell size. It re-maps areas on the shared grid.

**The Whole-Cell Rule.** Every block spans an integer number of cells, and the grout runs unbroken between them. Never offset, overlap or bleed a tile across a joint.

## Elevation & Depth

The system is completely flat. No surface carries a shadow, at rest or on hover. Depth comes only from two things: the lighter grout line that frames each tile, and the contrast between colour planes (glaze against cobalt against vermilion). Hover answers by deepening the tile's own glaze one step, and on pattern tiles by a slight saturation lift. Nothing lifts or casts a shadow.

**The Grout-Is-Depth Rule.** If a surface needs to separate from its neighbour, it becomes its own tile with grout around it. It never gets a shadow or a border.

## Shapes

Every tile is a square or a whole-cell rectangle with a barely softened corner (2px), the edge of a fired tile. The email field and the submit button share the same 2px corner. Artworks are cropped to fill their block (cover, focused slightly above centre) so the painting reads as a laid tile rather than a framed picture.

The pattern tile is the signature form. It is a 100-unit square with five concentric quarter-arc bands of stroke width 5 in two opposite corners. The bands run teal, cobalt, vermilion, cobalt and teal, outward from the corner. Every edge meets the bands at the same points (31, 40.5, 50, 59.5 and 69), which are symmetric around the midpoint. As a result, neighbouring tiles always join into larger figures at any 90° rotation. The second pattern variant is the same module pre-rotated 90°.

**The Any-Turn Rule.** A new pattern tile must meet every edge at exactly the same symmetric contact points as the existing module. If a tile breaks a join at any rotation, it is not part of this wall.

## Components

### Tiles (the base unit)
Flat, silent blocks. Each one holds one idea.
- **Glaze tile:** Glaze White fill, Ultramarine Ink text, 2px corner, tile inset, content bottom-aligned.
- **Cobalt tile:** Cobalt Glaze fill, white text, secondary text in Pale Cobalt.
- **Sea tile:** Deep Sea fill, white text. It is used for the release-list link.
- **Hover:** interactive tiles deepen one glaze step: Glaze White to Shaded Glaze, Cobalt to Deep Cobalt, Deep Sea to Sea Floor, and Fired to Kiln Vermilion. The transition takes 0.3–0.35s on the house ease.

### Action Tile (primary button)
A whole tile becomes the button.
- **Shape:** a 2×1 tile with a 2px corner.
- **Primary:** Fired Vermilion fill, white text. It has an Action-scale label, a small sub-line at 0.9rem and an arrow pinned to the top-right inset.
- **Hover / Focus:** the fill goes to Kiln Vermilion and the arrow nudges 4px right over 0.5s. Focus shows a 3px Betta Vermilion ring with a 3px offset, as for every focusable element.
- **Secondary:** the sea tile uses the same anatomy (bold label and arrow) in Deep Sea.

### Pattern Tile (signature)
A `<button>` filled edge to edge by the Truchet module SVG, with the label "Girar este azulejo". Each click adds 90° to its rotation, and the rotation transitions over 0.9s on cubic-bezier(0.16, 1, 0.3, 1) (0.6s while pressed). Hover lifts saturation slightly. Starting rotations are set per tile, so panels open on different figures. Reduced motion makes the turn instant.

### Artwork Tile and Caption Plate
The artwork fills its cell block. Its caption is a small Glaze White plate in the bottom-left corner, like a smaller tile laid into the painting. The plate holds the title in bold and then technique and year at caption size.

### Price Step Tiles
The price ladder is three tiles: Print (glaze), Edição limitada (cobalt, larger) and Original (glaze). Each has a Title-scale name, a short description and a bold price line, and is bottom-aligned. The whole tile is the link, and it deepens its glaze on hover.

### Inputs / Fields
- **Style:** a Glaze White field, 3.1rem tall, with a 2px corner and a 2px transparent border, set on a cobalt tile. The submit button sits beside it on the grout gap and wraps below it on narrow widths.
- **Focus:** the 3px Betta Vermilion ring.
- **Error:** the border turns Betta Vermilion. The message below is set in a pale vermilion (#FFD3C4) on the cobalt tile and is announced politely.
- **Submit:** Fired Vermilion fill, white text at 700. Hover goes to Kiln Vermilion. When disabled, opacity drops to 0.6.

### Navigation
A slim strip of glaze tiles (3rem tall, separated by grout) aligned to the panel edges. The wordmark tile is set in expanded 800 cobalt. Links are label size at 500. Hover fills the tile with cobalt and turns the text white. On mobile the strip scrolls horizontally and fades out at the right edge.

### Arrow Link
An inline text link in Cobalt at weight 700, followed by the shared arrow glyph (an SVG stroke at 2.2 with round caps). On hover the arrow nudges 4px right. This is the only form for a link that is not a tile.

## Do's and Don'ts

### Do:
- **Do** lay every new block as whole cells on the shared grid, separated by the grout (6px, 5px on mobile).
- **Do** use `--tile-a` for any new panel on wide screens, so the wall stays one wall.
- **Do** reserve vermilion fills for things a person presses: Fired Vermilion (#C2431B) under white text, deepening to Kiln Vermilion (#A8381A) on hover.
- **Do** set headings, the wordmark and action labels in Archivo at 125% width and weight 800, and reading text at 100% width.
- **Do** size type inside tiles in cqi with a clamp, and bottom-align tile content.
- **Do** keep the pattern tile's edge contacts at 31, 40.5, 50, 59.5 and 69 when you draw a new variant, so it joins at any rotation.
- **Do** let pattern tiles rotate 90° per press on cubic-bezier(0.16, 1, 0.3, 1), and make the turn instant under reduced motion.

### Don't:
- **Don't** add gradients, sheens, bevels or shadows to any tile. The glaze is flat and the grout carries the depth.
- **Don't** fill an informational tile with vermilion, or set white text on Betta Vermilion (#E0552A).
- **Don't** darken the grout below the glaze, or replace it with borders or divider lines.
- **Don't** let a block straddle a joint, overlap a neighbour or size itself off the shared tile.
- **Don't** introduce a cream ground, a serif face or a uniform grid of identical product cards.
- **Don't** use a middle width of Archivo, or the expanded cut for running text.
