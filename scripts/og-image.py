"""Builds the link preview images (1200x630): public/og-de.png and public/og-en.png for the site,
and public/og/blog/<lang>-<slug>.png with the title for every blog post.
Run after changing name or role and after adding a post: python scripts/og-image.py (needs Pillow)."""
import re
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


def canvas():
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
    for i, color in enumerate(APPS):  # one dot per app, bottom right
        cx = W - 80 - (len(APPS) - 1 - i) * 30
        d.ellipse((cx - 8, 542, cx + 8, 558), fill=color)
    return img, d


def save(img, out):
    out.parent.mkdir(parents=True, exist_ok=True)
    img.save(out, optimize=True)
    print(out.relative_to(ROOT), out.stat().st_size // 1024, "KB")


def wrap(d, text, f, width):
    lines = [""]
    for word in text.split():
        test = f"{lines[-1]} {word}".strip()
        if d.textlength(test, font=f) <= width or not lines[-1]:
            lines[-1] = test
        else:
            lines.append(word)
    return lines


def render(lang):
    img, d = canvas()
    d.text((76, 250), NAME, font=font(104, 500), fill=TEXT)
    d.text((80, 390), ROLE[lang], font=font(32, 400), fill=MUTED)
    d.text((80, 530), "yfserver.de", font=font(28, 500), fill=MUTED)
    save(img, ROOT / f"public/og-{lang}.png")


def render_post(md):
    """Post preview: title (largest size that fits in three lines), name and site at the bottom."""
    lang, slug = md.parent.name, md.stem
    title = re.search(r"^title:\s*(.+)$", md.read_text(encoding="utf-8"), re.M).group(1).strip().strip("'\"")
    img, d = canvas()
    for size in (84, 74, 64, 56):
        f = font(size, 500)
        lines = wrap(d, title, f, W - 160)
        if len(lines) <= 3:
            break
    line_h = round(size * 1.12)
    y = 330 - len(lines) * line_h // 2
    d.text((80, y - 56), "Blog", font=font(28, 500), fill=FAINT)
    for i, line in enumerate(lines):
        d.text((76, y + i * line_h), line, font=f, fill=TEXT)
    d.text((80, 530), f"{NAME} · yfserver.de", font=font(28, 500), fill=MUTED)
    save(img, ROOT / f"public/og/blog/{lang}-{slug}.png")


for lang in ROLE:
    render(lang)
for md in sorted((ROOT / "src/content/blog").glob("*/*.md")):
    render_post(md)
