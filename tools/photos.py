"""Writes the smaller copies of the site's pictures, so a phone never downloads a desktop-size photo.

    python tools/photos.py            write what is missing (delete a copy to redraw it)
    python tools/photos.py --check    fail if a copy is missing

Guild photos: save the photo as assets/gallery/<name>-1920.jpg (1920 wide) and <name>-960.jpg, then run this. It adds <name>-960.avif,
-1280.avif and -1920.avif, which the home page offers first. The .jpg files are what a browser without AVIF gets.
Needs Pillow 11.3 or newer.
"""
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
GALLERY, BRAND = ROOT / "assets" / "gallery", ROOT / "assets" / "brand"

# original, copy, width, format, quality
JOBS = [(p, p.with_name(f"{p.stem[:-5]}-{w}.avif"), w, "AVIF", 55) for p in sorted(GALLERY.glob("*-1920.jpg")) for w in (960, 1280, 1920)]
JOBS += [
    (BRAND / "logo-wordmark.webp", BRAND / "logo-wordmark-small.webp", 200, "WEBP", 86),     # the mark in every header, 57px wide
    (BRAND / "raid-night.webp", BRAND / "raid-night-600.avif", 600, "AVIF", 62),
    (BRAND / "raid-night.webp", BRAND / "raid-night-900.avif", 900, "AVIF", 62),
    (BRAND / "yikesheim-sticker.webp", BRAND / "yikesheim-sticker.avif", 512, "AVIF", 65),
]


def main() -> int:
    missing = 0
    for src, out, width, fmt, quality in JOBS:
        if out.exists():
            continue
        if "--check" in sys.argv:
            missing += 1
            print(f"missing: {out.relative_to(ROOT).as_posix()} (run python tools/photos.py)", file=sys.stderr)
            continue
        im = Image.open(src)
        im = im.convert("RGBA" if "A" in im.getbands() else "RGB")
        if im.width != width:
            im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
        im.save(out, fmt, quality=quality, **({"speed": 3} if fmt == "AVIF" else {"method": 6}))
        print(f"wrote {out.relative_to(ROOT).as_posix()} {out.stat().st_size // 1024} KB (original {src.stat().st_size // 1024} KB)")
    if not missing and "--check" in sys.argv:
        print(f"photos: all {len(JOBS)} copies are there")
    return 1 if missing else 0


sys.exit(main())
