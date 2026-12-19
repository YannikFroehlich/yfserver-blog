"""Builds the cover of a blog post: src/assets/blog/<slug>/cover.webp (1600x900, no text, so it fits both languages).

    python scripts/cover.py <slug> <#color> <image> [<image> ...]      (needs Pillow)

Screenshots: one stands in the middle, with two the first one stands in front. Square images (app icons) stand in a row.
Use only images with sample data."""
import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
W, H = 1600, 900
BG = "#0a0a0b"


def place(canvas, im, x, y, w, radius):
    """Pastes an image at width w with rounded corners, a soft shadow and a faint edge."""
    h = round(im.height * w / im.width)
    im = im.resize((w, h), Image.LANCZOS)
    mask = Image.new("L", (w * 4, h * 4), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, w * 4 - 1, h * 4 - 1), radius * 4, fill=255)
    mask = ImageChops.multiply(mask.resize((w, h), Image.LANCZOS), im.getchannel("A"))
    shadow = Image.new("L", canvas.size, 0)
    shadow.paste(mask.point(lambda v: v * 7 // 10), (x, y + 24))
    canvas.paste("#000000", (0, 0), shadow.filter(ImageFilter.GaussianBlur(36)))
    canvas.paste(im, (x, y), mask)
    edge = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    ImageDraw.Draw(edge).rounded_rectangle((0, 0, w - 1, h - 1), radius, outline=(255, 255, 255, 46), width=2)
    canvas.paste(edge, (x, y), edge)


def cover(color, images):
    canvas = Image.new("RGB", (W, H), BG)
    glow = Image.new("L", (W, H), 0)
    d = ImageDraw.Draw(glow)
    d.ellipse((-250, -450, 1000, 500), fill=150)
    d.ellipse((900, 450, 1900, 1200), fill=90)
    canvas.paste(color, (0, 0), glow.filter(ImageFilter.GaussianBlur(170)))
    if all(im.width == im.height for im in images):
        n, gap = len(images), 56
        size = min(340, (W - 240 - gap * (n - 1)) // n)
        x = (W - n * size - (n - 1) * gap) // 2
        for im in images:
            place(canvas, im, x, (H - size) // 2, size, round(size * .23))
            x += size + gap
    elif len(images) == 1:
        place(canvas, images[0], 150, 84, 1300, 22)
    else:
        place(canvas, images[1], 90, 80, 1020, 18)
        place(canvas, images[0], 470, 280, 1040, 20)
    return canvas


if __name__ == "__main__":
    if len(sys.argv) < 4:
        sys.exit(__doc__)
    slug, color, *files = sys.argv[1:]
    if not (ROOT / f"src/content/blog/de/{slug}.md").exists():
        sys.exit(f"no post src/content/blog/de/{slug}.md")
    out = ROOT / f"src/assets/blog/{slug}/cover.webp"
    out.parent.mkdir(parents=True, exist_ok=True)
    cover(color, [Image.open(f).convert("RGBA") for f in files]).save(out, quality=88, method=6)
    print(out.relative_to(ROOT), out.stat().st_size // 1024, "KB")
