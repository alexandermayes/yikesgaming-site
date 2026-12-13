# Hyjal Summit raid sheet: handoff for Claude Code

Read this before changing `hyjal/index.html` in the `yikesgaming-site` repo.

## What it is

A weekly raid assignment sheet for both Big Yikes teams in WoW Forever's Hyjal Summit (20 players, 13 bosses). Live at https://yikesgaming.com/hyjal/. Raiders pick their team and character; every fight then shows their job, where they stand on a positioning map, the mechanics and the assignments.

The whole page is one self-contained file: `hyjal/index.html` (styles, data and code inline, no build step, no dependencies). That file on `main` is the source of truth. Its game icons are in `/assets/wow/icons/`. Next to it sit `manifest.webmanifest` and the icons (`icon.svg`, `icon-192.png`, `icon-512.png`) that let people add the sheet to a home screen.

## Where things are inside the file

All in the single `<script>` at the bottom, in this order:

1. `WEEK`, `ROSTER`, `PINS`: **the only block to change each week.** One row per raider: name, class, spec, team (0 = bench), role (T, H, M, R). Change `WEEK.id` whenever the roster changes so old local roster edits on people's devices are dropped. `PINS` are raid-lead overrides (currently only the two main tanks).
2. `CAP`: the pick rules. Each rule scores a spec from 0 to 3 for one kind of job (tank healing, raid healing, each dispel type, interrupts, totems and so on).
3. `B`: the 13 fights. Each has the call (`line`), hotfix note, healing profile (`hp`), where each role stands (`pos`), mechanics (`ab`), role tips (`T`, `H`, `D`), `jobs` (each job names a `CAP` rule and a head count), `maps` (positioning diagrams as lists of items in a 600-wide box) and `flags` (open questions).
4. `HOME`, `RULES`: copy for the home and pick-rules pages.
5. `SG`: one original line-art sigil per boss. Only drawn for a boss with no `ico`.
6. The engine and views: `assign()` fills every job from the roster, `map()` draws the diagrams, `vHome`, `vBoss`, `vMine`, `vRoster`, `vRules` render the pages. Routing is by URL hash.
7. The app shell: `chrome()` draws the sidebar (desktop), the top bar and the bottom tab bar (phones). `palItems()` and `palRender()` are the search palette (Ctrl K or `/`), `whoList()` is the character picker, `toggleDown()` and `progress()` track which bosses are down, `toast()` shows confirmations, `spy()` keeps the section jumps on a fight page in step with scrolling. The three overlays are native `<dialog>` elements in the HTML above the script.

WoW icons: each boss and each `CAP` rule has an `ico`, and each `ab` row has its icon as the fifth field. `CLSI` (classes) and `ROLEI` (roles) sit beside the `wi()` helper that draws them. The names are Wowhead icon names and the files are in `/assets/wow/icons/`. After adding or changing a name, run `node tools/wow-icons.mjs` to fetch it (`--find "<spell name>"` looks one up). The rules are in `DESIGN.md` under "WoW icons".

What a device remembers (localStorage): `hs-team`, `hs-me`, `hs-roster` (local roster edits) and `hs-done` (bosses marked down, per team). The last two are dropped when `WEEK.id` changes.

The Roster page has a text box that lets a raid lead paste a changed roster and see every boss re-pick. That only changes their own device (localStorage). To change it for everyone, edit `ROSTER` and push.

## Rules of this repo that the page must keep passing

- Run `node tools/check.mjs` before pushing. It also fails when the page names a WoW icon that is not in `/assets/wow/icons/`. It scans every `href="..."` and `src="..."` in the file, including ones inside the script, which is why the icon helper builds its path as `${WI + n}`. A plain `href="#some-id"` needs a matching `id` in the file, so hash links inside template strings are written as `href="${'#' + b.id}"`. Keep that pattern.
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

## App shell (Dec 13)

The sheet stayed plain HTML. 21st components are React and Tailwind and this site has no build step, so the app feel borrows the patterns (sidebar, command palette, bottom tab bar, sheet dialogs, toasts) and writes them by hand. The 21st sign-in had expired that day, so nothing was pulled from the catalog. Labels are sentence case now, which is what the `copy-no-all-caps` notes asked for.

## WoW icons (Dec 13)

Bosses, mechanics, jobs, classes and roles show the game's own icons, taken from Wowhead's Forever database. Most of the 99 mechanic rows use the icon Wowhead lists for that exact spell. The rest are rows that are not one spell (an add, a phase, a boss order) and use the nearest class spell; those picks are a judgement call, so change any that read wrong. The boss icons are each boss's signature ability, since the Forever bosses have no portrait icons, and the Wild King uses his crown.

## Still open

- Run `21st login` again if you want real 21st references for a later pass. The shell was built without them.
- Kills are per device. Sharing them across the raid would need a backend, which this page does not have.
- The page keeps its own look. Moving it onto `brand.css` (Lilita One, Nunito, the yellow) is a separate decision.
