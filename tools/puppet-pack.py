# Trims the layers from puppets.mjs, packs each figure's into one sheet and writes where every layer sits (parts.json).
# Needs Pillow.   python tools/puppet-pack.py <png dir> assets/puppets
import json, os, sys
from PIL import Image

src, dst = sys.argv[1], sys.argv[2]
info = json.load(open(os.path.join(src, 'layers.json')))
(bx, by, _, _), scale, PAD, SIDE = info['box'], info['scale'], 6, 2048
os.makedirs(dst, exist_ok=True)
parts = {}
for who in ('bing', 'beti'):
    cut = []
    for n in info['names']:
        if not n.startswith(who + '-'): continue
        im = Image.open(os.path.join(src, n + '.png')).convert('RGBA'); box = im.getchannel('A').point(lambda a: 255 if a > 3 else 0).getbbox()
        cut.append((n[len(who) + 1:], im.crop(box), box))
    cut.sort(key=lambda c: -c[1].height)
    x = y = row = 0; spots = {}
    for n, im, box in cut:   # shelves, tallest first
        if x + im.width + PAD > SIDE: x, y, row = 0, y + row, 0
        spots[n] = (x, y); x += im.width + PAD; row = max(row, im.height + PAD)
    sheet = Image.new('RGBA', (SIDE, y + row), (0, 0, 0, 0))
    layers = {}
    for n, im, box in cut:
        sheet.paste(im, spots[n]); r = lambda v: round(v, 1)
        # u, v, width, height in the sheet; then left, top in the master's units
        layers[n] = [*spots[n], im.width, im.height, r(box[0] / scale + bx), r(box[1] / scale + by)]
    sheet.save(os.path.join(dst, who + '.webp'), quality=84, alpha_quality=90, method=6)
    parts[who] = {'size': [SIDE, y + row], 'scale': scale, 'layers': layers}
    print(who, sheet.size, os.path.getsize(os.path.join(dst, who + '.webp')) // 1024, 'KB')
open(os.path.join(dst, 'parts.json'), 'w', newline='\n').write(json.dumps(parts, separators=(',', ':')) + '\n')
