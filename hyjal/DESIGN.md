# Raid sheet design system

This is the look of `/hyjal/` (the raid assignments app). It is separate from the main site's tactile system in
the repo's `DESIGN.md`: the raid sheet is flat on purpose. The tokens live in `:root` at the top of
`hyjal/index.html`; this file says what they are for.

Version 5, Dec 13. Started from a pass over 13 web apps on Refero (refero.design/web-apps).

## What it is

A dark, flat, one-typeface app a raider opens on raid night, mostly on a phone. Each page has one thing to look
at first. Yellow is spent only on "this is you" and "do this next".

## Where it came from

Refero only shows about nine screens per app without an account, and most of those are marketing pages, so the
in-app evidence is thinner than the list is long.

| App | What was taken | What was left |
|---|---|---|
| Linear (the lead) | Near-black canvas, one sans for everything, tight heavier titles, hairline list rows, small corners, almost no colour | The marketing gradients and glows |
| The Athletic | The score strip: every game in one row of small cells at the top | Serif headlines, red |
| Twitch | Sidebar rows of picture, name and a status on the right; small status pills | Purple, rounded heavy buttons |
| Spotify | Rounded active row in the sidebar instead of an edge stripe | Big pill buttons, bold 700 titles |
| Vimcal, Luma, SeatGeek | Sign-in as one small panel: one line, one provider button with its mark, one quiet other way in | Full-screen sign-in pages |
| Cal.com | Quiet secondary buttons: hairline edge, 6px corners, surface fill on hover | Light theme |
| Attio | Small labelled tags next to a name | Light theme, pastel tag colours |
| Cron | One accent colour on near-black, used for one action per screen | Orange |
| Amie, Superlist, Netflix, Frame.io | Nothing: colour-block, playful or media-first looks that do not fit | |

The references disagree (light and dark, serif and sans, playful and strict). The sheet follows Linear and
borrows single parts from the others; it does not average them.

## Type

One family: **Archivo** (variable, with a width axis). There is no second font.

- Titles use `--disp-face`: weight 600, semi-condensed (87.5% width), tracking -0.012em (-0.02em on the page title).
- Everything else is regular width at 400, 500 or 600.
- Labels are sentence case, never all caps.
- Numbers that line up (fight numbers, counts) use tabular figures.

| Token | Size | Used for |
|---|---|---|
| `--t-2xs` | 11.5px | Pills, strip cells, tab bar labels |
| `--t-xs` | 12.5px | Labels above things, counts |
| `--t-sm` | 13.5px | Buttons, secondary lines |
| `--t-md` | 14.5px | Supporting text, nav rows |
| `--t-base` | 15.5px | Body |
| `--t-lg` | 17px | Your job line, fold titles |
| `--t-xl` | 20px | Section titles, row titles |
| `--t-2xl` | 24px | Sub-page headings |
| `--t-3xl` | 30px | Large numbers |
| clamp 30 to 46px | | The page title only |

Do not write a new px size. If nothing fits, the design is asking for a ninth size it does not need.

## Colour

| Token | Value | Role |
|---|---|---|
| `--bg` | `#0d0c0b` | Canvas |
| `--panel` | `#181715` | The one filled panel on a page, hover on rows |
| `--panel2` | `#22201d` | Active nav row, done cells, neutral pills, button hover |
| `--ink` | `#ebe8e0` | Text; also "picked" on segmented controls |
| `--dim` | `#9b978d` | Secondary text and labels |
| `--rule` | `#2b2926` | Hairlines between rows, panel edges |
| `--line` | `#4a4640` | Control edges |
| `--gold` | `#fdcd00` | You, and the one next action |
| `--gold-dim` | `#7a6300` | Outline of the "up next" pill |
| `--on-gold` | `#0d0c0b` | Text on yellow |
| `--warn` | `#e0705e` | Warnings only |

Rules:

- One yellow button per page at most. Every other button is the quiet kind.
- Class colours appear only on player names. WoW icons and the eight raid markers (star, circle, diamond, triangle,
  moon, square, cross, skull) bring the game's own colour; nothing else does. The markers are the game's own art, in
  `/assets/wow/markers/`. Do not redraw them.
- No gradients, glows or shadows.

## Space and corners

Spacing steps by 4: `--s-1` 4, `--s-2` 8, `--s-3` 12, `--s-4` 16, `--s-5` 20, `--s-6` 24, `--s-8` 32, `--s-12` 48.
Sections are 48 apart; rows have 14 above and below.

| Token | Value | Used for |
|---|---|---|
| `--r-xs` | 4px | Icons, strip cells, the highlight on your name |
| `--r-ctl` | 6px | Buttons, inputs, sidebar rows, picker rows |
| `--r-box` | 10px | Panels and dialogs |
| `--r-pill` | 999px | Pills only |

## Parts

- **Button** (`.btn`): 44px tall, hairline edge, 6px corners. Hover fills with `--panel2`. `.btn.pri` is the
  yellow one. `.btn.on` is a pressed toggle (ink fill).
- **Pill** (`.pill`): 22px tall, names a state. `.pill.you` is solid yellow ("You"). `.pill.up` is a yellow
  outline ("Up next", "First pull"). Plain is grey. A pill is never a button.
- **Fight strip** (`.strip`): one cell per fight at the top of Home. Filled with a tick is down, yellow outline
  is the next pull, each cell links to its fight.
- **Hero panel** (`.hero`): the next fight, your job in it, one yellow button. One per page.
- **Your-job panel** (`.mine`): on a fight page, opens with the "You" pill and your character name, then your jobs,
  where you stand and what your role remembers.
- **Must-know notes** (`.know`): two to four short lines everyone reads, from `key` in the fight's data. Not a place
  for lore, patch notes or trash advice.
- **Assignment panels** (`.asg`): Tanks, Healers, marker groups, Dispels and cures, Special jobs, No named job. Job on
  the left, names on the right. Marker groups are columns with everyone who stands there. Your row has a yellow tint.
- **Map** (`.mapw`): as wide as the page allows while still fitting on the screen, with a Full screen button.
- **Mechanics** (`.mx`): an icon and a name. What to do and what it does show in one tooltip (`#tip`) on hover, focus
  or tap.
- **Start panel** (`.mine.start`): for someone with no character. One line, "Sign in with Discord" with the
  Discord mark, then "Pick it myself".
- **Rows** (`.fr`, `.row`): hairline between rows, no boxes. The next fight carries a 2px yellow edge;
  that edge is used only for "this row is the current one" and, in red, for warnings.
- **Sidebar row**: rounded `--panel2` fill when it is the current page (desktop). The phone tab bar keeps its
  top marker.
- **Raid switch and group switch**: plain segmented controls (`.seg`). The raid switch is the top of the
  sidebar and of the phone's fight list. The group switch only shows for a raid run in groups. Neither is yellow.
- **Fold** (`.fold`): a section that opens. Used for anything a raider does not need on first look.
- **Icons**: WoW's own icons for bosses, abilities, classes and roles. Tabler line icons for plain controls.
  A brand mark (Discord) is the one filled icon.

## A fight page

Someone should know what to do within 30 seconds. The order is fixed: the plan in a few sentences, your job and the
must-know notes, assignments by name, the map, then mechanics. From 1800px wide the assignments sit beside the map.

- If a line does not help someone understand their job, the strat, where to stand or a mechanic that kills people,
  leave it out. No hotfix notes.
- Name a raid marker and its icon comes with it. `mt()` adds it to text; do not write the word without it.
- `spot` in the fight's data says where each marker's players stand. Without one, the role's line in `pos` is used.

## Maps

The room pictures are in `/assets/wow/maps/`, one WebP per map, at most 1500px wide. They are cut from RaidPlan's
pictures of the game and evened out so names read on top of them. Credit stays on Home. Positions in `maps` are in a
600-unit-wide box, and labels find their own place, so a new roster needs no nudging.

## Do not

- Add a second typeface, or bring back the serif.
- Put a box around something that is not pressed or opened.
- Use yellow for decoration, or more than one yellow button on a page.
- Put the same pill on every row of a list. If every row has it, it says nothing.
- Explain the app on the page. Labels name things; they do not describe how the sheet works.
