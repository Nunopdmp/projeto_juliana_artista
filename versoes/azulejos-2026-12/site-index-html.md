---
version: 1
slug: "site-index-html"
primary_target: "site/index.html"
related_targets: []
---

# Surface: home (site/index.html)

Mode: Experience. The work leads from the first viewport.
Audience: someone arriving from Instagram who has never bought art. Job: see the work, understand that buying is easy, and take the first step: the shop entry or the release list.
Proof/content: real artworks cropped from `referencias/` (nature and sea lead). Titles and prices are not decided yet and are shown as marked placeholders.
Constraints: static HTML/CSS. Purchase and list actions are placeholders that stay portable to any checkout.
Memorable moment: the pattern tiles turn a quarter turn when clicked. This is a nod to Athos Bulcão, who let the builders lay his tiles in any orientation.
Unresolved: final titles, prices, signature scan, high-resolution images.

## Direction contract

THESIS: The home page is a tile panel. Each artwork sits in its own block of square cells, the way a painted tile sits in a wall. It refuses the white-cube artist site: no hero over a uniform grid of cards.

OWN-WORLD:
- Ground: cool glazed white (#EDF1F3) with lighter grout gaps.
- Cobalt (#1E3FA6) fills whole tile regions; deep ultramarine (#16204F) is used for text.
- Vermilion (#E0552A), taken from the betta fish, is reserved for actions. Sea teal (#2C8F98) is used sparingly.
- Pattern tiles are her rhythmic contour strokes as a multi-band Truchet module: concentric quarter-arcs in two opposite corners. Every edge meets the bands at the same symmetric points, so neighbouring tiles always join into larger figures and every turn remakes them.
- Flat glaze colour, with no sheen gradients or bevels. The lighter grout carries the tile.
- Type: Archivo Expanded for display, Archivo for text. No cream, no serif.

STORY: The visitor sees her sea and garden work first, then the name. They understand that there is a print, an edition and an original at different prices, and they either enter the shop or join the release list.

FIRST VIEWPORT: Desktop is a 6-column square-cell panel. The betta-and-peony watercolour fills columns 1–3, rows 1–4. Columns 4–6:
- row 1: the cobalt name tile, three cells wide (the wordmark needs the width);
- row 2: intro text tile (2 cells) and a pattern tile;
- row 3: caption tile, then the vermilion "Ver a loja" primary action (2 cells), fully visible above the fold;
- row 4: two adjacent pattern tiles whose bands join across the grout, then the teal list tile.
The navigation is a slim row of tiles at the top, aligned to the panel's edges.
On mobile, the work is full width, followed by the name and action tiles.

FORM: tile panel (azulejo) after Athos Bulcão. Position 5 on the ordered list. seed:8312bba4101d4eae

Signature interaction: a click or keyboard press rotates a pattern tile 90° with an exponential ease-out. Reduced motion makes the turn instant.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
