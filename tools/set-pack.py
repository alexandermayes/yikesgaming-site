# Packs the layers of the living settings (the set-* folders that camp-scene.mjs and climb-scene.mjs write) into one sheet per scene, with
# a smaller one for phones, and sets.json, which says where each layer sits in the sheet and in the scene. assets/js/world.js draws them.
#
#   python tools/set-pack.py <png dir> assets/scenes
import json, os, sys
from PIL import Image

src, dst = sys.argv[1], sys.argv[2]
# How sharp each layer needs to be. Far things are soft shapes in the mist, and a gradient needs next to nothing.
SIZE = {'sky': .5, 'moon': 1, 'mist1': .25, 'mist2': .25, 'left': .2, 'foot': .25, 'glow': .3, 'lamp': .3, 'peaks': .7, 'ridge': .6, 'far': .7, 'mid': .8, 'shade-bing': .5, 'shade-beti': .5}
PAD = 3
sets = {}
for d in sorted(os.listdir(src)):
    if not d.startswith('set-') or not os.path.isdir(os.path.join(src, d)): continue
    name, info = d[4:], json.load(open(os.path.join(src, d, 'set.json'), encoding='utf-8'))
    M, pics = info.pop('margin'), []
    for n in info.pop('names'):
        im = Image.open(os.path.join(src, d, n + '.png')).convert('RGBA'); b = im.getbbox()
        if n == 'sky': b = (200, b[1], 216, b[3])   # the same all the way across
        k = SIZE.get(n, .5 if n.startswith('cloud') else 1); im = im.crop(b); k = min(1, 2400 / im.width, k)
        pics.append([n, [b[0] - M, b[1] - M, b[2] - b[0], b[3] - b[1]] if n != 'sky' else [-M, b[1] - M, info['w'] + 2 * M, b[3] - b[1]], im.resize((max(2, round(im.width * k)), max(2, round(im.height * k))), Image.LANCZOS)])
    wide = max(p[2].width for p in pics) + 2 * PAD; pics.sort(key=lambda p: -p[2].height); spots, shelves, y = {}, [], 0
    for n, box, im in pics:   # shelves, tallest first
        w, h = im.width + 2 * PAD, im.height + 2 * PAD
        s = next((s for s in shelves if s[0] + w <= wide and h <= s[2]), None)
        if not s: s = [0, y, h]; shelves.append(s); y += h
        spots[n] = (s[0] + PAD, s[1] + PAD); s[0] += w
    sheet = Image.new('RGBA', (wide, y))
    for n, box, im in pics:
        x0, y0 = spots[n]
        sheet.paste(im.resize((im.width + 2, im.height + 2)), (x0 - 1, y0 - 1)); sheet.paste(im, (x0, y0))   # a pixel of itself round the edge, so nothing bleeds
    info['layers'] = {n: box + [round(v, 5) for v in (spots[n][0] / wide, spots[n][1] / y, im.width / wide, im.height / y)] for n, box, im in pics}
    for size, k in (('', 1), ('-s', .55)):
        out = os.path.join(dst, 'set-' + name + size + '.webp'); s = sheet if k == 1 else sheet.resize((round(wide * k), round(y * k)), Image.LANCZOS); s.save(out, quality=76, alpha_quality=80, method=6)
        print(out, s.size, os.path.getsize(out) // 1024, 'KB')
    sets[name] = info
json.dump(sets, open(os.path.join(dst, 'sets.json'), 'w'), separators=(',', ':'))
print('sets.json', os.path.getsize(os.path.join(dst, 'sets.json')) // 1024, 'KB')
