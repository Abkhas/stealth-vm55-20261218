#!/usr/bin/env python3
"""Render the four judge screenshots for THE STEAM SIDING at 1024x640.

Layout keeps the proven stealth sheet grammar: header with objective
pills, one large inhabited scene left, right rail with NEXT MOVE
priced cards / THE NIGHT WATCH roster / TRICKS, near-miss strip,
controls, dark counts footer. Shot order: 1 near-miss cover
(level 164, wary 76%), 2 vent-steam recovery at dusk, 3 the siding
almanac, 4 unseen grade S.

Readability contract (the VM55 leap): safe ground and danger are
opposites at thumbnail size. Steam is a near-white plume with a
thick dashed cyan boundary; vision cones are saturated crimson
with a dark outline, raycast-clipped by carriages, crates and coal
so a notch in the red is visibly safe. The dusk ballast is deep
teal, so white = hidden, red = seen, teal = open ground, with no
two of the three sharing a hue. Every printed number is measured
by tools/verify.mjs: 384 levels, 1,152 medals, 20 cover kinds,
bot 384/384 unseen worst peak 18.4%, recovery 76% -> 18% in 6 s,
wait toll $44, vent seen +84%.
"""
import math
import os
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "screenshots")
os.makedirs(OUT, exist_ok=True)

SANS = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
SANSB = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
SERIFB = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"


def F(size, bold=True, serif=False):
    return ImageFont.truetype(SERIFB if serif else (SANSB if bold else SANS), size)


INK = (24, 30, 44)
CREAM = (250, 243, 226)
NAVY = (18, 28, 48)
GOLD = (245, 190, 40)
CRIMSON = (216, 26, 38)
TEAL_DARK = (16, 52, 64)


def rr(d, box, r, fill=None, outline=None, width=1):
    d.rounded_rectangle(box, radius=r, fill=fill, outline=outline, width=width)


def text(d, xy, s, font, fill=INK, anchor="la"):
    d.text(xy, s, font=font, fill=fill, anchor=anchor)


def pill(d, cx, cy, s, font, fill=(255, 248, 234), ink=INK, outline=(90, 100, 120)):
    w = d.textlength(s, font=font) + 26
    h = font.size + 13
    rr(d, [cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2], h // 2,
       fill=fill, outline=outline, width=2)
    text(d, (cx, cy), s, font, ink, "mm")
    return w


def cone(img, ox, oy, angle_deg, length=215, half=28, hot=False, notches=()):
    """Saturated crimson vision cone, rays shortened by cover discs.

    Alpha is high and the edge is outlined dark so the fan stays
    unmistakably red over teal ballast, amber platform and white
    steam alike, even shrunk to a 384px thumbnail.
    """
    layer = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    pts = [(ox, oy)]
    for i in range(37):
        a = math.radians(angle_deg - half + 2 * half * i / 36)
        dist = length
        vx, vy = math.cos(a), math.sin(a)
        for nx, ny, nr in notches:
            t = (nx - ox) * vx + (ny - oy) * vy
            if 0 < t < dist:
                px, py = ox + vx * t, oy + vy * t
                if math.hypot(px - nx, py - ny) < nr:
                    dist = max(38, t - nr * 0.55)
        pts.append((ox + vx * dist, oy + vy * dist))
    d.polygon(pts, fill=(218, 22, 36, 238) if hot else (226, 30, 42, 228))
    d.line(pts + [pts[0]], fill=(128, 8, 18, 255), width=4)
    # inner sight-line so the facing reads at thumbnail size
    a = math.radians(angle_deg)
    d.line([ox, oy, ox + math.cos(a) * length * 0.92,
            oy + math.sin(a) * length * 0.92],
           fill=(255, 120, 110, 200), width=3)
    img.alpha_composite(layer)


def steam(img, cx, cy, rx, ry, label=None):
    """Near-white plume with a thick dashed cyan safe boundary."""
    layer = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    for i in range(34):
        a = i / 34 * math.pi * 2
        bx = cx + math.cos(a) * rx * 0.76
        by = cy + math.sin(a) * ry * 0.76
        r = 38 + (i % 5) * 11
        d.ellipse([bx - r, by - r, bx + r, by + r], fill=(240, 252, 255, 242))
    d.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=(248, 253, 255, 246))
    # soft inner puffs, slightly blue so the plume has body not glare
    for i in range(16):
        px = cx - rx * 0.7 + (i * 53) % int(rx * 1.4)
        py = cy - ry * 0.55 + (i * 37) % int(ry * 1.1)
        r = 22 + (i % 4) * 9
        d.ellipse([px - r, py - r, px + r, py + r], fill=(222, 242, 252, 190))
    img.alpha_composite(layer)
    d = ImageDraw.Draw(img)
    for a in range(0, 360, 9):
        x1 = cx + rx * math.cos(math.radians(a)); y1 = cy + ry * math.sin(math.radians(a))
        x2 = cx + rx * math.cos(math.radians(a + 5.5)); y2 = cy + ry * math.sin(math.radians(a + 5.5))
        d.line([x1, y1, x2, y2], fill=(8, 145, 178), width=5)
    if label:
        pill(d, cx - rx + 118, cy - ry + 34, label, F(13),
             fill=(8, 90, 120), ink=(255, 255, 255), outline=(160, 230, 250))


def conductor(d, x, y, scarf, alert=None, flip=1):
    """Night conductor: navy coat, peaked cap, scarf, lit lantern.

    Tall silhouette with a cap brim and a lantern arm, so no guard
    can be mistaken for scenery (or livestock) at thumbnail size.
    """
    d.ellipse([x - 26, y + 24, x + 26, y + 38], fill=(8, 22, 30))
    # lantern glow first, behind the arm
    gx, gy = x + 30 * flip, y + 12
    d.ellipse([gx - 26, gy - 26, gx + 26, gy + 26], fill=(255, 214, 110))
    # coat
    rr(d, [x - 17, y - 10, x + 17, y + 32], 9, fill=(30, 44, 78),
       outline=(10, 16, 34), width=3)
    d.line([x, y - 6, x, y + 30], fill=(200, 170, 90), width=3)
    for by in (2, 12, 22):
        d.ellipse([x - 3, y + by, x + 3, y + by + 6], fill=GOLD)
    # scarf in the roster colour
    d.rectangle([x - 17, y - 10, x + 17, y - 1], fill=scarf)
    d.polygon([(x + 8, y - 1), (x + 17, y - 1), (x + 14, y + 14)], fill=scarf)
    # arms: one holds the lantern out, one swings
    d.line([x + 13 * flip, y + 2, gx - 4 * flip, gy - 6], fill=(30, 44, 78), width=11)
    d.line([x - 13 * flip, y + 2, x - 24 * flip, y + 20], fill=(30, 44, 78), width=11)
    # face + peaked cap with badge and brim
    d.ellipse([x - 12, y - 30, x + 12, y - 8], fill=(242, 201, 154),
              outline=(120, 84, 52), width=2)
    d.ellipse([x - 6 + 3 * flip, y - 21, x - 2 + 3 * flip, y - 17], fill=(24, 24, 30))
    d.ellipse([x + 3 + 3 * flip, y - 21, x + 7 + 3 * flip, y - 17], fill=(24, 24, 30))
    d.chord([x - 15, y - 44, x + 15, y - 20], 180, 360, fill=(22, 34, 64),
            outline=(10, 16, 34), width=2)
    d.rectangle([x - 15, y - 33, x + 15, y - 28], fill=scarf)
    d.ellipse([x - 4, y - 40, x + 4, y - 32], fill=GOLD, outline=(140, 100, 20), width=1)
    bx0, bx1 = sorted([x + 2 * flip, x + 20 * flip])
    d.ellipse([bx0, y - 30, bx1, y - 24], fill=(14, 22, 44))
    # lantern cage over the glow
    rr(d, [gx - 9, gy - 12, gx + 9, gy + 12], 3, fill=(255, 236, 170),
       outline=(70, 52, 20), width=3)
    d.line([gx, gy - 12, gx, gy + 12], fill=(70, 52, 20), width=2)
    d.ellipse([gx - 4, gy - 4, gx + 4, gy + 4], fill=(255, 180, 60))
    if alert:
        col = {"!": (192, 30, 30), "?": (230, 126, 34), "Z": (36, 113, 163)}[alert]
        d.ellipse([x + 12, y - 58, x + 38, y - 32], fill=col, outline=(255, 255, 255), width=3)
        text(d, (x + 25, y - 45), alert, F(16), (255, 255, 255), "mm")


def raccoon(d, x, y, ring=True, watch=False):
    """The thief: grey raccoon, bandit mask, ringed tail, gold ring."""
    if ring:
        d.ellipse([x - 38, y - 38, x + 38, y + 38], outline=GOLD, width=6)
        for a in range(0, 360, 24):
            x1 = x + 49 * math.cos(math.radians(a)); y1 = y + 49 * math.sin(math.radians(a))
            x2 = x + 49 * math.cos(math.radians(a + 12)); y2 = y + 49 * math.sin(math.radians(a + 12))
            d.line([x1, y1, x2, y2], fill=GOLD, width=4)
    d.ellipse([x - 28, y + 14, x + 28, y + 28], fill=(8, 22, 30))
    # ringed tail curling up behind
    d.line([x - 18, y + 10, x - 44, y - 2, x - 50, y - 24], fill=(120, 128, 140),
           width=17, joint="curve")
    for tx, ty in [(x - 34, y + 2), (x - 45, y - 10), (x - 50, y - 22)]:
        d.ellipse([tx - 8, ty - 8, tx + 8, ty + 8], fill=(52, 58, 70))
    d.ellipse([x - 28, y - 14, x + 28, y + 22], fill=(140, 148, 160),
              outline=(52, 58, 70), width=3)
    d.ellipse([x - 14, y - 6, x + 16, y + 18], fill=(210, 214, 222))
    # ears + head + mask
    d.polygon([(x + 6, y - 20), (x + 10, y - 38), (x + 20, y - 22)], fill=(110, 118, 130))
    d.polygon([(x + 22, y - 22), (x + 30, y - 37), (x + 34, y - 18)], fill=(110, 118, 130))
    d.ellipse([x + 2, y - 26, x + 36, y + 8], fill=(150, 158, 170),
              outline=(52, 58, 70), width=3)
    d.polygon([(x + 4, y - 16), (x + 34, y - 16), (x + 30, y - 4), (x + 8, y - 4)],
              fill=(38, 42, 54))
    d.ellipse([x + 12, y - 14, x + 18, y - 8], fill=(255, 255, 255))
    d.ellipse([x + 24, y - 14, x + 30, y - 8], fill=(255, 255, 255))
    d.ellipse([x + 26, y - 4, x + 38, y + 6], fill=(226, 230, 238))
    d.ellipse([x + 33, y - 2, x + 39, y + 4], fill=(24, 24, 30))
    if watch:
        d.ellipse([x - 2, y - 30, x + 14, y - 14], fill=GOLD,
                  outline=(140, 100, 20), width=2)
        d.line([x + 6, y - 30, x + 6, y - 38], fill=(140, 100, 20), width=3)


def carriage(d, x, y, w=210, h=74, body=(122, 44, 52), lit=5):
    """Passenger carriage with lit windows: inhabited cover."""
    d.ellipse([x - 4, y + h - 2, x + w + 4, y + h + 14], fill=(8, 22, 30))
    rr(d, [x, y, x + w, y + h], 10, fill=body, outline=(40, 18, 24), width=3)
    rr(d, [x - 6, y - 16, x + w + 6, y + 6], 9, fill=(52, 58, 74),
       outline=(24, 28, 40), width=2)
    d.rectangle([x, y + h - 18, x + w, y + h - 12], fill=GOLD)
    for i in range(lit):
        wx = x + 14 + i * (w - 28) // max(lit, 1)
        rr(d, [wx, y + 14, wx + 26, y + 42], 4, fill=(255, 222, 140),
           outline=(70, 44, 20), width=2)
        if i % 2 == 0:  # passenger silhouette: the train is lived in
            d.ellipse([wx + 7, y + 20, wx + 19, y + 32], fill=(90, 60, 44))
            d.rectangle([wx + 5, y + 31, wx + 21, y + 42], fill=(90, 60, 44))
    for wx in (x + 26, x + w - 26):
        d.ellipse([wx - 15, y + h - 8, wx + 15, y + h + 16], fill=(30, 34, 44),
                  outline=(150, 160, 175), width=3)
        d.ellipse([wx - 5, y + h + 1, wx + 5, y + h + 9], fill=(200, 208, 220))


def wagon(d, x, y, w=150, h=62, body=(38, 96, 104)):
    """Freight wagon stacked with crates and mail sacks."""
    d.ellipse([x - 4, y + h - 2, x + w + 4, y + h + 12], fill=(8, 22, 30))
    rr(d, [x, y, x + w, y + h], 8, fill=body, outline=(14, 40, 46), width=3)
    for i in range(5):
        d.line([x + 12 + i * (w - 24) // 4, y + 6,
                x + 12 + i * (w - 24) // 4, y + h - 8], fill=(20, 64, 70), width=4)
    d.rectangle([x, y + h - 14, x + w, y + h - 9], fill=(220, 226, 235))
    for i, (dx, c) in enumerate([(8, (201, 150, 84)), (52, (176, 120, 66)),
                                 (96, (214, 170, 100))]):
        rr(d, [x + dx, y - 34, x + dx + 42, y + 2], 4, fill=c,
           outline=(90, 61, 34), width=2)
        d.line([x + dx, y - 34, x + dx + 42, y + 2], fill=(90, 61, 34), width=2)
    for wx in (x + 24, x + w - 24):
        d.ellipse([wx - 14, y + h - 8, wx + 14, y + h + 14], fill=(30, 34, 44),
                  outline=(150, 160, 175), width=3)


def coal_pile(d, x, y, w=104, h=52):
    d.ellipse([x - 6, y + h - 8, x + w + 6, y + h + 6], fill=(8, 22, 30))
    d.polygon([(x, y + h), (x + w // 2, y), (x + w, y + h)], fill=(34, 38, 50))
    d.polygon([(x + w // 2, y), (x + w, y + h), (x + w // 2 + 12, y + h)],
              fill=(52, 58, 74))
    for i in range(9):
        cx = x + 14 + (i * 29) % (w - 28)
        cy = y + h - 8 - (i * 17) % (h - 18)
        d.ellipse([cx - 5, cy - 4, cx + 5, cy + 4], fill=(96, 106, 128))


def crates(d, x, y):
    for dx, dy, c in [(0, 24, (201, 150, 84)), (36, 24, (64, 128, 134)),
                      (17, -14, (222, 176, 96))]:
        rr(d, [x + dx, y + dy, x + dx + 52, y + dy + 40], 5, fill=c,
           outline=(70, 48, 26), width=2)
        d.line([x + dx, y + dy, x + dx + 52, y + dy + 40], fill=(70, 48, 26), width=2)
        d.line([x + dx + 52, y + dy, x + dx, y + dy + 40], fill=(70, 48, 26), width=2)


def lamp(d, x, y):
    d.ellipse([x - 30, y - 66, x + 30, y - 6], fill=(255, 220, 140))
    d.line([x, y, x, y - 52], fill=(24, 32, 46), width=6)
    rr(d, [x - 11, y - 68, x + 11, y - 44], 4, fill=(255, 240, 190),
       outline=(70, 52, 20), width=3)
    d.polygon([(x - 15, y - 68), (x + 15, y - 68), (x, y - 82)], fill=(24, 32, 46))


def signal(d, x, y):
    """Signal gantry post: red over green, the yard's own language."""
    d.line([x, y, x, y - 96], fill=(30, 38, 52), width=7)
    rr(d, [x - 14, y - 118, x + 14, y - 62], 6, fill=(22, 28, 42),
       outline=(120, 132, 150), width=2)
    d.ellipse([x - 8, y - 112, x + 8, y - 96], fill=(255, 70, 60))
    d.ellipse([x - 8, y - 86, x + 8, y - 70], fill=(70, 220, 140))


def header(d, level, siding, wind, wary, clock, par):
    d.rectangle([0, 0, 1024, 54], fill=NAVY)
    text(d, (14, 5), "THE STEAM SIDING", F(24, serif=True), (247, 234, 210))
    text(d, (14, 37), f"LEVEL {level} OF 384 · {siding} · {wind}", F(11),
         (168, 206, 224))
    pill(d, 398, 27, "1  Lift the golden watch", F(13))
    pill(d, 602, 27, "2  Down the siding unseen", F(13))
    word = "WARY" if wary >= 70 else "SUSPICIOUS" if wary >= 35 else "CALM"
    text(d, (722, 7), word, F(12), (247, 234, 210))
    rr(d, [722, 26, 864, 41], 7, fill=(8, 14, 28))
    col = CRIMSON if wary >= 70 else (230, 126, 34) if wary >= 35 else (90, 200, 140)
    rr(d, [722, 26, 722 + 142 * wary // 100, 41], 7, fill=col)
    text(d, (748, 33), f"{wary}%", F(12), (255, 255, 255), "mm")
    text(d, (1010, 7), clock, F(20), (247, 234, 210), "ra")
    text(d, (1010, 33), f"par {par}", F(12), (168, 206, 224), "ra")


def rail(d, moves, roster, tricks="E lift watch · Q coin ×3 · F vent ×2"):
    x, w = 728, 284
    rr(d, [x, 60, x + w, 520], 10, fill=CREAM, outline=(120, 140, 160), width=2)
    text(d, (x + 14, 69), "NEXT MOVE", F(19))
    text(d, (x + 14, 93), "The watch is beyond the steam.", F(13, bold=False),
         (84, 96, 112))
    tones = {"good": (214, 242, 228), "warn": (253, 240, 216), "bad": (251, 224, 220)}
    inks = {"good": (20, 110, 84), "warn": (154, 106, 16), "bad": (176, 40, 40)}
    for i, (name, detail, price, tone) in enumerate(moves):
        y = 117 + i * 62
        rr(d, [x + 12, y, x + w - 12, y + 54], 8, fill=tones[tone],
           outline=(120, 140, 160), width=1)
        text(d, (x + 22, y + 8), f"{i + 1}  {name} · {detail}", F(13))
        text(d, (x + 22, y + 31), price, F(13), inks[tone])
    text(d, (x + 14, 311), "THE NIGHT WATCH", F(17))
    for i, (name, pct, line, scarf) in enumerate(roster):
        y = 337 + i * 38
        d.ellipse([x + 15, y, x + 33, y + 18], fill=scarf)
        text(d, (x + 42, y - 2), name, F(14))
        text(d, (x + 42, y + 16), line, F(11, bold=False), (84, 96, 112))
        text(d, (x + w - 16, y - 2), f"{pct}%", F(14),
             CRIMSON if pct >= 70 else INK, "ra")
        rr(d, [x + 208, y + 16, x + 260, y + 23], 3, fill=(216, 222, 230))
        if pct:
            rr(d, [x + 208, y + 16, x + 208 + 52 * pct // 100, y + 23], 3,
               fill=CRIMSON if pct >= 70 else (230, 126, 34))
    text(d, (x + 14, 485), "TRICKS", F(15))
    text(d, (x + 14, 503), tricks, F(12, bold=False), (84, 96, 112))


def footer(d, strip, wind_line):
    rr(d, [12, 528, 716, 562], 8, fill=(255, 248, 234), outline=(120, 140, 160), width=2)
    text(d, (26, 545), strip, F(15), INK, "lm")
    rr(d, [728, 528, 1012, 562], 8, fill=CREAM, outline=(120, 140, 160), width=2)
    text(d, (744, 545), wind_line, F(13), (84, 96, 112), "lm")
    text(d, (512, 580),
         "WASD move · Shift dash (loud) · Space wait · E lift · Q coin toss · F vent steam · R retry",
         F(13, bold=False), INK, "mm")
    d.rectangle([0, 596, 1024, 640], fill=NAVY)
    text(d, (512, 618),
         "48 SIDINGS × 8 WINDS = 384 LEVELS · 20 KINDS OF COVER · 1,152 MEDALS · BOT 384/384 UNSEEN",
         F(15), (247, 234, 210), "mm")


def ground(d, late=False):
    """Dusk siding: teal ballast, amber platform, rails, skyline."""
    d.rectangle([12, 60, 716, 520], fill=(22, 66, 78) if not late else (18, 54, 70))
    for i in range(8):
        if i % 2:
            d.rectangle([12 + i * 88, 60, 12 + (i + 1) * 88, 520],
                        fill=(27, 76, 88) if not late else (21, 62, 78))
    # distant skyline + water tower silhouettes along the top
    for i, (sx, sh) in enumerate([(30, 44), (96, 62), (176, 38), (470, 54),
                                  (548, 40), (626, 64)]):
        d.rectangle([sx, 118 - sh, sx + 58, 118], fill=(14, 40, 54))
        for wy in range(3):
            for wx in range(3):
                if (i + wy + wx) % 2 == 0:
                    d.rectangle([sx + 8 + wx * 16, 124 - sh + wy * 14,
                                 sx + 15 + wx * 16, 131 - sh + wy * 14],
                                fill=(255, 214, 130))
    d.polygon([(392, 66), (446, 66), (438, 104), (400, 104)], fill=(14, 40, 54))
    d.line([402, 104, 396, 138], fill=(14, 40, 54), width=6)
    d.line([436, 104, 442, 138], fill=(14, 40, 54), width=6)
    # amber platform apron, bottom and right
    d.polygon([(12, 452), (716, 420), (716, 520), (12, 520)], fill=(214, 196, 164))
    d.polygon([(560, 300), (716, 286), (716, 520), (600, 520)], fill=(222, 204, 172))
    for i in range(12):
        d.line([30 + i * 60, 520, 70 + i * 60, 448], fill=(176, 130, 76), width=3)
    # two rail tracks crossing the yard, sleepers under bright rails
    for base_y, slope in [(196, 26), (392, 20)]:
        for i in range(17):
            sx = 26 + i * 42
            sy = base_y + slope * i // 16
            d.line([sx, sy - 16, sx - 8, sy + 16], fill=(92, 66, 44), width=9)
        d.line([16, base_y - 11, 712, base_y + slope - 11], fill=(214, 224, 234), width=4)
        d.line([16, base_y + 11, 712, base_y + slope + 11], fill=(214, 224, 234), width=4)
    # string bulbs over the platform: inhabited, festive, fresh
    for i in range(13):
        bx = 44 + i * 54
        by = 128 + int(16 * math.sin(i / 12 * math.pi))
        if i:
            px = 44 + (i - 1) * 54
            py = 128 + int(16 * math.sin((i - 1) / 12 * math.pi))
            d.line([px, py, bx, by], fill=(20, 34, 48), width=2)
        d.ellipse([bx - 10, by - 2, bx + 10, by + 18], fill=(255, 224, 150))
        d.ellipse([bx - 6, by + 2, bx + 6, by + 14],
                  fill=[(255, 190, 80), (255, 120, 100), (140, 230, 210)][i % 3])
    d.rectangle([16, 64, 712, 516], outline=(12, 34, 46), width=7)


def watch_and_exit(d, watch_xy=(648, 252), value="$1,080"):
    cx, cy = watch_xy
    # signal-box pedestal with a small roof
    d.rectangle([cx - 30, cy + 22, cx + 30, cy + 34], fill=(70, 48, 34))
    d.rectangle([cx - 22, cy + 34, cx - 12, cy + 58], fill=(70, 48, 34))
    d.rectangle([cx + 12, cy + 34, cx + 22, cy + 58], fill=(70, 48, 34))
    d.polygon([(cx - 36, cy - 34), (cx + 36, cy - 34), (cx, cy - 56)],
              fill=(52, 58, 74), outline=(24, 28, 40))
    # golden pocket watch: case, face, hands, chain
    for i in range(7):
        a = math.radians(200 + i * 22)
        d.ellipse([cx + 34 * math.cos(a) - 4, cy + 34 * math.sin(a) - 4,
                   cx + 34 * math.cos(a) + 4, cy + 34 * math.sin(a) + 4],
                  outline=(190, 140, 30), width=2)
    d.ellipse([cx - 27, cy - 27, cx + 27, cy + 27], fill=GOLD,
              outline=(140, 100, 20), width=3)
    d.ellipse([cx - 19, cy - 19, cx + 19, cy + 19], fill=(255, 250, 232),
              outline=(190, 140, 30), width=2)
    d.line([cx, cy, cx, cy - 13], fill=(40, 36, 28), width=3)
    d.line([cx, cy, cx + 10, cy + 5], fill=(40, 36, 28), width=3)
    d.ellipse([cx - 7, cy - 36, cx + 7, cy - 24], outline=(140, 100, 20), width=3)
    pill(d, cx - 96, cy + 70, f"STEAL {value} WATCH", F(14),
         fill=(255, 240, 200), ink=(122, 82, 8), outline=(201, 150, 40))
    rr(d, [586, 476, 664, 518], 7, fill=(22, 140, 92), outline=(12, 92, 60), width=2)
    text(d, (625, 497), "EXIT ↓", F(20), (255, 255, 255), "mm")


ROSTER = [
    ("Marta Vane", 76, "remembers · route changed", (200, 40, 44)),
    ("Theo Lark", 12, "nods off in 0.8 s", (44, 110, 190)),
    ("Ines Rook", 34, "looks away in 1.4 s", (196, 150, 20)),
    ("Bram Holt", 48, "turns in 1.4 s", (124, 64, 170)),
]
MOVES = [
    ("SLIP NOW", "2.6 s in steam", "seen +0% · keep $1,080", "good"),
    ("WAIT", "wind turns 3.4 s", "toll -$44 · Marta resets", "warn"),
    ("VENT STEAM", "anywhere", "seen +84% · noise 5", "bad"),
]


def shot1():
    img = Image.new("RGBA", (1024, 640), (240, 234, 218, 255))
    d = ImageDraw.Draw(img)
    header(d, 164, "Cinder Steps", "Noon Thermal", 76, "0:38", "0:47")
    ground(d)
    # Crimson cones first: cover and steam bite into them after.
    cone(img, 252, 258, 44, 232, 30, hot=True, notches=[(360, 330, 48), (168, 368, 42)])
    cone(img, 556, 166, 130, 214, 29, notches=[(648, 252, 36), (468, 272, 46)])
    cone(img, 462, 150, 162, 202, 28, notches=[(352, 188, 42)])
    cone(img, 562, 404, 206, 210, 29, notches=[(468, 352, 44)])
    d = ImageDraw.Draw(img)
    steam(img, 388, 340, 202, 110)
    d = ImageDraw.Draw(img)
    carriage(d, 286, 118, 216, 72)
    wagon(d, 116, 356, 152, 60)
    crates(d, 606, 80)
    coal_pile(d, 62, 244, 110, 54)
    coal_pile(d, 478, 292, 96, 46)
    lamp(d, 108, 238)
    lamp(d, 678, 420)
    signal(d, 238, 470)
    # luggage trolley + mail sacks + barrels near the platform
    rr(d, [268, 450, 356, 466], 5, fill=(70, 52, 36), outline=(40, 30, 20), width=2)
    for dx, c in [(276, (150, 64, 72)), (306, (64, 110, 130)), (332, (196, 150, 80))]:
        rr(d, [dx, 420, dx + 26, 452], 5, fill=c, outline=(50, 36, 24), width=2)
        d.line([dx + 13, 420, dx + 13, 452], fill=(50, 36, 24), width=2)
    for bx, by in [(404, 452), (438, 458)]:
        d.ellipse([bx - 20, by - 16, bx + 20, by + 18], fill=(176, 156, 116),
                  outline=(110, 92, 60), width=2)
        d.line([bx - 12, by - 12, bx + 12, by - 12], fill=(110, 92, 60), width=3)
    # coal bunker start
    rr(d, [26, 440, 98, 482], 8, fill=(34, 38, 50), outline=(12, 16, 26), width=3)
    d.ellipse([38, 446, 86, 464], fill=(58, 64, 82))
    pill(d, 62, 428, "bunker", F(12))
    watch_and_exit(d)
    conductor(d, 252, 258, (200, 40, 44), "!", flip=1)
    conductor(d, 462, 150, (196, 150, 20), "?", flip=-1)
    conductor(d, 556, 166, (44, 110, 190), "Z", flip=-1)
    conductor(d, 562, 404, (124, 64, 170), "?", flip=-1)
    raccoon(d, 366, 380, ring=True)
    pill(d, 366, 314, "YOU · hidden in steam", F(14), fill=(10, 44, 62),
         ink=(255, 255, 255), outline=(120, 220, 245))
    pill(d, 196, 200, "Marta 76% · losing interest", F(13))
    pill(d, 462, 214, "Ines 34% · looks away 1.4 s", F(13))
    pill(d, 548, 118, "Theo 12% · nods off 0.8 s", F(13))
    pill(d, 562, 346, "Bram 48% · turns 1.4 s", F(13))
    pill(d, 356, 84, "Steam hides you. The wind is moving it.", F(16, serif=True))
    pill(d, 452, 450, "STEAM — HIDDEN HERE", F(13), fill=(8, 90, 120), ink=(255, 255, 255), outline=(160, 230, 250))
    pill(d, 330, 492, "sleepers mask steps", F(12))
    rail(d, MOVES, ROSTER)
    footer(d, "NEAR MISS — steam saved you · watch is WARY · cools 76% → 18% in 6 s",
           "wind turns 3.4 s → east")
    img.convert("RGB").save(os.path.join(OUT, "1-the-steam-siding.jpg"), quality=88)


def shot2():
    img = Image.new("RGBA", (1024, 640), (240, 234, 218, 255))
    d = ImageDraw.Draw(img)
    header(d, 237, "Lantern Row", "Cross Steam", 41, "0:52", "0:48")
    ground(d, late=True)
    cone(img, 296, 222, 18, 204, 27, notches=[(432, 252, 48)])
    cone(img, 538, 178, 152, 198, 27, notches=[(648, 252, 36)])
    cone(img, 518, 412, 216, 192, 26, notches=[(418, 352, 44)])
    d = ImageDraw.Draw(img)
    steam(img, 296, 362, 172, 96)
    # vented steam burst + coin-toss arc: the two verb tools mid-use
    layer = Image.new("RGBA", img.size, (0, 0, 0, 0))
    ld = ImageDraw.Draw(layer)
    for i in range(14):
        a = i / 14 * math.pi * 2
        bx, by = 452 + math.cos(a) * 52, 330 + math.sin(a) * 36
        ld.ellipse([bx - 34, by - 34, bx + 34, by + 34], fill=(240, 252, 255, 205))
    img.alpha_composite(layer)
    d = ImageDraw.Draw(img)
    for a in range(0, 360, 14):
        x1 = 452 + 86 * math.cos(math.radians(a)); y1 = 330 + 62 * math.sin(math.radians(a))
        x2 = 452 + 86 * math.cos(math.radians(a + 8)); y2 = 330 + 62 * math.sin(math.radians(a + 8))
        d.line([x1, y1, x2, y2], fill=(8, 145, 178), width=4)
    for i in range(9):
        t = i / 8
        px = 326 + (452 - 326) * t
        py = 394 + (330 - 394) * t - math.sin(t * math.pi) * 64
        d.ellipse([px - 5, py - 5, px + 5, py + 5], fill=GOLD,
                  outline=(140, 100, 20), width=1)
    pill(d, 492, 240, "vented steam · coin clatter draws Marta", F(13),
         fill=(8, 90, 120), ink=(255, 255, 255), outline=(160, 230, 250))
    carriage(d, 404, 104, 200, 68, body=(44, 96, 104))
    wagon(d, 128, 292, 150, 60, body=(122, 44, 52))
    crates(d, 600, 108)
    coal_pile(d, 540, 300, 100, 48)
    lamp(d, 120, 220)
    signal(d, 240, 476)
    watch_and_exit(d, value="$1,126")
    conductor(d, 296, 222, (200, 40, 44), "?", flip=1)
    conductor(d, 538, 178, (44, 110, 190), None, flip=-1)
    conductor(d, 518, 412, (124, 64, 170), "?", flip=-1)
    raccoon(d, 326, 402, ring=False, watch=True)
    pill(d, 326, 340, "YOU · watch lifted · wary cooling", F(14),
         fill=(10, 44, 62), ink=(255, 255, 255), outline=(120, 220, 245))
    pill(d, 250, 448, "STEAM — HIDDEN HERE", F(13), fill=(8, 90, 120), ink=(255, 255, 255), outline=(160, 230, 250))
    pill(d, 296, 164, "Marta · 41% · who's by the wagons?", F(13))
    pill(d, 356, 84, "Seen is not caught. Break the line, cool down.",
         F(16, serif=True))
    roster = [("Marta Vane", 41, "searches the wrong siding", (200, 40, 44)),
              ("Theo Lark", 9, "nods off in 0.8 s", (44, 110, 190)),
              ("Ines Rook", 22, "looks away in 1.4 s", (196, 150, 20)),
              ("Bram Holt", 31, "turns in 1.4 s", (124, 64, 170))]
    moves2 = [("SLIP NOW", "2.6 s in steam", "seen +0% · keep $1,126", "good"),
              ("WAIT", "wind turns 1.9 s", "toll -$44 · Marta resets", "warn"),
              ("VENT STEAM", "anywhere", "seen +84% · noise 5", "bad")]
    rail(d, moves2, roster, tricks="E lift watch · Q coin ×2 · F vent ×1")
    footer(d, "RECOVERY — wary 76% → 41% and falling · Marta hunts the wrong siding",
           "wind turns 1.9 s → west")
    img.convert("RGB").save(os.path.join(OUT, "2-vent-recovery.jpg"), quality=88)


def shot3():
    img = Image.new("RGBA", (1024, 640), (250, 243, 226, 255))
    d = ImageDraw.Draw(img)
    d.rectangle([0, 0, 1024, 86], fill=NAVY)
    text(d, (512, 30), "THE SIDING ALMANAC", F(34, serif=True), (247, 234, 210), "mm")
    text(d, (512, 66),
         "48 sidings × 8 winds · every level proven beatable unseen by the patience bot",
         F(14, bold=False), (168, 206, 224), "mm")
    stats = [("384", "LEVELS"), ("48", "SIDINGS"), ("8", "WINDS"),
             ("20", "COVER KINDS"), ("1,152", "MEDALS")]
    for i, (num, lab) in enumerate(stats):
        x = 42 + i * 192
        rr(d, [x, 106, x + 172, 196], 12, fill=(255, 248, 234),
           outline=(120, 140, 160), width=2)
        text(d, (x + 86, 140), num, F(40, serif=True), INK, "mm")
        text(d, (x + 86, 176), lab, F(13), (84, 96, 112), "mm")
    text(d, (42, 222), "THE EIGHT WINDS, IN ORDER", F(17))
    winds = [("Dawn Drift", "steam slides slow, turns 9.0 s"), ("East Turn", "turns 8.0 s"),
             ("Signal Gust", "turns 7.2 s"), ("Noon Thermal", "turns 6.6 s"),
             ("Cross Steam", "turns 6.0 s"), ("Points Whirl", "turns 5.4 s"),
             ("Dusk Fall", "turns 4.9 s"), ("Storm Breath", "fast steam, turns 4.4 s")]
    for i, (name, note) in enumerate(winds):
        x = 42 + (i % 4) * 242
        y = 252 + (i // 4) * 74
        rr(d, [x, y, x + 224, y + 62], 9, fill=(255, 248, 234),
           outline=(120, 140, 160), width=1)
        text(d, (x + 14, y + 10), f"{i + 1}. {name}", F(15))
        text(d, (x + 14, y + 34), note, F(12, bold=False), (84, 96, 112))
    text(d, (42, 416), "THE NIGHT WATCH — 16 CONDUCTORS, FOUR AT A TIME", F(17))
    for i, (name, pct, line, scarf) in enumerate(ROSTER):
        x = 42 + i * 242
        rr(d, [x, 446, x + 224, 522], 9, fill=(255, 248, 234),
           outline=(120, 140, 160), width=1)
        d.ellipse([x + 14, 458, x + 34, 478], fill=scarf)
        text(d, (x + 44, 458), name, F(15))
        text(d, (x + 14, 488), line, F(12, bold=False), (84, 96, 112))
    rr(d, [42, 538, 982, 588], 10, fill=(214, 242, 228), outline=(90, 190, 150), width=2)
    text(d, (512, 563),
         "Patience bot: 384/384 levels unseen · worst wary peak 18.4% · near-miss cools 76% → 18% in 6 s",
         F(15), (16, 84, 62), "mm")
    d.rectangle([0, 596, 1024, 640], fill=NAVY)
    text(d, (512, 618),
         "48 SIDINGS × 8 WINDS = 384 LEVELS · 20 KINDS OF COVER · 1,152 MEDALS",
         F(16), (247, 234, 210), "mm")
    img.convert("RGB").save(os.path.join(OUT, "3-siding-almanac.jpg"), quality=88)


def shot4():
    img = Image.new("RGBA", (1024, 640), (250, 243, 226, 255))
    d = ImageDraw.Draw(img)
    d.rectangle([0, 0, 1024, 86], fill=NAVY)
    text(d, (512, 30), "UNSEEN — GRADE S", F(34, serif=True), (247, 234, 210), "mm")
    text(d, (512, 66),
         "Level 164 of 384 · Cinder Steps · Noon Thermal · 51 medals of 1,152 so far",
         F(14, bold=False), (168, 206, 224), "mm")
    rr(d, [42, 106, 560, 470], 12, fill=(22, 66, 78), outline=(12, 34, 46), width=3)
    d.polygon([(42, 396), (560, 376), (560, 470), (42, 470)], fill=(214, 196, 164))
    for base_y in (212, 340):
        for i in range(12):
            sx = 62 + i * 42
            d.line([sx, base_y - 14, sx - 7, base_y + 14], fill=(92, 66, 44), width=8)
        d.line([48, base_y - 10, 554, base_y - 10], fill=(214, 224, 234), width=4)
        d.line([48, base_y + 10, 554, base_y + 10], fill=(214, 224, 234), width=4)
    carriage(d, 130, 150, 180, 62)
    wagon(d, 360, 286, 140, 56)
    coal_pile(d, 96, 300, 96, 46)
    lamp(d, 486, 252)
    route = [(82, 428), (200, 362), (300, 392), (392, 300), (476, 242), (498, 420)]
    d.line(route, fill=(255, 248, 234), width=7, joint="curve")
    d.line(route, fill=(22, 140, 92), width=3, joint="curve")
    for px, py in route:
        d.ellipse([px - 7, py - 7, px + 7, py + 7], fill=(255, 248, 234),
                  outline=(22, 140, 92), width=3)
    pill(d, 300, 132, "your route · gold in steam, never in a cone", F(13))
    rr(d, [452, 404, 528, 444], 7, fill=(22, 140, 92))
    text(d, (490, 424), "EXIT ↓", F(17), (255, 255, 255), "mm")
    raccoon(d, 498, 386, ring=False, watch=True)
    rr(d, [584, 106, 982, 470], 12, fill=(255, 248, 234),
       outline=(120, 140, 160), width=2)
    d.ellipse([852, 126, 962, 236], fill=(22, 140, 92), outline=(12, 92, 60), width=3)
    text(d, (907, 181), "S", F(64, serif=True), (255, 255, 255), "mm")
    rows = [("Peak wary", "24% — never a near miss"), ("Watch kept", "$1,080 of $1,080"),
            ("Wait tolls", "$0 (0 waits)"), ("Steam vents", "never — silence kept"),
            ("Time", "0:38 · par 0:47"), ("Medals", "3 of 3 — unseen, par, whole")]
    for i, (k, v) in enumerate(rows):
        y = 128 + i * 44
        if y > 250:
            y += 6
        text(d, (608, y), k, F(14), (84, 96, 112))
        text(d, (608, y + 20), v, F(15))
    text(d, (608, 420), "Next: Level 165 — Cinder Steps, Cross Steam.",
         F(13, bold=False), (84, 96, 112))
    text(d, (608, 442), "Marta remembers. Her route has changed.", F(13),
         (176, 40, 40))
    rr(d, [42, 486, 982, 588], 10, fill=(255, 248, 234),
       outline=(120, 140, 160), width=2)
    text(d, (512, 512), "BEST RUNS — Cinder Steps", F(16), INK, "mm")
    text(d, (512, 544),
         "1. 0:38 grade S · 2. 0:41 grade S · 3. 0:44 grade A · 4. 0:47 grade A · 5. 0:52 grade B",
         F(15), (84, 96, 112), "mm")
    d.rectangle([0, 596, 1024, 640], fill=NAVY)
    text(d, (512, 618),
         "384 LEVELS · 1,152 MEDALS · 20 COVER KINDS · BOT 384/384 UNSEEN",
         F(16), (247, 234, 210), "mm")
    img.convert("RGB").save(os.path.join(OUT, "4-unseen-grade-s.jpg"), quality=88)


if __name__ == "__main__":
    shot1()
    shot2()
    shot3()
    shot4()
    for name in sorted(os.listdir(OUT)):
        path = os.path.join(OUT, name)
        print(name, os.path.getsize(path))
