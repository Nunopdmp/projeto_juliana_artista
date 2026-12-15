# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Plain static HTML/CSS, with no build step. The user chose it so the prototype can later move to whatever sales platform is picked: a Nuvemshop theme, Astro, or another option.

## Users

The main visitor is someone buying their **first artwork**. They have never bought original art and are decorating their home or looking for a gift. They usually come in through prints and open editions. The site should make that first purchase feel safe and natural, and leave the way open to come back later for a limited edition or an original.

Collectors are a secondary audience. They only need to find the full technical details and the certificate, so the site does not lose credibility with them. It is not designed around them.

## Product Purpose

This is the online shop and portfolio of Juliana, a visual artist. It sells three kinds of product: originals, limited editions (fine art prints, signed and numbered) and open prints or gifts. The prices form a ladder, from cards and A5/A4 prints up to large originals and commissions.

The site succeeds when:
- first-time buyers buy a print;
- people sign up to the email list, which drives the release "drops";
- some of these visitors later move up to editions and originals.

## Positioning

What sets it apart is that the work is personal and the maker is a real artist: each piece comes from her own hand, technique and studio. It is not a big decor print catalogue like Urban Arts, so it must never look like one. Every piece carries its full caption and a certificate of authenticity signed by hand.

## Operating Context

- **Techniques:** as seen in `referencias/`:
  - coloured pencil (Faber-Castell Eco Super Soft), on white sketchbook paper and on kraft paper;
  - coloured ballpoint pen, built up in dense hatching;
  - markers and brush pens;
  - watercolour/gouache.
  The user confirmed she also paints on canvas, though no canvas work appears in the references yet.
- **Recurring subjects:**
  - portraits, often with rhythmic contour lines around the figure;
  - nature and the sea: betta fish, flowers, trees, watercolour skies, the "humanised jellyfish".
  The user chose **nature and the sea** to lead the site.
- **Commissions:** her Instagram shows a mural project for a children's room, so murals are one kind of commission.
- **Location:** Goiânia, Goiás.
- **Fine art prints:**
  - printed in a lab on cotton paper (Hahnemühle Photo Rag or similar);
  - small limited editions (10 to 50 copies), plus artist's proofs;
  - certificate with the copy number.
- **Sales rhythm:** drops with a set date. The email list gets 24 to 48 hours of early access, and sold-out editions stay visible on the site.
- **Discovery:** Instagram is the main way people find her. Its traffic lands on the site.
- **Planned pages:** these come from `Negócio de arte site, precificação e estrutura.md`:
  - Home: one featured work, a sentence about the work, and a link into the shop;
  - Shop: split into Originals, Limited editions and Prints/gifts;
  - Artwork page;
  - About;
  - Commissions;
  - Newsletter;
  - FAQ: shipping, framing, 7-day returns and paper care.
- **Artwork page:** it carries the photo front-on, a detail shot, the reverse/signature and the work on a wall. It also lists technique, support, size, year, signature, certificate and shipping time.
- **Language:** Brazilian Portuguese. Prices are in reais (R$) and shown openly, never "preço por direct" (ask for the price by direct message).

## Capabilities and Constraints

**Undecided, do not assume:**
- the sales platform and the payment gateway. A Nuvemshop store, a custom site with checkout and other options are all still open;
- the domain;
- the final prices. The business document only has reference ranges and a formula, and none of its numbers is a real price.

**Consequences:**
- Purchase buttons and the cart have to be placeholders that can be swapped for any checkout.
- Product data (title, technique, size, year, edition, price) has to sit in a structure that is easy to move later.

## Brand Commitments

- **Brand name:** "Albuquerque Rosa", chosen by the user. The artist signs her works "Juliana Rosa", "JuRosa" or "Juliana Albuquerque Rosa". Her Instagram handles are @ju_rosa_ and @ju_rosa_artista.
- **Chosen direction:** ateliê artesanal (artisanal studio): warm and personal. It should feel close to the hand that made the work.
- **Binding requirement:** the site must not look AI-generated or like a template. The colours and textures must come from her real material (the artworks, her paper, her signature, her handwriting, the studio), not from a stock "artisanal" palette.
- **Voice:** personal, first person where it fits (About, Commissions, process notes). Clear about how editions, certificates and shipping work.

## Evidence on Hand

- `Negócio de arte site, precificação e estrutura.md`: business model, page structure, edition practice, certificate contents, operations.
- `referencias/`: 20 screenshots of her Instagram posts from 2023 to 2026, each in a phone screenshot with the app's interface around it. Usable artwork crops include:
  - betta fish in coloured pencil (2023);
  - betta fish with peonies in watercolour (2025);
  - watercolour trees with the paint palette (2025);
  - four watercolour skies (2025);
  - "Humanizando uma água viva" (humanising a jellyfish), coloured pencil (2025);
  - an ocean-woman in markers (2025);
  - a chrysanthemum (2025);
  - many portraits (2025-2026);
  - a nativity scene (2023).
  These are **low-resolution screenshots**. They are fine for a prototype, but not for print or the final shop. Real scans or photos are still missing, as are studio photos and a clean scan of her signature.
- `referencias/LEIA-ME.md`: checklist of the material still to collect.
- **Do not invent:** testimonials, press, exhibitions, biography, artwork titles, prices or customer numbers. Until real content exists, use clearly marked placeholders.

## Product Principles

1. **The work comes first.** The interface steps back. Every page puts an artwork or her hand in front of the visitor before any interface.
2. **A first purchase without fear.** Prices are open, editions and certificates are explained in plain words, and shipping and returns are clear before checkout.
3. **The price ladder is visible.** The same work can appear as a print, an edition and an original, so visitors can start small and come back.
4. **Real material only.** Every visual choice traces back to her work or her studio. Nothing generic or invented.
5. **Portable by design.** Content and structure stay independent of the sales platform until that decision is made.
