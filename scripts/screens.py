"""Writes an 800 px wide copy (<name>-800.webp) next to every project screenshot in public/screens/,
so phones load the small one (srcset in [...path].astro). Run after adding screenshots: python scripts/screens.py"""
from pathlib import Path

from PIL import Image

for src in sorted((Path(__file__).resolve().parent.parent / "public/screens").glob("*.webp")):
    if src.stem.endswith("-800"):
        continue
    im = Image.open(src)
    im.resize((800, round(im.height * 800 / im.width)), Image.LANCZOS).save(src.with_name(f"{src.stem}-800.webp"), quality=85, method=6)
    print(src.name)
