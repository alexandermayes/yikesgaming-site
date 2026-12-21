# The puppets

Bing and Beti cut into layers, so they can bend, talk and hold things. `assets/js/puppet.js` draws them and `assets/js/mascots.js` moves
them. Every place they move uses these: the camp, the free seat, the climb, the lake and the small drawings.

| File | What it holds |
|---|---|
| `bing.webp`, `beti.webp` | Every layer of each one, except Bing's head |
| `bing-turn.webp` | Bing's head at every step of its turn: fur, skin, nose and brows. Flat colour, so it is saved without loss |
| `parts.json` | Where each layer is on its sheet, and where it goes in the drawing, in the master's units (1080 square). `turn` is where each point of Bing's head goes as it turns |

`node tools/puppets.mjs <outdir>` cuts the layers from the approved master and draws the parts it doesn't have: the
sides the arms used to cover, Bing's angry brows, drops and tears, and the things they hold. The bodies have no arms and no legs. `tools/limbs.mjs`
draws those and the hands, straight, and `mascots.js` bends them. The feet are the master's own. A head is the fur (`skull` or
`mane`) with a hole in it, and the skin (`face`) that slides about behind it. Bing's head (`fur` and `skin`) is drawn seven times: `-l0` as the master has it,
`-l1` and `-l2` on the way round, `-f` from the front, then `-r2` to `-r0` out to the other side, mirrored and lit from our left. The master has no front view, so
`tools/turn.mjs` draws one, marks which points answer each other, and works out the steps between. The eyes and mouths aren't here: `mascots.js` paints them as they move. The master's own two mouths are (`own`). Then
`python tools/puppet-pack.py <outdir> assets/puppets` packs the sheets. Every hand comes as its palm and as its back (`-k`). Legs, soles, pack, flag, staff, lantern and oar are in `tools/pair.mjs`,
which the scenes share.

The master is private and is only read, never changed. Only finished pictures are kept here, never its vector shapes. Keep
`BY_SCENE_CACHE` outside this repo for the same reason. No image generator was used.

How they should move is in `design/ANIMATION.md`. To check a change, open `design/mascots.html`. If a first pose or a prop changed, run `node tools/cameo-stills.mjs` and `node tools/walker-still.mjs` as well.
