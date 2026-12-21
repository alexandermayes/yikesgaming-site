# yikesgaming.com

Website for the Big Yikes guild, served by GitHub Pages.

| Path | What |
|---|---|
| `src/pages/` | **The pages' sources.** Edit these, not the root HTML. `src/partials/` holds the shared head, the header and phone menu, the footer and the GSAP tag; `src/site.json` holds the assets cache version (`?v=`). |
| `content/guild.json` | The facts the pages render: Discord invite, founding year, raid nights and times, the current raid from the logs, the guild's years and their photos, open raid spots, meetup photos, links, Valheim host. Each list has a `_note` beside it saying where its entries come from. |
| `tools/build.mjs` | `node tools/build.mjs` writes the root pages from `src/`; `--check` fails if a root page drifted from its source (the mod-pin workflow runs it every hour). Sources can repeat a block per list entry (`<!--@each guild.key-->`) and show a block only when a fact exists (`<!--@if-->`, `<!--@unless-->`). It also writes `sitemap.xml` and `llms.txt` (see that row). |
| `tools/logs.mjs` | `node tools/logs.mjs` reads the guild's public Warcraft Logs page and writes bosses down, best pulls and the last raid's classes into `content/guild.json` (no player names). Needs the settings `WCL_CLIENT_ID` and `WCL_CLIENT_SECRET`. `--dry` prints without writing. Visitors see newer numbers than these on their own: HQ reads the same logs every ten minutes and `assets/js/raids.js` puts them over the page. Run it, then build, when the guild moves to a new raid. Between raids the row below does it. |
| `tools/raid-numbers.mjs`, `.github/workflows/raid-numbers.yml` | Keeps the published raid numbers current, for search engines and `llms.txt` readers. Three times a day the workflow copies raid progress from `hq.yikesgaming.com/public/stats.json` into `content/guild.json` and, when a number changed, builds, commits to `main` and tells Bing. No key needed. It only takes values shaped the way HQ writes them, never lowers the boss count and never switches raid. A red run means HQ's feed was down, odd, or two days behind on the logs. To publish right away, run it from the Actions tab. Pull before you build: this commits to `main` on its own. |
| `tools/guild-facts.mjs` | How both raid tools write `content/guild.json`: only the facts that changed, with every other line left as typed. |
| `tools/check.mjs` | `node tools/check.mjs`: every local link, anchor, asset, stylesheet `url()` and og image resolves; the camp and climb pieces exist; every page has lang, viewport and canonical. Every page search engines may list also needs its own title, a description, structured data that parses and a line in `sitemap.xml`. |
| `design/tokens.json`, `tools/tokens.mjs` | **The design system's one source.** Edit the JSON, run `node tools/tokens.mjs`, and it writes `assets/css/tokens.css` here plus the copies Big Yikes HQ, the raid tool and the addon carry. `--check` fails if any copy drifted. |
| `index.html` | Home page (generated). Recruiting first: raid progress, open spots, photos, how to join. |
| `wow/index.html` | WoW page (generated): raid nights, what each team brings, raid resources, guild ranks. |
| `join/index.html` | How to join (generated): the four steps from the invite to a guild rank. |
| `valheim/index.html` | Valheim join guide (generated): the install command, the quest log, troubleshooting. Mod versions in it are rewritten by the mod-pin workflow. |
| `valheim/hall/index.html` | Yikesheim Hall of Fame (generated): who is online, Moment of the week, world progress and leaderboards, all from `hq.yikesgaming.com/public/stats.json`. |
| `404.html` | Not-found page (generated). |
| `hyjal/index.html` | Sends old links on to the raid section of Big Yikes HQ, `hq.yikesgaming.com/raid/` (guild sign-in). The strats and room pictures live in the private `big-yikes-raid` repo. The page itself is in this repo's history up to `ff67488`. |
| `bot/` | Big Yikes Bot's About, Terms and Privacy pages (generated). Edit the wording in `src/pages/bot/`, then run the build. |
| `preview/index.html` | Redirect stub to the home page (kept for old links; `noindex`). |
| `assets/css/tokens.css`, `brand.css` | The shared design system: values, then base styles (type, buttons, fields, rows, state words, overlays). Rules in `DESIGN.md`. HQ carries generated copies. |
| `assets/css/site.css`, `valheim.css` | Website-only layout, and the parts only the Valheim pages use. |
| `assets/js/site.js` | Reveals, photo wipes, copy buttons, the phone menu, the photo reel. `camp.js` runs the two home campfires, `climb.js` the walk up the mountain, `lake.js` the longship and `cameo.js` the small drawings of Bing and Beti. `world.js` moves the settings behind them: wind, fire, water and stars. `puppet.js` and `mascots.js` are the pair themselves. `season.js` sets the seasonal theme; `progress.js` draws world progress. `raids.js` puts raid progress and the next raid nights from Big Yikes HQ over the published ones. |
| `assets/scenes/` | The illustrations (the camp, the climb, the lake and the free seat) and the pieces the animations move. Its `README.md` says how they were made. `tools/camp-scene.mjs` and `tools/climb-scene.mjs` draw them, `tools/walker-still.mjs` and `tools/cameo-stills.mjs` take the stills of the puppets, and `tools/scene-encode.py` encodes them. |
| `assets/puppets/` | Bing and Beti cut into layers so they can bend, talk and hold things. Its `README.md` says how. `tools/puppets.mjs`, `tools/turn.mjs`, `tools/limbs.mjs`, `tools/pair.mjs` and `tools/puppet-pack.py` make them. |
| `assets/gallery/` | Guild photos shown on the home page: raid clears listed in `years` and group photos listed in `moments`, both in `content/guild.json`. Zev approved all of them on December 17, 2026. Throne of Thunder, Naxxramas and Ulduar are screenshots he posted, with the character names left readable. Sunwell, Trial of the Crusader, Icecrown Citadel and the six group photos come from the game's own screenshots. Three of those have one character name blurred: Sunwell, the gnome line-up and the fire hawks. Dragon Soul, Naxxramas 2020, the bench, the Ahn'Qiraj battle tanks and the raid posing by a dead bug were added after that, and Zev approved them on December 18, 2026. Dragon Soul and the battle tanks have one name blurred each, and Naxxramas 2020 has two. The dead bug picture came from the guild Discord's #screenshots, not the game folder. |
| `assets/fonts/` | Archivo and Source Sans 3, served from here (both under the Open Font License; the licences sit beside them). |
| `assets/wow/` | Art from the game: icons (`node tools/wow-icons.mjs` fetches missing ones) and raid markers. |
| `assets/icons/` | Tabler icon set (SVG) used across the site. |
| `favicon.ico`, `assets/brand/favicon-96.png` | The tab icon, both scaled down from `assets/img/apple-touch-icon.png`. Google only shows a favicon whose size is a multiple of 48 pixels, which is why the pages link the 96 one. The `.ico` is for anything that asks for `/favicon.ico` without reading the page. |
| `assets/img/`, `assets/brand/`, `assets/valheim/` | Favicon, home-screen icon, link-preview images; the logo and stickers; Valheim item icons (credits in `CREDITS.txt`). |
| `tools/bump-mods.ps1`, `tools/build-modpack.ps1`, `.github/workflows/mods.yml` | The hourly mod-pin check: newer Thunderstore releases rewrite the installer, the page source and the zip, rebuild the pages, and commit. |
| `tools/render.ps1`, `tools/og-*.html` | Sources for the link-preview images. Re-render with `pwsh tools/render.ps1`. |
| `tools/voice-check.py` | Voice check for copy. `--rules` runs offline and catches the habits that make copy read as AI-written. |
| `tools/design-check.mjs` | `node tools/design-check.mjs` reads this site, HQ, the raid tool and the addons for what a rule can catch: a colour, size or duration that isn't a token, an uppercase label, a side stripe. `--list` prints the lines allowed by a `design-ok` note. |
| `tools/photos.py` | `python tools/photos.py` writes the smaller AVIF and WebP copies of each photo and logo; `--check` fails if one is missing. |
| `design/ANIMATION.md` | How Bing and Beti move: poses, timing, arms, faces and what to check. Read it before animating them. |
| `design/mascots.html` | Character sheets for Bing and Beti, drawn live from the puppets (not linked from the site). `tools/mascot-sheets.mjs` saves them as pictures. |
| `tools/film-scene.mjs` | Films one act of a scene frame by frame, to check an animation properly. `design/ANIMATION.md` says what to look for. |
| `design/parts.html`, `design/shell.css` | Every shared part drawn once (not linked from the site), and the menu HQ and the raid tool share. |
| `.claude/skills/big-yikes-design/`, `big-yikes-voice/` | Claude Code skills that keep new pages in the design system and the guild's voice. |
| `install`, `uninstall` | Short-URL copies of `valheim/install.ps1` and `valheim/uninstall.ps1` (so the command is `irm https://yikesgaming.com/install \| iex`). Copy them again whenever you edit the .ps1 files by hand; the mod-pin workflow re-copies them on every bump and fails its run if they drift. |
| `CNAME` | Tells GitHub Pages to serve this site at `yikesgaming.com`. |
| `robots.txt` | The site is open to search engines and AI crawlers; `/preview/`, `/tools/` and the short URLs are excluded. |
| `sitemap.xml`, `src/lastmod.json` | The sitemap (generated): every page that isn't `noindex`, with the day it last changed in Pacific time. `src/lastmod.json` is the build's memory of each page's fingerprint and that day, so a date only moves when the page does. Don't edit either by hand. If two branches both changed them, take either side and run the build. |
| `llms.txt`, `src/llms.txt` | The guild's facts as plain text for AI assistants (generated): who we are, raid nights, progress, what we've cleared, how to join and what each page is for. Edit `src/llms.txt`; the facts come from `content/guild.json`, so it follows the pages. |
| `tools/indexnow.mjs`, `.github/workflows/indexnow.yml`, the `<key>.txt` at the root | IndexNow tells Bing (which ChatGPT search and Copilot draw on) and a few other search engines which pages changed, so they don't wait for their next crawl. Google doesn't use it. The workflow runs on every push to `main` that changes `src/lastmod.json`, waits for GitHub Pages to publish, then sends the pages whose fingerprint changed; the mod-pin workflow does the same after its own commit. `node tools/indexnow.mjs` by hand sends every page, `--dry` prints without sending. The key is `indexNowKey` in `src/site.json` and the build writes the `<key>.txt` file; it is public on purpose, since search engines fetch it to confirm the ping came from this site. |
| Structured data | The home page's head has a JSON-LD block naming the site and the guild (name, logo, founding year, Discord and logs links); Google reads the site's name and logo from it. The WoW, join and Valheim pages have breadcrumbs. Keep them saying what the page says. |
| `.nojekyll` | Serves files as-is, without GitHub's Jekyll processing. |

Plain HTML, CSS and JS on GitHub Pages, with one step between editing and publishing: edit a source under `src/pages/` (or a fact in `content/guild.json`), run `node tools/build.mjs`, commit the sources and the generated pages together, push, and the site updates in about a minute. Never edit a generated root page by hand: the hourly workflow's `build.mjs --check` fails until it matches its source again. Node 22 is the only tool; there are no dependencies to install.

## First-time setup

1. **Create the GitHub repo.** On github.com, click **New repository**, name it (for example `yikesgaming-site`),
   and leave every "Initialize with" box unchecked.
2. **Push this folder:**
   ```
   git remote add origin https://github.com/<your-username>/yikesgaming-site.git
   git push -u origin main
   ```
3. **Turn on Pages.** In the repo, go to **Settings → Pages** and set **Source** to *Deploy from a branch*,
   with branch `main` and folder `/ (root)`. The custom domain fills in from the `CNAME` file.
4. **Point the domain at GitHub** in Network Solutions (Domains → yikesgaming.com → **Manage DNS** / Advanced DNS).
   First turn off any domain forwarding or "parked page" setting, then:

   | Type | Host | Value |
   |---|---|---|
   | A | @ | 185.199.108.153 |
   | A | @ | 185.199.109.153 |
   | A | @ | 185.199.110.153 |
   | A | @ | 185.199.111.153 |
   | CNAME | www | `<your-username>.github.io` |

   Remove any other `@` A record, plus the `*` (wildcard) record that points to Network Solutions' parking server
   (208.91.197.39).
5. **Enable HTTPS.** Once DNS has updated (minutes to a few hours), go back to **Settings → Pages** and tick
   **Enforce HTTPS** after the certificate is issued.

Optional: add a `play` A record pointing to `149.28.193.152` (the Vultr game server) to give it a name.
Test that Valheim's Join IP accepts `play.yikesgaming.com:2456` before putting it in the guide.

## Keep secrets out of this repo

The repo is public (that's what makes GitHub Pages free), so anything committed here, including old commits,
is readable by anyone. That's why the Valheim server password isn't on the site and lives in the guild Discord.
