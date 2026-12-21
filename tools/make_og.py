#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Generate assets/og-image.png (1200x630) used for social previews.

Requires Pillow. Run from the project folder:  python tools/make_og.py
"""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "og-image.png"
FONTS = Path(r"C:\Windows\Fonts")

W, H = 1200, 630
BG = (251, 250, 247)
INK = (20, 26, 32)
SOFT = (61, 70, 80)
MUTED = (107, 114, 128)
ACCENT = (255, 74, 28)
ACCENT_SOFT = (255, 240, 234)
TEAL = (15, 118, 110)


def font(name: str, size: int) -> ImageFont.FreeTypeFont:
    for candidate in (name, "arial.ttf"):
        p = FONTS / candidate
        if p.exists():
            return ImageFont.truetype(str(p), size)
    return ImageFont.load_default()


def main() -> None:
    img = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(img)

    # decorative soft circles
    d.ellipse((860, -180, 1420, 380), fill=(255, 240, 234))
    d.ellipse((1000, 330, 1330, 660), fill=(244, 241, 234))
    d.ellipse((40, 500, 240, 700), fill=(244, 241, 234))

    # logo (orange rounded square with the forge mark)
    lx, ly, ls = 96, 92, 132
    d.rounded_rectangle((lx, ly, lx + ls, ly + ls), radius=30, fill=ACCENT)
    s = ls / 30
    ox, oy = lx, ly
    # path M8 21h14l-2-5H10z  -> trapezoid
    d.polygon([
        (ox + 8 * s, oy + 21 * s), (ox + 22 * s, oy + 21 * s),
        (ox + 20 * s, oy + 16 * s), (ox + 10 * s, oy + 16 * s),
    ], fill=(255, 255, 255))
    # path M12 16l3-8 3 8 -> triangle (frame of the forge)
    d.polygon([
        (ox + 12 * s, oy + 16 * s), (ox + 15 * s, oy + 8 * s), (ox + 18 * s, oy + 16 * s),
    ], fill=(255, 255, 255))

    # brand name
    serif_big = font("georgiab.ttf", 118)
    d.text((252, 92), "Forgia", font=serif_big, fill=INK)

    # tagline
    sans = font("segoeui.ttf", 38)
    sans_b = font("segoeuib.ttf", 38)
    d.text((100, 286), "Hosting Odoo self-hosted,", font=sans_b, fill=INK)
    d.text((100, 336), "alternativa a Odoo.sh.", font=sans_b, fill=ACCENT)

    # keyword chips
    chip_font = font("segoeuib.ttf", 26)
    chips = ["Docker", "GitHub", "Staging", "Backup", "API REST", "Link demo"]
    x, y = 100, 436
    for chip in chips:
        tw = d.textlength(chip, font=chip_font)
        w = int(tw) + 40
        if x + w > W - 80:
            x = 100
            y += 62
        d.rounded_rectangle((x, y, x + w, y + 50), radius=25, fill=ACCENT_SOFT, outline=(243, 205, 191))
        d.text((x + 20, y + 10), chip, font=chip_font, fill=ACCENT)
        x += w + 14

    # domain pill bottom right
    dom_font = font("segoeuib.ttf", 32)
    tw = d.textlength("forgiash.com", font=dom_font)
    d.rounded_rectangle((W - tw - 92, H - 96, W - 56, H - 40), radius=28, fill=INK)
    d.text((W - tw - 74, H - 86), "forgiash.com", font=dom_font, fill=(255, 255, 255))

    img.save(OUT, optimize=True)
    print("written", OUT, img.size)


if __name__ == "__main__":
    main()
