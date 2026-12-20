# Scenes

The illustrations on yikesgaming.com. All of them show Bing and Beti, the guild's mascots.

**Status: approved.** Zev approved the first versions on December 17, 2026, and the detailed redraw, the moving puppets and the small
drawings on December 19, 2026. A new scene, or a new pose in one of these, needs its own OK before it ships.

## What is here

| File | Size | Used for |
|---|---|---|
| `camp-wide-2400`, `camp-wide-1600` (`.avif`, `.webp`) | 16:9 | Home hero on screens wider than 700px |
| `camp-phone-1050` (`.avif`, `.webp`) | 1050 x 1350 | Home hero on phones. The right-hand part of the wide scene. |
| `lake-wide-2400`, `lake-wide-1600` (`.avif`, `.webp`) | 12:5 | The Yikesheim band on the home page and the Valheim page |
| `lake-phone-1000` (`.avif`, `.webp`) | 1000 wide | The same, on phones |
| `climb-wide-2400`, `climb-wide-1600` (`.avif`, `.webp`) | 24:13 | Raid progress on the home page: the mountain and the trail, with no torches or climbers |
| `climb-tall-1000` (`.avif`, `.webp`) | 1000 x 1300 | The same, on phones |
| `climb-bing.webp`, `climb-beti.webp` | 560 tall | The climbers `assets/js/climb.js` walks up the trail. Only the stand-in until the puppets load. |
| `spot-wide-2400`, `spot-wide-1600` (`.avif`, `.webp`) | 16:9 | The closing ask on the home page: the camp with Beti's seat free |
| `spot-phone-1050` (`.avif`, `.webp`) | 1050 x 1350 | The same, on phones |
| `set-camp`, `set-lake`, `set-climb-wide`, `set-climb-tall` (`.webp`, and `-s.webp` for phones) | layers | Each setting in layers, for `assets/js/world.js` to move. The free seat uses the camp's. |
| `sets.json` | | Where each layer sits, and the stars and blades of grass, which are drawn live |
| `camp-hearth.webp` | piece | The logs and stones that go in front of the fire, for `assets/js/camp.js` |
| `cameo-photo.webp`, `cameo-join.webp`, `cameo-ready.webp`, `cameo-lost.webp` | 960 or 560 wide | Stills of the small drawings in `assets/js/cameo.js`. `node tools/cameo-stills.mjs` takes them. |
| `lake-sail.webp`, `lake-hull.webp` | pieces | The longship, in front of and behind the pair in `assets/js/lake.js` |

## How they were made

`node tools/camp-scene.mjs <outdir>` draws the camp, the free seat and the lake as flat vector shapes and writes PNGs.
`node tools/climb-scene.mjs <outdir>` does the same for the mountain and Beti as a climber. Both share the drawing parts
in `tools/scene-kit.mjs`. Everything around the pair is a new drawing. Bing and Beti are not redrawn: their heads, hands and fur
are cut from the approved master drawing, and so are the climbers' feet. Only the pose, the legs and soles they sit with
at the camp, Bing's upper arm, the seat and the firelight are new.
The master is private. The script reads it from the brand repo and never changes it.

Bing's climber, `climb-bing.webp`, is a picture of his puppet: `node tools/walker-still.mjs`, with the site served on 4180, the same
way `tools/cameo-stills.mjs` takes the small drawings. That way the still and the walking Bing match, staff in one hand and lantern
in the other. Run it again whenever the puppet sheets change.

Two things make the pair sit in the picture. Where one of them holds something, the script draws the figure, then the
stick, staff or oar across the palm, then the same hand's fingers again on top, so the hand closes round it. To seat
them, it cuts each body along its own fur line and sets it on the log. Their short legs stick straight out over the
front of the log, so what shows of each leg is a stub of fur from under the belly and the sole of the foot, toes up.
Bing's roasting arm is the master's forearm and fist turned about the elbow, with a drawn upper arm joining it to his
shoulder. Those legs, the soles and that upper arm are the only parts of either mascot that are drawn here. They use
the master's own three tones and ink weight. The one other addition is the edge of the body that the raised or turned arms used to
cover: Bing's side, and a few units of ink, rim light and fur under Beti's arms.

To draw only some of the pictures while you work, name them: `node tools/camp-scene.mjs out camp-wide,lake-wide`, or
`node tools/climb-scene.mjs out walkers` (`wide` and `tall` are the two mountains). Set `BY_SCENE_CACHE` to a folder
and the script keeps the cut-out mascot parts there between runs, which takes a run from minutes to seconds. That
folder holds pieces of the private master, so keep it outside this repo.

Run from a worktree, set `BY_HOME` to the big-yikes home folder so the scripts can find the brand repo and
Playwright, for example `BY_HOME=C:/Users/you/code/big-yikes node tools/camp-scene.mjs out`.

No image generator was used.

`python tools/scene-encode.py <outdir> assets/scenes` then encodes the PNGs with Pillow: AVIF at quality 58, WebP at
quality 84, the cut-out pieces as WebP at quality 86.

## The camp's moving pieces

The camp is drawn on a 2400 x 1350 canvas, and everything is placed by its position on it, so what moves sits exactly on the still.
In the drawing scripts, `layer('name')` starts a new layer. `set()` in `tools/scene-kit.mjs` renders each one, and
`python tools/set-pack.py <outdir>/sets assets/scenes` packs them. How each layer moves (how deep it is, whether it sways, whether the fire
lights it) is in `SETS` in `world.js`. A layer called `live` is left out, because the page draws that part itself.

`camp-hearth` sits at 1040, 1000, 420 x 220. The flames are drawn live at 1205, 1096. Bing and Beti are the
puppets in `assets/puppets/`, drawn at 0.86 of the master's size.

The phone picture is the slice from x 1085 to x 2335.

If you redraw the scene, render the pieces from the same run so they still line up, and check the last frame of the
animation against the still. `node tools/check.mjs` fails if a piece is missing.

The free seat is the same canvas with Beti gone.

## The lake's moving pieces

The lake is drawn on a 2400 x 1000 canvas. `lake-sail` and `lake-hull` are the longship in two halves, with Bing and Beti between them (drawn at
1.5x for sharpness). Both cover the same box: left 1240, top 30, 1160 x 840. The rest is `set-lake`. The water in it is drawn live, with the hall, the
trees and the ship upside down in it.

`lake.js` rocks the ship about the keel at 1912, 812. The phone picture is the 1000 x 1000 slice from x 1400.

## The climb's moving pieces

The trail is drawn into the picture. `climb.js` holds the same trail as a list of points (`climb-points.json` from the
drawing script) and puts a torch, the footprints and the climbers on it. If you redraw the trail, copy the new points
into `climb.js`.

## Replacing a scene

Keep the file names and sizes and nothing else needs to change. If the sizes change, update the `width` and
`height` on the `<img>` tags in `src/pages/index.html` and the crop values under `.camp`, `.climb` and `.seat-scene` in `assets/css/site.css`.
