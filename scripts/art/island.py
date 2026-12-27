"""Paints the four seasonal floating-island illustrations (1600x974)."""
from __future__ import annotations

import math
import random

from PIL import ImageFilter

from engine import (TAU, Layer, composite, dab, ellipse, glow, linear, mix, radial, rgba,
                    shade, shape, stroke, with_alpha)
from nature import (birds, bridge, bush, cloud, cloud_bank, crescent, fern, fireflies,
                    floating_islet, flower_patch, foliage, grass_blades, lantern, leaves,
                    lily, lily_dock, mist, moon, mountain_range, petals, reeds, rock, sky,
                    stars, stone_arch, sun, tree, waterfall, water)

W, H = 1600, 974

SEASONS = {
    "first-light": {
        "sky": [(0.0, "#4f5f92"), (0.3, "#8e78a1"), (0.55, "#d49fa8"), (0.74, "#ffd7ae"), (0.86, "#ffe6c0"), (1.0, "#a9b4c8")],
        "light": (1180, 250), "sun_r": 58, "sun_core": "#fff0cf", "sun_halo": "#ffd4a0",
        "moon": False, "stars": 18,
        "cloud_lit": "#fff1e0", "cloud_shadow": "#b089a5",
        "far": "#8b8fb3", "mid": "#6c88a0", "near": "#557f83",
        "far_lit": "#d7b4c2", "mid_lit": "#b9c0c4",
        "mist": "#f6e3d8", "mist_alpha": 0.5,
        "grass": ["#94c39c", "#5d9f82", "#3c7a69", "#2a5f58"],
        "top_lit": "#d6e6b1", "rock": ["#5b5068", "#86707a", "#c3a08f", "#d9bca2"],
        "water": {"sky": "#ffe6cf", "light": "#b5ece2", "mid": "#62b7bd", "shadow": "#2d7f96", "sparkle": "#fff6dc", "rim": "#dcf5ea"},
        "brook": {"sky": "#c4e9dc", "light": "#a9e8dd", "mid": "#4da7b5", "shadow": "#246d84", "sparkle": "#fff4dd", "rim": "#d8f4eb"},
        "foliage": [
            leaves("#173f46", "#2a6470", "#4f9482", "#a7d6a8"),
            leaves("#1b4744", "#2f7059", "#5fa26d", "#bfe0a0"),
            leaves("#1c3f52", "#35657d", "#5b9690", "#b6d9c0"),
        ],
        "trunk": "#614a52", "trunk_lit": "#b58f84",
        "path": "#d9c7ac", "path_lit": "#f3e5cc",
        "lantern": 0.78, "fireflies": 0.55, "stars_alpha": 0.55,
        "petals": ["#ffe3e6", "#f7c9d8", "#ffffff"],
        "flowers": ["#ffffff", "#f9d9e8", "#f4e6fa", "#ffe8a8"],
        "vignette": 0.20, "vignette_color": (32, 28, 48), "grain": 0.09,
        "rays": ("#ffe3c2", 0.075), "aurora": False,
    },
    "soft-morning": {
        "sky": [(0.0, "#3f8cc0"), (0.28, "#74b9d2"), (0.52, "#b4dfe0"), (0.72, "#f3efd2"), (0.88, "#e6ece0"), (1.0, "#a9d6d2")],
        "light": (1240, 148), "sun_r": 62, "sun_core": "#fff7d8", "sun_halo": "#ffe8a8",
        "moon": False, "stars": 0,
        "cloud_lit": "#fffdf2", "cloud_shadow": "#a9cfd0",
        "far": "#7fa6b8", "mid": "#5f9b9c", "near": "#4c8a80",
        "far_lit": "#d2e7dc", "mid_lit": "#bfe0cf",
        "mist": "#f4fbf1", "mist_alpha": 0.5,
        "grass": ["#c3dd86", "#7fbe6b", "#4c9158", "#346f4a"],
        "top_lit": "#e3efaa", "rock": ["#51465a", "#7c6258", "#b68c6d", "#dab88c"],
        "water": {"sky": "#d9f6ef", "light": "#a8efe4", "mid": "#4cb4bc", "shadow": "#1f6b85", "sparkle": "#ffffff", "rim": "#e2f8ee"},
        "brook": {"sky": "#d4f4ea", "light": "#9debe0", "mid": "#45a9b7", "shadow": "#1e6682", "sparkle": "#ffffff", "rim": "#dcf6ee"},
        "foliage": [
            leaves("#17493f", "#2b7253", "#5ea766", "#c2de84"),
            leaves("#1c5039", "#347e4f", "#74b665", "#d3e58e"),
            leaves("#16443f", "#2a6b5d", "#579a6c", "#b6da8f"),
        ],
        "trunk": "#6f4f3a", "trunk_lit": "#c0905f",
        "path": "#d5c6a8", "path_lit": "#f4e8ca",
        "lantern": 0.70, "fireflies": 0.55, "stars_alpha": 0.0,
        "petals": ["#ffffff", "#ffe8ef", "#f9d6e2"],
        "flowers": ["#ffffff", "#f9d7e4", "#f1e4fa", "#ffe27a"],
        "vignette": 0.18, "vignette_color": (16, 40, 36), "grain": 0.09,
        "rays": ("#fff4cc", 0.055), "aurora": False,
    },
    "golden-hour": {
        "sky": [(0.0, "#9c5458"), (0.24, "#d77856"), (0.46, "#f2a862"), (0.66, "#ffd589"), (0.8, "#ffe4ab"), (1.0, "#d8a18a")],
        "light": (1270, 262), "sun_r": 82, "sun_core": "#fff3c8", "sun_halo": "#ffbe6c",
        "moon": False, "stars": 0,
        "cloud_lit": "#fff0c2", "cloud_shadow": "#c67d6e",
        "far": "#b47d7f", "mid": "#a37568", "near": "#7c7c58",
        "far_lit": "#f7cb8c", "mid_lit": "#eab77c",
        "mist": "#ffe0a6", "mist_alpha": 0.42,
        "grass": ["#d8d47c", "#9cb95d", "#638e4c", "#426c44"],
        "top_lit": "#f7e395", "rock": ["#4f3a4a", "#80584b", "#bd8054", "#efb878"],
        "water": {"sky": "#ffe2ae", "light": "#bfe6cf", "mid": "#4a9c9a", "shadow": "#22606f", "sparkle": "#ffdf9d", "rim": "#ffe8bc"},
        "brook": {"sky": "#ffdca4", "light": "#b4e3cc", "mid": "#449299", "shadow": "#1d596c", "sparkle": "#ffe2a4", "rim": "#ffe4b8"},
        "foliage": [
            leaves("#2b4a35", "#4d6f3d", "#8ba548", "#efd276"),
            leaves("#314c32", "#59783d", "#a2ae4d", "#ffe08a"),
            leaves("#27473a", "#456b45", "#7f9c4f", "#e6cf7e"),
        ],
        "trunk": "#5a3c32", "trunk_lit": "#e6a25e",
        "path": "#c9a97d", "path_lit": "#ffe1a8",
        "lantern": 0.95, "fireflies": 0.8, "stars_alpha": 0.0,
        "petals": ["#ffe6b8", "#ffd1c2", "#fff0d2"],
        "flowers": ["#fff6df", "#ffd9c2", "#f7c9d8", "#ffe27a"],
        "vignette": 0.24, "vignette_color": (46, 22, 30), "grain": 0.10,
        "rays": ("#ffd48c", 0.09), "aurora": False,
    },
    "blue-hour": {
        "sky": [(0.0, "#0a1734"), (0.32, "#183053"), (0.54, "#2c5273"), (0.72, "#557d95"), (0.86, "#6e97a6"), (1.0, "#243f58")],
        "light": (1215, 140), "sun_r": 48, "sun_core": "#f6f0d2", "sun_halo": "#bcd6e8",
        "moon": True, "stars": 150,
        "cloud_lit": "#b9cfdd", "cloud_shadow": "#33556f",
        "far": "#27455f", "mid": "#234c60", "near": "#20525c",
        "far_lit": "#6d93a8", "mid_lit": "#558195",
        "mist": "#a9c8d4", "mist_alpha": 0.32,
        "grass": ["#8fb9a2", "#4f8a78", "#2e655d", "#1d4b4c"],
        "top_lit": "#b7d9bd", "rock": ["#1d2c44", "#35435e", "#5f6684", "#95a1b7"],
        "water": {"sky": "#9cc4d6", "light": "#8ecbd8", "mid": "#337a97", "shadow": "#103a57", "sparkle": "#eaf8ff", "rim": "#a8d2dd"},
        "brook": {"sky": "#8fc0d5", "light": "#83c4d6", "mid": "#2c7191", "shadow": "#0e3552", "sparkle": "#e4f6ff", "rim": "#9dcad9"},
        "foliage": [
            leaves("#102c3a", "#1e4d55", "#3d7874", "#8fc8bc"),
            leaves("#12323a", "#235860", "#4a8780", "#a7d6c9"),
            leaves("#182f47", "#2c5568", "#4d7f88", "#9bc4c5"),
        ],
        "trunk": "#2f2c40", "trunk_lit": "#7f95ad",
        "path": "#8f9bab", "path_lit": "#c0d3dc",
        "lantern": 1.25, "fireflies": 1.15, "stars_alpha": 0.9,
        "petals": ["#dcecf2", "#f3d8e2", "#ffffff"],
        "flowers": ["#dfeef2", "#e9d4ec", "#c9d9f2", "#f4e6a8"],
        "vignette": 0.34, "vignette_color": (5, 12, 26), "grain": 0.11,
        "rays": ("#c8e2f2", 0.05), "aurora": True,
    },
}


def draw_rays(layer, cfg):
    """Soft sun/moon shafts from the light source toward lower-left."""
    color, alpha = cfg["rays"]
    lx, ly = cfg["light"]
    ctx = layer.ctx
    for i in range(6):
        ang = math.radians(112 + i * 7 + (i % 2) * 2)
        length = 1250 - i * 50
        w = math.radians(2.4 + (i % 3) * 1.1)
        x1 = lx + math.cos(ang - w) * length
        y1 = ly + math.sin(ang - w) * length
        x2 = lx + math.cos(ang + w) * length
        y2 = ly + math.sin(ang + w) * length
        ctx.move_to(lx, ly)
        ctx.line_to(x1, y1)
        ctx.line_to(x2, y2)
        ctx.close_path()
        ctx.set_source_rgba(*rgba(color, alpha * (0.7 + 0.2 * (i % 3))))
        ctx.fill()


def grass_top(layer, rng, cfg):
    """The island's lush upper plateau."""
    ctx = layer.ctx
    top_pts = [(126, 566), (250, 502), (430, 464), (620, 448), (800, 446), (990, 448), (1170, 462), (1340, 496), (1474, 562)]
    front_pts = [(1474, 562), (1380, 618), (1230, 654), (1030, 676), (800, 684), (575, 676), (380, 654), (220, 616), (126, 566)]
    pts = top_pts + front_pts[1:]
    shape(ctx, pts, closed=True, tension=0.85)
    g = cfg["grass"]
    linear(ctx, 0, 446, 0, 684, [(0.0, g[0]), (0.4, g[1]), (0.78, g[2]), (1.0, g[3])])
    ctx.fill()
    # inner light meadow patches
    for cx, cy, rx, ry, col, a in [
        (430, 520, 240, 48, g[0], 0.45), (810, 494, 260, 46, cfg["top_lit"], 0.38),
        (1130, 520, 250, 50, g[0], 0.42), (650, 610, 250, 46, g[1], 0.4),
        (1110, 610, 290, 50, g[1], 0.4), (300, 600, 170, 40, g[2], 0.35),
    ]:
        ellipse(ctx, cx, cy, rx, ry, fill=col, alpha=a)
    # warm rim light along the back ridge
    rim = [(150, 552), (260, 500), (430, 463), (620, 448), (800, 446), (990, 448), (1170, 462), (1330, 494), (1460, 552)]
    stroke(ctx, rim, cfg["top_lit"], width=5.0, alpha=0.65)
    stroke(ctx, [(p[0], p[1] + 7) for p in rim], shade(g[1], 0.85), width=7.0, alpha=0.35)
    # front lip shadow
    lip = [(140, 574), (240, 614), (390, 650), (580, 672), (800, 680), (1035, 672), (1235, 650), (1380, 614), (1462, 570)]
    stroke(ctx, lip, g[3], width=10, alpha=0.55)
    stroke(ctx, [(p[0], p[1] - 5) for p in lip], cfg["top_lit"], width=2.6, alpha=0.4)
    # soft grass blade texture on the plateau
    grass_blades(layer, rng, 170, 1440, 505, 660, 170, [g[1], g[2], g[0], cfg["top_lit"]], length=(7, 16), width=2.0, alpha=0.4)
    grass_blades(layer, rng, 180, 1440, 640, 672, 70, [g[2], g[3]], length=(8, 18), width=2.2, alpha=0.55)


def rock_underside(layer, rng, cfg):
    ctx = layer.ctx
    r = cfg["rock"]
    pts = [(124, 562), (196, 612), (248, 676), (330, 706), (386, 772), (470, 790), (528, 858),
           (626, 890), (700, 944), (790, 938), (842, 948), (912, 892), (1010, 862), (1092, 796),
           (1200, 756), (1288, 680), (1370, 642), (1448, 590), (1478, 562), (1388, 574),
           (1230, 622), (1030, 648), (800, 656), (572, 648), (380, 624), (218, 586)]
    ctx.save()
    shape(ctx, pts, closed=True, tension=0.55)
    linear(ctx, 0, 570, 0, 950, [(0.0, r[2]), (0.28, r[1]), (0.72, r[0]), (1.0, shade(r[0], 0.72))])
    ctx.fill_preserve()
    ctx.clip()
    # lit facets on the upper-right light side
    facets = [
        [(520, 650), (700, 664), (640, 760), (560, 708)],
        [(760, 660), (980, 650), (1040, 720), (900, 742), (820, 700)],
        [(1030, 660), (1210, 636), (1270, 690), (1130, 724)],
        [(330, 640), (470, 656), (450, 716), (372, 696)],
    ]
    for f in facets:
        shape(ctx, f, fill=r[3], alpha=0.42, closed=True, tension=0.35)
        shape(ctx, [(f[0][0], f[0][1]), (f[1][0], f[1][1]), (f[2][0] - 12, f[2][1] - 8)], fill=r[3], alpha=0.28, closed=True, tension=0.3)
    # deep shadow facets
    shadows = [
        [(250, 676), (330, 706), (386, 772), (300, 760)],
        [(626, 890), (700, 944), (790, 938), (760, 862), (660, 850)],
        [(1010, 862), (1092, 796), (1200, 756), (1120, 820), (1010, 846)],
        [(470, 790), (528, 858), (560, 836), (520, 772)],
    ]
    for f in shadows:
        shape(ctx, f, fill=shade(r[0], 0.62), alpha=0.55, closed=True, tension=0.35)
    # diagonal striations
    for _ in range(34):
        sx = rng.uniform(180, 1400)
        sy = rng.uniform(620, 900)
        ln = rng.uniform(26, 90)
        ang = rng.uniform(1.0, 1.6)
        stroke(ctx, [(sx, sy), (sx + math.cos(ang) * ln * 0.5, sy + math.sin(ang) * ln * 0.5),
                     (sx + math.cos(ang) * ln, sy + math.sin(ang) * ln)],
               r[0] if rng.random() < 0.6 else r[3], width=rng.uniform(1.2, 3.0), alpha=rng.uniform(0.16, 0.38))
    # hanging moss along the upper rim and underside
    for _ in range(46):
        mx = rng.uniform(160, 1440)
        # follow rough rim y between 600 and 690
        my = 610 + abs(mx - 800) / 700 * -8 + rng.uniform(0, 90)
        ml = rng.uniform(14, 64)
        stroke(ctx, [(mx, my), (mx + rng.uniform(-7, 7), my + ml * 0.55), (mx + rng.uniform(-12, 12), my + ml)],
               cfg["grass"][2] if rng.random() < 0.6 else cfg["foliage"][0]["mid"], width=rng.uniform(2, 5), alpha=rng.uniform(0.35, 0.7))
    ctx.restore()
    # mossy drape patches on the rim edge
    for _ in range(18):
        mx = rng.uniform(170, 1430)
        my = 590 + rng.uniform(0, 36)
        ellipse(ctx, mx, my, rng.uniform(14, 34), rng.uniform(6, 14), fill=cfg["grass"][2], alpha=0.5)
        ellipse(ctx, mx - 4, my - 3, rng.uniform(8, 18), rng.uniform(3, 7), fill=cfg["grass"][0], alpha=0.35)


def draw_falls(layer, rng, cfg):
    """Twin waterfalls spilling from the island's edge, with mist pools."""
    # west fall (from the pool side)
    waterfall(layer, rng, 286, 634, 884, 54, top="#f4fffb", bottom=cfg["water"]["light"], alpha=0.86, streaks=5)
    # east fall
    waterfall(layer, rng, 1150, 644, 842, 46, top="#f7fffc", bottom=cfg["water"]["light"], alpha=0.8, streaks=4)
    # falling spray sparkles
    ctx = layer.ctx
    for _ in range(24):
        fx = rng.choice([286, 1150]) + rng.uniform(-38, 38)
        fy = rng.uniform(680, 900)
        ellipse(ctx, fx, fy, rng.uniform(1.2, 2.8), rng.uniform(2, 5), fill="#ffffff", alpha=rng.uniform(0.25, 0.6))


def draw_pond_and_brook(layer, rng, cfg):
    ctx = layer.ctx
    # pond bank: irregular mossy rim with a narrow sandy edge
    bank = []
    for i in range(22):
        a = i / 22 * TAU
        wob = 1 + rng.uniform(-0.07, 0.07)
        bank.append((468 + math.cos(a) * 216 * wob, 628 + math.sin(a) * 69 * wob))
    shape(ctx, bank, fill=cfg["grass"][3], alpha=0.78, closed=True, tension=0.9)
    ellipse(ctx, 462, 624, 196, 58, fill=cfg["path"], alpha=0.42)
    water(layer, rng, 462, 622, 180, 53, cfg["water"], sparkle_count=34)
    # bank stones
    for x, y, s in [(286, 636, 1.0), (300, 648, 0.7), (640, 610, 0.85), (660, 624, 0.6), (480, 676, 0.8)]:
        rock(layer, x, y, 20 * s, 11 * s, dark=shade(cfg["rock"][1], 0.8), mid=cfg["rock"][2], lit=cfg["rock"][3], moss=cfg["grass"][2], rng=rng)
    # lotus and pads
    lily(layer, rng, 438, 610, 28, cfg["grass"][1], cfg["top_lit"], petal=cfg["flowers"][1], center="#f7d774")
    lily(layer, rng, 520, 636, 24, cfg["grass"][2], cfg["grass"][0], open_flower=False)
    lily(layer, rng, 388, 636, 20, cfg["grass"][1], cfg["top_lit"], open_flower=False)
    lily(layer, rng, 540, 602, 16, cfg["grass"][2], cfg["grass"][0], open_flower=False)
    # little dock on the pond's east edge
    lily_dock(layer, rng, 628, 630, 122, wood=cfg["trunk"], wood_lit=cfg["trunk_lit"], wood_dark=shade(cfg["trunk"], 0.7))
    # reeds at pond's west edge
    reeds(layer, rng, 330, 646, 34, 9, stem=cfg["grass"][2], tip=cfg["path"], height=(34, 70), alpha=0.85)
    # brook leaving the pond
    stream_pts = [(604, 646), (670, 668), (742, 690), (818, 702), (890, 700), (958, 682), (1014, 662), (1062, 660)]
    for width, col, a in [(42, cfg["brook"]["shadow"], 0.85), (32, cfg["brook"]["mid"], 0.95), (15, cfg["brook"]["light"], 0.85)]:
        stroke(ctx, stream_pts, col, width=width, alpha=a, tension=0.9)
    # brook shimmer lines
    for i in range(7):
        t = i / 7
        x = 620 + t * 420
        y = 654 + math.sin(t * 3.2) * 34 + 10
        ellipse(ctx, x, y, rng.uniform(12, 26), rng.uniform(1.6, 3.2), fill=cfg["brook"]["sparkle"], alpha=rng.uniform(0.35, 0.7))
    # brook bank stones
    for x, y, s in [(690, 682, 0.9), (812, 720, 0.7), (920, 696, 0.8), (1010, 650, 0.65)]:
        rock(layer, x, y, 20 * s, 11 * s, dark=shade(cfg["rock"][0], 0.88), mid=cfg["rock"][1], lit=cfg["rock"][2], moss=cfg["grass"][2], rng=rng)
    # bridge across the brook (hotspot brook at 47%, 73% => 752, 711)
    bridge(layer, rng, 752, 706, 186, 32, wood=cfg["trunk"], wood_lit=cfg["trunk_lit"], wood_dark=shade(cfg["trunk"], 0.65))


def draw_grove(layer, rng, cfg):
    p0, p1, p2 = cfg["foliage"]
    light = (0.55, -0.8)
    # back tree silhouette left
    tree(layer, rng, 182, 590, 300, 168, p2, trunk=shade(cfg["trunk"], 0.86), trunk_lit=cfg["trunk_lit"], light=light, seed_r=0.95)
    # hero grove tree
    tree(layer, rng, 300, 584, 340, 190, p0, trunk=cfg["trunk"], trunk_lit=cfg["trunk_lit"], light=light)
    # smaller companion
    tree(layer, rng, 432, 572, 240, 138, p1, trunk=shade(cfg["trunk"], 0.92), trunk_lit=cfg["trunk_lit"], light=light, seed_r=0.9)
    # ferns around hotspot (304, 507) base area
    for fx, fy, fs in [(186, 608, 68), (238, 624, 54), (304, 638, 72), (356, 620, 56), (408, 634, 64), (458, 610, 47)]:
        fern(layer, rng, fx, fy, fs, shade(cfg["grass"][2], 0.72), cfg["top_lit"], fronds=7, alpha=0.95)
    # small warm wildflowers at the grove's feet
    flower_patch(layer, rng, 360, 632, 90, 20, 16, cfg["flowers"][:2], center="#f8dc8a", size=(4, 8), stems=cfg["grass"][2], alpha=0.9)


def draw_lantern_tree(layer, rng, cfg):
    p0, p1, p2 = cfg["foliage"]
    light = (0.55, -0.8)
    # slight back shadow canopy behind trunk
    foliage(layer, rng, 840, 330, 190, 120, {**p2, "mid": shade(p2["mid"], 0.82)}, light, n=130, alpha=0.92)
    foliage(layer, rng, 676, 340, 118, 82, {**p0, "mid": shade(p0["mid"], 0.82)}, light, n=100, alpha=0.92)
    # wide trunk
    ctx = layer.ctx
    trunk = cfg["trunk"]
    trunk_pts = [(752, 566), (772, 500), (774, 438), (782, 380), (790, 342), (808, 342), (820, 392), (832, 444), (840, 502), (866, 566), (812, 582), (800, 560), (784, 582)]
    shape(ctx, trunk_pts, fill=trunk, closed=True, tension=0.55)
    # roots
    for sgn, rx in [(-1, 58), (1, 66)]:
        shape(ctx, [(800, 560), (800 + sgn * rx, 580), (800 + sgn * rx * 0.7, 592), (800 + sgn * 8, 578)], fill=shade(trunk, 0.86), closed=True, tension=0.6)
    # lit bark stripe and bark lines
    stroke(ctx, [(822, 392), (838, 460), (848, 530), (866, 562)], cfg["trunk_lit"], width=9, alpha=0.65)
    for i in range(5):
        bx = 772 + i * 13
        stroke(ctx, [(bx, 470 + i * 8), (bx + 5, 520 + i * 4), (bx + 2 + (i - 2) * 2, 560)], shade(trunk, 0.72), width=2.4, alpha=0.5)
    # boughs
    for pts, w in [
        ([(800, 384), (720, 352), (650, 322), (590, 312)], 15),
        ([(800, 376), (880, 340), (950, 312), (1008, 312)], 15),
        ([(802, 420), (708, 408), (640, 396)], 11),
        ([(818, 420), (906, 394), (968, 390)], 11),
    ]:
        stroke(ctx, pts, shade(trunk, 0.94), width=w, alpha=0.95, tension=0.7)
    # main canopy masses (centered so hotspot 800,331 hits foliage)
    for cx, cy, rx, ry, pal in [
        (614, 318, 116, 84, p0), (704, 286, 132, 96, p1), (808, 258, 156, 110, p0),
        (908, 288, 132, 94, p1), (1002, 324, 112, 82, p2), (752, 350, 112, 78, p1), (872, 356, 112, 76, p0),
    ]:
        foliage(layer, rng, cx, cy, rx, ry, pal, light, n=None, alpha=1.0)
    # extra sunlit crown dabs
    for cx, cy, rx, ry in [(844, 214, 84, 44), (700, 246, 72, 38), (620, 286, 60, 32)]:
        foliage(layer, rng, cx, cy, rx, ry, {**p1, "dark": p1["mid"], "mid": p1["light"], "light": p1["highlight"], "highlight": "#f4f0c2"}, light, n=55, base=False, alpha=0.65, dab_scale=0.85)
    # hanging lanterns with glows (positions clear of hotspot label)
    gl = cfg["lantern"]
    lantern_positions = [(604, 392, 26), (662, 420, 23), (722, 414, 25), (784, 400, 20), (846, 416, 25), (906, 404, 23), (964, 390, 24), (1018, 378, 21)]
    for i, (lx, ly, ls) in enumerate(lantern_positions):
        # cord from canopy to lantern
        stroke(ctx, [(lx + (i % 3 - 1) * 8, ly - 64), (lx, ly - ls * 0.5)], "#5c4630", width=2.2, alpha=0.75)
        lantern(layer, lx, ly, size=ls, cord=0, lit=True, alpha=min(1.0, 0.8 + gl * 0.2))
        glow(ctx, lx, ly, ls * 2.6 * gl, ls * 2.6 * gl, "#ffd27a", 0.16 * gl)
    # gentle gold-tinted highlights on leaves near lanterns
    for lx, ly, _ in lantern_positions[::2]:
        foliage(layer, rng, lx, ly - 38, 28, 18, {**p1, "dark": p1["dark"], "mid": p1["light"], "light": "#e8d37e", "highlight": "#fff0b0"}, light, n=18, base=False, alpha=0.5 * gl, dab_scale=0.7)


def draw_moonwell(layer, rng, cfg):
    ctx = layer.ctx
    # raised hillock
    ellipse(ctx, 1212, 548, 150, 36, fill=cfg["grass"][1], alpha=0.95)
    ellipse(ctx, 1212, 544, 132, 28, fill=cfg["grass"][0], alpha=0.5)
    # arch (hotspot moonwell at 1184,419 sits under arch)
    stone_arch(layer, rng, 1208, 548, 206, 204, 34, dark=cfg["rock"][1], mid=cfg["rock"][2], lit=cfg["rock"][3], moss=cfg["grass"][2], moonlit=cfg["moon"])
    # moon pool
    water(layer, rng, 1196, 562, 104, 26, cfg["water"], sparkle_count=16)
    # refleted moon crescent on the pool for blue hour / glow disc otherwise
    if cfg["moon"]:
        ellipse(ctx, 1202, 560, 14, 6, fill="#f3efd2", alpha=0.6)
        ellipse(ctx, 1198, 558, 10, 4.5, fill="#2c627a", alpha=0.85)
    else:
        ellipse(ctx, 1204, 558, 22, 5, fill=cfg["water"]["sky"], alpha=0.55)
    # worn steps leading up from meadow
    for i in range(4):
        x = 1060 - i * 4
        y = 592 - i * 13
        ellipse(ctx, x + i * 6, y, 34 - i * 3, 9 - i, fill=cfg["path"], alpha=0.78 - i * 0.06)
        ellipse(ctx, x + i * 6 - 3, y - 2, 23 - i * 2, 4.5, fill=cfg["path_lit"], alpha=0.55)
    # tiny blossom tufts around steps
    flower_patch(layer, rng, 1084, 574, 54, 16, 10, cfg["flowers"][:2], center="#f7d774", size=(4, 7), stems=cfg["grass"][2], alpha=0.9)


def draw_meadow(layer, rng, cfg):
    # flower drifts around hotspot (1152,614) and right front
    flower_patch(layer, rng, 1120, 616, 170, 42, 46, cfg["flowers"], center="#f6d370", size=(4.5, 10), stems=cfg["grass"][2], alpha=0.95)
    flower_patch(layer, rng, 980, 606, 90, 26, 18, cfg["flowers"][:2], center="#f6d370", size=(3.5, 8), stems=cfg["grass"][2], alpha=0.88)
    flower_patch(layer, rng, 1320, 626, 80, 26, 16, cfg["flowers"][1:], center="#f6d370", size=(4, 8), stems=cfg["grass"][2], alpha=0.85)
    # a few tiny white sparkle flowers high in the east grass
    flower_patch(layer, rng, 1260, 576, 90, 20, 10, ["#ffffff", "#f7e6ef"], center="#f6d370", size=(3, 6), stems=None, alpha=0.8)


def draw_hollow(layer, rng, cfg):
    p0, p1, _ = cfg["foliage"]
    light = (0.55, -0.8)
    # dark mound + hollow opening near (1328, 565)
    ellipse(layer.ctx, 1350, 592, 118, 56, fill=shade(p0["dark"], 0.8), alpha=0.92)
    bush(layer, rng, 1284, 590, 76, 56, p0, light)
    bush(layer, rng, 1404, 596, 84, 62, p1, light)
    bush(layer, rng, 1350, 556, 76, 46, {**p1, "mid": shade(p1["mid"], 0.86)}, light)
    # hollow opening (dark warm cavity)
    ellipse(layer.ctx, 1344, 602, 34, 24, fill=shade(p0["dark"], 0.5), alpha=0.85)
    glow(layer.ctx, 1344, 604, 62, 42, cfg["fireflies"] and "#ffd98c" or "#ffd98c", 0.30 * cfg["fireflies"])
    # tiny glow mushrooms at the hollow mouth
    for mx, my, ms in [(1324, 618, 8), (1346, 626, 6), (1368, 620, 7), (1308, 606, 5)]:
        stroke(layer.ctx, [(mx, my), (mx, my + ms)], "#e8f0d8", width=2.4, alpha=0.75)
        ellipse(layer.ctx, mx, my, ms, ms * 0.55, fill="#bfe8d2", alpha=0.85)
        glow(layer.ctx, mx, my, ms * 3.4, ms * 2.6, "#a8e8d0", 0.22)


def draw_path(layer, rng, cfg):
    ctx = layer.ctx
    stones = [(352, 616), (420, 604), (492, 596), (566, 592), (642, 600), (704, 604), (776, 594), (858, 600),
              (930, 610), (996, 604), (1046, 594), (1006, 644), (918, 652), (838, 648)]
    for i, (sx, sy) in enumerate(stones):
        rx = rng.uniform(20, 29)
        ry = rx * 0.4
        ellipse(ctx, sx, sy + 2, rx * 1.05, ry * 1.1, fill=shade(cfg["grass"][3], 0.86), alpha=0.4)
        ellipse(ctx, sx, sy, rx, ry, fill=cfg["path"], alpha=0.86)
        ellipse(ctx, sx - rx * 0.2, sy - ry * 0.28, rx * 0.55, ry * 0.42, fill=cfg["path_lit"], alpha=0.5)
        if i % 4 == 0:
            ellipse(ctx, sx + rx * 0.5, sy + 1, 8, 4, fill=cfg["grass"][2], alpha=0.6)


def draw_foreground(layer, rng, cfg):
    """Dark leafy framing at the very bottom corners."""
    p0, p1, p2 = cfg["foliage"]
    ctx = layer.ctx
    # bottom-left fronds & leaves anchored to the corner
    for x, y, rx, ry, pal in [
        (10, 1006, 250, 156, p2), (176, 1004, 190, 116, p0), (60, 910, 126, 98, p1),
        (318, 1000, 132, 74, p2), (222, 924, 86, 62, p1),
    ]:
        foliage(layer, rng, x, y, rx, ry, pal, (0.55, -0.8), alpha=0.97)
    fern(layer, rng, 118, 990, 122, shade(p2["dark"], 0.72), p1["light"], fronds=8, alpha=0.92, spread=1.7)
    fern(layer, rng, 248, 1002, 86, shade(p0["dark"], 0.74), p2["light"], fronds=7, alpha=0.9, spread=1.5)
    # bottom-right broad leaves + little blooms
    for x, y, rx, ry, pal in [
        (1592, 1002, 256, 162, p2), (1440, 1002, 172, 104, p0), (1550, 900, 122, 96, p1),
        (1332, 1000, 122, 68, p2), (1466, 922, 80, 58, p1),
    ]:
        foliage(layer, rng, x, y, rx, ry, pal, (0.55, -0.8), alpha=0.97)
    fern(layer, rng, 1482, 986, 106, shade(p2["dark"], 0.72), p1["light"], fronds=7, alpha=0.9, spread=1.6)
    flower_patch(layer, rng, 1530, 904, 62, 28, 11, cfg["flowers"], center="#f6d370", size=(5, 9), stems=None, alpha=0.9)


def paint_island(season: str):
    cfg = SEASONS[season]
    rng = random.Random(f"island-{season}")
    layer = Layer(W, H)
    ctx = layer.ctx

    # ---- sky & celestial ----
    sky(layer, cfg["sky"])
    if cfg["stars"]:
        stars(layer, rng, cfg["stars"], 20, W - 20, 6, 430, color="#f4f1e4", max_r=1.9 if cfg["moon"] else 1.5)
    lx, ly = cfg["light"]
    if cfg["moon"]:
        crescent(layer, lx, ly, cfg["sun_r"], core=cfg["sun_core"], halo=cfg["sun_halo"])
        # a few extra bright stars
        for sx, sy, sr in [(300, 90, 2.4), (520, 160, 2.0), (980, 76, 2.2), (1430, 110, 2.4), (145, 190, 1.9)]:
            glow(ctx, sx, sy, sr * 6, sr * 6, "#eaf4ff", 0.3)
            ellipse(ctx, sx, sy, sr, sr, fill="#ffffff", alpha=0.95)
    else:
        sun(layer, lx, ly, cfg["sun_r"], cfg["sun_core"], cfg["sun_halo"], halo_rx=cfg["sun_r"] * 7)
    # high wispy cloud streaks
    for _ in range(4):
        cx = rng.uniform(120, W - 120)
        cy = rng.uniform(80, 230)
        ellipse(ctx, cx, cy, rng.uniform(100, 220), rng.uniform(8, 18), fill=cfg["cloud_lit"], alpha=0.14)
        ellipse(ctx, cx + 40, cy + 10, rng.uniform(80, 160), rng.uniform(6, 12), fill=cfg["cloud_shadow"], alpha=0.14)
    # upper clouds
    cloud(layer, rng, 260, 170, 300, cfg["cloud_lit"], cfg["cloud_shadow"], alpha=0.78, puffs=7)
    cloud(layer, rng, 770, 128, 230, cfg["cloud_lit"], cfg["cloud_shadow"], alpha=0.68, puffs=6)
    cloud(layer, rng, 1440, 250, 260, cfg["cloud_lit"], cfg["cloud_shadow"], alpha=0.7, puffs=6)
    birds(layer, rng, 660, 224, 4, shade(cfg["cloud_shadow"], 0.72), alpha=0.65, scale=1.05)

    # ---- distant mountains & floating islets ----
    mountain_range(layer, rng, -60, 540, 468, 246, cfg["far"], cfg["far_lit"], alpha=0.72, peaks=4, snow=cfg["far_lit"])
    mountain_range(layer, rng, 1040, 1680, 470, 232, cfg["far"], cfg["far_lit"], alpha=0.68, peaks=4, snow=cfg["far_lit"])
    # distant floating islets
    floating_islet(layer, rng, 212, 316, 150, 86, cfg["far_lit"], cfg["far_lit"], cfg["far"], cfg["far_lit"], None, alpha=0.6)
    floating_islet(layer, rng, 1484, 330, 184, 100, cfg["far_lit"], cfg["far_lit"], cfg["far"], cfg["far_lit"], None, alpha=0.62)
    mountain_range(layer, rng, -80, 500, 520, 170, cfg["mid"], cfg["mid_lit"], alpha=0.82, peaks=3)
    mountain_range(layer, rng, 1100, 1700, 524, 172, cfg["mid"], cfg["mid_lit"], alpha=0.8, peaks=3)

    # nearer floating islets with greenery
    islet_fol = cfg["foliage"][0]
    floating_islet(layer, rng, 126, 420, 190, 112, cfg["grass"][1], cfg["grass"][0], cfg["rock"][1], cfg["rock"][2], islet_fol,
                   waterfall_color=cfg["water"]["light"], waterfall_len=92, alpha=0.9)
    floating_islet(layer, rng, 1470, 438, 170, 100, cfg["grass"][1], cfg["grass"][0], cfg["rock"][1], cfg["rock"][2], cfg["foliage"][1],
                   alpha=0.88)
    floating_islet(layer, rng, 330, 382, 112, 66, cfg["grass"][1], cfg["grass"][0], cfg["rock"][1], cfg["rock"][2], cfg["foliage"][2], alpha=0.72)
    # lower sea of clouds / airy depth behind the island
    sea = mix(cfg["cloud_shadow"], cfg["sky"][-1][1], 0.5)
    ctx.save()
    ctx.rectangle(0, 500, W, H - 500)
    linear(ctx, 0, 520, 0, H, [(0.0, sea, 0.0), (0.65, sea, 0.42), (1.0, shade(sea, 0.86), 0.72)])
    ctx.fill()
    ctx.restore()
    cloud_bank(layer, rng, -90, W + 90, 512, 52, cfg["cloud_lit"], cfg["cloud_shadow"], alpha=0.8, count=8, size=(180, 340))
    cloud_bank(layer, rng, -70, W + 70, 742, 90, cfg["cloud_lit"], cfg["cloud_shadow"], alpha=0.86, count=7, size=(260, 500))
    cloud(layer, rng, 330, 918, 460, cfg["cloud_lit"], cfg["cloud_shadow"], alpha=0.82, puffs=9)
    cloud(layer, rng, 1270, 910, 500, cfg["cloud_lit"], cfg["cloud_shadow"], alpha=0.84, puffs=9)
    cloud(layer, rng, 760, 948, 380, cfg["cloud_lit"], cfg["cloud_shadow"], alpha=0.78, puffs=8)

    im = layer.to_pil()
    # sun/moon shafts
    rays = Layer(W, H)
    draw_rays(rays, cfg)
    im = composite(im, rays, blur=7, opacity=0.9)
    # soft mist behind island
    mist_layer = Layer(W, H)
    mctx = mist_layer.ctx
    ellipse(mctx, 800, 540, 700, 150, fill=cfg["mist"], alpha=cfg["mist_alpha"] * 0.55)
    ellipse(mctx, 800, 720, 560, 130, fill=cfg["mist"], alpha=cfg["mist_alpha"] * 0.45)
    im = composite(im, mist_layer, blur=38)

    # ---- island body ----
    island = Layer(W, H)
    ictx = island.ctx
    # soft shadow under island
    glow(ictx, 800, 760, 660, 240, cfg["rock"][0], 0.22)
    rock_underside(island, rng, cfg)
    grass_top(island, rng, cfg)
    draw_pond_and_brook(island, rng, cfg)
    draw_path(island, rng, cfg)
    draw_falls(island, rng, cfg)
    draw_grove(island, rng, cfg)
    draw_meadow(island, rng, cfg)
    draw_moonwell(island, rng, cfg)
    draw_lantern_tree(island, rng, cfg)
    draw_hollow(island, rng, cfg)
    # drifting petals & fireflies
    petals(island, rng, 26, 260, 1420, 380, 680, cfg["petals"], size=(3, 6.5), alpha=0.75)
    fireflies(island, rng, int(16 * cfg["fireflies"]), 1180, 1450, 500, 660, size=(1.8, 4.0))
    fireflies(island, rng, int(12 * cfg["fireflies"]), 280, 1050, 400, 640, size=(1.5, 3.2))
    draw_foreground(island, rng, cfg)
    im = composite(im, island)

    # ---- soft waterfall mist and drifting foreground cloud wisps ----
    mist2 = Layer(W, H)
    m2 = mist2.ctx
    for wx, wy in [(286, 884), (1150, 842), (800, 930)]:
        ellipse(m2, wx, wy, 130, 50, fill=cfg["mist"], alpha=0.4)
        ellipse(m2, wx, wy + 10, 90, 34, fill="#ffffff", alpha=0.22)
    im = composite(im, mist2, blur=22)
    wisp = Layer(W, H)
    cloud(wisp, rng, 300, 962, 420, cfg["cloud_lit"], cfg["cloud_shadow"], alpha=0.42, puffs=8)
    cloud(wisp, rng, 1320, 958, 460, cfg["cloud_lit"], cfg["cloud_shadow"], alpha=0.42, puffs=8)
    cloud(wisp, rng, 780, 984, 380, cfg["cloud_lit"], cfg["cloud_shadow"], alpha=0.36, puffs=7)
    im = composite(im, wisp, blur=9)

    # ---- finish ----
    from engine import finish
    im = finish(im, rng, grain=cfg["grain"], vignette=cfg["vignette"], vignette_color=cfg["vignette_color"])
    return im


def build(out_dir, quality=82):
    paths = {}
    from engine import save_webp
    for season in SEASONS:
        im = paint_island(season)
        path = save_webp(im, f"{out_dir}/island-{season}.webp", quality=quality)
        paths[season] = path
    return paths
