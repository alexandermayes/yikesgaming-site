# Big Yikes design system (v5)

The rulebook for yikesgaming.com, Big Yikes HQ, the raid tool and the guild's addons in the game. It replaced the v4
"BY Tactile" kit in December 2026.

One test decides every choice: a stranger wants to join after ten seconds on the public site, and a guildie knows
their job after ten seconds on a phone.

The look is a camp at blue hour. Near-black ground, off-white type, one guild yellow, and the illustrated scenes of
Bing and Beti doing the warm part. The interface stays out of the way.

## Where things live

| File | What it holds | Who edits it |
|---|---|---|
| `design/tokens.json` | Every colour, size, space, radius and duration. The only place they change. | You, by hand |
| `assets/css/tokens.css` | The same values as CSS variables. | `node tools/tokens.mjs` writes it |
| `assets/css/brand.css` | Base styles shared with HQ and the raid tool: type, buttons, fields, switches, rows, state words, tabs, overlays, toasts, confirms, empty states, steps, progress. | You, by hand, here only |
| `design/shell.css` | The menu and page area HQ and the raid tool share: the side menu, its small size, the phone bar and sheet. | You, by hand, here only |
| `design/parts.html` | Every shared part drawn once, with its states. Open it after a change to `brand.css`. | You, by hand |
| `assets/css/site.css` | Website-only layout: header, footer, bands, the hero, the camp scene, page parts. | You, by hand |
| `assets/css/valheim.css` | Parts only the Valheim pages use. | You, by hand |

`node tools/tokens.mjs` also writes the copies the other projects carry:

| Project | Its copies |
|---|---|
| HQ (`hq/longhouse/static/`) | `tokens.css`, `brand.css`, `shell.css`, the fonts |
| Raid tool (`raid/src/web/styles/`) | `shared-tokens.css`, `shared-brand.css`, `shared-shell.css` |
| Addons (`addon/BigYikesCore/`) | `Tokens.lua`, the same values as a Lua table. See "In the game". |

`node tools/tokens.mjs --check` fails when any copy has drifted. Never edit a copy. If a value or a part is missing,
add it here and regenerate. `node tools/design-check.mjs` then reads all four projects for the mistakes a rule can
catch: a colour that isn't a token, text under 14px, an uppercase label, a side stripe, a duration that isn't a token.
A line that has to break a rule says why on the same line (`/* design-ok: the fire's own colour */`), and
`node tools/design-check.mjs --list` prints every line that does.

## Rules

1. **One yellow action in view.** `--action` is for the main action, the focus ring and the current marker. Nothing
   else is yellow. Second actions are `.btn.ghost`, a solid block in `--fill`, third are `.btn.text`. The header's
   "Join the guild" button goes quiet while the page's own main button (`data-main-cta`) is on screen.
2. **Space and 1px lines do the grouping.** No card around a paragraph, a list or a single value. A surface
   (`--surface`) is for a thing you act on as a unit: a dialog, an open editor, a selected person's detail.
3. **No lips, coins, medals, keycaps, icon boxes, pills, tinted washes, glass, gradients, side stripes or glow.**
   No outlined buttons and no see-through fills on anything you press (see "Pressing and picking"). No uppercase labels.
   No small label above a heading.
4. **State is a word.** Colour only repeats it. Use `.state.good|warn|bad|stale|off` or plain text. Danger colour is
   for harm and failure, not for "needs you".
5. **Type.** `--display` (Archivo at its widest, weight 800) for page titles, section titles and the one line that
   matters most. Everything else is Source Sans 3. Sentence case. 16px minimum for anything read mid-raid, 15px for
   dense tables, 14px only for meta. Mono only for values people copy. Fonts are served from `assets/fonts/`; the
   site loads nothing from a font host.
6. **Numbers** use tabular figures. A count sits in a sentence or beside its label. No big-number tiles.
7. **Shape.** Controls 5px, overlays 10px, everything else square. 44px minimum target, 48px main button, 8px
   between targets.
8. **Space.** 4, 8, 12, 16, 24, 32, 48, 64, 96 (`--s1` to `--s9`). More space above a heading than below it.
9. **Icons.** Tabler outline, 20px, inline SVG, inherits the text colour, only where it speeds scanning. The current
   nav item is ink text with a 2px yellow underline. Never a filled block.
10. **Game art** only for actual game things (a boss, a biome, an item). Never as navigation.
11. **Phone.** One column. Priority columns stay, the rest goes into expandable detail. The menu and any work that
    needs focus open in a bottom sheet (`dialog.sheet`). Nothing important sits under a sticky bar.
12. **Motion.** Nothing flips like a switch. A control answers in 180ms and settles back in 400ms, sheets take 240ms, one
    reveal 320ms, and a picture on a card drifts for 700ms. In HQ and the raid tool nothing loops. On the website Bing and Beti do: the scenes and their small drawings may play a story and answer
    a click, at most one on a page that gives instructions. They have no play or pause button. With
    reduced motion the small answers to a press or a pointer still play, and what carries you across a page doesn't. Every
    page reads and works if the motion scripts never load.
13. **Feedback.** A copy button says what was copied. An error says what failed and what to do next. Never say
    something was posted when it was only copied.
14. **Focus** is always visible (2px yellow ring, 2px offset) and goes to the next useful thing after an action.

Contrast, measured on `--ground`: ink 19.1, muted 9.5, action 13.2, success 10.8, warning 9.4, danger 7.9,
stale 9.7, edge 4.6, disabled 5.7. On the controls: ink on `--fill` 13.7, on `--raised` 9.2; muted on `--fill` 6.8,
on `--track` 10.1.

## Pressing and picking

Nothing you press has an outline, and nothing you press is see-through. Outlines belong to fields and notes, the things
you type in or read. Set on December 20, 2026: the outlined buttons, with a grey wash in the picked one, looked like
every other template.

- **A button is a solid block.** Yellow (`--action`) for the one main action, `--fill` for every other one, a little
  lighter (`--fill-hover`) under the pointer.
- **A choice of a few** (a team, an evening, an answer) is a `.seg`: the options sit in one black strip (`--track`)
  and the picked one is a raised block (`--raised`) in ink. The unpicked ones are muted words. Two to five options;
  more than that is a select.
- **Toggles** (any number of: roles, classes, abilities) are solid `--fill` blocks in a `.chips` row. A pressed one is
  raised, in ink, and a tick grows in front of its word.
- **Views of the same thing** (the parts of a page) stay `.tabs-line`: ink over the yellow line.

## Parts

`design/parts.html` draws each of these. Reach for one before writing a new one.

| Part | Class | Use it for |
|---|---|---|
| Buttons | `.btn`, `.btn.ghost`, `.btn.text`, `.btn.danger`, `.btn.small`, `.icon-btn` | One `.btn` in view. `.btn.ghost` is solid `--fill`, never outlined. `.icon-btn` always has an `aria-label`. |
| Choice | `.seg` with buttons, `aria-pressed` on the picked one | One of a few, picked in place: a team, an evening, an answer. The picked one is raised in the black track. |
| Toggles | `.chips` with `.chip-toggle` | Any number of: roles, classes, abilities. A pressed one is raised with a tick. |
| Fields | `input`, `select`, `textarea`, `.hint`, `.error` | The label sits above. The hint says what to type. The error replaces the hint. |
| Switch | `.sw` with `.switch` and `.sw-word` | A setting that takes effect at once. The word beside it says On or Off. |
| Rows | `.rows`, `.table` | Any list. A table stacks into labelled rows on phones. |
| State words | `.state.good`, `.warn`, `.bad`, `.stale`, `.off`, `.badge`, `.done` | What something is right now. `.done` stands where a finished button was. |
| Tabs | `.tabs-line` | Views of the same thing. The current one has the yellow underline. |
| Note | `.note` | One thing the reader has to know before they act. |
| Empty | `.empty` | A list with nothing in it. One line, what happens next, at most one quiet button. |
| Confirm | `.confirm` | The question before something is lost, in place of the button that opened it. |
| Dialog and sheet | `dialog`, `dialog.sheet` | Work that needs focus. A sheet on phones. |
| Toast | `.toast`, `.toast.bad`, `.toast-host` | What just happened, for a few seconds. Never the only place an error shows. |
| Copy line | `.copyline` | A value people copy: an address, a command, a link. |
| Steps | `.steps` | A real sequence, in order. |
| Progress | `.meters`, `.bar`, `.journey`, `.trophies` | How far the guild has got. |
| Menu | `.rail`, `.nav-group`, `.where`, `.nav-sheet` (in `shell.css`) | The one menu of HQ and the raid tool. |
| Loading | `.skel`, `.skel.line`, `.skel.title`, `.skel.card`, `.skel-frame` (in `shell.css`) | What is still coming, drawn where it will land, under the page's real title. A `.sr-only` status line says what is loading. |

## Words the interface uses

The same thing is said the same way in every project.

- **Times** are written the way a guildie says them: "7pm PST", "7:42pm PST", "Tue, Dec 15, 7pm PST". Twelve-hour, no
  ":00", lower-case am and pm, and always the zone, because raiders live in several. The game shows the player's own
  clock, so the addon leaves the zone off and says "In your local time" once.
- **How long ago** is spelled out: "just now", "5 minutes ago", "1 hour ago", "3 days ago". No "5 h ago".
- **Loading** names what is loading: "Loading the plan…". In HQ and the raid tool only a screen reader hears it, and the
  page shows its shape instead.
- **Saving** is quiet. A toast says what was saved and what it changes: "Boss setup saved. Tuesday's raid uses it now."
- **Errors** say what failed and what to do: "Couldn't reach the server. Check your connection and try again."
- **Confirms** name what goes: "Remove Onyxia from this raid night? Its assignments go with it." The buttons are the
  action and the way out, in the same words: "Remove it" and "Keep it". Never "Yes" and "No", never "Are you sure".
- **Empty lists** say why and what happens next: "No one has applied yet. New applications show up here."
- **Keyboard hints** (`<kbd>`) show only where a pointer isn't the faster way: search, and moving through a list.
- **A count** takes its noun and agrees with it: "1 raider", "12 raiders". Zero is a sentence, not "0".

## People, classes and roles

- **Class colours** are the game's own (`--class-warrior` and the rest). They colour a class icon's outline or a name
  in a roster, never a fill or a button. Four are too dark to read as text on our ground, so text uses the lighter
  `--class-text-*` where one exists.
- **Roles** are always tank, healer, melee, ranged, in that order, each with its icon (see "WoW icons") and its word.
- **You** are marked with the word "You" and the selected fill or a yellow underline. Yellow is the "yours" marker
  everywhere, which is why nothing else may be yellow.
- **Names** are shown as the player writes them. In a roster or an assignment a long name wraps. It isn't cut with an
  ellipsis where someone is looking for their own.

## Screen sizes

- **900px** is the one line between "phone or small tablet" and "wide". Below it HQ and the raid tool fold the menu into
  a bar with a sheet, and tables stack. The website's header folds a little sooner, at 860px.
- **HQ and the raid tool use the whole window.** A page has no width cap: it takes another column as it gets wider, at
  **1200px** (a side column), **1600px** (more columns, more air) and **2100px** (a third column). A row never just
  stretches across a wide screen, and long text keeps its own measure (about 70 characters). Look at 390, 768, 1280,
  1920 and 2560.
- **640px** and below, a dialog becomes a sheet and its buttons stack full width.
- Everything works at **320px** wide. Nothing is hidden on a phone that a raider needs mid-raid.
- **Pictures** ship in the sizes the page shows them. `python tools/photos.py` writes the AVIF and WebP copies beside
  each photo, and `python tools/photos.py --check` fails when a copy is missing.
  Every `<img>` has its width and height, so the page doesn't move when the picture arrives.

## Voice

The site exists to recruit. It should read like an officer answering someone in Discord: mostly serious, easy to talk
to, dry once in a while. The full guide is the `big-yikes-voice` skill. It has the method, the word list, the patterns
and our own before and after examples.

- Lead with what the guild does and what the reader does next. Facts over adjectives.
- Keep it adult. The art can be playful. The words don't speak for Bing and Beti or build on the picture.
- No slogan headings, no short payoff lines, no storybook lines. A page doesn't need a light line.
- The main action is always "Join the guild".
- Sentence case. No exclamation marks, no em dashes. "Guild" and "guildies".
- The old house lines about wiping are retired. `python tools/voice-check.py --rules` fails a page that uses one.

## Honest numbers

Nothing on the site is invented. Each fact has one home:

| Fact | Where it comes from |
|---|---|
| Founding year, raid nights and times, Discord invite, links | `content/guild.json` |
| Raids cleared before, with the photos | `years` in `content/guild.json`, newest first, from the guild's own Discord announcements |
| Group photos | `moments` in `content/guild.json`, oldest first, from the game's own dated screenshots. Captions say only what the picture shows. |
| Bosses down in the current raid, best pulls, who was in the last raid | `node tools/logs.mjs` reads the guild's public Warcraft Logs page and writes the `raid…` facts. The page always says which night they are from. HQ reads the same logs every ten minutes, and the browser shows its numbers when they are newer. |
| The next raid nights | Raid-Helper, through `stats.json` from HQ, read in the browser. Without it `/wow/` shows the usual week. |
| Open raid spots | `openings` in `content/guild.json`, or live from HQ's public feed when it carries `wow.needs`. The page names the specs and never says how many |
| Members, who is online, the Valheim world | `https://hq.yikesgaming.com/public/stats.json`, read in the browser |

When the live feed is down or old, the page says so in words and keeps working. The site never names a realm.

## Pages

A page is bands, top to bottom. `.band` is one section with a 1px rule above it. `.band-head` holds its title.
`.split` puts the title on the left and the content on the right from 960px up. `.stack` is a plain vertical run.

- **Home** (`src/pages/index.html`) recruits for WoW, in this order: the camp hero, progress up the mountain, the class
  picker and open spots, the guild's years, the people and the other things they do, the four joining steps, and one
  closing ask. Raid nights and times are said once, under the class picker.
- **Inner pages** start with `.page-hero` (title, one lead line, the main button) or `.page` for a reading page.
- **Link rows** (`.links`) are how a page offers several places to go: each row says what it does, and a `.badge`
  says where it leads when that is not this site ("Members", "In Discord", "On Wago").
- **Tables** (`.nights`) stack into labelled rows on phones.

The header is the wordmark, four links, and the join button. The footer repeats every link and ends with our own
copyright line. Pages carry no credits for game art. On phones the header shows the join button and a Menu button that
opens a sheet; without scripts the Menu button jumps to the footer links.

## The scenes

`assets/scenes/` holds the only illustrations on the site. All of them show Bing and Beti. Zev approved these four on
December 17, 2026, and their puppets and small drawings on December 19; a new one needs its own OK. `assets/scenes/README.md` explains how they were made and how to replace them.

- **The camp** (home hero): Bing roasting a marshmallow, Beti beside the fire. `camp-wide-*`, and `camp-phone-*` on phones.
- **The climb** (home, raid progress): the mountain with a trail of one torch per boss. `climb-wide-*` and `climb-tall-*`.
- **The lake** (Yikesheim band and Valheim page): the longship at dusk. `lake-wide-*` and `lake-phone-*`.
- **The free seat** (home, closing ask): the camp with Beti's place on the log empty. `spot-wide-*` and `spot-phone-*`.

**The camp moves** (`assets/js/camp.js`). Bing and Beti are the living puppets described below, set over the still picture. Little
acts follow each other with a rest between: the marshmallow flares, he blows it out and it lights again, she bumps him, scares him
or pats him on the back. The same act never plays twice running. They look at the pointer, and react when they're tapped or when
someone points at the Join button. It starts only when GSAP, WebGL 2 and every piece have loaded within fifteen seconds. In every
other case the still picture is the whole hero. The picture as a whole never scales or pans.

**The settings are alive too** (`assets/js/world.js`). The camp, the free seat, the lake and the mountain are each drawn again in layers, and
the page moves them. One wind blows through everything in a scene: the treetops, the grass, the smoke, the flags and the pair's fur. One
fire lights everything near it: the ground, the trees, the log and the side of each face. The far layers follow the pointer a little
less than the near ones. The stars twinkle, the water carries a real reflection, snow blows off the summit, and now and then
something small happens: a shooting star, or eyes in the woods that blink and go. Nothing in the background may pull the eye from the
pair or the words. On a slow machine it draws a smaller picture, then every second frame. Without WebGL 2 the still stays.

**The free seat** is the same drawing with Beti gone (`data-scene="seat"`). Bing minds his marshmallow, looks at
the empty place, sighs, then notices you.

**The lake rocks** (`assets/js/lake.js`, home page and Valheim page). Bing rows, Beti doesn't. She waves, dances until the ship
wobbles and tells him to row faster. While the lake scrolls past, the ship sails a short way toward the hall (140 units of the
2400-wide drawing, 60 on a phone).

**The small drawings** (`assets/js/cameo.js`): the empty photo frame on the home page, Beti's LFM sign on `/join/`, the ready check on
`/wow/`, and Bing with a torch on the 404 page. Each is a `<div data-cameo="name">` around its still.

**The climb reads the page** (`assets/js/climb.js`). It draws one torch for each `<li data-state>` in the boss list, so
the picture can never disagree with the words. The pair walk up the trail, a torch lights for each boss that is down, and
the number in the title counts with them. When they arrive Beti cheers, Bing gets his breath back and they talk about the next
boss. Then they set out from camp again, and keep doing so. On those
later walks the torches stay lit and the number stays put: a loop never makes the page say less than the logs do. A torch
just jumps as they pass. Off screen they stand where they are.

## Bing and Beti in motion

**Read `design/ANIMATION.md` first.** It's the method: how a move is built, how the arms, hands and faces work, and what to check.

`design/mascots.html` is their character sheet: proportions, their faces, head angles, mouth shapes, hands and props, poses and
moves. It draws the real puppets, so it can't show something a scene can't do. Open it before writing a new act, and after any change
to the puppets. `node tools/mascot-sheets.mjs <outdir>` saves it as pictures.

**Who they are.** Bing worries. He expects the worst, moves in small quick steps, and is relieved before he is happy. Beti is loud and
sure of herself, uses her whole body and likes winding him up. They like each other. A joke at Bing's expense ends with him all right.

**Keeping them on model.**

- Both are always drawn at one scale. Bing is just over two heads tall, Beti a bit under three, and her horns reach his hairline.
- Heads, hands and fur come from the approved master. Anything drawn new uses its tones and about 13 units of ink. Never edit the master.
- An arm is one bent shape with no joint to see. It stretches a little when it's quick and is always the same length at rest.
- The fur is in front of the face. The fur stays with the head, and the skin, eyes, nose and mouth slide about behind it. No piece of the head bends. The body bends along a spine. Never slant
  or squash the picture. To go down, bend the knees. To change a pose,
  move the hips, never lengthen the legs.
- What they hold sits across the palm with the fingers over it.
- The head turns to a three-quarter view on each side. A side or back view needs a new drawing.
- They can touch each other, and a hand that touches lands where it should. Never let one cover the other's face for longer than a swing.

**Writing an act.** An act is one small thing that happens to somebody, two to seven seconds long.

1. One of them starts it. The other reacts 0.2 to 0.6 seconds later, never at the same moment.
2. The eyes go first, then the head, then the body.
3. A big move winds up the other way first, goes a little too far, then settles. `recoil`, `hop` and the rest already do this.
4. Big faces are short. Shock holds for under a second, then turns into something else.
5. Keep one of them quiet while the other is busy, and leave two or three seconds between acts.
6. End with `calm()` (or a cameo's `rest`), so the next act starts from a known place.

`BYMascots.make(who, pose, { scene })` gives a puppet. `strike('hips')` goes to a pose, `rest('hips')` makes it the one they come back to,
and `settle()` goes back. `face('smirk')` changes the face, `express('smirk')` takes the head and eyes with
it, `look(x, y)` aims the eyes, `hold('mug')` puts something in the hand and `talk('some words')` moves the mouth to the words. The poses
are in `POSES` and the moves in `DO` in `assets/js/mascots.js`. `puppet.js` only draws. The cut parts are in `assets/puppets/` (see its `README.md`).

## Motion

GSAP 3 core only, from jsDelivr with an integrity hash (`src/partials/gsap.html`). No plugins.

- `[data-rise]` fades a block up 18px the first time it scrolls into view. Blocks already on screen at load are
  never hidden first, so nothing flashes.
- `[data-wipe]` opens a photo from the left in `--t-reveal`, once, when it comes into view or is dragged into the reel.
  Photos on screen at load are left alone. Used on the years reel.
- The camp, the free seat, the lake, the climb and the small drawings above. Scenes loop, with a rest between rounds so the words next to them
  can be read. Reveals (`data-rise`, `data-wipe`) never loop: text and photos that have arrived stay put.
- Things to press answer back: a class jumps when picked, an emote on the wall throws a few copies of itself, a button
  gives a little when pressed. Poke Bing or Beti and they flinch where you poked and say something in a speech bubble; keep poking and
  they get annoyed (design/ANIMATION.md, "Being poked").
- Going between pages: the header stays put and the page under it fades over, the new one rising 12px (CSS view
  transitions, `--t-sheet` out, `--t-reveal` in). Browsers without them just load the page.
- The 404 picture drops in once.
- `BYSite.ambient(scene)` rests a scene while it's off screen. A background tab stops by itself. There's no play or pause button
  (Zev's call, December 20, 2026).
- **How things answer** (`brand.css`, the same in HQ and the raid tool). Write a transition as `color var(--t) var(--ease)`.
  `--t` is `--t-control` while the pointer or the focus is on a control and `--t-settle` once it has left, so a row of them
  leaves a soft trail. The parts inside a control follow it. A hover that moves something goes inside `@media (hover: hover)`.
- **What moves on hover, and how far.** A line grows in from the left under a menu entry or a tab: grey under the pointer,
  yellow on the current one. An arrow leans 4px the way it points. A name in a list moves 4px. A game icon grows by a
  tenth. A boss comes 6% closer on its card. A button gives when pressed. Text that isn't a control never moves.
- A section opens by growing (`details` in `brand.css`). A script that opens one and jumps to something inside adds
  `.at-once` first, or the jump measures a page that is still growing.
- Dialogs rise 10px as they arrive and leave a little faster. On a phone a sheet comes up from the bottom edge.
- The scenes play for everyone, also when the browser asks for reduced motion (Zev's call, December 19, 2026). Many people
  turn animations off in Windows for speed, and browsers report that the same way. The hover answers, opening sections and
  dialogs play for them too (December 20, 2026). Those visitors get no reveals, smooth
  scrolling or page fades. Since nothing can stop a scene, keep it calm: no flashing, and a rest between acts.
- `window.BYSite.motionOK` is the one place that answers "may this page animate".
- **Loading in HQ and the raid tool** (`shell.css`). A page shows its title and its shape at once. The blocks wait `--t-control`,
  then breathe slowly (ten of it a breath). What lands takes their place with no fade, a new page fades in, and pictures fade in as they arrive.
  Going between HQ and Raids the menu stays put and the page fades over. All of it is opacity, and it plays for everyone,
  reduced motion included (December 20, 2026).

## Seasonal theming

Big Yikes themes for holidays, so seasonal art is never part of the base design. `assets/js/season.js` sets
`<html data-season>` from the date (Halloween: Oct 1 to Nov 1; winter: Dec 1 to Jan 6) and decorations only draw
under `html[data-season="…"]` on sections marked `.season-deco`. In v5 a decoration is thin line art in `--line`
and `--muted`, never a colour change. Preview with `?season=halloween`, `?season=winter` or `?season=none`. Link
previews stay season-neutral because Discord caches them.

## WoW icons

One source and one folder, so every WoW page shows the same art.

- **Source**: Wowhead's icon set, the one behind https://www.wowhead.com/forever. Each icon has a name such as
  `spell_nature_starfall` or `classicon_druid`.
- **Where they live**: `assets/wow/icons/<name>.jpg`, 56 x 56. Pages load them from there, never from Wowhead's
  servers. `assets/wow/README.md` says whose art it is.
- **Find one**: `node tools/wow-icons.mjs --find "Starfall"` searches the Forever database and prints the icon
  name of each hit. Use the icon of the exact spell, item or boss when it has one. When it has none, pick the
  nearest thing a player would recognise (a class spell that does the same job) and skip the cog placeholder
  `trade_engineering`.
- **Use one**: write the name in double quotes in the page (`ico:"spell_nature_starfall"`), then run
  `node tools/wow-icons.mjs`. It fetches every named icon the repo lacks and lists files no page names.
  `node tools/check.mjs` fails when a page names an icon that is not in the folder.
- **Same thing, same icon**: classes use `classicon_<class>`. Roles: tank `ability_warrior_defensivestance`,
  healer `spell_holy_flashheal`, melee `ability_dualwield`, ranged `ability_marksmanship`. A job keeps one icon
  on every page (interrupt is `ability_kick`, magic dispel is `spell_holy_dispelmagic`).
- **Look**: square, hard corners, a 1px outline, shown at 16 to 56px. Round only inside a map token. Icons sit
  beside words and never replace them, so they carry `alt=""`.
- **Credit**: the art is Blizzard's, and the website's footer says so. HQ and raid pages carry no credits, sources or
  "where this comes from" lines (the guild owner, 2026-12-19). Who made what is written down in the repo instead.


## In the game

The guild's addons (`addon/BigYikesCore`, `addon/BigYikesEssentials`, `addon/BigYikesRecruitStats`) draw their own
windows: the daily update with raid signups, the boss assignments, the `/bigyikes` setup panel. They follow the same
rules, with the differences the game forces.

- **Colours** come from `BigYikesTokens`, the table `tools/tokens.mjs` writes to `addon/BigYikesCore/Tokens.lua`.
  `BigYikesCore/Style.lua` wraps it as `BigYikesUI`: `UI.c.ink`, `UI.color("warning")`, `UI.code("muted")` for chat
  text. An addon never writes a hex colour. `design-check.mjs` fails one that isn't a token.
- **Fonts** are the website's two, cut for the game by `auras/essentials/fonts.py`: Archivo at its widest, weight 800,
  for titles (`UI.title`), and Source Sans 3 at 600 and 700 (`UI.body`, `UI.strong`) under the name "Big Yikes Text".
  The game can't read a variable font and treats "Source" as a reserved name, hence the cut and the rename. Figures line
  up in all three. The text font keeps Latin with accents, Greek and Cyrillic, so most player names draw in it.
- **Sizes.** One unit in the game is about 1.4 screen pixels at 1080p. Text is never under 12 units, which is the
  website's 16px. Window titles are 17, section titles 14 or 15, body 13 or 14, meta 12.
- **Shape.** Windows 10, controls 5, lines 1 unit, the same as the sites. A full button is 44 units tall. The small
  button (`UI.small`, 24 tall) is for a row inside a window, where a full one would shout.
- **One yellow action per window.** In the daily update that is "Sign up" on the next raid. Every other button is the
  solid `fill` block, never outlined. A choice of a few sits in the black `track` with the picked one raised, as on
  the sites. A tab or nav entry is plain text, and the current one is ink over a 2-unit yellow line.
- **State is a word** here too: a dot and "Loaded", "Update ready", "Not installed". A switch has "On" or "Off" beside
  it. Yours is marked "You".
- **Chat lines** start with the guild's name in yellow and then speak in the game's own chat colours. A state inside a
  chat line uses `UI.code`.
- **Art** (buttons, switches, the window ground) is drawn by `auras/essentials/ui.py` from the same tokens, and
  `auras`' build copies it into both addons. Nothing is drawn by hand. `python ui.py` also writes preview pictures of
  each window to `auras/essentials/dist/`, which is the quickest way to look at a change without the game.
- **The aura pack** keeps its own look on screen (icons, bars and timers are the game's language), but its words use the
  same two fonts through the names "Big Yikes" and "Big Yikes Text", and its accents are the guild yellow.
- **No motion** beyond what the game does by itself.

A window can only be judged in the game, at the UI scale people play at. Look at it there before a release.

## Ship checks

Run all of these before a commit. Each prints what it checked and exits non-zero on a problem.

- `node tools/tokens.mjs --check`: every generated copy of the tokens and base styles matches `design/tokens.json`.
- `node tools/design-check.mjs`: no project writes a colour, size or duration outside the tokens, an uppercase label
  or a side stripe.
- `python tools/photos.py --check`: every photo has its smaller copies.
- `node tools/build.mjs --check`: every root page matches its source in `src/pages/`.
- `node tools/check.mjs`: every local link, anchor, asset, stylesheet `url()`, og image and WoW icon resolves; the
  camp and climb pieces exist; every page has lang, viewport and canonical.
- `python tools/voice-check.py --rules <pages>`: banned words, retired house lines, "clan", exclamation marks,
  em dashes and generic buttons. `--rules` runs offline and sends nothing. Without it the script also asks Jev
  about hype and vague claims, which needs the `TYPESAFE_API_KEY` setting.
- Look at the page at 390px and 1440px, once with scripts off and once with reduced motion on.
