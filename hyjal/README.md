# Hyjal Summit raid sheet: handoff for Claude Code

Read this before changing `hyjal/index.html` in the `yikesgaming-site` repo.

## What it is

A weekly raid assignment sheet for both Big Yikes teams in WoW Forever's Hyjal Summit (20 players, 13 bosses). Live at https://yikesgaming.com/hyjal/. Raiders pick their team and character; every fight then shows their job, where they stand on a positioning map, the mechanics and the assignments.

The whole page is one self-contained file: `hyjal/index.html` (styles, data and code inline, no build step, no dependencies). That file on `main` is the source of truth. Its game icons are in `/assets/wow/icons/`. Next to it sit `manifest.webmanifest` and the icons (`icon-192.png`, `icon-512.png`, the guild wordmark on the page's dark background) that let people add the sheet to a home screen.

## Where things are inside the file

All in the single `<script>` at the bottom, in this order:

1. `WEEK`, `ROSTER`, `PINS`: the roster the page falls back on when Longhouse has none or cannot be reached (see "Live roster" below). One row per raider: name, class, spec, team (0 = bench), role (T, H, M, R). Change `WEEK.id` whenever the roster changes so old local roster edits on people's devices are dropped. `PINS` are raid-lead overrides (currently only the two main tanks).
2. `CAP`: the pick rules. Each rule scores a spec from 0 to 3 for one kind of job (tank healing, raid healing, each dispel type, interrupts, totems and so on).
3. `B`: the 13 fights. Each has the call (`line`), hotfix note, healing profile (`hp`), where each role stands (`pos`), mechanics (`ab`), role tips (`T`, `H`, `D`), `jobs` (each job names a `CAP` rule and a head count), `maps` (positioning diagrams as lists of items in a 600-wide box) and `flags` (open questions).
4. `HOME`, `RULES`: copy for the home and pick-rules pages.
5. `SG`: one original line-art sigil per boss. Only drawn for a boss with no `ico`.
6. The engine and views: `assign()` fills every job from the roster, `map()` draws the diagrams, `vHome`, `vBoss`, `vMine`, `vRoster`, `vRules` render the pages. Routing is by URL hash.
7. The app shell: `chrome()` draws the sidebar (desktop), the top bar and the bottom tab bar (phones). `palItems()` and `palRender()` are the search palette (Ctrl K or `/`), `whoList()` is the character picker, `toggleDown()` and `progress()` track which bosses are down, `toast()` shows confirmations, `spy()` keeps the section jumps on a fight page in step with scrolling. The overlays are native `<dialog>` elements in the HTML above the script.
8. Live roster, sign-in and officer controls: `HQ`, `pull()`, `applyLive()`, `whoami()`, `officerDo()`, `mgrPanel()`, `openPlr()`, `openSub()`, `openSet()`. See "Live roster" below.

WoW icons: each boss and each `CAP` rule has an `ico`, and each `ab` row has its icon as the fifth field. `CLSI` (classes) and `ROLEI` (roles) sit beside the `wi()` helper that draws them. The names are Wowhead icon names and the files are in `/assets/wow/icons/`. After adding or changing a name, run `node tools/wow-icons.mjs` to fetch it (`--find "<spell name>"` looks one up). The rules are in `DESIGN.md` under "WoW icons".

What a device remembers (localStorage): `hs-team`, `hs-me`, `hs-roster` (local roster edits) and `hs-done` (bosses marked down, per team, used only while the live roster is off). The last two are dropped when the week changes.

The Roster page has a text box that lets a raid lead paste a changed roster and see every boss re-pick. "Apply on this device" only changes their own device (localStorage). A signed-in officer also gets "Post for everyone", which sends it to Longhouse. With Longhouse off, changing it for everyone still means editing `ROSTER` and pushing.

## Rules of this repo that the page must keep passing

- Run `node tools/check.mjs` before pushing. It also fails when the page names a WoW icon that is not in `/assets/wow/icons/`. It scans every `href="..."` and `src="..."` in the file, including ones inside the script, which is why the icon helper builds its path as `${WI + n}`. A plain `href="#some-id"` needs a matching `id` in the file, so hash links inside template strings are written as `href="${'#' + b.id}"`. Keep that pattern.
- The page is `noindex` on purpose (it lists the roster). Keep the canonical link.
- `node tools/build.mjs --check` covers only pages under `src/pages/`. This page is hand-maintained like `bot/`, so it is not in `src/`.
- The repo has the Big Yikes design system (`DESIGN.md`, `assets/css/brand.css`) and design and voice skills under `.claude/skills/`. The Hyjal page does not use `brand.css` yet: it has its own look (Marcellus for titles, Archivo for everything else, one gold accent, one warning red, class colours on names only).

## Sources the content is built on

- Joardee and Kiwi's Hyjal sheet (version 1.0.3, read Dec 15). It decides the strat, the assignments, the markers and the positions on all 13 Hyjal fights. Every Hyjal map is redrawn from its diagrams.
- Jampanos, "Hyjal Summit COMPLETE Raid Guide" (Dec 12): https://www.youtube.com/watch?v=de8iFcsMWbM and the written guides at https://mobalytics.gg/wow-forever/hyjal-summit-raid. Kept for what Joardee's sheet leaves open.
- Method's Hyjal guides (method.gg, read Dec 15) for dispel types. Ten of the 13 fights have one. Elder Minderel's Prismatic Affliction is a poison, a disease and a curse at once; Joardee's sheet has no cure list there.
- Blizzard hotfixes of Dec 10 and Dec 11. Class tuning was announced for Dec 15 (healing buffs for Holy Paladin, Priest, Resto Shaman): if that changes the healer order, update the scores in `CAP`.
- Wowhead and Icy Veins Forever tier lists (Dec 10) for the healer and tank order.

## Known gaps

- The Raid-Helper reading in `raid.py` was checked on Dec 13 against the guild's real Tuesday and Thursday events (Dec 15 and Dec 17): every slot read with the right class, spec, role and team, and every slot carried a Discord id. Raid-Helper can still change its format, so `raid.py` reports any slot it cannot place in the officer panel.
- Both teams are thin on decurses. Only mages and druids remove curses, and Kathris and Sylvestris ask for one per raid group.
- The warning on Ancient of Decay about Abolish Disease and cleansing totems is inferred from Classic rules, not stated by the guide.

## App shell (Dec 13)

The sheet stayed plain HTML. 21st components are React and Tailwind and this site has no build step, so the app feel borrows the patterns (sidebar, command palette, bottom tab bar, sheet dialogs, toasts) and writes them by hand. The 21st sign-in had expired that day, so nothing was pulled from the catalog. Labels are sentence case now, which is what the `copy-no-all-caps` notes asked for.

## WoW icons (Dec 13)

Bosses, mechanics, jobs, classes and roles show the game's own icons, taken from Wowhead's Forever database. Most of the 99 mechanic rows use the icon Wowhead lists for that exact spell. The rest are rows that are not one spell (an add, a phase, a boss order) and use the nearest class spell; those picks are a judgement call, so change any that read wrong. The boss icons are each boss's signature ability, since the Forever bosses have no portrait icons, and the Wild King uses his crown.

## Live roster, sign-in and officer controls (Dec 13)

The page is still one static file. The shared parts live in Longhouse (hq.yikesgaming.com): `valheim/longhouse/raid.py` in the `big-yikes-bot` repo, with its checks in `raid_test.py`. Until that is deployed, or whenever it does not answer, the page behaves as before: embedded roster, kills per device, no sign-in shown.

- **Roster.** The page reads `/public/raid.json` from Longhouse every 20 seconds while it is on screen. That holds the roster, the week and the bosses each team has down. Each raid night is one Raid-Helper event, and its comp holds both teams. An officer pastes the week's event links into Raid settings (one per night). The sheet shows the night that is next, reads its comp every minute, and moves on to the following night about six hours after an event ends. Group numbers in the comp decide the team (Team 1 is groups 1 to 4 and Team 2 is groups 5 to 8 unless changed in Raid settings). People who signed up for the night but have no comp slot go on the bench; people who signed up as absent are left off.
- **Sign-in.** "Sign in with Discord" is optional. It only asks Discord who you are. Raid-Helper slots carry Discord ids, so the page can pick your character for you. The public roster never includes Discord ids.
- **Officers.** Anyone on the Longhouse admin list, or with a Discord role ticked under Raid settings (only an admin can tick roles). Officers see "Officer controls" on the Roster page. Selecting any name on the sheet moves that raider between Team 1, Team 2 and the bench or changes their role and spec. They can add a stand-in who is not in the comp, read the comp on demand, clear the changes made by hand, start a new week and mark bosses down for everyone.
- **Changes made by hand sit on top of Raid-Helper.** A sync never undoes them. They show a gold dot on the Roster page and are dropped by "Clear changes made by hand", by starting a new week, or when the sheet moves on to the next raid night. Bosses marked down stay for the whole week.
- **Previewing on your own machine.** In `big-yikes-bot/valheim/longhouse`, run `RAID_DEV_ORIGIN=http://localhost:4173 python -m uvicorn raid_dev:app --port 8099` (needs fastapi, uvicorn, httpx, itsdangerous). In the browser, set localStorage `hs-hq` to `http://localhost:8099` on the local copy of the page. `http://localhost:8099/dev/as/officer?back=http://localhost:4173/hyjal/` signs you in as a pretend officer (`raider`, `admin` and `nobody` also work). `hs-hq` is ignored on the live site.

## Layout pass (Dec 13)

The owner's note was that the sheet showed too much at once and did not lead the eye. The rules the page now follows:

- **One focal point per page.** Home leads with the next fight and your job on it (`progress()` draws that card). A fight page leads with the fight name, the raid call and your job. With no character picked, the focal point is the "Start here" card instead.
- **Gold means "you" or "do this next".** Page titles are white. Gold is kept for your job, your name, the next fight and the one main button on a page (`.btn.pri`). Do not add a second gold button to a page.
- **Fold what is not needed first.** `fold()` draws a section that opens on demand. On home that is everything under "Before raid night". On a fight page it is Assignments (open for officers and for anyone browsing without a character) and Loose ends. The section jumps in the fight bar open a folded section when used.
- **The role filter hides, it does not dim.** With Tanks, Healers or DPS chosen, the other roles' mechanics and role calls are not drawn. "All roles" brings them back. The filter sits on the Mechanics section it controls.
- **The fight list is one line per fight.** Name plus your job, or the raid call when nobody is picked. In the sidebar the gold dot marks the next pull.

## It is an app, not a document (Dec 13)

The owner's note: "Run sheet is weird, pick rules is weird... it's meant to be used as a consumer app." So raiders see three places, Home, My jobs and Roster, plus the fights. Rules for what goes on screen:

- **Do not explain how the page works.** No intro paragraphs, no "the sheet does X" sentences. A label and the thing itself.
- **Lead tools are for officers only.** How jobs are picked (still at `#rules`, linked from the officer panel), roster gaps, loose ends, "how these were picked" on a fight, team coverage and the roster text box. Raiders never see them while the live roster is on.
- **Plain names.** "Home" and "Fights", not "Run sheet". The address stays `#run-sheet` so old links keep working.

The built-in `ROSTER` is now only the fallback for when Longhouse cannot be reached. On Dec 13 it was replaced with the real Tuesday Dec 15 comp (18 / 17, 3 on the bench).

## Getting started, and finding the raid nights (Dec 13)

- **One way in, everywhere.** `startCard()` draws the same card on Home, My jobs and any fight opened without a character: "Sign in with Discord" first when sign-in is on, "Pick it myself" second. Signed in but not signed up, it offers "Sign up in Discord", which opens the night's Raid-Helper message.
- **Back from Discord** the raider lands on the page they left with their character picked. If the roster has no character under their account, the picker opens. Their own characters are listed first in the picker.
- **Home says when the raid is**, in the reader's own time zone (`whenLine()`).
- **"Add to home screen"** shows at the bottom of Home on browsers that offer it (Android Chrome, desktop Chrome and Edge). iPhones have no such prompt.
- **Raid nights are found, not pasted,** once Longhouse has the guild's Raid-Helper API key (`RAID_HELPER_KEY`). Raid settings then shows "Find each week's raid nights for me" and the words an event title must have (default "MH, Hyjal"). Without the key the box for pasting links is still there. A night in a new raid week starts the new week by itself.

## Design system (Dec 13)

The look now has written rules: [DESIGN.md](DESIGN.md). In short: one typeface (Archivo; titles are the same face, narrower and heavier, and the Marcellus serif is gone), sizes, spacing and corners come from tokens in `:root`, small rounded corners instead of hard ones, pills for "You" and "Up next", a strip of 13 fight cells at the top of Home that replaces the tick bar, and a Discord mark on the sign-in button. It came from a pass over 13 web apps on Refero, led by Linear. Do not write a new px size or add a second font; read DESIGN.md first.

## Two raids: Hyjal Summit and Barrow Deeps (Dec 13)

The app now holds every raid the guild runs. The raid is the top level: a switch at the top of the sidebar, above the title on a phone, and at the top of the phone's fight list. `#hyjal` and `#barrow` open a raid's home, and a fight's link opens its own raid.

- **In the file:** `RAIDS` lists the raids. Each has its fights (`HYJAL`, `BARROW`), its home notes (`HOME_H`, `HOME_B`), its guide video and its player cap (`size`). `useRaid()` points `B` and `HOME` at the raid on screen, and `route()` picks the raid from the address. Boss ids are unique across raids. The roster, teams, week and pick rules are shared. My jobs and search cover both raids.
- **Barrow Deeps** is built from four videos (Skook, Whiter, Kesslive, Hozitojones; links in `HOME_B.credit`): five open bosses, with maps drawn from what the videos describe. Where the videos disagree, the fight's Loose ends say so. The three bosses in Vord'anaar Prison show as locked and have no pages yet.
- **Groups:** Barrow Deeps takes 10 and a team is about 18, so each team is split into groups (A, B). `split()` is the one place that decides who goes where: each role is dealt out class by class so both groups get a tank, healers, an off-tank and a poison cure. Jobs are picked per group. A group switch sits under the team switch.
- **Kills** are kept per group. A team's list, on a device or in Longhouse, holds a group's kill as the boss id plus the group letter (`chillhowl-b`). Longhouse needed no change for this.
- **Decided (Dec 13):** the owner chose to keep the automatic split. If officers later want to choose the groups, that needs a group field on the roster in Longhouse.
- The page still lives at `/hyjal/`. Moving it to an address that fits both raids would also mean changing `RAID_PAGE` and the allowed sign-in return address in Longhouse.

## Still open

- Run `21st login` again if you want real 21st references for a later pass. The shell was built without them.
- The page keeps its own flat look on purpose (the owner does not want the tactile site UI here). It carries the guild wordmark, the name "Big Yikes raid assignments" and the guild yellow as its accent.
- Raid-Helper Premium can push comp changes the moment they happen (`/raid/hook/comp` in `raid.py`). Without it the one-minute read is used.

## Thursday roster (Dec 15)

The owner chose to keep this sheet's own roster for Thursday Dec 17, since the raid tool at hq.yikesgaming.com/raid/ has no Hyjal or Barrow Deeps bosses yet. `ROSTER` is now the Thursday Raid-Helper comp ("(MAIN) MH & BD ∙ THURS"), read Dec 15 with `raid.py`'s own slot mapping. It was read again later that day: 42 rows, 19 on Team 1, 20 on Team 2 and 3 on the bench. A sixth field is the raid group inside the team, 1 to 4. Officers can still change the comp before Thursday. The built-in roster will not follow that; a Raid-Helper link will (next section).

- `WEEK.night` names the night the roster is for. The header and the "Old roster" note read it, so the next swap changes one field instead of two strings.
- `WEEK.over` is now midnight Pacific after Thursday (Dec 18, 08:00 UTC).
- `WEEK.id` changed so local roster edits from Tuesday are dropped. `WEEK.prev` lists the earlier id of the same raid week, so bosses marked down on Tuesday still count. Use both the same way for the next swap.

## Joardee's strats, and the roster from Raid-Helper (Dec 15)

The owner asked for Joardee's strats plus the logic of that spreadsheet: read the comp from Raid-Helper and fill the roles.

- **Raid-Helper, without a server.** The Roster page takes one or more event links. The browser reads `https://raid-helper.xyz/api/v4/events/{id}` and `/comps/{id}` itself; both are open to any site and need no key. "Copy the link for raiders" gives `/hyjal/#raid=<id>`, which loads the same comp for whoever opens it. With several nights it shows the next one that is not over (6 hours of grace). It reads again every two minutes while the page is on screen, waits when Raid-Helper says to, and keeps the last roster when it gets no answer.
- **Groups 1 to 4 are Team 1 and 5 to 8 are Team 2.** Sign-ups without a comp slot go on the bench.
- **Discord ids are dropped as the reply is read** (`rhRow`). Never store, show or commit them, and never commit a real event id: this repo is public.
- **Priority of rosters** (`loadRoster`): Longhouse when it is on, then Raid-Helper, then `ROSTER`. Local roster edits belong to one night (`edKey`). Kills belong to the raid week, named by its Tuesday (`killWk`).
- **Job options.** A job is `[key, label, rule, count, options]`. The comment above `assign()` lists the options: `g` one job each, `pool` who may do it, `opt` left out when nobody fits, `few` fine with fewer, `grp` one per raid group, `even` split class by class, `of` the tank a healer looks after, `mk` raid marker. The marker pictures are the game's own files (UI-RaidTargetingIcon 1 to 8, read from wago.tools because Wowhead has no copy), saved in `/assets/wow/markers/`.
- **The order for dispels, decurses, cures and kicks is Joardee's.** The rules are shared, so Barrow Deeps uses it too.
- **All night jobs** (`NIGHT_H`): buffs, curses, Soulstone, Innervate. They show on Home under "Buffs and curses" and at the top of My jobs.
- **Maps with `auto:1`** place their own labels and crop to what is drawn. Only positions are written by hand, in a 600 by 338 box. A fight with several maps shows one at a time.
- **Raid lead notes** is a button at the bottom of the Roster page. It shows gaps, loose ends and how each job was picked, on that device only.
- **Elder Minderel:** the healer at the top keeps Ala'ro up. Ala'ro has a health bar to fill; Minderel is the boss.
