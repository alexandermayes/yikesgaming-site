# The puppets

Bing and Beti cut into layers, so they can bend, talk and hold things. `assets/js/puppet.js` draws them and `assets/js/mascots.js` moves
them. Every place they move uses these: the camp, the free seat, the climb, the lake and the small drawings.

| File | What it holds |
|---|---|
| `bing.webp`, `beti.webp` | Every layer of each one on a single sheet |
| `parts.json` | Where each layer is on the sheet, and where it goes in the drawing, in the master's units (1080 square) |

`node tools/puppets.mjs <outdir>` cuts the layers from the approved master and draws the parts it doesn't have: finished shoulders, the
edges a moved arm uncovers, the extra mouths, Bing's angry brows, drops and tears, and the things they hold. Then
`python tools/puppet-pack.py <outdir> assets/puppets` packs the sheets. Legs, soles, pack, flag, staff and oar are in `tools/pair.mjs`,
which the scenes share.

The master is private and is only read, never changed. Only finished pictures are kept here, never its vector shapes. Keep
`BY_SCENE_CACHE` outside this repo for the same reason. No image generator was used.

To check a change, open `design/mascots.html`. If a first pose or a prop changed, run `node tools/cameo-stills.mjs` as well.
