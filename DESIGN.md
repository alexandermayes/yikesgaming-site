# Big Yikes design system (v5)

The rulebook for yikesgaming.com, Big Yikes HQ and the raid tool. It replaced the v4 "BY Tactile" kit in December 2026.

One test decides every choice: a stranger wants to join after ten seconds on the public site, and a guildie knows
their job after ten seconds on a phone.

The look is a camp at blue hour. Near-black ground, off-white type, one guild yellow, and the illustrated scenes of
Bing and Beti doing the warm part. The interface stays out of the way.

## Where things live

| File | What it holds | Who edits it |
|---|---|---|
| `design/tokens.json` | Every colour, size, space, radius and duration. The only place they change. | You, by hand |
| `assets/css/tokens.css` | The same values as CSS variables. | `node tools/tokens.mjs` writes it |
| `assets/css/brand.css` | Base styles shared with HQ: type, buttons, fields, rows, state words, tabs, overlays, steps, progress. | You, by hand, here only |
| `assets/css/site.css` | Website-only layout: header, footer, bands, the hero, the camp scene, page parts. | You, by hand |
| `assets/css/valheim.css` | Parts only the Valheim pages use. | You, by hand |

`node tools/tokens.mjs` also writes the copies HQ and the raid tool carry. `node tools/tokens.mjs --check` fails when
any copy has drifted. Never edit a copy. If a value or a part is missing, add it here and regenerate.

## Rules

1. **One yellow action in view.** `--action` is for the main action, the focus ring and the current marker. Nothing
   else is yellow. Second actions are `.btn.ghost`, third are `.btn.text`. The header's "Join the guild" button goes
   quiet while the page's own main button (`data-main-cta`) is on screen.
2. **Space and 1px lines do the grouping.** No card around a paragraph, a list or a single value. A surface
   (`--surface`) is for a thing you act on as a unit: a dialog, an open editor, a selected person's detail.
3. **No lips, coins, medals, keycaps, icon boxes, pills, tinted washes, glass, gradients, side stripes or glow.**
   No uppercase labels. No small label above a heading.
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
12. **Motion.** 120ms for controls, 200ms for sheets and selection, 320ms for one reveal at most. In HQ, the raid
    tool and every page that gives instructions, nothing loops. The home page is the exception: its scenes may play a
    story, answer a click and keep a fire burning, and each one that keeps moving has a pause button. Reduced motion is
    static. Every page reads and works if the motion scripts never load.
13. **Feedback.** A copy button says what was copied. An error says what failed and what to do next. Never say
    something was posted when it was only copied.
14. **Focus** is always visible (2px yellow ring, 2px offset) and goes to the next useful thing after an action.

Contrast, measured on `--ground`: ink 19.1, muted 9.5, action 13.2, success 10.8, warning 9.4, danger 7.9,
stale 9.7, edge 4.6, disabled 5.7.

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
| Open raid spots | `openings` in `content/guild.json`, or live from HQ's public feed when it carries `wow.needs` |
| Members, who is online, the Valheim world | `https://hq.yikesgaming.com/public/stats.json`, read in the browser |

When the live feed is down or old, the page says so in words and keeps working. The site never names a realm.

## Pages

A page is bands, top to bottom. `.band` is one section with a 1px rule above it. `.band-head` holds its title.
`.split` puts the title on the left and the content on the right from 960px up. `.stack` is a plain vertical run.

- **Home** (`src/pages/index.html`) recruits for WoW, in this order: the camp hero, progress up the mountain, the class
  picker and open spots, the guild's years, the people and the other things they do, the four joining steps, and one
  closing ask. Raid nights and times are said once, in the hero.
- **Inner pages** start with `.page-hero` (title, one lead line, the main button) or `.page` for a reading page.
- **Link rows** (`.links`) are how a page offers several places to go: each row says what it does, and a `.badge`
  says where it leads when that is not this site ("Members", "In Discord", "On Wago").
- **Tables** (`.nights`) stack into labelled rows on phones.

The header is the wordmark, four links, and the join button. The footer repeats every link and carries the one
credit line for game art. On phones the header shows the join button and a Menu button that opens a sheet; without
scripts the Menu button jumps to the footer links.

## The scenes

`assets/scenes/` holds the only illustrations on the site. All of them show Bing and Beti. Zev approved these four on
December 17, 2026; a new one needs its own OK. `assets/scenes/README.md` explains how they were made and how to replace them.

- **The camp** (home hero): Bing roasting a marshmallow, Beti beside the fire. `camp-wide-*`, and `camp-phone-*` on phones.
- **The climb** (home, raid progress): the mountain with a trail of one torch per boss. `climb-wide-*` and `climb-tall-*`.
- **The lake** (Yikesheim band and Valheim page): the longship at dusk. `lake-wide-*` and `lake-phone-*`.
- **The free seat** (home, closing ask): the camp with Beti's place on the log empty. `spot-wide-*` and `spot-phone-*`.

**The camp moves** (`assets/js/camp.js`). Cut-out pieces sit over the still picture and play one gag: the marshmallow
flares, Bing leans back, Beti shakes a claw. After it the fire keeps burning and throws an ember now and then. Bing and
Beti are buttons, and a click pops one of the guild's emotes. It starts only when the fire is on screen, the tab is in
front, GSAP and every piece have loaded within three seconds, and the visitor has not asked for reduced motion. In every
other case the still picture is the whole hero. The picture itself never scales or pans.

**The free seat burns too.** It is the same drawing with Beti gone, so `camp.js` runs it as a second scene
(`data-scene="seat"`, pieces `spot-patch` and `camp-bing`). There is no gag: the fire catches, a few embers go up, and
Bing can be poked. The same rules decide whether it starts.

**The lake rocks** (`assets/js/lake.js`, home page only). The longship with Bing and Beti in it rolls gently on the water,
and while the lake scrolls past it sails a short way toward the hall (140 units of the 2400-wide drawing, 60 on a
phone). Poking Bing or Beti makes it lurch and settle. The pieces load only when the lake is near, and stacked at rest
they are the still picture, so nothing jumps when they appear. The Valheim page keeps the still lake.

**The climb reads the page** (`assets/js/climb.js`). It draws one torch for each `<li data-state>` in the boss list, so
the picture can never disagree with the words. The pair walk up the trail, a torch lights for each boss that is down, and
the number in the title counts with them. It plays once. With reduced motion they are already standing where they got to.

## Motion

GSAP 3 core only, from jsDelivr with an integrity hash (`src/partials/gsap.html`). No plugins.

- `[data-rise]` fades a block up 18px the first time it scrolls into view. Blocks already on screen at load are
  never hidden first, so nothing flashes.
- `[data-wipe]` opens a photo from the left in `--t-reveal`, once, when it comes into view or is dragged into the reel.
  Photos on screen at load are left alone. Used on the years reel.
- The camp, the free seat, the lake and the climb above.
- Things to press answer back: a class jumps when picked, an emote on the wall throws a few copies of itself, and Bing
  and Beti in the empty photo frame hop once when it comes into view and again when tapped.
- Going between pages: the header stays put and the page under it fades over, the new one rising 12px (CSS view
  transitions, `--t-sheet` out, `--t-reveal` in). Browsers without them just load the page.
- The 404 picture drops in once.
- `BYSite.ambient(scene)` adds the pause button to a scene that keeps moving. One press stops every scene on the page and
  is remembered for the visit. A scene off screen or in a background tab stops by itself.
- Controls use CSS transitions at `--t-control`. The sheet uses `--t-sheet`.
- `window.BYSite.motionOK` is the one place that answers "may this page animate".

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
  servers. `assets/wow/README.md` has the credit line.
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
- **Credit**: the art is Blizzard's. Any page that uses it says so and links Wowhead.


## Ship checks

Run all five before a commit. Each prints what it checked and exits non-zero on a problem.

- `node tools/tokens.mjs --check`: every generated copy of the tokens and base styles matches `design/tokens.json`.
- `node tools/build.mjs --check`: every root page matches its source in `src/pages/`.
- `node tools/check.mjs`: every local link, anchor, asset, stylesheet `url()`, og image and WoW icon resolves; the
  camp and climb pieces exist; every page has lang, viewport and canonical.
- `python tools/voice-check.py --rules <pages>`: banned words, retired house lines, "clan", exclamation marks,
  em dashes and generic buttons. `--rules` runs offline and sends nothing. Without it the script also asks Jev
  about hype and vague claims, which needs the `TYPESAFE_API_KEY` setting.
- Look at the page at 390px and 1440px, once with scripts off and once with reduced motion on.
