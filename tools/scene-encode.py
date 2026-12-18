# Encodes the PNGs from camp-scene.mjs and climb-scene.mjs into the files the site serves (assets/scenes/README.md lists them).
# Stills: AVIF at quality 58 and WebP at 84. Cut-out pieces: WebP at 86. Needs Pillow with AVIF support.
#
#   python tools/scene-encode.py <png dir> assets/scenes
import os, shutil, sys
from PIL import Image

src, dst = sys.argv[1], sys.argv[2]

def load(name): return Image.open(os.path.join(src, name + '.png'))
def fit(im, w): return im if im.width == w else im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)

def still(name, out, w):
    im = fit(load(name).convert('RGB'), w)
    im.save(os.path.join(dst, out + '.avif'), quality=58, speed=4)
    im.save(os.path.join(dst, out + '.webp'), quality=84, method=6)

def piece(name, w, clear=True):
    fit(load(name).convert('RGBA' if clear else 'RGB'), w).save(os.path.join(dst, name + '.webp'), quality=86, method=6)

for n in ['camp', 'spot']:
    still(n + '-wide', n + '-wide-2400', 2400); still(n + '-wide', n + '-wide-1600', 1600); still(n + '-phone', n + '-phone-1050', 1050)
still('lake-wide', 'lake-wide-2400', 2400); still('lake-wide', 'lake-wide-1600', 1600); still('lake-phone', 'lake-phone-1000', 1000)
still('climb-wide', 'climb-wide-2400', 2400); still('climb-wide', 'climb-wide-1600', 1600); still('climb-tall', 'climb-tall-1000', 1000)
# The patches are as big as their box. The pieces that turn are kept at 1.5x so they stay sharp.
piece('camp-patch', 1300, False); piece('spot-patch', 1300, False); piece('lake-patch', 1160, False); piece('lake-fore', 1160)
piece('camp-beti-l', 360); piece('camp-beti-r', 360); piece('camp-bing', 975); piece('lake-boat', 1740)
for n in ['climb-bing', 'climb-beti']:   # 560 tall
    im = load(n).convert('RGBA'); im.resize((round(im.width * 560 / im.height), 560), Image.LANCZOS).save(os.path.join(dst, n + '.webp'), quality=86, method=6)
shutil.copyfile(os.path.join(src, 'camp-flames.svg'), os.path.join(dst, 'camp-flames.svg'))
