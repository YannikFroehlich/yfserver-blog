"""Builds the link preview images public/og-de.png and public/og-en.png (1200x630).
Run after changing name or role: python scripts/og-image.py (needs Pillow)."""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
FONT = ROOT / "public/yfserver/fonts/geist-latin.woff2"
W, H = 1200, 630
BG, TEXT, MUTED, FAINT = "#0a0a0b", "#ededeb", "#8b8b87", "#55554f"
APPS = ["#c2a276", "#3b82f6", "#ff916b", "#14b8a6"]  # Lunora, MyTools, RoundRush, Nexora
NAME = "Yannik Fröhlich"
ROLE = {
    "de": "Softwareentwicklung · Web, Windows, Android · Self-Hosting",
    "en": "Software development · Web, Windows, Android · Self-hosting",
}


def font(size, weight):
    f = ImageFont.truetype(str(FONT), size)
    f.set_variation_by_axes([weight])
    return f


def render(lang):
    img = Image.new("RGB", (W, H), BG)
    # soft light in the app colors, like the top of the site
    glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    g = ImageDraw.Draw(glow)
    for i, color in enumerate(APPS):
        x = 180 + i * 280
        g.ellipse((x - 260, -320, x + 260, 180), fill=color + "55")
    img.paste(glow.filter(ImageFilter.GaussianBlur(110)), (0, 0), glow.filter(ImageFilter.GaussianBlur(110)))

    d = ImageDraw.Draw(img)
    d.text((80, 72), "yfserver", font=font(34, 600), fill=TEXT)
    d.text((80 + d.textlength("yfserver", font=font(34, 600)), 72), ".", font=font(34, 600), fill=FAINT)
    d.text((76, 250), NAME, font=font(104, 500), fill=TEXT)
    d.text((80, 390), ROLE[lang], font=font(32, 400), fill=MUTED)
    d.text((80, 530), "yfserver.de", font=font(28, 500), fill=MUTED)
    for i, color in enumerate(APPS):  # one dot per app, bottom right
        cx = W - 80 - (len(APPS) - 1 - i) * 30
        d.ellipse((cx - 8, 542, cx + 8, 558), fill=color)
    out = ROOT / f"public/og-{lang}.png"
    img.save(out, optimize=True)
    print(out, out.stat().st_size // 1024, "KB")


for lang in ROLE:
    render(lang)
