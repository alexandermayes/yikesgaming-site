# Hyjal Summit raid sheet: handoff for Claude Code

Read this before changing `hyjal/index.html` in the `yikesgaming-site` repo.

## What it is

A weekly raid assignment sheet for both Big Yikes teams in WoW Forever's Hyjal Summit (20 players, 13 bosses). Live at https://yikesgaming.com/hyjal/. Raiders pick their team and character; every fight then shows their job, where they stand on a positioning map, the mechanics and the assignments.

The whole page is one self-contained file: `hyjal/index.html` (styles, data and code inline, no build step, no dependencies). That file on `main` is the source of truth. Last commit: "Hyjal page: new strats, positioning maps, class-fit pick rules".

## Where things are inside the file

All in the single `<script>` at the bottom, in this order:

1. `WEEK`, `ROSTER`, `PINS`: **the only block to change each week.** One row per raider: name, class, spec, team (0 = bench), role (T, H, M, R). Change `WEEK.id` whenever the roster changes so old local roster edits on people's devices are dropped. `PINS` are raid-lead overrides (currently only the two main tanks).
2. `CAP`: the pick rules. Each rule scores a spec from 0 to 3 for one kind of job (tank healing, raid healing, each dispel type, interrupts, totems and so on).
3. `B`: the 13 fights. Each has the call (`line`), hotfix note, healing profile (`hp`), where each role stands (`pos`), mechanics (`ab`), role tips (`T`, `H`, `D`), `jobs` (each job names a `CAP` rule and a head count), `maps` (positioning diagrams as lists of items in a 600-wide box) and `flags` (open questions).
4. `HOME`, `RULES`: copy for the home and pick-rules pages.
5. `SG`: one original line-art sigil per boss.
6. The engine and views: `assign()` fills every job from the roster, `map()` draws the diagrams, `vHome`, `vBoss`, `vMine`, `vRoster`, `vRules` render the pages. Routing is by URL hash.

The Roster page has a text box that lets a raid lead paste a changed roster and see every boss re-pick. That only changes their own device (localStorage). To change it for everyone, edit `ROSTER` and push.

## Rules of this repo that the page must keep passing

- Run `node tools/check.mjs` before pushing. It scans every `href="..."` in the file, including ones inside the script. A plain `href="#some-id"` needs a matching `id` in the file, so hash links inside template strings are written as `href="${'#' + b.id}"`. Keep that pattern.
- The page is `noindex` on purpose (it lists the roster). Keep the canonical link.
- `node tools/build.mjs --check` covers only pages under `src/pages/`. This page is hand-maintained like `bot/`, so it is not in `src/`.
- The repo has the Big Yikes design system (`DESIGN.md`, `assets/css/brand.css`) and design and voice skills under `.claude/skills/`. The Hyjal page does not use `brand.css` yet: it has its own look (Marcellus for titles, Archivo for everything else, one gold accent, one warning red, class colours on names only).

## Sources the content is built on

- Jampanos, "Hyjal Summit COMPLETE Raid Guide" (Dec 12): https://www.youtube.com/watch?v=de8iFcsMWbM and the written guides at https://mobalytics.gg/wow-forever/hyjal-summit-raid. Every positioning map is a redrawn schematic of that guide's pictures.
- Blizzard hotfixes of Dec 10 and Dec 11. Class tuning was announced for Dec 15 (healing buffs for Holy Paladin, Priest, Resto Shaman): if that changes the healer order, update the scores in `CAP`.
- Wowhead and Icy Veins Forever tier lists (Dec 10) for the healer and tank order.

## Known gaps

- The roster is still the Dec 10 Raid-Helper comp. The comp link has expired; a new one is needed each week.
- Team 1 has no mage or caster druid, and only mages and druids remove curses. Kathris, Elder Minderel and Sylvestris all need decurses.
- The written guides for Gharalis and Kathris could not be read, so those two fights rest on the video.
- The warning on Ancient of Decay about Abolish Disease and cleansing totems is inferred from Classic rules, not stated by the guide.

## What the owner wants next

Make this feel like a full app, using 21st.dev for inspiration (`npm i -g @21st-dev/cli`, `21st login`, `21st find ...`). `21st check hyjal/index.html` currently reports 13 info notes, all `copy-no-all-caps` on the small uppercase labels.

One decision to settle first: 21st components are React and Tailwind, installed with the shadcn CLI, and this site is plain HTML with no build step. Either borrow the patterns and keep the page static, or rebuild the sheet as a React app with its own build and deploy.
