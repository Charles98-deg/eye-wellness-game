"""Paints the seven destination illustrations (1380x660), original and procedural.

Each scene is composed around the feature coordinates in `src/game/world.ts`
(features are positioned in percent over the scene).
"""
from __future__ import annotations

import math
import random

import cairo

from engine import (TAU, Layer, composite, dab, ellipse, finish, glow, linear, mix,
                    radial, rgba, save_webp, shade, shape, stroke, with_alpha)
from nature import (birds, bridge, bush, cloud, cloud_bank, crescent, fern, fireflies,
                    floating_islet, flower, flower_patch, foliage, grass_blades, lantern,
                    leaves, light_rays, lily, lily_dock, mist, moon, mountain_range, petals,
                    reeds, rock, sky, stars, stone_arch, sun, tree, waterfall, water)

W, H = 1380, 660


def _safe(lst, i):
    return lst[i % len(lst)]


def _rays(layer, rng, x, y, spread, count, color, alpha=0.1, length=1100, start=96):
    ctx = layer.ctx
    ctx.save()
    for i in range(count):
        ang = math.radians(start + rng.uniform(-spread, spread))
        w = math.radians(rng.uniform(3.5, 9))
        x1 = x + math.cos(ang - w) * length
        y1 = y + math.sin(ang - w) * length
        x2 = x + math.cos(ang + w) * length
        y2 = y + math.sin(ang + w) * length
        ctx.move_to(x, y)
        ctx.line_to(x1, y1)
        ctx.line_to(x2, y2)
        ctx.close_path()
        ctx.set_source_rgba(*rgba(color, alpha * rng.uniform(0.55, 1.15)))
        ctx.fill()
    ctx.restore()


def _vignette_mist(im, rng, cx, cy, w, h, color, alpha):
    l = Layer(W, H)
    ellipse(l.ctx, cx, cy, w, h, fill=color, alpha=alpha)
    return composite(im, l, blur=26)


# ============================================================ FERNLIGHT GROVE
def paint_fern():
    rng = random.Random("place-fern")
    layer = Layer(W, H)
    ctx = layer.ctx
    cov = leaves("#143a34", "#24634f", "#4f9a63", "#b9dd8a")
    cov2 = leaves("#174538", "#2d7052", "#66a868", "#cfe592")
    cov3 = leaves("#12363c", "#215848", "#418758", "#9ccb84")
    sky(layer, [(0.0, "#79b9b5"), (0.3, "#b9ddc4"), (0.58, "#e8efc9"), (1.0, "#89b986")])
    # distant sunlit glade haze
    glow(ctx, 760, 250, 520, 300, "#f7f2cf", 0.65)
    # distant soft tree wall
    for i in range(7):
        cx = 90 + i * 210 + rng.uniform(-30, 30)
        foliage(layer, rng, cx, 250 + rng.uniform(-22, 20), 150, 150, cov3, (0.5, -0.8), n=150, alpha=0.72)
    ctx.save()
    ctx.rectangle(0, 280, W, H - 280)
    linear(ctx, 0, 280, 0, H, [(0.0, "#a9c98e", 0.85), (0.35, "#5d9a64", 0.95), (0.8, "#2f6a4c", 0.98), (1.0, "#1d4b3f", 1.0)])
    ctx.fill()
    ctx.restore()
    # rolling forest floor highlights
    for cx, cy, rx, ry, col, a in [(360, 420, 420, 70, "#8fc077", 0.45), (900, 400, 460, 70, "#a8cf82", 0.4),
                                    (700, 560, 600, 90, "#3d8058", 0.4), (240, 560, 300, 70, "#2f6f52", 0.45)]:
        ellipse(ctx, cx, cy, rx, ry, fill=col, alpha=a)
    # ground sun patches
    for cx, cy, rx, ry in [(690, 470, 230, 34), (900, 420, 150, 22), (520, 500, 130, 20), (760, 560, 170, 24)]:
        glow(ctx, cx, cy, rx, ry, "#f7f0c0", 0.34)

    im = layer.to_pil()
    # god rays through the canopy
    rl = Layer(W, H)
    _rays(rl, rng, 760, 10, 0, 9, "#fff4cc", 0.1, length=1000, start=100)
    _rays(rl, rng, 760, 10, 0, 6, "#ffffff", 0.07, length=900, start=96)
    im = composite(im, rl, blur=8)

    layer = Layer(W, H)
    ctx = layer.ctx
    # mid trunks left/right
    for x, bw, top in [(120, 54, 40), (315, 40, 80), (1215, 62, 30), (1056, 38, 110)]:
        hp = [(x - bw * 0.5, H), (x - bw * 0.38, 300), (x - bw * 0.3 + rng.uniform(-10, 10), top),
              (x + bw * 0.3 + rng.uniform(-10, 10), top), (x + bw * 0.42, 300), (x + bw * 0.58, H)]
        shape(ctx, hp, closed=True, tension=0.5)
        linear(ctx, x - bw * 0.6, 0, x + bw * 0.6, 0, [(0.0, "#2a4f45"), (0.42, "#4c6f55"), (0.72, "#7a8f68"), (1.0, "#2f4f43")])
        ctx.fill()
        for k in range(4):
            yy = 120 + k * 110
            stroke(ctx, [(x + rng.uniform(-bw * 0.2, bw * 0.2), yy), (x + rng.uniform(-bw * 0.2, bw * 0.2), yy + 60)], "#264740", width=2.4, alpha=0.45)
    # mid-canopy broad masses across top
    for cx, cy, rx, ry, pal in [
        (120, 60, 240, 130, cov), (380, 40, 240, 124, cov2), (640, 30, 250, 110, cov),
        (900, 34, 250, 116, cov2), (1180, 60, 250, 140, cov),
        (250, 150, 170, 86, cov3), (1040, 150, 180, 90, cov3),
    ]:
        foliage(layer, rng, cx, cy, rx, ry, pal, (0.4, -0.85), n=220)
    # hero mid trees (canopy feature at 52%, 26% => 718,172)
    tree(layer, rng, 560, 600, 470, 230, cov, trunk="#5a4534", trunk_lit="#b58c5c", light=(0.45, -0.85))
    tree(layer, rng, 880, 610, 450, 226, cov2, trunk="#4f3e30", trunk_lit="#a88058", light=(0.45, -0.85))
    # hanging vines
    for _ in range(24):
        vx = rng.uniform(60, W - 60)
        vy = rng.uniform(60, 230)
        ln = rng.uniform(50, 190)
        pts = [(vx, vy), (vx + rng.uniform(-14, 14), vy + ln * 0.5), (vx + rng.uniform(-22, 22), vy + ln)]
        stroke(ctx, pts, cov3["mid"] if rng.random() < 0.5 else "#3f8060", width=rng.uniform(2, 3.6), alpha=0.72)
        for k in range(3):
            u = rng.uniform(0.3, 1.0)
            ellipse(ctx, vx + rng.uniform(-16, 16), vy + ln * u, 7, 3.5, fill=cov2["light"] if rng.random() < 0.4 else cov2["mid"], alpha=0.7, angle=rng.uniform(-1, 1))

    # the soft path (68%, 78% => 938, 515) winds from lower right into the glade
    path_pts = [(640, 660), (700, 590), (800, 540), (880, 505), (950, 488), (1010, 470), (1050, 450)]
    for w, col, a in [(118, "#7aa56e", 0.55), (88, "#c9c08f", 0.82), (58, "#e6dbb0", 0.88), (24, "#f7efc9", 0.6)]:
        stroke(ctx, path_pts, col, width=w, alpha=a, tension=0.9)
    for _ in range(16):
        t = rng.uniform(0.05, 0.95)
        idx = min(len(path_pts) - 2, int(t * (len(path_pts) - 1)))
        px = path_pts[idx][0] + (path_pts[idx + 1][0] - path_pts[idx][0]) * (t * (len(path_pts) - 1) - idx)
        py = path_pts[idx][1] + (path_pts[idx + 1][1] - path_pts[idx][1]) * (t * (len(path_pts) - 1) - idx)
        ellipse(ctx, px + rng.uniform(-34, 34), py + rng.uniform(-8, 12), rng.uniform(4, 11), rng.uniform(2, 4), fill="#a99f72", alpha=0.5)
    # stepping stones near the path feature
    for sx, sy, sr in [(912, 522, 26), (962, 506, 22), (1008, 520, 20), (878, 540, 19), (1052, 492, 17)]:
        ellipse(ctx, sx, sy + 3, sr * 1.02, sr * 0.42, fill="#5e8458", alpha=0.45)
        ellipse(ctx, sx, sy, sr, sr * 0.38, fill="#d9cfae", alpha=0.9)
        ellipse(ctx, sx - sr * 0.15, sy - sr * 0.12, sr * 0.62, sr * 0.2, fill="#f6eed0", alpha=0.55)

    # foreground ferns (feature 24%, 72% => 331, 475) and scattered fern beds
    fern_beds = [(331, 492, 118, 9), (236, 510, 96, 8), (430, 516, 88, 8), (150, 566, 120, 9),
                 (560, 586, 100, 8), (720, 628, 114, 9), (1110, 560, 112, 8), (1240, 596, 124, 9),
                 (1060, 604, 78, 7), (480, 470, 62, 6)]
    for fx, fy, fs, fr in fern_beds:
        # back darker frond layer then lit layer
        fern(layer, rng, fx, fy, fs * 1.05, "#1f5145", "#3f8662", fronds=fr, alpha=0.9, spread=1.7)
        fern(layer, rng, fx + 6, fy + 2, fs * 0.85, "#2c6a50", "#8cc77c", fronds=fr - 1, alpha=0.95, spread=1.5)
    # tiny glowing fern-light motes caught under the leaves
    for _ in range(46):
        mx, my = rng.uniform(120, 1240), rng.uniform(360, 600)
        r = rng.uniform(1.4, 2.8)
        glow(ctx, mx, my, r * 6, r * 6, "#d9f0a0", 0.35)
        ellipse(ctx, mx, my, r, r, fill="#f8ffe0", alpha=0.9)
    # small wildflowers & mushrooms by the path
    flower_patch(layer, rng, 300, 540, 150, 28, 22, ["#ffffff", "#f7e2ea", "#e9f2c4"], center="#f2d170", size=(4, 8), stems="#2f6a50", alpha=0.92)
    flower_patch(layer, rng, 1000, 560, 150, 26, 20, ["#ffffff", "#f7e2ea", "#f2e6fa"], center="#f2d170", size=(4, 8), stems="#2f6a50", alpha=0.92)
    for mx, my, ms in [(586, 556, 17), (612, 566, 11), (556, 570, 12), (470, 552, 10)]:
        stroke(ctx, [(mx, my), (mx, my + ms * 0.9)], "#e8e6c8", width=max(3, ms * 0.32), alpha=0.9)
        ellipse(ctx, mx, my, ms * 1.2, ms * 0.6, fill="#c2653f", alpha=0.95)
        ellipse(ctx, mx - ms * 0.3, my - ms * 0.2, ms * 0.5, ms * 0.22, fill="#e8a67a", alpha=0.8)
        ellipse(ctx, mx + ms * 0.3, my + ms * 0.05, ms * 0.18, ms * 0.1, fill="#fff2d8", alpha=0.8)

    # dark foreground framing leaves at both lower corners
    for x, y, rx, ry, pal in [(0, 680, 260, 160, cov3), (120, 672, 170, 96, cov), (-10, 600, 120, 96, cov2),
                              (W, 676, 260, 166, cov3), (1270, 672, 170, 94, cov), (W + 6, 596, 120, 94, cov2)]:
        foliage(layer, rng, x, y, rx, ry, pal, (0.4, -0.85), alpha=0.97)

    im = composite(im, layer)
    # low drifting mist between trunks
    im = _vignette_mist(im, rng, 690, 430, 520, 46, "#f2f6d8", 0.26)
    # fireflies / fern-light sparkles
    fl = Layer(W, H)
    fireflies(fl, rng, 26, 160, 1220, 250, 590, core="#f4ffcc", halo="#c8ea8a", size=(1.6, 3.4))
    im = composite(im, fl, blur=0.6)
    return finish(im, rng, grain=0.09, vignette=0.26, vignette_color=(14, 40, 34))


# ============================================================ STILLWATER POOL
def paint_pond():
    rng = random.Random("place-pond")
    layer = Layer(W, H)
    ctx = layer.ctx
    cov = leaves("#17473f", "#2b7354", "#63aa64", "#c3de88")
    cov2 = leaves("#1b5140", "#347f58", "#7ab86a", "#d6e594")
    cov3 = leaves("#143f45", "#26615f", "#4f9a86", "#b3dcc0")
    sky(layer, [(0.0, "#4d93bd"), (0.3, "#87bdd0"), (0.6, "#cde6d8"), (0.82, "#f7efcf"), (1.0, "#e9e7c8")])
    sun(layer, 1080, 118, 46, "#fff8dc", "#ffe9aa", halo_rx=300)
    cloud(layer, rng, 230, 150, 300, "#fffdf2", "#a9cfd0", alpha=0.82, puffs=8)
    cloud(layer, rng, 800, 96, 220, "#fffdf2", "#a9cfd0", alpha=0.68, puffs=6)
    birds(layer, rng, 560, 170, 3, "#6f8a93", alpha=0.55, scale=1.0)
    # far mountain wall and misty treeline
    mountain_range(layer, rng, 240, 1240, 372, 250, "#7ea6b2", "#cfe3d6", alpha=0.62, peaks=5, snow="#eef5e6")
    for i in range(9):
        cx = -20 + i * 175 + rng.uniform(-20, 20)
        foliage(layer, rng, cx, 350 + rng.uniform(-18, 16), 130, 110, cov3, (0.45, -0.85), n=110, alpha=0.75)
    # cliff wall on the right with the feeding waterfall
    cliff = [(860, 380), (900, 240), (1010, 130), (1130, 86), (1260, 110), (1380, 180), (1380, 420), (980, 420)]
    shape(ctx, cliff, closed=True, tension=0.45)
    linear(ctx, 860, 120, 1380, 420, [(0.0, "#5f7e8a"), (0.3, "#86a2a4"), (0.62, "#4c6a78"), (1.0, "#2c4a5c")])
    ctx.fill()
    # lit cliff faces
    for f in [[(1010, 136), (1100, 100), (1150, 160), (1070, 200), (1004, 190)],
              [(1190, 108), (1300, 128), (1340, 196), (1230, 180)],
              [(936, 250), (990, 210), (1010, 290), (950, 330)]]:
        shape(ctx, f, fill="#c9d8cd", alpha=0.34, closed=True, tension=0.4)
    for f in [[(1080, 200), (1150, 160), (1220, 240), (1140, 300), (1060, 280)],
              [(1260, 190), (1360, 214), (1380, 340), (1280, 320)]]:
        shape(ctx, f, fill="#324f62", alpha=0.42, closed=True, tension=0.4)
    # moss cap on cliff top
    for cx, cy, rx, ry in [(1080, 108, 90, 30), (1200, 100, 86, 26), (980, 148, 70, 26), (1310, 130, 80, 28)]:
        foliage(layer, rng, cx, cy, rx, ry, cov, (0.45, -0.85), n=90, alpha=0.95)
    tree(layer, rng, 1190, 132, 170, 110, cov2, trunk="#5e4433", trunk_lit="#ad8356", light=(0.45, -0.85))

    # ground banks around the pool
    ctx.save()
    ctx.rectangle(0, 360, W, H - 360)
    linear(ctx, 0, 360, 0, H, [(0.0, "#bcd88e", 0.98), (0.35, "#79b269", 0.98), (0.75, "#438257", 1.0), (1.0, "#2c634c", 1.0)])
    ctx.fill()
    ctx.restore()
    ellipse(ctx, 640, 470, 590, 130, fill="#d4dfa0", alpha=0.3)

    # the pool (big reflective oval wrapping features lotus 635,409 / dock 966,488 / reeds 248,383)
    pool_outline = []
    for i in range(26):
        a = i / 26 * TAU
        wob = 1 + rng.uniform(-0.04, 0.04)
        pool_outline.append((676 + math.cos(a) * 512 * wob, 452 + math.sin(a) * 118 * wob))
    # bank rim
    shape(ctx, [(p[0] * 1.03 - 10, p[1] * 1.05 - 6) for p in pool_outline], fill="#366f58", alpha=0.75, closed=True, tension=0.9)
    shape(ctx, [(p[0] * 1.012 - 3, p[1] * 1.02 - 2) for p in pool_outline], fill="#c9c399", alpha=0.6, closed=True, tension=0.9)
    water(layer, rng, 676, 452, 512, 118, {"sky": "#e4f6ee", "light": "#a8efe2", "mid": "#4ab4bc", "shadow": "#1d6c86", "sparkle": "#ffffff", "rim": "#dff7ee"}, sparkle_count=70, clip_shape=pool_outline)
    # sky reflection bands and soft cloud reflections
    ctx.save()
    from engine import smooth_path
    smooth_path(ctx, pool_outline, closed=True)
    ctx.clip()
    ellipse(ctx, 520, 404, 250, 34, fill="#eaf7f0", alpha=0.34)
    ellipse(ctx, 880, 500, 240, 40, fill="#d7f0e8", alpha=0.26)
    ellipse(ctx, 700, 550, 360, 26, fill="#1e627d", alpha=0.3)
    # sun glitter path
    for i in range(40):
        gx = 640 + i * 4 + rng.uniform(-24, 24)
        gy = 410 + (i % 9) * 11 + rng.uniform(-4, 4)
        ellipse(ctx, gx, gy, rng.uniform(8, 24), rng.uniform(1.2, 2.6), fill="#fffbe8", alpha=rng.uniform(0.3, 0.75))
    ctx.restore()

    # waterfall from the cliff notch into the pond's far edge (x ~ 1010, y 300->372)
    waterfall(layer, rng, 1012, 190, 372, 46, top="#f4fffb", bottom="#a8e6e0", alpha=0.9, streaks=6)
    waterfall(layer, rng, 972, 250, 372, 18, top="#eefcf8", bottom="#a8e6e0", alpha=0.6, streaks=3)

    # little dock (feature 70%, 74% => 966, 488) reaching in from the right bank
    dock_x, dock_y = 1010, 478
    # walkway from bank to dock
    planks = [(dock_x - 10, dock_y - 10), (dock_x + 150, dock_y - 26), (dock_x + 158, dock_y - 6), (dock_x - 6, dock_y + 14)]
    shape(ctx, planks, fill="#8a6844", closed=True, tension=0.2)
    for i in range(7):
        u = i / 7
        px = dock_x + u * 156
        stroke(ctx, [(px, dock_y - 22 + u * 14), (px + 6, dock_y + 12 + u * 10)], "#5e4429", width=2.2, alpha=0.6)
    lily_dock(layer, rng, dock_x - 44, dock_y + 2, 150, wood="#9a7448", wood_lit="#d3a269", wood_dark="#64472c")
    # dock posts and a small lantern on the farther post
    for px, py, ph in [(dock_x - 108, dock_y - 4, 46), (dock_x + 18, dock_y - 22, 40)]:
        stroke(ctx, [(px, py), (px, py - ph)], "#6a4c30", width=7, alpha=0.95)
        ellipse(ctx, px, py - ph, 7, 5, fill="#c69a62", alpha=0.9)
    lantern(layer, dock_x - 108, dock_y - 60, size=20, cord=0, lit=True, alpha=0.95)

    # lotus & pads (feature 46%, 62% => 635, 409)
    lily(layer, rng, 635, 410, 38, "#3f8c62", "#7fc680", petal="#fbe3eb", center="#f6cf6c")
    for lx, ly, ls in [(560, 430, 30), (700, 444, 34), (740, 398, 26), (530, 470, 26), (790, 436, 24), (610, 476, 28),
                       (860, 414, 26), (466, 426, 24), (668, 368, 20), (820, 500, 28), (430, 486, 22), (910, 474, 22)]:
        lily(layer, rng, lx, ly, ls, "#3a8663", "#7cc680", open_flower=False)
    lily(layer, rng, 408, 416, 24, "#3a8663", "#7cc680", petal="#f7d6e4", center="#f6cf6c")
    lily(layer, rng, 736, 468, 22, "#3a8663", "#7cc680", petal="#f7d6e4", center="#f6cf6c")
    # reeds on left bank (feature 18%, 58% => 248, 383)
    reeds(layer, rng, 250, 404, 74, 26, stem="#3c7a54", tip="#c09a62", height=(70, 150), alpha=0.94)
    reeds(layer, rng, 300, 420, 40, 10, stem="#2f6b50", tip="#b08a56", height=(50, 110), alpha=0.9)
    reeds(layer, rng, 1080, 392, 44, 10, stem="#3c7a54", tip="#c09a62", height=(60, 120), alpha=0.88)
    # bank stones + pebbles
    for x, y, s in [(150, 470, 1.5), (190, 494, 1.0), (1160, 430, 1.3), (1210, 456, 0.9), (330, 560, 1.1), (980, 572, 1.2)]:
        rock(layer, x, y, 28 * s, 15 * s, dark="#5c6b64", mid="#8b9990", lit="#cbd3bf", moss="#5f9a68", rng=rng)
    # bank flowers
    flower_patch(layer, rng, 180, 452, 100, 26, 20, ["#ffffff", "#f9d7e4", "#f4e6fa"], center="#f6d370", size=(5, 10), stems="#3c7a54", alpha=0.95)
    flower_patch(layer, rng, 1140, 520, 130, 30, 26, ["#ffffff", "#f9d7e4", "#ffe27a"], center="#f6d370", size=(5, 10), stems="#3c7a54", alpha=0.95)
    flower_patch(layer, rng, 420, 588, 180, 26, 26, ["#ffffff", "#f9d7e4", "#f4e6fa", "#ffe27a"], center="#f6d370", size=(5, 11), stems="#3c7a54", alpha=0.95)
    # foreground framing reeds + leaves
    for x, y, rx, ry, pal in [(6, 676, 190, 110, cov), (130, 672, 120, 72, cov3), (W - 4, 678, 190, 112, cov2), (1256, 674, 118, 70, cov3)]:
        foliage(layer, rng, x, y, rx, ry, pal, (0.45, -0.85), alpha=0.97)
    grass_blades(layer, rng, 10, 280, 560, 650, 70, ["#3c7a54", "#559468", "#8cc07a"], length=(30, 62), width=3, alpha=0.75)
    grass_blades(layer, rng, 1100, 1370, 566, 650, 70, ["#3c7a54", "#559468", "#8cc07a"], length=(30, 62), width=3, alpha=0.75)

    # paint water shimmer overlay & floating petals
    petals(layer, rng, 20, 300, 1100, 360, 540, ["#ffffff", "#f9d9e6", "#fbe9f0"], size=(3, 6), alpha=0.8)
    fireflies(layer, rng, 16, 200, 1180, 340, 520, size=(1.6, 3.4))
    # (layer already holds the whole painting)
    im = layer.to_pil()
    rays = Layer(W, H)
    _rays(rays, rng, 1080, 100, 0, 6, "#fff3cc", 0.055, length=900, start=118)
    im = composite(im, rays, blur=8)
    im = _vignette_mist(im, rng, 1020, 380, 190, 30, "#f2fbf6", 0.5)
    return finish(im, rng, grain=0.09, vignette=0.22, vignette_color=(16, 42, 44))


# ============================================================ THE LANTERN TREE
def paint_lantern():
    rng = random.Random("place-lantern")
    layer = Layer(W, H)
    ctx = layer.ctx
    cov = leaves("#1c3a2a", "#3a6338", "#6f9848", "#e2c874")
    cov2 = leaves("#274528", "#4c7338", "#8aa84c", "#f6da86")
    cov3 = leaves("#16333a", "#2a5650", "#4b8162", "#c8d692")
    sky(layer, [(0.0, "#1f3048"), (0.26, "#3a4a5e"), (0.5, "#8a6457"), (0.7, "#e0915a"), (0.86, "#f8c274"), (1.0, "#f3cf94")])
    # low sun glow & warm horizon band
    glow(ctx, 1010, 352, 520, 220, "#ffd88a", 0.62)
    sun(layer, 1010, 352, 44, "#fff2c6", "#ffbe6c", halo_rx=360)
    cloud(layer, rng, 300, 150, 320, "#f7c79a", "#7e5a66", alpha=0.75, puffs=8)
    cloud(layer, rng, 760, 104, 220, "#fbd6a4", "#7e5a66", alpha=0.65, puffs=7)
    cloud(layer, rng, 1220, 170, 260, "#f9cd9c", "#7e5a66", alpha=0.7, puffs=7)
    birds(layer, rng, 560, 150, 4, "#4a3a48", alpha=0.6)
    # far valley hills and lit meadow in the distance
    mountain_range(layer, rng, -80, 520, 388, 178, "#7e6678", "#f0b98a", alpha=0.78, peaks=4)
    mountain_range(layer, rng, 880, 1480, 392, 168, "#7e6678", "#f2bd8c", alpha=0.76, peaks=4)
    ctx.save()
    ctx.rectangle(0, 360, W, H - 360)
    linear(ctx, 0, 360, 0, H, [(0.0, "#f1cb86", 0.9), (0.18, "#d5b06e", 0.96), (0.45, "#8d9552", 0.98), (0.78, "#4f7344", 1.0), (1.0, "#355a3e", 1.0)])
    ctx.fill()
    ctx.restore()
    # distant sunlit meadow ripples with flowers
    for cx, cy, rx, ry, col, a in [(900, 404, 360, 34, "#ffe0a0", 0.5), (1160, 440, 280, 36, "#d9c877", 0.42),
                                    (560, 446, 300, 32, "#c3bb6c", 0.3), (860, 540, 420, 60, "#6f8a4c", 0.45)]:
        ellipse(ctx, cx, cy, rx, ry, fill=col, alpha=a)
    flower_patch(layer, rng, 1040, 430, 220, 22, 40, ["#fff6df", "#ffe2c2", "#f7c9d8"], center="#ffe27a", size=(4, 8), stems="#7c8e4c", alpha=0.85)
    # tiny distant fence / path to horizon
    stroke(ctx, [(900, 470), (960, 430), (1010, 412), (1060, 398)], "#f6dfae", width=10, alpha=0.6)
    # floating islet in distance left
    floating_islet(layer, rng, 190, 300, 170, 96, "#c9b56c", "#efd68e", "#6e5a6a", "#c2927e", cov3, alpha=0.8)
    # ground foreground gently mounding under the tree
    ellipse(ctx, 640, 640, 560, 170, fill="#3d6a44", alpha=0.96)
    ellipse(ctx, 600, 612, 470, 110, fill="#557f48", alpha=0.75)
    ellipse(ctx, 520, 588, 300, 62, fill="#7a9a4f", alpha=0.45)
    # the ancient lantern tree (trunk feature 58%,66% => 800,436; canopy spans 200..1100)
    p0, p1, p2 = cov, cov2, cov3
    light = (0.6, -0.75)
    # back canopy shadow mass
    for cx, cy, rx, ry in [(360, 240, 180, 122), (540, 170, 190, 130), (760, 140, 220, 140), (980, 180, 180, 118), (1080, 270, 140, 96)]:
        foliage(layer, rng, cx, cy, rx, ry, {**p2, "mid": shade(p2["mid"], 0.8)}, light, n=140, alpha=0.95)
    # wide trunk with buttress roots and spiral
    trunk_pts = [(720, 636), (756, 560), (768, 480), (764, 400), (752, 330), (790, 300), (838, 300), (856, 350),
                 (852, 420), (866, 486), (884, 560), (924, 632), (850, 648), (812, 610), (790, 648)]
    shape(ctx, trunk_pts, closed=True, tension=0.55)
    linear(ctx, 730, 0, 900, 0, [(0.0, "#2c2d2a"), (0.3, "#55432f"), (0.58, "#8a6640"), (0.8, "#c08e55"), (1.0, "#6b4d34")])
    ctx.fill()
    # big roots
    for pts, w in [([(744, 610), (650, 640), (560, 650), (488, 640)], 30), ([(900, 612), (1000, 640), (1080, 646)], 26),
                   ([(840, 620), (870, 660), (930, 678)], 22)]:
        stroke(ctx, pts, "#3a3026", width=w, alpha=0.96, tension=0.7)
        stroke(ctx, [(p[0], p[1] - w * 0.22) for p in pts], "#8a6842", width=w * 0.24, alpha=0.6, tension=0.7)
    # bark grooves and the carved spiral
    for i in range(7):
        bx = 766 + i * 13
        stroke(ctx, [(bx, 380 + i * 6), (bx + rng.uniform(-6, 6), 460 + i * 4), (bx + (i - 3) * 3, 560), (bx + (i - 3) * 6, 620)],
               "#2a2520", width=2.6, alpha=0.45)
    stroke(ctx, [(832, 452), (846, 440), (850, 456), (836, 464), (822, 454), (828, 438), (848, 432)], "#f0cf8a", width=2.4, alpha=0.55)
    # boughs reaching into canopy
    for pts, w in [([(800, 340), (680, 300), (560, 250), (440, 226)], 26), ([(810, 336), (940, 290), (1040, 240), (1120, 220)], 24),
                   ([(796, 370), (660, 360), (540, 344)], 18), ([(826, 372), (960, 340), (1080, 330)], 18),
                   ([(806, 310), (760, 240), (700, 180)], 18), ([(820, 312), (900, 240), (990, 180)], 18)]:
        stroke(ctx, pts, "#4a3a2c", width=w, alpha=0.97, tension=0.75)
        stroke(ctx, [(p[0], p[1] - w * 0.24) for p in pts], "#a37a4a", width=w * 0.22, alpha=0.5, tension=0.75)
    # main canopy masses
    for cx, cy, rx, ry, pal in [(400, 232, 150, 100, p0), (560, 190, 160, 112, p1), (742, 150, 190, 122, p0),
                                (900, 176, 168, 116, p1), (1050, 236, 146, 100, p2), (650, 264, 140, 88, p1),
                                (858, 270, 140, 86, p0), (480, 288, 112, 72, p2), (1010, 302, 108, 66, p1)]:
        foliage(layer, rng, cx, cy, rx, ry, pal, light, n=None)
    # warm sunset-lit crown dab layer
    for cx, cy, rx, ry in [(880, 126, 120, 54), (640, 110, 110, 50), (1060, 190, 90, 44), (440, 176, 80, 40)]:
        foliage(layer, rng, cx, cy, rx, ry, {**p1, "dark": p1["mid"], "mid": p1["light"], "light": "#e9c66e", "highlight": "#fff0b0"}, light, n=90, base=False, alpha=0.72, dab_scale=0.85)
    # garland cords between boughs & the lanterns (feature lanterns 42%,38% => 580,251)
    cords = [[(440, 250), (500, 286), (580, 300), (660, 286), (720, 250)],
             [(690, 300), (760, 336), (840, 344), (930, 326), (1010, 290)],
             [(360, 300), (430, 330), (520, 340), (590, 326)],
             [(880, 372), (960, 388), (1040, 372), (1100, 344)],
             [(560, 210), (640, 242), (740, 250), (820, 228), (900, 190)]]
    for cord in cords:
        stroke(ctx, cord, "#3a2c20", width=3.0, alpha=0.9, tension=0.9)
    # lantern positions along those cords (dense around 580,251 and across the tree)
    spots = []
    for c in cords:
        pts = c
        n = 5 if len(pts) >= 5 else 4
        for k in range(n):
            u = (k + 0.6) / (n + 0.2)
            idx = min(len(pts) - 2, int(u * (len(pts) - 1)))
            f = u * (len(pts) - 1) - idx
            x = pts[idx][0] + (pts[idx + 1][0] - pts[idx][0]) * f
            y = pts[idx][1] + (pts[idx + 1][1] - pts[idx][1]) * f
            spots.append((x, y + rng.uniform(18, 30), rng.uniform(20, 30)))
    # make sure the 42%,38% area carries a bright lantern
    spots.append((586, 262, 31))
    for lx, ly, ls in spots:
        drop = rng.uniform(16, 44)
        stroke(ctx, [(lx, ly - drop), (lx, ly - ls * 0.5)], "#2f2419", width=2.0, alpha=0.8)
        glow(ctx, lx, ly, ls * 3.4, ls * 3.4, "#ffc866", 0.34)
        lantern(layer, lx, ly, size=ls, cord=0, body="#f6c15a", edge="#8f5222", core="#fff6cc", lit=True, alpha=0.98)
        glow(ctx, lx, ly, ls * 1.5, ls * 1.5, "#ffe6a0", 0.3)
    # warm dabs on foliage facing lantern light
    for lx, ly, ls in spots[::2]:
        foliage(layer, rng, lx + rng.uniform(-16, 16), ly - ls * 1.9, ls * 1.6, ls * 1.1,
                {**p1, "dark": p1["dark"], "mid": p1["mid"], "light": "#d9b25e", "highlight": "#ffecaa"}, light, n=26, base=False, alpha=0.5, dab_scale=0.7)
    # resting bench (feature 74%,80% => 1021,528) on the right, facing the view
    bx, by = 1018, 548
    for dx in (-78, 78):
        stroke(ctx, [(bx + dx, by), (bx + dx, by - 58)], "#4a3524", width=13, alpha=0.98)
        stroke(ctx, [(bx + dx - 3, by - 50), (bx + dx + 22, by - 76), (bx + dx + 28, by - 44)], "#5e4530", width=9, alpha=0.95)
    # seat slats
    for k in range(3):
        yy = by - 46 + k * 13
        stroke(ctx, [(bx - 96, yy), (bx, yy + 4), (bx + 96, yy)], "#9a6e42" if k == 0 else "#845c38", width=13, alpha=0.98)
        stroke(ctx, [(bx - 96, yy - 5), (bx, yy - 1), (bx + 96, yy - 5)], "#d9a668", width=3, alpha=0.65)
    # back slats
    for k in range(2):
        yy = by - 82 - k * 16
        stroke(ctx, [(bx - 86, yy), (bx, yy + 3), (bx + 86, yy)], "#7a5434", width=11, alpha=0.96)
        stroke(ctx, [(bx - 86, yy - 5), (bx, yy - 2), (bx + 86, yy - 5)], "#c9945c", width=2.6, alpha=0.6)
    # a small lantern on the bench end
    stroke(ctx, [(bx + 100, by - 40), (bx + 106, by - 96), (bx + 122, by - 112)], "#4a3524", width=6, alpha=0.95)
    lantern(layer, bx + 124, by - 92, size=18, cord=10, lit=True)
    # grass tufts, flowers, and fireflies at the tree's feet
    grass_blades(layer, rng, 440, 1180, 610, 656, 120, ["#3d6a44", "#5e8a4a", "#93b05e"], length=(18, 40), width=2.6, alpha=0.75)
    flower_patch(layer, rng, 420, 620, 240, 30, 34, ["#fff6df", "#ffd9c2", "#f7d0dc", "#ffe27a"], center="#ffd56a", size=(5, 10), stems="#3d6a44", alpha=0.92)
    flower_patch(layer, rng, 1130, 612, 150, 26, 20, ["#fff6df", "#ffd9c2", "#ffe27a"], center="#ffd56a", size=(5, 9), stems="#3d6a44", alpha=0.9)
    # small glowing mushrooms near the roots
    for mx, my, ms in [(470, 630, 11), (492, 642, 8), (700, 650, 9)]:
        stroke(ctx, [(mx, my), (mx, my + ms)], "#efe6c8", width=max(3, ms * 0.34), alpha=0.85)
        ellipse(ctx, mx, my, ms * 1.2, ms * 0.62, fill="#ffcf7a", alpha=0.92)
        glow(ctx, mx, my, ms * 3.4, ms * 2.6, "#ffc866", 0.3)
    # foreground corner foliage silhouettes
    for x, y, rx, ry, pal in [(-6, 676, 250, 152, p2), (130, 672, 150, 86, p0), (W + 6, 678, 250, 156, p2), (1250, 672, 146, 84, p0)]:
        foliage(layer, rng, x, y, rx, ry, {**pal, "dark": shade(pal["dark"], 0.8), "mid": shade(pal["mid"], 0.9)}, light, alpha=0.98)
    # fireflies drifting warmly
    fireflies(layer, rng, 46, 240, 1220, 280, 600, core="#fff3b8", halo="#ffbe55", size=(1.8, 4.2))
    petals(layer, rng, 18, 260, 1200, 240, 560, ["#ffe1a8", "#ffd0b8"], size=(3, 6), alpha=0.7)
    im = layer.to_pil()
    rays = Layer(W, H)
    _rays(rays, rng, 1010, 352, 0, 7, "#ffd28a", 0.085, length=1000, start=116)
    im = composite(im, rays, blur=9)
    # soft warm dust/haze low across the meadow
    im = _vignette_mist(im, rng, 860, 470, 520, 46, "#ffd792", 0.28)
    return finish(im, rng, grain=0.1, vignette=0.3, vignette_color=(20, 16, 30))


# ============================================================ CLOUDFLOWER MEADOW
def paint_meadow():
    rng = random.Random("place-meadow")
    layer = Layer(W, H)
    ctx = layer.ctx
    cov = leaves("#4a7f3d", "#7db34f", "#b6d86c", "#e9f3a4")
    cov2 = leaves("#3d733d", "#6ca64c", "#a6cc66", "#e0ee9e")
    cov3 = leaves("#5b8a50", "#93b865", "#c0dc82", "#eef3b8")
    sky(layer, [(0.0, "#3f8cc4"), (0.28, "#6fb4d8"), (0.54, "#a9dbe6"), (0.74, "#dff2ea"), (1.0, "#f7f3d6")])
    sun(layer, 1130, 108, 52, "#fffbdc", "#ffe9a4", halo_rx=330)
    # big fluffy cumulus
    cloud(layer, rng, 250, 170, 380, "#ffffff", "#a9cfd6", alpha=0.94, puffs=10)
    cloud(layer, rng, 700, 128, 300, "#fffdf4", "#b3d4d8", alpha=0.88, puffs=9)
    cloud(layer, rng, 1120, 230, 300, "#fffaf0", "#b3d4d8", alpha=0.86, puffs=8)
    cloud(layer, rng, 520, 250, 200, "#fffdf4", "#b8d6dc", alpha=0.7, puffs=7)
    birds(layer, rng, 430, 140, 5, "#5f7f8e", alpha=0.6)
    # distant blue-green peaks + floating islets
    mountain_range(layer, rng, -60, 460, 350, 190, "#6f97a8", "#cfe2dd", alpha=0.62, peaks=4, snow="#f0f4e8")
    mountain_range(layer, rng, 940, 1440, 346, 178, "#6f97a8", "#cfe2dd", alpha=0.6, peaks=4, snow="#f0f4e8")
    floating_islet(layer, rng, 190, 286, 168, 96, "#8fbd62", "#c3de82", "#6e6a70", "#c7a98a", cov3, waterfall_color="#b9ece4", waterfall_len=86, alpha=0.85)
    floating_islet(layer, rng, 1230, 300, 150, 86, "#8fbd62", "#c3de82", "#6e6a70", "#c7a98a", cov2, alpha=0.82)
    # rolling meadow hills (wind line feature 76%,44% => 1049,290)
    hills = [
        ([(-20, 380), (180, 330), (430, 318), (700, 344), (980, 322), (1220, 300), (1400, 318), (1400, 700), (-20, 700)], ["#c9e08a", "#93c667", "#5f9c52", "#3d7a48"]),
    ]
    for pts, cols in hills:
        shape(ctx, pts, closed=True, tension=0.85)
        linear(ctx, 0, 300, 0, 660, [(0.0, cols[0]), (0.3, cols[1]), (0.72, cols[2]), (1.0, cols[3])])
        ctx.fill()
    # sweeping hill band for the wind line
    wind_hill = [(-20, 352), (200, 300), (470, 296), (760, 318), (1040, 284), (1250, 268), (1400, 290), (1400, 470), (1040, 420), (700, 430), (360, 436), (-20, 450)]
    shape(ctx, wind_hill, closed=True, tension=0.9)
    linear(ctx, 0, 270, 0, 450, [(0.0, "#d6e794"), (0.5, "#a3cf6c"), (1.0, "#6ba554")])
    ctx.fill()
    # rolling hill highlight + dark wind ripples around (1049,290)
    ellipse(ctx, 760, 300, 380, 20, fill="#eaf2ac", alpha=0.42)
    for k in range(5):
        pts = [(870 + k * 26, 296 + k * 5), (960 + k * 22, 286 + k * 8), (1050 + k * 20, 282 + k * 10), (1140 + k * 16, 292 + k * 12), (1230 + k * 10, 304 + k * 14)]
        stroke(ctx, pts, "#5c9a54", width=10 - k, alpha=0.32, tension=0.9)
        stroke(ctx, [(p[0], p[1] - 7) for p in pts], "#e4f0a2", width=4, alpha=0.36, tension=0.9)
    grass_blades(layer, rng, 760, 1300, 268, 330, 130, ["#7fb75c", "#a6d172", "#d6e890", "#5c9a54"], length=(16, 34), width=2.4, alpha=0.6)
    # mid rolling foreground hill
    fg_hill = [(-20, 470), (220, 438), (470, 452), (700, 480), (960, 462), (1230, 430), (1400, 448), (1400, 700), (-20, 700)]
    shape(ctx, fg_hill, closed=True, tension=0.9)
    linear(ctx, 0, 430, 0, 670, [(0.0, "#9acb68"), (0.4, "#6aa655"), (0.8, "#458249"), (1.0, "#346c44")])
    ctx.fill()
    ellipse(ctx, 660, 520, 420, 46, fill="#b9dc7c", alpha=0.35)
    # wind-swept tree on the ridge right
    tree(layer, rng, 1130, 330, 250, 150, cov2, trunk="#6a5038", trunk_lit="#b98a5a", light=(0.65, -0.6))
    tree(layer, rng, 320, 350, 190, 118, cov3, trunk="#6a5038", trunk_lit="#b98a5a", light=(0.65, -0.6))
    # cloudflower drifts: pale round 'clouds on stems' at cloudflowers (34%,68% => 469,449)
    def cloudflower(x, y, s, tint):
        stroke(ctx, [(x, y + s * 1.4), (x + rng.uniform(-3, 3), y + s * 0.4)], "#5f9a54", width=max(1.6, s * 0.24), alpha=0.9)
        glow(ctx, x, y, s * 1.9, s * 1.9, tint, 0.16)
        for ox, oy, rr in [(-s * 0.42, 0, s * 0.56), (s * 0.42, 0, s * 0.56), (0, -s * 0.3, s * 0.62), (0, s * 0.24, s * 0.5),
                           (-s * 0.2, -s * 0.1, s * 0.44), (s * 0.22, s * 0.08, s * 0.44)]:
            ellipse(ctx, x + ox, y + oy, rr, rr * 0.86, fill=tint, alpha=0.95)
        ellipse(ctx, x - s * 0.16, y - s * 0.3, s * 0.5, s * 0.38, fill="#ffffff", alpha=0.72)
        ellipse(ctx, x, y + s * 0.12, s * 0.28, s * 0.2, fill="#f4e2b8", alpha=0.7)
    for _ in range(46):
        a = rng.uniform(0, TAU)
        rr = math.sqrt(rng.random())
        x = 469 + math.cos(a) * rr * 250
        y = 452 + math.sin(a) * rr * 58
        d = 1 - (y - 400) / 240
        cloudflower(x, y, rng.uniform(11, 22) * (0.75 + d * 0.4), _safe(["#fdf2f6", "#f6dbe8", "#e9def5", "#ffffff"], rng.randrange(4)))
    for _ in range(30):
        x, y = rng.uniform(1200, 1400 - 120), rng.uniform(470, 560)
        cloudflower(x, y, rng.uniform(10, 18), _safe(["#fdf2f6", "#f6dbe8", "#e9def5"], rng.randrange(3)))
    for _ in range(22):
        x, y = rng.uniform(160, 360), rng.uniform(440, 500)
        cloudflower(x, y, rng.uniform(9, 16), _safe(["#fdf2f6", "#f6dbe8"], rng.randrange(2)))
    # buttercup field at (62%,76% => 856,502)
    flower_patch(layer, rng, 856, 512, 260, 62, 90, ["#ffe27a", "#ffe98f", "#ffd45e"], center="#e8a83c", size=(5, 10), stems="#4f8c4c", alpha=0.96)
    flower_patch(layer, rng, 620, 566, 200, 40, 48, ["#fff4c2", "#ffe27a", "#ffffff"], center="#e8a83c", size=(4, 8), stems="#4f8c4c", alpha=0.9)
    flower_patch(layer, rng, 1110, 556, 180, 40, 40, ["#ffe27a", "#ffffff", "#fbe1ee"], center="#e8a83c", size=(4, 8), stems="#4f8c4c", alpha=0.9)
    # sweeping grass & wind strokes in front
    grass_blades(layer, rng, 100, 1320, 520, 650, 230, ["#4f8c4c", "#6fac5a", "#93c56c", "#c9e28a"], length=(22, 52), width=2.6, alpha=0.7)
    grass_blades(layer, rng, 760, 1280, 470, 540, 100, ["#3f7a48", "#5c9a54", "#86ba64"], length=(18, 44), width=2.4, alpha=0.5)
    # drifting petals and seed fluff
    petals(layer, rng, 54, 120, 1280, 220, 600, ["#ffffff", "#fbe6ef", "#f4e8fb"], size=(3, 7), alpha=0.86)
    for _ in range(22):
        x, y = rng.uniform(120, 1260), rng.uniform(260, 540)
        r = rng.uniform(2.4, 4.6)
        glow(ctx, x, y, r * 4, r * 4, "#ffffff", 0.32)
        ellipse(ctx, x, y, r, r, fill="#ffffff", alpha=rng.uniform(0.55, 0.9))
    fireflies(layer, rng, 12, 200, 1180, 320, 560, size=(1.5, 3.0))
    # foreground corner meadow tufts & big cloudflowers
    for x, y, rx, ry, pal in [(-8, 674, 230, 128, cov), (120, 676, 140, 70, cov2), (W + 8, 676, 230, 132, cov), (1262, 676, 138, 72, cov2)]:
        foliage(layer, rng, x, y, rx, ry, pal, (0.6, -0.7), alpha=0.97)
    for x, y, s in [(90, 600, 24), (180, 630, 20), (1290, 610, 24), (1216, 640, 18), (30, 560, 18)]:
        cloudflower(x, y, s, "#fdf2f6")
    im = layer.to_pil()
    rays = Layer(W, H)
    _rays(rays, rng, 1130, 100, 0, 6, "#fff3c4", 0.06, length=900, start=116)
    im = composite(im, rays, blur=8)
    return finish(im, rng, grain=0.085, vignette=0.18, vignette_color=(28, 50, 36))


# ============================================================ MOSSLIGHT BROOK
def paint_brook():
    rng = random.Random("place-brook")
    layer = Layer(W, H)
    ctx = layer.ctx
    cov = leaves("#153f39", "#26705a", "#58a56c", "#bfe08c")
    cov2 = leaves("#194a3c", "#31805c", "#72b873", "#d2e798")
    cov3 = leaves("#12363e", "#215a52", "#438a74", "#a5d2b2")
    sky(layer, [(0.0, "#5aa8c9"), (0.3, "#93cdd8"), (0.58, "#cfe9dc"), (0.82, "#f0f0d0"), (1.0, "#a7c9a0")])
    glow(ctx, 330, 70, 480, 260, "#fff6d2", 0.6)
    # far canopy wall
    for i in range(8):
        cx = -20 + i * 195 + rng.uniform(-20, 20)
        foliage(layer, rng, cx, 200 + rng.uniform(-24, 20), 150, 140, cov3, (-0.4, -0.85), n=120, alpha=0.72)
    # background rocky rise on the right where the small fall drops (78%,40% => 1076,264)
    hill = [(-20, 330), (200, 300), (460, 318), (700, 290), (900, 232), (1080, 170), (1260, 130), (1400, 150), (1400, 700), (-20, 700)]
    shape(ctx, hill, closed=True, tension=0.7)
    linear(ctx, 0, 130, 0, 660, [(0.0, "#b3d193"), (0.3, "#79aa6b"), (0.58, "#4c8160"), (0.8, "#356e56"), (1.0, "#24524a")])
    ctx.fill()
    # mossy rock shelf at the fall
    for x, y, rx, ry, d, m, l in [(1076, 232, 108, 60, "#4a5f58", "#7b8f80", "#c3d0b4"),
                                    (1190, 260, 96, 52, "#46594f", "#748a79", "#b8c9aa"),
                                    (968, 272, 76, 44, "#4a5f58", "#7b8f80", "#c3d0b4")]:
        rock(layer, x, y, rx, ry, dark=d, mid=m, lit=l, moss="#5f9a62", rng=rng)
    # water source: cascade down rocks at x~1076 from y 180 to pool at 340
    waterfall(layer, rng, 1076, 182, 340, 58, top="#f4fffb", bottom="#a2e2e0", alpha=0.92, streaks=6)
    waterfall(layer, rng, 1036, 238, 340, 22, top="#eefcf8", bottom="#a2e2e0", alpha=0.65, streaks=3)
    waterfall(layer, rng, 1122, 228, 340, 20, top="#eefcf8", bottom="#a2e2e0", alpha=0.6, streaks=3)
    # upper brook pool under the fall
    water(layer, rng, 1070, 356, 142, 36, {"sky": "#e2f6ee", "light": "#a6ebe0", "mid": "#48adb6", "shadow": "#1c6a82", "sparkle": "#ffffff", "rim": "#dff6ec"}, sparkle_count=22)
    # brook winding from the pool down to the foreground left, passing under bridge (52%,58% => 718,383)
    brook_pts = [(1070, 372), (980, 392), (880, 394), (790, 384), (712, 396), (632, 432), (540, 470), (430, 510), (300, 552), (150, 600), (20, 640)]
    for w, col, a in [(94, "#2b6a56", 0.85), (78, "#2b7684", 0.96), (60, "#49a7b2", 0.96), (30, "#9fe8df", 0.86), (10, "#f4fffb", 0.65)]:
        stroke(ctx, brook_pts, col, width=w, alpha=a, tension=0.95)
    # water streaks and white foam lines
    for i in range(30):
        t = rng.uniform(0.05, 0.95)
        seg = t * (len(brook_pts) - 1)
        idx = min(len(brook_pts) - 2, int(seg))
        f = seg - idx
        x = brook_pts[idx][0] + (brook_pts[idx + 1][0] - brook_pts[idx][0]) * f + rng.uniform(-26, 26)
        y = brook_pts[idx][1] + (brook_pts[idx + 1][1] - brook_pts[idx][1]) * f + rng.uniform(-12, 12)
        ellipse(ctx, x, y, rng.uniform(10, 26), rng.uniform(1.6, 3.4), fill="#f2fffa", alpha=rng.uniform(0.3, 0.68))
        if rng.random() < 0.3:
            ellipse(ctx, x + 10, y + 2, rng.uniform(8, 16), rng.uniform(1.4, 2.6), fill="#1c6a82", alpha=0.32)
    # rocks along the brook & mossy boulders at (24%,76% => 331,502)
    rocks = [(331, 512, 62, 40, 1.0), (270, 496, 44, 28, 0.8), (396, 534, 52, 32, 0.85), (240, 540, 36, 22, 0.7),
             (560, 502, 46, 28, 0.8), (600, 520, 34, 22, 0.7), (850, 430, 52, 32, 0.8), (900, 442, 38, 24, 0.7),
             (1180, 392, 56, 34, 0.85), (760, 372, 34, 20, 0.6), (470, 574, 54, 32, 0.85), (30, 520, 44, 30, 0.7)]
    for x, y, rx, ry, s in rocks:
        rock(layer, x, y, rx * s, ry * s, dark="#46584f", mid="#778d78", lit="#c6d2ac", moss="#5f9a5a", rng=rng)
        # bright moss pad on top
        ellipse(ctx, x - rx * 0.1, y - ry * 0.62 * s, rx * 0.55 * s, ry * 0.24 * s, fill="#79b55e", alpha=0.75)
        ellipse(ctx, x - rx * 0.18, y - ry * 0.7 * s, rx * 0.3 * s, ry * 0.12 * s, fill="#b6da7a", alpha=0.6)
    # arched wooden bridge at (718,383)
    bridge(layer, rng, 718, 392, 290, 54, wood="#8a653c", wood_lit="#cc9a62", wood_dark="#57402a")
    # reeds & ferns at the water's edge
    reeds(layer, rng, 560, 540, 40, 12, stem="#3c7a54", tip="#c09a62", height=(50, 110), alpha=0.9)
    reeds(layer, rng, 900, 470, 30, 8, stem="#3c7a54", tip="#c09a62", height=(40, 90), alpha=0.85)
    for fx, fy, fs in [(470, 560, 76), (600, 560, 66), (880, 480, 66), (160, 580, 84), (1010, 460, 60), (50, 500, 70)]:
        fern(layer, rng, fx, fy, fs, "#1f5145", "#8cc77c", fronds=7, alpha=0.94, spread=1.6)
    # trees and roots framing the scene
    tree(layer, rng, 180, 470, 420, 220, cov, trunk="#57422f", trunk_lit="#b08556", light=(-0.45, -0.85))
    tree(layer, rng, 1240, 380, 350, 190, cov2, trunk="#50402f", trunk_lit="#a88055", light=(-0.45, -0.85))
    tree(layer, rng, 580, 372, 270, 150, cov2, trunk="#4d3d2e", trunk_lit="#a07850", light=(-0.45, -0.85))
    # roots creeping over the banks
    for pts, w in [([(180, 470), (280, 504), (390, 524), (470, 522)], 22), ([(1240, 380), (1140, 410), (1060, 420)], 18)]:
        stroke(ctx, pts, "#4f3c2c", width=w, alpha=0.95, tension=0.8)
        stroke(ctx, [(p[0], p[1] - w * 0.22) for p in pts], "#936d48", width=w * 0.26, alpha=0.55, tension=0.8)
    # grassy sunny bank
    ellipse(ctx, 520, 420, 360, 60, fill="#a6cf82", alpha=0.32)
    grass_blades(layer, rng, 40, 1340, 420, 640, 240, ["#3c7a52", "#5e9a60", "#8cc274", "#c2de90"], length=(22, 50), width=2.6, alpha=0.72)
    flower_patch(layer, rng, 470, 590, 180, 30, 30, ["#ffffff", "#f9d7e4", "#e6eef0", "#ffe27a"], center="#f6d370", size=(5, 10), stems="#3c7a54", alpha=0.94)
    flower_patch(layer, rng, 1120, 460, 130, 30, 22, ["#ffffff", "#cfe8f2", "#f7e4ee"], center="#f6d370", size=(4, 9), stems="#3c7a54", alpha=0.9)
    flower_patch(layer, rng, 820, 520, 110, 24, 16, ["#ffffff", "#f9d7e4"], center="#f6d370", size=(4, 8), stems="#3c7a54", alpha=0.88)
    # light motes over the water
    fireflies(layer, rng, 30, 200, 1140, 320, 540, core="#f2ffd6", halo="#a9e6c8", size=(1.5, 3.2))
    # foreground leaves at corners
    for x, y, rx, ry, pal in [(-8, 676, 250, 152, cov3), (130, 672, 150, 84, cov), (W + 8, 676, 250, 152, cov3), (1250, 672, 146, 82, cov)]:
        foliage(layer, rng, x, y, rx, ry, pal, (-0.4, -0.85), alpha=0.97)
    im = layer.to_pil()
    rays = Layer(W, H)
    _rays(rays, rng, 300, 0, 0, 7, "#fff6d2", 0.08, length=950, start=98)
    im = composite(im, rays, blur=8)
    im = _vignette_mist(im, rng, 1070, 360, 160, 28, "#f4fdf8", 0.5)
    im = _vignette_mist(im, rng, 560, 470, 460, 40, "#f0f7e0", 0.2)
    return finish(im, rng, grain=0.09, vignette=0.25, vignette_color=(14, 36, 38))


# ============================================================ FIREFLY HOLLOW
def paint_fireflies():
    rng = random.Random("place-fireflies")
    layer = Layer(W, H)
    ctx = layer.ctx
    cov = leaves("#142a3e", "#24475e", "#3f6f7c", "#8fc2b6")
    cov2 = leaves("#1c2a4a", "#334674", "#5c6fa6", "#b7a6e2")
    cov3 = leaves("#182640", "#2b3c64", "#4a5f8e", "#a3b6dc")
    sky(layer, [(0.0, "#0a1530"), (0.3, "#142a4c"), (0.56, "#254a6a"), (0.76, "#3d6a82"), (0.9, "#628c96"), (1.0, "#1f3a4c")])
    stars(layer, rng, 150, 20, W - 20, 10, 300, color="#eef4f8", max_r=1.9)
    crescent(layer, 1090, 110, 46, core="#f6f0d2", halo="#bfd9ea")
    for sx, sy, sr in [(240, 86, 2.4), (470, 140, 2.0), (760, 70, 2.2), (1290, 180, 2.0), (140, 190, 2.0)]:
        glow(ctx, sx, sy, sr * 7, sr * 7, "#d8ecff", 0.32)
        ellipse(ctx, sx, sy, sr, sr, fill="#ffffff", alpha=0.95)
    # violet-magenta glow on the horizon (bioluminescent drift)
    glow(ctx, 660, 340, 620, 240, "#6a4aa0", 0.36)
    glow(ctx, 960, 380, 420, 200, "#3f86a0", 0.32)
    # far tree silhouettes in indigo haze
    for i in range(8):
        cx = -20 + i * 195 + rng.uniform(-24, 24)
        foliage(layer, rng, cx, 230 + rng.uniform(-26, 20), 150, 150, cov3, (0.45, -0.85), n=120, alpha=0.74)
    # forest floor
    ctx.save()
    ctx.rectangle(0, 320, W, H - 320)
    linear(ctx, 0, 320, 0, H, [(0.0, "#2c4c66", 0.95), (0.35, "#1f3d52", 0.98), (0.75, "#142c3c", 1.0), (1.0, "#0c1f2e", 1.0)])
    ctx.fill()
    ctx.restore()
    for cx, cy, rx, ry, col, a in [(620, 470, 480, 70, "#3a6a80", 0.34), (980, 520, 360, 60, "#4a4a8c", 0.28), (260, 560, 340, 70, "#203a54", 0.4)]:
        ellipse(ctx, cx, cy, rx, ry, fill=col, alpha=a)
    # the great hollow tree on the left (hollow feature 24%,66% => 331,436)
    # massive trunk leaning in from the left
    trunk = [(-40, 660), (10, 480), (70, 320), (150, 210), (300, 160), (450, 190), (520, 250), (560, 300),
             (520, 340), (470, 310), (430, 300), (450, 380), (470, 452), (446, 520), (400, 600), (380, 660)]
    shape(ctx, trunk, closed=True, tension=0.55)
    linear(ctx, 0, 200, 560, 640, [(0.0, "#3a3a5c"), (0.35, "#2a2f4c"), (0.7, "#1a2338"), (1.0, "#121a2c")])
    ctx.fill()
    # trunk rim light (moon-cool from right)
    stroke(ctx, [(310, 166), (446, 192), (516, 252), (552, 300), (518, 338), (470, 312)], "#7d9ec0", width=7, alpha=0.55)
    stroke(ctx, [(470, 380), (466, 450), (444, 520), (400, 598)], "#4f6f98", width=5, alpha=0.5)
    # bark grooves
    for i in range(8):
        bx = 40 + i * 50
        stroke(ctx, [(bx, 300 + i * 14), (bx + 26, 440 + i * 10), (bx + 10, 560 + i * 8)], "#0c1424", width=4, alpha=0.42)
    # hollow opening: warm amethyst-gold glow
    hx, hy = 332, 438
    ctx.save()
    ellipse(ctx, hx, hy, 104, 86, fill="#080e1c", alpha=0.96)
    ctx.restore()
    glow(ctx, hx, hy, 150, 118, "#ffb45e", 0.46)
    glow(ctx, hx, hy + 6, 78, 58, "#ffd88a", 0.42)
    # inner hollow rim light (top arc)
    stroke(ctx, [(hx - 98, hy + 6), (hx - 74, hy - 58), (hx, hy - 84), (hx + 74, hy - 58), (hx + 98, hy + 4)], "#8a7ac2", width=7, alpha=0.55)
    # little moss cushion inside & tiny sleeping leaves
    ellipse(ctx, hx - 10, hy + 56, 70, 20, fill="#2f4a5c", alpha=0.9)
    ellipse(ctx, hx - 22, hy + 50, 44, 11, fill="#4c6f7c", alpha=0.55)
    # hanging roots & vines from the boughs
    for _ in range(26):
        vx = rng.uniform(40, 900)
        vy = rng.uniform(30, 220)
        ln = rng.uniform(60, 230)
        pts = [(vx, vy), (vx + rng.uniform(-18, 18), vy + ln * 0.5), (vx + rng.uniform(-26, 26), vy + ln)]
        stroke(ctx, pts, cov3["mid"] if rng.random() < 0.55 else cov["mid"], width=rng.uniform(2.2, 4.2), alpha=0.75)
        for k in range(3):
            ellipse(ctx, vx + rng.uniform(-20, 20), vy + ln * rng.uniform(0.3, 1.0), 8, 4, fill=cov3["light"] if rng.random() < 0.4 else cov["mid"], alpha=0.6, angle=rng.uniform(-1, 1))
    # canopy masses across the top (lavender-teal)
    for cx, cy, rx, ry, pal in [(120, 40, 260, 140, cov), (420, 24, 250, 130, cov2), (700, 12, 260, 120, cov),
                                (980, 26, 250, 124, cov2), (1260, 50, 260, 150, cov), (860, 120, 180, 86, cov3),
                                (560, 150, 150, 78, cov3), (1140, 170, 170, 90, cov3)]:
        foliage(layer, rng, cx, cy, rx, ry, pal, (0.45, -0.85), n=210)
    tree(layer, rng, 1200, 640, 500, 230, cov2, trunk="#1c2a46", trunk_lit="#7d9ec0", light=(0.45, -0.85))
    tree(layer, rng, 620, 640, 450, 210, cov, trunk="#1a2844", trunk_lit="#6f8eb0", light=(0.45, -0.85))
    # glowing mushrooms (feature 66%,78% => 911,515)
    def glowshroom(x, y, h, cap_col, glow_col, alpha=1.0):
        stroke(ctx, [(x, y), (x + rng.uniform(-2, 2), y - h * 0.62), (x + rng.uniform(-4, 4), y - h)], "#d9ecdf", width=max(3, h * 0.15), alpha=0.85 * alpha)
        glow(ctx, x, y - h, h * 1.5, h * 1.0, glow_col, 0.42 * alpha)
        # cap dome
        pts = [(x - h * 0.7, y - h), (x - h * 0.5, y - h * 1.34), (x, y - h * 1.5), (x + h * 0.5, y - h * 1.34), (x + h * 0.7, y - h)]
        shape(ctx, pts, closed=True, tension=0.85)
        linear(ctx, x, y - h * 1.5, x, y - h, [(0.0, mix(cap_col, "#ffffff", 0.3), alpha), (1.0, cap_col, alpha)])
        ctx.fill()
        for k in range(4):
            ellipse(ctx, x + rng.uniform(-h * 0.42, h * 0.42), y - h * rng.uniform(1.06, 1.32), max(2.0, h * 0.07), max(1.4, h * 0.045), fill="#ffffff", alpha=0.72 * alpha)
        glow(ctx, x, y - h * 1.1, h * 0.9, h * 0.6, glow_col, 0.3 * alpha)
    shrooms = [(911, 556, 44, "#7fe0d0", "#7fe8d8"), (870, 570, 28, "#9fd8ee", "#8fdcf4"), (954, 566, 34, "#a48ee8", "#b79cff"),
               (838, 548, 18, "#7fe0d0", "#7fe8d8"), (990, 540, 16, "#a48ee8", "#b79cff"), (896, 530, 16, "#74d2c6", "#7fe8d8"),
               (784, 588, 14, "#9fd8ee", "#8fdcf4"), (1020, 580, 12, "#7fe0d0", "#7fe8d8")]
    for x, y, h, cap_col, glow_col in shrooms:
        glowshroom(x, y, h, cap_col, glow_col)
    # smaller mushroom clusters elsewhere
    for x, y, h in [(190, 590, 14), (220, 606, 10), (600, 610, 12), (640, 622, 9), (1120, 600, 13), (1160, 614, 10), (480, 600, 10)]:
        glowshroom(x, y, h, "#8fd8d4", "#8fe4dc", 0.9)
    # bioluminescent blossoms (violet/lilac/pink) reminiscent of reference 4
    def bloom(x, y, s, petal):
        glow(ctx, x, y, s * 2.6, s * 2.6, petal, 0.26)
        for i in range(6):
            a = i / 6 * TAU + rng.uniform(-0.2, 0.2)
            dab(ctx, x + math.cos(a) * s * 0.56, y + math.sin(a) * s * 0.44, s * 0.5, s * 0.26, a, mix(petal, "#ffffff", rng.random() * 0.35), 0.94)
        ellipse(ctx, x, y, s * 0.24, s * 0.2, fill="#fff3c2", alpha=0.95)
    for _ in range(40):
        x, y = rng.uniform(60, 1330), rng.uniform(470, 630)
        s = rng.uniform(6, 15)
        if 280 < x < 620 and y > 520 and rng.random() < 0.55:
            continue
        stroke(ctx, [(x, y + s * 1.3), (x + rng.uniform(-4, 4), y + s * 2.4)], "#2b4c62", width=2.2, alpha=0.75)
        bloom(x, y, s, _safe(["#e6cae0", "#c9a6ee", "#f2b8d8", "#9b8fe6"], rng.randrange(4)))
    # small glowing ferns
    for fx, fy, fs in [(480, 610, 70), (720, 618, 66), (1200, 610, 74), (90, 620, 78)]:
        fern(layer, rng, fx, fy, fs, "#1c3a50", "#6fae9a", fronds=7, alpha=0.9, spread=1.7)
    # fireflies in three depth layers (feature lights 44%,48% => 607,317)
    fl_far = Layer(W, H)
    fireflies(fl_far, rng, 46, 140, 1240, 240, 470, core="#ffefb0", halo="#ffbe55", size=(1.0, 2.2))
    layer_im = layer.to_pil()
    im = composite(layer_im, fl_far, blur=0.8)
    fl_mid = Layer(W, H)
    fireflies(fl_mid, rng, 42, 320, 900, 250, 460, core="#fff6c4", halo="#ffc966", size=(1.8, 3.8))
    im = composite(im, fl_mid, blur=0.4)
    # soft moonbeam shafts from upper right
    rays = Layer(W, H)
    _rays(rays, rng, 1090, 90, 0, 7, "#bfe0f2", 0.075, length=1000, start=112)
    im = composite(im, rays, blur=8)
    # foreground fireflies (closest, largest)
    l3 = Layer(W, H)
    fireflies(l3, rng, 16, 180, 1200, 330, 600, core="#fff8cf", halo="#ffcf66", size=(2.8, 5.4))
    im = composite(im, l3, blur=0.5)
    # low violet mist
    im = _vignette_mist(im, rng, 660, 480, 520, 50, "#8a7ac8", 0.22)
    im = _vignette_mist(im, rng, 330, 470, 180, 60, "#ffc878", 0.2)
    return finish(im, rng, grain=0.1, vignette=0.34, vignette_color=(4, 10, 24))


# ============================================================ THE MOONWELL
def paint_moonwell():
    rng = random.Random("place-moonwell")
    layer = Layer(W, H)
    ctx = layer.ctx
    cov = leaves("#0f2a3a", "#1d4a58", "#3a7a7c", "#8fc8bc")
    cov2 = leaves("#122e44", "#244f68", "#447e90", "#9ccbd2")
    cov3 = leaves("#0c2236", "#183c54", "#2f5f76", "#7fb0c2")
    sky(layer, [(0.0, "#081226"), (0.3, "#10233f"), (0.56, "#1f3d5e"), (0.76, "#3a5f80"), (0.9, "#6d8fa6"), (1.0, "#22384e")])
    stars(layer, rng, 180, 10, W - 10, 6, 330, color="#f0f4f8", max_r=2.0)
    # full moon, centered above the arch (arch feature 50%,34% => 690,224)
    moon(layer, 690, 150, 78, core="#f8f2d6", halo="#cfe4f2")
    for sx, sy, sr in [(220, 80, 2.6), (470, 60, 2.2), (940, 74, 2.4), (1220, 110, 2.4), (130, 200, 2.0), (1100, 230, 2.0)]:
        glow(ctx, sx, sy, sr * 7, sr * 7, "#dbeeff", 0.34)
        ellipse(ctx, sx, sy, sr, sr, fill="#ffffff", alpha=0.95)
    # distant night mountains + haze
    mountain_range(layer, rng, -80, 520, 360, 190, "#1f3a58", "#5f86a4", alpha=0.82, peaks=4)
    mountain_range(layer, rng, 880, 1460, 360, 196, "#1f3a58", "#5f86a4", alpha=0.82, peaks=4)
    floating_islet(layer, rng, 170, 300, 150, 86, "#2a5a62", "#4c8a84", "#20324e", "#4f6484", cov3, alpha=0.78)
    floating_islet(layer, rng, 1230, 290, 140, 80, "#2a5a62", "#4c8a84", "#20324e", "#4f6484", cov2, alpha=0.74)
    # soft moonlit mist bank at the horizon
    for i in range(5):
        ellipse(ctx, 690 + (i - 2) * 190, 356 + (i % 2) * 12, 260, 40, fill="#8fb2c6", alpha=0.26)
    # hillside
    hill = [(-20, 420), (200, 380), (420, 360), (590, 372), (690, 396), (820, 370), (1010, 348), (1220, 360), (1400, 390), (1400, 700), (-20, 700)]
    shape(ctx, hill, closed=True, tension=0.8)
    linear(ctx, 0, 350, 0, 670, [(0.0, "#5c8a8a"), (0.3, "#3c6c70"), (0.68, "#28525c"), (1.0, "#1a3a48")])
    ctx.fill()
    ellipse(ctx, 690, 470, 420, 66, fill="#5f9090", alpha=0.36)
    # curved steps on the left (steps feature 30%,82% => 414,541)
    for i in range(7):
        sx = 300 + i * 34
        sy = 588 - i * 18
        rx = 54 - i * 3
        ellipse(ctx, sx, sy + 5, rx, rx * 0.3, fill="#1b3a48", alpha=0.6)
        ellipse(ctx, sx, sy, rx, rx * 0.3, fill="#8a9aa8", alpha=0.92)
        ellipse(ctx, sx - rx * 0.12, sy - rx * 0.06, rx * 0.68, rx * 0.15, fill="#c8d6dc", alpha=0.6)
        ellipse(ctx, sx + rx * 0.4, sy - 2, rx * 0.24, rx * 0.08, fill="#5d8a84", alpha=0.55)
    # low stone wall / plinth of the well
    ellipse(ctx, 690, 496, 276, 44, fill="#23465a", alpha=0.85)
    ellipse(ctx, 690, 488, 264, 38, fill="#6f8294", alpha=0.9)
    ellipse(ctx, 690, 484, 252, 32, fill="#a8b8c2", alpha=0.6)
    # the mended stone arch: base at 488, opening centered at (690, ~224) with arch height ~310, width 420
    stone_arch(layer, rng, 690, 496, 432, 404, 66, dark="#3f5266", mid="#6d8296", lit="#c2d2dc", moss="#3f7a78", moonlit=True)
    # subtle moon rim glow along the arch top
    stroke(ctx, [(512, 350), (540, 270), (600, 190), (690, 150), (780, 186), (850, 262), (874, 340)], "#cfe2f0", width=6, alpha=0.5)
    # starry sky inside the arch opening is revealed by transparent arch cut; add star dots reframed
    for _ in range(40):
        a = rng.uniform(0, math.pi)
        rr = rng.uniform(0.15, 0.92)
        sx = 690 + math.cos(a) * 132 * rr + rng.uniform(-36, 36)
        sy = 352 - math.sin(a) * 130 * rr
        ellipse(ctx, sx, sy, rng.uniform(0.8, 1.8), rng.uniform(0.8, 1.8), fill="#f6f2de", alpha=rng.uniform(0.5, 0.95))
    # vines & lavender blossoms trailing over the arch
    for _ in range(14):
        a = math.pi + rng.uniform(0.1, 0.9) * math.pi
        vx = 690 + math.cos(a) * 222
        vy = 292 + math.sin(a) * 222 + 66
        ln = rng.uniform(30, 96)
        stroke(ctx, [(vx, vy), (vx + rng.uniform(-10, 10), vy + ln * 0.5), (vx + rng.uniform(-18, 18), vy + ln)], "#2f6868", width=rng.uniform(2.2, 3.6), alpha=0.8)
        for k in range(2):
            ellipse(ctx, vx + rng.uniform(-14, 14), vy + ln * rng.uniform(0.4, 1.0), 6, 3.2, fill="#59a09a" if rng.random() < 0.5 else "#8fc8b8", alpha=0.75, angle=rng.uniform(-1, 1))
    # the moon pool (feature pool 50%,72% => 690,475): mirror water in front of the arch
    pool_outline = []
    for i in range(24):
        a = i / 24 * TAU
        wob = 1 + rng.uniform(-0.035, 0.035)
        pool_outline.append((690 + math.cos(a) * 330 * wob, 512 + math.sin(a) * 74 * wob))
    shape(ctx, [(p[0] * 1.025, p[1] * 1.04 + 2) for p in pool_outline], fill="#1b3e50", alpha=0.85, closed=True, tension=0.9)
    water(layer, rng, 690, 512, 330, 74, {"sky": "#b9d8e8", "light": "#8fd0dc", "mid": "#3f86a4", "shadow": "#123a58", "sparkle": "#eaf8ff", "rim": "#a8d2e0"}, sparkle_count=46, clip_shape=pool_outline)
    ctx.save()
    from engine import smooth_path
    smooth_path(ctx, pool_outline, closed=True)
    ctx.clip()
    # moon reflection column
    glow(ctx, 690, 490, 130, 26, "#fff6d8", 0.42)
    for i in range(24):
        gy = 470 + i * 4.4 + rng.uniform(-1.5, 1.5)
        gw = 34 - i * 0.9 + rng.uniform(-6, 6)
        ellipse(ctx, 690 + rng.uniform(-10, 10), gy, max(4, gw), rng.uniform(1.2, 2.6), fill="#fff8e2", alpha=rng.uniform(0.3, 0.8))
    # arch reflection
    ellipse(ctx, 690, 520, 150, 22, fill="#163650", alpha=0.34)
    ellipse(ctx, 620, 536, 120, 14, fill="#2a5470", alpha=0.3)
    ctx.restore()
    # lilies in the moon pool
    for lx, ly, ls, fl in [(560, 516, 30, False), (606, 530, 26, True), (782, 526, 28, False), (836, 512, 22, False), (506, 508, 22, False), (742, 548, 24, True), (900, 530, 20, False)]:
        lily(layer, rng, lx, ly, ls, "#225568", "#3f8590", petal="#e9def5" if fl else "#f8d6e2", center="#fff0b8", open_flower=fl)
        if fl:
            glow(ctx, lx + ls * 0.1, ly - ls * 0.15, ls * 1.4, ls * 1.1, "#e6d6ff", 0.3)
    # stones around the pool rim with moss
    for x, y, s in [(360, 506, 0.9), (1010, 512, 0.95), (1050, 534, 0.7), (332, 528, 0.7), (690, 586, 0.6)]:
        rock(layer, x, y, 26 * s, 14 * s, dark="#254256", mid="#4d6680", lit="#a6bccc", moss="#35706e", rng=rng)
    # lavender & silver-white blossoms around the pool
    def bloom(x, y, s, petal):
        glow(ctx, x, y, s * 2.2, s * 2.2, petal, 0.22)
        for i in range(5):
            a = i / 5 * TAU + 0.2
            dab(ctx, x + math.cos(a) * s * 0.5, y + math.sin(a) * s * 0.4, s * 0.46, s * 0.26, a, petal, 0.94)
        ellipse(ctx, x, y, s * 0.22, s * 0.18, fill="#fff0b0", alpha=0.95)
    for _ in range(56):
        x = rng.uniform(160, 1260)
        if 450 < x < 930 and abs(rng.uniform(-1, 1)) < 1 and rng.random() < 0.6:
            y = rng.uniform(580, 640)
        else:
            y = rng.uniform(548, 640) if not (360 < x < 1030) else rng.uniform(590, 650)
        s = rng.uniform(6, 13)
        stroke(ctx, [(x, y + s), (x + rng.uniform(-4, 4), y + s * 2.2)], "#26565e", width=2.2, alpha=0.8)
        bloom(x, y, s, _safe(["#d9cdf2", "#b7a6ea", "#f0d9ee", "#e8f0f8"], rng.randrange(4)))
    # cypress-like dark trees on both sides, framing
    for x, h, w in [(96, 300, 56), (200, 230, 44), (1290, 320, 60), (1190, 240, 46), (1390, 380, 70), (-6, 360, 64)]:
        shape(ctx, [(x, 640), (x - w * 0.5, 560), (x - w * 0.42, 440), (x - w * 0.2, 640 - h * 0.74), (x, 640 - h),
                    (x + w * 0.2, 640 - h * 0.72), (x + w * 0.42, 440), (x + w * 0.5, 560)], closed=True, tension=0.7)
        linear(ctx, x - w, 0, x + w, 0, [(0.0, "#0e2638"), (0.55, "#1d4454"), (0.8, "#3a6f78"), (1.0, "#0f2a3c")])
        ctx.fill()
        for _ in range(18):
            dab(ctx, x + rng.uniform(-w * 0.42, w * 0.42), rng.uniform(640 - h * 0.92, 610), rng.uniform(8, 16), rng.uniform(4, 8), rng.uniform(-0.8, 0.8), "#4a8088" if rng.random() < 0.5 else "#173848", 0.55)
    # sleeping foreground shrubs
    for x, y, rx, ry, pal in [(-8, 680, 240, 140, cov3), (130, 676, 140, 76, cov), (W + 8, 680, 240, 144, cov3), (1250, 676, 140, 76, cov)]:
        foliage(layer, rng, x, y, rx, ry, pal, (0.45, -0.85), alpha=0.97)
    fireflies(layer, rng, 34, 160, 1220, 280, 600, core="#fff2c2", halo="#ffd27a", size=(1.7, 3.8))
    im = layer.to_pil()
    # moonlit mist hovering over the pool and at the arch base
    im = _vignette_mist(im, rng, 690, 470, 320, 30, "#bfe0ee", 0.34)
    im = _vignette_mist(im, rng, 690, 150, 200, 140, "#dcebf5", 0.16)
    rays = Layer(W, H)
    _rays(rays, rng, 690, 150, 0, 7, "#cfe6f4", 0.06, length=900, start=100)
    im = composite(im, rays, blur=9)
    return finish(im, rng, grain=0.1, vignette=0.33, vignette_color=(4, 10, 26))


# ============================================================ KEEPSAKE OVERLAYS (transparent)
def paint_keepsakes(out_dir):
    """Transparent painted overlays sized to their CSS scene containers (island ratio 1600x974)."""
    paths = {}
    # 1. Wind chimes: a hanging cluster mounted on the Lantern Tree canopy (positioned by CSS)
    w, h = 520, 520
    l = Layer(w, h)
    ctx = l.ctx
    cx, top = 260, 24
    stroke(ctx, [(cx, top), (cx, 60)], "#6b4c30", width=6, alpha=0.95)
    # wooden top bar
    shape(ctx, [(cx - 112, 70), (cx + 112, 70), (cx + 104, 88), (cx - 104, 88)], fill="#9a6e42", closed=True, tension=0.25)
    stroke(ctx, [(cx - 112, 70), (cx + 112, 70)], "#e0b072", width=4, alpha=0.7)
    chime_cols = [("#bfe3dc", "#5f9ea0"), ("#f6d98e", "#c0903c"), ("#e9c6e6", "#9a6aa6"), ("#cfe6b8", "#6f9a56"), ("#f7d9c2", "#c08a5a")]
    for i in range(5):
        tx = cx - 84 + i * 42
        length = 150 + (i % 3) * 36 + (12 if i == 2 else 0)
        col, edge = chime_cols[i]
        stroke(ctx, [(tx, 86), (tx, 100)], "#5c4630", width=2.4, alpha=0.85)
        glow(ctx, tx, 100 + length * 0.5, 34, length * 0.62, col, 0.16)
        # glass/wood tube
        pts = [(tx - 12, 100), (tx + 12, 100), (tx + 12, 100 + length), (tx + 6, 100 + length + 10), (tx - 6, 100 + length + 10), (tx - 12, 100 + length)]
        shape(ctx, pts, closed=True, tension=0.3)
        linear(ctx, tx - 12, 0, tx + 12, 0, [(0.0, "#ffffff", 0.22), (0.32, col, 0.62), (0.72, edge, 0.62), (1.0, "#ffffff", 0.12)])
        ctx.fill()
        stroke(ctx, [(tx - 5, 108), (tx - 5, 100 + length - 8)], "#ffffff", width=2.6, alpha=0.55)
        # clapper
        ellipse(ctx, tx, 100 + length + 22, 6, 6, fill=edge, alpha=0.9)
        stroke(ctx, [(tx, 100 + length + 10), (tx, 100 + length + 30)], "#4a3624", width=2, alpha=0.7)
    # central charm: small crescent of gold glass
    stroke(ctx, [(cx, 86), (cx, 118)], "#5c4630", width=2.4, alpha=0.85)
    glow(ctx, cx, 152, 44, 44, "#ffe6a6", 0.35)
    ellipse(ctx, cx, 152, 20, 20, fill="#f6d58a", alpha=0.95)
    ellipse(ctx, cx - 7, 148, 16, 16, fill="#ffffff", alpha=0.18)
    # bottom drift charm with a tiny leaf & ribbon tails
    for i, (dx, col) in enumerate([(-26, "#bfe3dc"), (0, "#f6d98e"), (26, "#e9c6e6")]):
        yy = 400 + i * 8
        pts = [(cx + dx, yy), (cx + dx + 16, yy + 44), (cx + dx + 4, yy + 92), (cx + dx - 12, yy + 56)]
        shape(ctx, pts, closed=True, tension=0.7)
        linear(ctx, cx + dx, yy, cx + dx, yy + 92, [(0.0, col, 0.7), (1.0, col, 0.05)])
        ctx.fill()
    # two tiny bells at the ends
    for dx in (-112, 112):
        stroke(ctx, [(cx + dx, 84), (cx + dx, 120)], "#5c4630", width=2.2, alpha=0.8)
        ellipse(ctx, cx + dx, 132, 14, 16, fill="#f3cf7c", alpha=0.95)
        glow(ctx, cx + dx, 132, 34, 34, "#ffe3a0", 0.3)
        ellipse(ctx, cx + dx - 4, 126, 5, 7, fill="#fff6d8", alpha=0.7)
    paths["chimes"] = save_webp(l.to_pil(), f"{out_dir}/keepsake-chimes.webp", quality=86)

    # 2. Sky garden islet: a small lush floating garden with a tiny blossom tree
    w, h = 760, 560
    l = Layer(w, h)
    ctx = l.ctx
    rng = random.Random("keepsake-sky-garden")
    cx, cy = w / 2, 300
    # rock underside
    rock_pts = [(cx - 250, cy), (cx - 200, cy + 66), (cx - 120, cy + 140), (cx - 40, cy + 210), (cx + 10, cy + 262),
                (cx + 70, cy + 190), (cx + 150, cy + 130), (cx + 214, cy + 60), (cx + 250, cy)]
    shape(ctx, rock_pts, fill="#6a5a66", closed=True, tension=0.55)
    shape(ctx, [(cx - 190, cy + 30), (cx - 90, cy + 110), (cx - 20, cy + 220), (cx - 120, cy + 120)], fill="#c39a7c", alpha=0.62, closed=True, tension=0.5)
    shape(ctx, [(cx + 30, cy + 60), (cx + 170, cy + 40), (cx + 110, cy + 120)], fill="#40384c", alpha=0.5, closed=True, tension=0.4)
    for _ in range(16):
        vx = cx + rng.uniform(-220, 220)
        vy = cy + rng.uniform(10, 70)
        ln = rng.uniform(40, 150)
        stroke(ctx, [(vx, vy), (vx + rng.uniform(-10, 10), vy + ln * 0.5), (vx + rng.uniform(-18, 18), vy + ln)], "#2f7a52", width=rng.uniform(2.6, 5), alpha=0.82)
        for k in range(2):
            ellipse(ctx, vx + rng.uniform(-12, 12), vy + ln * rng.uniform(0.4, 1.0), 9, 4.5, fill="#7cc070" if rng.random() < 0.5 else "#4a9460", alpha=0.78, angle=rng.uniform(-1, 1))
    # grass cap
    cap = [(cx - 286, cy + 14), (cx - 220, cy - 54), (cx - 90, cy - 86), (cx + 80, cy - 86), (cx + 222, cy - 52), (cx + 286, cy + 14),
           (cx + 190, cy + 48), (cx + 40, cy + 62), (cx - 120, cy + 52), (cx - 220, cy + 36)]
    shape(ctx, cap, fill="#4f9a5a", closed=True, tension=0.85)
    shape(ctx, [(cx - 226, cy - 30), (cx - 80, cy - 80), (cx + 150, cy - 70), (cx + 60, cy - 30), (cx - 80, cy - 12)], fill="#a5d47a", alpha=0.62, closed=True, tension=0.85)
    stroke(ctx, [(cx - 270, cy + 16), (cx - 190, cy - 40), (cx - 80, cy - 72), (cx + 80, cy - 72), (cx + 200, cy - 44), (cx + 272, cy + 16)], "#d6ea9a", width=5, alpha=0.6)
    grass_blades(l, rng, cx - 250, cx + 250, cy - 12, cy + 34, 90, ["#3f8a56", "#6fb268", "#a9d47e"], length=(10, 24), width=2.4, alpha=0.7)
    # blossom tree slightly left of center
    tx, ty = cx - 34, cy - 40
    stroke(ctx, [(tx, ty), (tx - 10, ty - 60), (tx + 6, ty - 120)], "#6f4f3a", width=17, alpha=0.97)
    stroke(ctx, [(tx - 2, ty - 70), (tx - 42, ty - 110)], "#6f4f3a", width=9, alpha=0.95)
    stroke(ctx, [(tx + 4, ty - 96), (tx + 42, ty - 128)], "#6f4f3a", width=8, alpha=0.95)
    blossom = leaves("#2f6a5a", "#5f9f78", "#d9a2c4", "#fbe6f2")
    for bcx, bcy, brx, bry in [(tx - 4, ty - 176, 116, 78), (tx - 64, ty - 134, 76, 56), (tx + 58, ty - 148, 80, 58), (tx - 8, ty - 118, 86, 48)]:
        foliage(l, rng, bcx, bcy, brx, bry, blossom, (0.5, -0.85), n=160)
    for _ in range(26):
        bx, by = cx + rng.uniform(-230, 250), cy + rng.uniform(-150, 60)
        if abs(bx - (tx - 4)) < 130 and by < ty - 80:
            continue
        ellipse(ctx, bx, by, rng.uniform(3, 6), rng.uniform(1.6, 3), fill="#fbe4f0", alpha=rng.uniform(0.6, 0.95), angle=rng.uniform(0, 3))
    # flower patch + little pond on the right of the islet
    water(l, rng, cx + 150, cy + 6, 58, 16, {"sky": "#e4f7ef", "light": "#a6efe2", "mid": "#49adb8", "shadow": "#1c6a84", "sparkle": "#ffffff", "rim": "#dcf6ee"}, sparkle_count=10)
    flower_patch(l, rng, cx + 118, cy + 30, 70, 22, 20, ["#ffffff", "#f9d7e4", "#ffe27a"], center="#f6d370", size=(5, 10), stems="#3f8a56", alpha=0.95)
    flower_patch(l, rng, cx - 180, cy + 26, 60, 18, 16, ["#ffffff", "#f9d7e4", "#f4e6fa"], center="#f6d370", size=(5, 10), stems="#3f8a56", alpha=0.95)
    # tiny waterfall thread off the right lip
    waterfall(l, rng, cx + 214, cy + 16, cy + 150, 22, top="#f4fffb", bottom="#a8e2e0", alpha=0.82, streaks=3)
    # drifting cloud tufts underneath
    cloud(l, rng, cx - 130, cy + 250, 190, "#ffffff", "#bcd8da", alpha=0.42, puffs=7)
    cloud(l, rng, cx + 150, cy + 230, 170, "#ffffff", "#bcd8da", alpha=0.38, puffs=6)
    paths["sky-garden"] = save_webp(l.to_pil(), f"{out_dir}/keepsake-sky-garden.webp", quality=86)

    # 3. Aurora canopy: translucent ribbons across the upper night sky
    w, h = 1600, 560
    l = Layer(w, h)
    ctx = l.ctx
    rng = random.Random("keepsake-aurora")
    def ribbon(y_base, amp, col_a, col_b, alpha, thick, phase):
        pts_top, pts_bot = [], []
        n = 42
        for i in range(n + 1):
            t = i / n
            x = -40 + t * (w + 80)
            wave = math.sin(t * 5.2 + phase) * amp + math.sin(t * 11 + phase * 2.1) * amp * 0.28
            y = y_base + wave + math.sin(t * 2.4 + phase) * 60
            th = thick * (0.3 + 0.7 * math.sin(t * math.pi)) * (0.75 + 0.25 * math.sin(t * 17 + phase))
            pts_top.append((x, y - th * 0.42))
            pts_bot.append((x, y + th * 0.58))
        return pts_top, pts_bot
    for cfg in [
        (230, 46, "#7ef0c4", "#4a8ae0", 0.42, 74, 0.4),
        (180, 38, "#b6f0a2", "#64b8ea", 0.26, 58, 1.9),
        (290, 52, "#c9a2f2", "#6f8cf0", 0.34, 66, 3.1),
        (150, 30, "#e8a8e0", "#7e9cf2", 0.18, 42, 4.6),
    ]:
        y_base, amp, col_a, col_b, alpha, thick, phase = cfg
        top, bot = ribbon(y_base, amp, col_a, col_b, alpha, thick, phase)
        ctx.save()
        ctx.move_to(*top[0])
        for p in top[1:]:
            ctx.line_to(*p)
        for p in reversed(bot):
            ctx.line_to(*p)
        ctx.close_path()
        pat = cairo.LinearGradient(0, 0, w, 0)
        for stop in [(0.0, col_a, 0.0), (0.18, col_a, alpha), (0.42, col_b, alpha * 0.9), (0.66, col_a, alpha * 0.95),
                     (0.86, col_b, alpha * 0.8), (1.0, col_a, 0.0)]:
            pat.add_color_stop_rgba(stop[0], *rgba(stop[1], stop[2]))
        ctx.set_source(pat)
        ctx.fill()
        ctx.restore()
        # bright crest line
        stroke(ctx, top, mix(col_a, "#ffffff", 0.45), width=5, alpha=alpha * 0.95)
        stroke(ctx, [(p[0], p[1] + 4) for p in top], col_a, width=11, alpha=alpha * 0.4)
    # vertical curtain rays inside ribbon band
    for _ in range(46):
        x = rng.uniform(20, w - 20)
        yt = rng.uniform(140, 260)
        ln = rng.uniform(60, 170)
        col = rng.choice(["#8ef2c8", "#b8f0a8", "#d0a8f4", "#9cc8f8"])
        pts = [(x, yt), (x + rng.uniform(-8, 8), yt + ln * 0.5), (x + rng.uniform(-14, 14), yt + ln)]
        stroke(ctx, pts, col, width=rng.uniform(2, 5), alpha=rng.uniform(0.1, 0.28))
    for _ in range(40):
        x, y = rng.uniform(20, w - 20), rng.uniform(60, 440)
        r = rng.uniform(1.0, 2.4)
        glow(ctx, x, y, r * 6, r * 6, "#eaf6ff", 0.3)
        ellipse(ctx, x, y, r, r, fill="#ffffff", alpha=0.88)
    pil = l.to_pil()
    from PIL import Image, ImageFilter
    soft = pil.filter(ImageFilter.GaussianBlur(5))
    pil = Image.blend(pil, soft, 0.55)
    paths["aurora"] = save_webp(pil, f"{out_dir}/keepsake-aurora.webp", quality=84)

    # 4. Star bridge: a quiet curved path of light joining the two island edges (spans across the lower-middle)
    w, h = 1600, 360
    l = Layer(w, h)
    ctx = l.ctx
    rng = random.Random("keepsake-star-bridge")
    def arc_pt(t):
        x = 60 + t * (w - 120)
        y = 210 - math.sin(t * math.pi) * 62
        return x, y
    # soft glow band under the bridge
    pts = [arc_pt(i / 40) for i in range(41)]
    for width, col, a in [(64, "#8fc8ff", 0.18), (38, "#bfe0ff", 0.3), (18, "#eaf6ff", 0.5), (6, "#ffffff", 0.85)]:
        stroke(ctx, pts, col, width=width, alpha=a, tension=1.0)
    # little star-rail glints along the arc
    for i in range(0, 41, 2):
        x, y = arc_pt(i / 40)
        r = rng.uniform(2.0, 4.4)
        glow(ctx, x, y - 22, r * 6, r * 6, "#d9edff", 0.4)
        ellipse(ctx, x, y - 22 - rng.uniform(0, 8), r, r, fill="#ffffff", alpha=0.95)
        if i % 6 == 0:
            # 4-point sparkle
            sx, sy = x, y - 22
            for k in range(4):
                a = k * math.pi / 2 + math.pi / 4
                stroke(ctx, [(sx, sy), (sx + math.cos(a) * r * 3.4, sy + math.sin(a) * r * 3.4)], "#ffffff", width=1.8, alpha=0.7)
    # stepping stars hanging like small lanterns under the arc
    for i in range(1, 12):
        t = i / 12
        x, y = arc_pt(t)
        ln = 26 + (i % 3) * 10
        stroke(ctx, [(x, y), (x, y + ln)], "#bfe0ff", width=1.8, alpha=0.5)
        glow(ctx, x, y + ln + 6, 18, 18, "#bfe2ff", 0.5)
        ellipse(ctx, x, y + ln + 6, 5.5, 5.5, fill="#fff8dc", alpha=0.98)
    # drifting motes around
    for _ in range(50):
        x = rng.uniform(50, w - 50)
        t = (x - 60) / (w - 120)
        y = 210 - math.sin(t * math.pi) * 62 + rng.uniform(-56, 70)
        r = rng.uniform(1.0, 2.6)
        glow(ctx, x, y, r * 6, r * 6, "#cfe6ff", 0.34)
        ellipse(ctx, x, y, r, r, fill="#ffffff", alpha=0.85)
    pil = l.to_pil().filter(ImageFilter.GaussianBlur(0.8))
    paths["star-bridge"] = save_webp(pil, f"{out_dir}/keepsake-star-bridge.webp", quality=86)
    return paths


def build(out_dir, quality=80):
    from engine import save_webp
    paths = {}
    painters = {
        "fern": paint_fern, "pond": paint_pond, "lantern": paint_lantern, "meadow": paint_meadow,
        "brook": paint_brook, "fireflies": paint_fireflies, "moonwell": paint_moonwell,
    }
    for key, fn in painters.items():
        im = fn()
        paths[key] = save_webp(im, f"{out_dir}/place-{key}.webp", quality=quality)
    paths.update(paint_keepsakes(out_dir))
    return paths


if __name__ == "__main__":
    import sys
    out = sys.argv[1] if len(sys.argv) > 1 else "public/art"
    for k, p in build(out).items():
        print(k, p)
