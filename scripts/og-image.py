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


def logo(size):
    """public/yfserver/logo.svg (yf ligature, green dot) drawn with Pillow, 4x supersampled: no SVG renderer needed."""
    k = size * 4 / 64  # the SVG's 64-unit viewBox -> pixels
    im = Image.new("RGBA", (size * 4, size * 4), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    # faint edge like the header (.yf-mark::before), so the dark tile stays visible on the dark background
    d.rounded_rectangle((0, 0, size * 4 - 1, size * 4 - 1), radius=15 * k, fill="#121212", outline=(255, 255, 255, 33), width=round(k))
    w = 6 * k
    strokes = [
        [(15, 18), (28.4, 33)],
        [(34, 18), (22, 50)],
        [(41, 48)] + [(41 + 9 * t * t, 16 + 9 * (1 - t) ** 2) for t in (i / 12 for i in range(13))],  # f stem + top curve
        [(29.5, 30), (49, 30)],
    ]
    for pts in strokes:
        pts = [(x * k, y * k) for x, y in pts]
        d.line(pts, fill="#f0efea", width=round(w), joint="curve")
        for x, y in (pts[0], pts[-1]):  # round caps
            d.ellipse((x - w / 2, y - w / 2, x + w / 2, y + w / 2), fill="#f0efea")
    d.ellipse((47 * k, 42 * k, 55 * k, 50 * k), fill="#22c55e")
    return im.resize((size, size), Image.LANCZOS)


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
    mark = logo(44)
    img.paste(mark, (80, 66), mark)
    x = 80 + 44 + 14  # wordmark next to the logo, vertically centered on it
    d.text((x, 88), "yfserver", font=font(34, 600), fill=TEXT, anchor="lm")
    d.text((x + d.textlength("yfserver", font=font(34, 600)), 88), ".", font=font(34, 600), fill=FAINT, anchor="lm")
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
