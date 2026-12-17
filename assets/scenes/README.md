# Scenes

The illustrations on yikesgaming.com. All of them show Bing and Beti, the guild's mascots.

**Status: approved by Zev on December 17, 2026** for the public site: the camp, the climb, the lake and the free seat,
as they are in this folder. A new scene, or a new pose in one of these, needs its own OK before it ships. Add the date
here when it has one.

## What is here

| File | Size | Used for |
|---|---|---|
| `camp-wide-2400`, `camp-wide-1600` (`.avif`, `.webp`) | 16:9 | Home hero on screens wider than 700px |
| `camp-phone-1050` (`.avif`, `.webp`) | 1050 x 1350 | Home hero on phones. The right-hand part of the wide scene. |
| `lake-wide-2400`, `lake-wide-1600` (`.avif`, `.webp`) | 12:5 | The Yikesheim band on the home page and the Valheim page |
| `lake-phone-1000` (`.avif`, `.webp`) | 1000 wide | The same, on phones |
| `climb-wide-2400`, `climb-wide-1600` (`.avif`, `.webp`) | 24:13 | Raid progress on the home page: the mountain and the trail, with no torches or climbers |
| `climb-tall-1000` (`.avif`, `.webp`) | 1000 x 1300 | The same, on phones |
| `climb-bing.webp`, `climb-beti.webp` | 560 tall | The climbers `assets/js/climb.js` walks up the trail. Also the pair in the empty photo frame. |
| `spot-wide-2400`, `spot-wide-1600` (`.avif`, `.webp`) | 16:9 | The closing ask on the home page: the camp with Beti's seat free |
| `spot-phone-1050` (`.avif`, `.webp`) | 1050 x 1350 | The same, on phones |
| `camp-patch.webp`, `camp-bing.webp`, `camp-beti-l.webp`, `camp-beti-r.webp`, `camp-flames.svg` | pieces | The parts `assets/js/camp.js` moves |
| `spot-patch.webp` | piece | The free seat without its fire or Bing, for `camp.js`. Bing and the flames are the camp's. |
| `lake-patch.webp`, `lake-boat.webp`, `lake-fore.webp` | pieces | The parts `assets/js/lake.js` moves |

## How they were made

`node tools/camp-scene.mjs <outdir>` draws the camp, the free seat and the lake as flat vector shapes and writes PNGs.
`node tools/climb-scene.mjs <outdir>` does the same for the mountain and the two climbers. Both share the drawing parts
in `tools/scene-kit.mjs`. Everything around the pair is a new drawing. Bing and Beti are not redrawn: their heads, hands, fur and feet
are cut from the approved master drawing, and only the pose, the seat and the firelight are new. The master is
private. The script reads it from the brand repo and never changes it.

Run from a worktree, set `BY_HOME` to the big-yikes home folder so the scripts can find the brand repo and
Playwright, for example `BY_HOME=C:/Users/you/code/big-yikes node tools/camp-scene.mjs out`.

No image generator was used.

The PNGs were then encoded with Pillow: AVIF at quality 58, WebP at quality 84, the cut-out pieces as WebP at
quality 86.

## The camp's moving pieces

The camp is drawn on a 2400 x 1350 canvas. `camp.js` places each piece by its position on that canvas, so the
pieces sit exactly on the still picture:

| Piece | Left, top | Width x height |
|---|---|---|
| `camp-patch` (the trees, ground and fire with nobody in front) | 1080, 440 | 1300 x 710 |
| `camp-beti-l` (Beti's left claw) | 1680, 590 | 240 x 340 |
| `camp-beti-r` (Beti's right claw) | 2110, 590 | 240 x 340 |
| `camp-bing` (Bing, the stick and the marshmallow) | 1250, 520 | 560 x 620 |
| `camp-flames.svg` | whole canvas | groups `.fire` (`.f1 .f2 .f3`) and `.mallow` |

The phone picture is the slice from x 1085 to x 2335.

If you redraw the scene, render the pieces from the same run so they still line up, and check the last frame of the
animation against the still. `node tools/check.mjs` fails if a piece is missing.

The free seat is the same canvas with Beti gone. `spot-patch` sits where `camp-patch` does (1080, 440, 1300 x 710),
and `camp.js` puts the camp's Bing and flames over it.

## The lake's moving pieces

The lake is drawn on a 2400 x 1000 canvas. All three pieces cover the same box, left 1240, top 80, 1160 x 790:

| Piece | What it holds |
|---|---|
| `lake-patch` | The water, the hall and the far shore with no ship |
| `lake-boat` | The longship with Bing and Beti in it (drawn at 1.5x for sharpness, transparent around it) |
| `lake-fore` | The near shore, trees and shade that sit in front of the ship |

`lake.js` rocks the ship about the keel at 1912, 812. The phone picture is the 1000 x 1000 slice from x 1400.

## The climb's moving pieces

The trail is drawn into the picture. `climb.js` holds the same trail as a list of points (`climb-points.json` from the
drawing script) and puts a torch, the footprints and the climbers on it. If you redraw the trail, copy the new points
into `climb.js`.

## Replacing a scene

Keep the file names and sizes and nothing else needs to change. If the sizes change, update the `width` and
`height` on the `<img>` tags in `src/pages/index.html` and the crop values under `.camp`, `.climb` and `.seat-scene` in `assets/css/site.css`.
