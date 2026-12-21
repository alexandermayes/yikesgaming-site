# Trims the layers from puppets.mjs, packs each figure's into a sheet and writes where every layer sits (parts.json).
# Bing's head, at every step of its turn (turn.mjs), gets a sheet of its own: nothing but flat colour, so it is smaller saved without loss, and sharper.
# Needs Pillow.   python tools/puppet-pack.py <png dir> assets/puppets
import json, os, re, sys
from multiprocessing import Pool
from PIL import Image

src, dst = sys.argv[1], sys.argv[2]
PAD, SIDE = 6, 2048
TURN = re.compile(r'^bing-(fur|skin|nose|brow\d)-(f|[lr]\d)$')


def pack(sizes):
    """Lowest place each one fits, biggest first, on a skyline [x, y, width]. Phones take a sheet up to 4096 tall."""
    sky, spots = [[0, 0, SIDE]], {}
    for n, w, h in sorted(sizes, key=lambda c: (-c[2], -c[1])):
        best = None
        for i, (x, _, _) in enumerate(sky):
            if x + w > SIDE + PAD: break
            y = max(s[1] for s in sky if s[0] < x + w and s[0] + s[2] > x)
            if best is None or y < best[1]: best = (x, y)
        x, y = best; spots[n] = (x, y); left = []
        for s in sky:   # cut what it covers out of the skyline
            if s[0] < x: left.append([s[0], s[1], min(s[2], x - s[0])])
            if s[0] + s[2] > x + w: a = max(s[0], x + w); left.append([a, s[1], s[0] + s[2] - a])
        sky = sorted(left + [[x, y + h, w]])
    return spots, max(spots[n][1] + h for n, _, h in sizes)


def sheet(job):
    file, who, turn = job
    info = json.load(open(os.path.join(src, 'layers.json'))); (bx, by, _, _), scale = info['box'], info['scale']
    cut = []
    for n in info['names']:
        if not n.startswith(who + '-') or bool(TURN.match(n)) != turn: continue
        im = Image.open(os.path.join(src, n + '.png')).convert('RGBA'); box = im.getchannel('A').point(lambda a: 255 if a > 3 else 0).getbbox()
        cut.append((n[len(who) + 1:], im.crop(box), box))
    spots, tall = pack([(n, im.width + PAD, im.height + PAD) for n, im, _ in cut])
    assert tall <= 4096, f'{file}: the sheet is {tall} tall, and many phones stop at 4096'
    page, layers, r = Image.new('RGBA', (SIDE, tall), (0, 0, 0, 0)), {}, lambda v: round(v, 1)
    for n, im, box in cut:
        page.paste(im, spots[n])
        # u, v, width, height in the sheet; then left, top in the master's units; then 1 if it is on the second sheet
        layers[n] = [*spots[n], im.width, im.height, r(box[0] / scale + bx), r(box[1] / scale + by)] + [1] * turn
    to = os.path.join(dst, file + '.webp'); page.save(to, **({'lossless': True, 'quality': 90, 'method': 5} if turn else {'quality': 84, 'alpha_quality': 90, 'method': 6}))
    print(file, page.size, os.path.getsize(to) // 1024, 'KB')
    return who, scale, [file, SIDE, tall], layers


if __name__ == '__main__':
    os.makedirs(dst, exist_ok=True); parts = {}
    with Pool(3) as p:
        for who, scale, page, layers in p.map(sheet, [('bing', 'bing', False), ('bing-turn', 'bing', True), ('beti', 'beti', False)]):
            m = parts.setdefault(who, {'scale': scale, 'sheets': [], 'layers': {}}); m['sheets'].append(page); m['layers'].update(layers)
    parts['bing']['turn'] = json.load(open(os.path.join(src, 'layers.json')))['turn']   # where each point of his head goes as it turns
    open(os.path.join(dst, 'parts.json'), 'w', newline='\n').write(json.dumps(parts, separators=(',', ':')) + '\n')
