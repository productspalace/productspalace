"""
Web derivatives of the supplied Serenova images (see /asset-manifest.md, "Serenova").

The supplied files in public/assets/serenova/ are 2-3 MB PNG/JPEG masters with spaces in
their names. They are never modified, renamed or moved. This script writes resized WebP
copies with URL-safe names to public/assets/serenova/web/<id>-<width>.webp, at the widths in
WIDTHS (never upscaled: a master narrower than a width is skipped, and its own width is
always written). Aspect ratios and compositions are untouched: nothing is cropped.

Run from the project root:  python scripts/serenova-derivatives.py
Requires Pillow (pip install pillow). Re-run after replacing a master, then update the
width/height in src/content/assets.ts if the master's size changed.
"""

from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "public/assets/serenova"
OUT = SRC / "web"
WIDTHS = (640, 1080, 1600)
QUALITY = 80

# id -> supplied master. Ids are what src/content/assets.ts references.
SOURCES = {
    "exterior-evening": "Evening balcony with standing man-3.png",
    "exterior-facade": "Man enjoying the balcony view-1.png",
    "exterior-corner": "Daytime estate corner with realistic scale-7.png",
    "exterior-entrance-portal": "Serenova Heights Entrance Portal-1.png",
    "exterior-entrance-drive": "Serenova Heights Limestone Entrance-5.png",
    "exterior-entrance-corner": "Serenova Heights Limestone Entrance View-6.png",
    "exterior-green": "Serenova Heights Limestone Entrance Panorama-2.png",
    "aerial-street": "Serenova Heights Aerial Property View-2.png",
    "aerial-estate": "Serenova Heights, Tropical Urban Living-1.png",
    "interior-dressing": "image_01.jpeg",
    "interior-dining-living": "image_02.jpeg",
    "interior-bedroom-art": "image_03.jpeg",
    "interior-bedroom-light": "image_04.jpeg",
    "interior-kitchen": "image_05.jpeg",
    "interior-living": "image_06.jpeg",
    "interior-living-stair": "image_07.jpeg",
    "interior-dining-kitchen": "image_08.jpeg",
    "interior-dining-stair": "image_10.jpeg",
    "interior-double-height": "image_13.jpeg",
}


def main() -> None:
    OUT.mkdir(exist_ok=True)
    for key, name in SOURCES.items():
        with Image.open(SRC / name) as im:
            im = im.convert("RGB")
            w, h = im.size
            widths = sorted({x for x in WIDTHS if x < w} | {min(w, max(WIDTHS))})
            for target in widths:
                size = (target, round(h * target / w))
                resized = im if size == im.size else im.resize(size, Image.LANCZOS)
                dest = OUT / f"{key}-{target}.webp"
                resized.save(dest, "WEBP", quality=QUALITY, method=6)
            print(f"{key:28s} {w}x{h} -> {', '.join(map(str, widths))}")

    # Open Graph images, 1200 x 627 (1.91 : 1). The evening render already has that ratio;
    # the aerial is centre-cropped to it.
    for name, key in (("og-serenova", "exterior-evening"), ("og-projects", "aerial-estate")):
        with Image.open(SRC / SOURCES[key]) as im:
            im = im.convert("RGB")
            w, h = im.size
            crop_h = round(w / 1.914)
            if crop_h < h:
                top = (h - crop_h) // 2
                im = im.crop((0, top, w, top + crop_h))
            im.resize((1200, 627), Image.LANCZOS).save(OUT / f"{name}.jpg", "JPEG", quality=82, optimize=True)
        print(f"{name}.jpg")


if __name__ == "__main__":
    main()
