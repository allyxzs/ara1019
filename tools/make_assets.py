#!/usr/bin/env python3
"""Generate assets/print.png and assets/demo.gif with PIL.

Mirrors the real UI: dark urban maquette, purple accent, sliders and
the scenario-vs-baseline temperature curve. Deterministic, offline.
"""
import math
import os

from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.join(os.path.dirname(__file__), "..")
ASSETS = os.path.join(ROOT, "assets")
BG = (18, 13, 36)
CARD = (32, 24, 58)
PURPLE = (168, 85, 247)
ORANGE = (255, 159, 67)
GREEN = (74, 222, 128)
TEXT = (242, 236, 255)
MUTED = (183, 168, 224)


def font(size, bold=False):
    name = "DejaVuSans-Bold.ttf" if bold else "DejaVuSans.ttf"
    try:
        return ImageFont.truetype(f"/usr/share/fonts/truetype/dejavu/{name}", size)
    except OSError:
        return ImageFont.load_default()


def curve(canopy, albedo, permeable, base=28.0):
    pts = []
    for h in range(24):
        sun = max(0.0, math.sin(math.pi * (h - 6) / 12))
        t = (base + 6 * math.sin(2 * math.pi * (h - 9) / 24)
             - 0.045 * canopy * (0.6 + 0.4 * sun)
             - 6 * (albedo - 0.15) * (0.35 + 0.65 * sun)
             - 0.025 * permeable * (0.7 + 0.3 * sun))
        pts.append(t)
    return pts


def draw_scene(w, h, canopy, albedo, permeable):
    img = Image.new("RGB", (w, h), BG)
    d = ImageDraw.Draw(img, "RGBA")
    for i in range(h):
        d.line([(0, i), (w, i)], fill=(18 + i * 14 // h, 13 + i * 8 // h, 36 + i * 22 // h))
    s = w / 1200
    # header
    d.rounded_rectangle([40*s, 34*s, 150*s, 104*s], 18*s, fill=PURPLE)
    d.text((95*s, 69*s), "1019", font=font(int(34*s), True), fill=(255, 255, 255), anchor="mm")
    d.text((172*s, 44*s), "Urban Climate Lab", font=font(int(38*s), True), fill=TEXT)
    d.text((174*s, 92*s), "Plant trees, brighten roofs, open the soil.",
           font=font(int(20*s)), fill=MUTED)
    for i, lang in enumerate(["EN", "PT", "ES"]):
        x = w - (300 - i * 92) * s
        d.rounded_rectangle([x, 40*s, x + 76*s, 88*s], 24*s,
                            fill=PURPLE if i == 0 else (255, 255, 255, 28))
        d.text((x + 38*s, 64*s), lang, font=font(int(20*s), True), fill=TEXT, anchor="mm")
    # left card: maquette + sliders
    d.rounded_rectangle([40*s, 140*s, 560*s, h - 40*s], 26*s, fill=CARD, outline=(255, 255, 255, 40))
    d.text((70*s, 166*s), "Scenario simulator", font=font(int(24*s), True), fill=TEXT)
    heights = [90, 140, 70, 118, 158, 82, 130, 102]
    ground = 400 * s
    trees = round(canopy / 10)
    x = 70 * s
    for i, bh in enumerate(heights):
        if i % 2 == 0 and trees > 0:
            d.ellipse([x, ground - 52*s, x + 34*s, ground - 18*s], fill=GREEN)
            d.rectangle([x + 15*s, ground - 20*s, x + 19*s, ground], fill=(161, 98, 7))
            x += 40 * s
            trees -= 1
        bw = 38 * s
        d.rectangle([x, ground - bh*s, x + bw, ground], fill=(59, 34, 102), outline=PURPLE)
        for wy in range(int(ground - bh*s + 12*s), int(ground - 14*s), int(24*s)):
            d.rectangle([x + 8*s, wy, x + 15*s, wy + 7*s], fill=(255, 209, 102))
            d.rectangle([x + 23*s, wy, x + 30*s, wy + 7*s], fill=(255, 209, 102, 160))
        x += bw + 7 * s
    d.line([(64*s, ground), (536*s, ground)], fill=PURPLE, width=max(2, int(4*s)))
    sliders = [("Tree canopy", canopy, f"{canopy:.0f}%"),
               ("Surface albedo", albedo * 100, f"{albedo:.2f}"),
               ("Permeable soil", permeable, f"{permeable:.0f}%")]
    y = 440 * s
    for label, value, shown in sliders:
        d.text((70*s, y), label, font=font(int(21*s)), fill=MUTED)
        d.text((530*s, y), shown, font=font(int(21*s), True), fill=TEXT, anchor="ra")
        d.rounded_rectangle([70*s, y + 34*s, 530*s, y + 44*s], 5*s, fill=(255, 255, 255, 36))
        fx = 70*s + 460*s * value / 100
        d.rounded_rectangle([70*s, y + 34*s, fx, y + 44*s], 5*s, fill=PURPLE)
        d.ellipse([fx - 11*s, y + 28*s, fx + 11*s, y + 50*s], fill=TEXT)
        y += 76 * s
    # right card: curve + stats
    d.rounded_rectangle([592*s, 140*s, w - 40*s, h - 40*s], 26*s, fill=CARD, outline=(255, 255, 255, 40))
    d.text((622*s, 166*s), "Hourly temperature",
           font=font(int(24*s), True), fill=TEXT)
    scen = curve(canopy, albedo, permeable)
    base_pts = curve(10, 0.15, 10)
    lo, hi = 18.0, 35.0
    cx0, cx1, cy0, cy1 = 660*s, w - 80*s, 230*s, 520*s
    for temp in range(20, 36, 4):
        yy = cy1 - (temp - lo) / (hi - lo) * (cy1 - cy0)
        d.line([(cx0, yy), (cx1, yy)], fill=(255, 255, 255, 26))
        d.text((cx0 - 12*s, yy), f"{temp}°", font=font(int(17*s)), fill=MUTED, anchor="rm")
    for hour in (0, 6, 12, 18, 23):
        xx = cx0 + hour / 23 * (cx1 - cx0)
        d.text((xx, cy1 + 14*s), f"{hour:02d}:00", font=font(int(16*s)), fill=MUTED, anchor="ma")

    def poly(pts, color, width):
        xy = [(cx0 + i / 23 * (cx1 - cx0), cy1 - (t - lo) / (hi - lo) * (cy1 - cy0))
              for i, t in enumerate(pts)]
        d.line(xy, fill=color, width=max(2, int(width*s)), joint="curve")
        return xy

    poly(base_pts, ORANGE, 4)
    xy = poly(scen, PURPLE, 5)
    peak_i = max(range(24), key=lambda i: scen[i])
    px, py = xy[peak_i]
    d.ellipse([px - 8*s, py - 8*s, px + 8*s, py + 8*s], fill=PURPLE, outline=TEXT, width=2)
    d.text((622*s, 566*s), "■ Scenario", font=font(int(19*s)), fill=PURPLE)
    d.text((790*s, 566*s), "■ Reference baseline", font=font(int(19*s)), fill=ORANGE)
    stats = [("Peak", f"{max(scen):.1f} °C"),
             ("Daily mean", f"{sum(scen)/24:.1f} °C"),
             ("Peak delta", f"{round(max(scen),2)-round(max(base_pts),2):+.2f} °C")]
    x = 622 * s
    for label, value in stats:
        d.rounded_rectangle([x, 606*s, x + 158*s, h - 66*s], 18*s,
                            fill=(168, 85, 247, 42), outline=PURPLE)
        d.text((x + 16*s, 620*s), label, font=font(int(17*s)), fill=MUTED)
        d.text((x + 16*s, 646*s), value, font=font(int(27*s), True), fill=TEXT)
        x += 172 * s
    return img


def main():
    os.makedirs(ASSETS, exist_ok=True)
    draw_scene(1200, 760, 45, 0.45, 35).save(os.path.join(ASSETS, "print.png"))
    frames = []
    for i in range(14):
        f = i / 13
        frames.append(draw_scene(800, 507, 10 + 55 * f, 0.15 + 0.45 * f, 10 + 40 * f))
    frames += [frames[-1]] * 4
    frames[0].save(os.path.join(ASSETS, "demo.gif"), save_all=True,
                   append_images=frames[1:], duration=140, loop=0)
    print("print.png and demo.gif written")


if __name__ == "__main__":
    main()
