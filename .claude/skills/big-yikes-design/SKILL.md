---
name: big-yikes-design
description: Build or change any page on yikesgaming.com (the Big Yikes guild site), or any screen in HQ, the raid tool or the guild's addons, in the guild's design system, v5. Use for new pages, new sections, link-preview images, or restyling.
---

# Big Yikes design system

Before writing any HTML or CSS in this repo:

1. Read `DESIGN.md` (the rules), open `design/parts.html` (every shared part, drawn) and skim `assets/css/brand.css`
   and `assets/css/site.css` (what already exists).
2. Start a new page from `src/pages/wow/index.html` (a page with a hero and sections) or `src/pages/join/index.html`
   (a reading page). Keep the `<!--@include head-shared-->`, `<!--@include header-->` and `<!--@include footer-->`
   lines, write the page's own title, description and og tags, and run `node tools/build.mjs`.
3. Facts come from `content/guild.json` as `{{guild.key}}`. Lists use `<!--@each guild.key-->…{{item.field}}…<!--@end-->`.
   A block that should only appear when a fact exists goes in `<!--@if guild.key-->…<!--@end-->`.
4. Reuse what is there. A part used on one page goes in that page's stylesheet section in `site.css`. A part HQ or
   the raid tool will also use goes in `brand.css` and gets drawn in `design/parts.html`. Then run
   `node tools/tokens.mjs` so the copies in HQ, the raid tool and the addon follow.
5. For a window in the game, read "In the game" in `DESIGN.md`. Colours come from `BigYikesUI`, never a hex value.

Hard rules:

- Plain HTML, CSS and JS served as-is by GitHub Pages from `main`. Root pages are generated from `src/pages/`; edit
  the sources, never the generated pages, and commit both.
- Colours, sizes, space and timing come from the variables in `assets/css/tokens.css`. Never write a raw colour.
  To change a value, edit `design/tokens.json` and run `node tools/tokens.mjs`.
- One yellow button in view. Everything else is `.btn.ghost` or `.btn.text`. Mark a page's main button with
  `data-main-cta` so the header's button goes quiet while it is on screen.
- Group with space and 1px lines. No cards around text, no pills, no gradients, no glow, no uppercase labels.
- Archivo (wide, 800) for titles only. Source Sans 3 for everything else. Fonts are local in `assets/fonts/`.
- Illustrations are the scenes in `assets/scenes/` and nothing else. Bing and Beti may be posed in a new scene, cut
  from the master drawing the way `tools/scene-kit.mjs` does it. Never redraw them freehand or with an image generator,
  and flag a new scene for Zev's review. The logo and stickers in `assets/brand/` are used as they are.
- Icons: Tabler outline, inline SVG, 20px.
- WoW pages use the game's own icons from `assets/wow/icons/` for bosses, spells, items and classes. Rules are in
  DESIGN.md under "WoW icons".
- Motion: GSAP core only, loaded by `<!--@include gsap-->`. `data-rise` for a reveal. Only the home page's scenes
  may keep moving, and they carry a pause button (`BYSite.ambient`). Work out positions in plain maths, not by asking
  the browser for points on a path: that cost three seconds on a slow phone. The page must read and work with scripts
  off and with reduced motion on.
- Every page needs og tags and a 1200x630 image built in `tools/` and rendered with `pwsh tools/render.ps1`.
- 44px targets, visible focus, state as a word, and a layout that works at 320px wide.
- The repo is public: never commit passwords, keys, tokens, member details or private raid strategy.

Before committing, run the checks at the end of DESIGN.md.
