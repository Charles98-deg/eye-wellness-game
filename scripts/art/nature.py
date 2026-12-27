"""Reusable natural-subject painter helpers (all original, procedural)."""
from __future__ import annotations

import math

from engine import (TAU, Layer, blade, dab, ellipse, glow, linear, mix, radial,
                    rgba, shade, shape, smooth_path, stroke, with_alpha)


def leaves(dark, mid, light, highlight=None):
    return {"dark": dark, "mid": mid, "light": light, "highlight": highlight or light}


# ---------------- sky ----------------

def sky(layer, stops, x0=0, y0=0, x1=0, y1=None):
    h = layer.h if y1 is None else y1
    ctx = layer.ctx
    ctx.save()
    ctx.rectangle(0, 0, layer.w, layer.h)
    linear(ctx, x0, y0, x1, h, stops)
    ctx.fill()
    ctx.restore()


def sun(layer, cx, cy, r, core, halo, halo_rx=None):
    glow(layer.ctx, cx, cy, halo_rx or r * 6, halo_rx or r * 6, halo, 0.55)
    glow(layer.ctx, cx, cy, r * 2.4, r * 2.4, core, 0.65)
    ellipse(layer.ctx, cx, cy, r, r, fill=core, alpha=0.96)


def stars(layer, rng, count, x0, x1, y0, y1, color="#f7f4e6", max_r=1.8):
    ctx = layer.ctx
    for _ in range(count):
        x, y = rng.uniform(x0, x1), rng.uniform(y0, y1)
        r = rng.uniform(0.5, max_r)
        a = rng.uniform(0.35, 0.95) * (1 - (y - y0) / max(1, y1 - y0) * 0.5)
        ellipse(ctx, x, y, r, r, fill=color, alpha=a)
        if r > max_r * 0.75:
            glow(ctx, x, y, r * 6, r * 6, color, 0.25)


def moon(layer, cx, cy, r, core="#f6f0d2", halo="#cfe2ee"):
    ctx = layer.ctx
    glow(ctx, cx, cy, r * 5.5, r * 5.5, halo, 0.30)
    glow(ctx, cx, cy, r * 2.3, r * 2.3, core, 0.35)
    ellipse(ctx, cx, cy, r, r, fill=core, alpha=0.98)
    # soft craters / shading
    for dx, dy, rr, a in [(-0.28, -0.18, 0.16, 0.10), (0.24, 0.22, 0.13, 0.09), (0.12, -0.34, 0.09, 0.07), (-0.34, 0.3, 0.08, 0.07)]:
        ellipse(ctx, cx + dx * r, cy + dy * r, rr * r, rr * r, fill="#d9cda8", alpha=a)


def crescent(layer, cx, cy, r, core="#f6f0d2", halo="#cfe2ee"):
    ctx = layer.ctx
    glow(ctx, cx, cy, r * 5, r * 5, halo, 0.28)
    ctx.save()
    ctx.arc(cx, cy, r, 0, TAU)
    ctx.clip()
    ellipse(ctx, cx, cy, r, r, fill=core, alpha=0.97)
    ellipse(ctx, cx - r * 0.44, cy - r * 0.14, r * 0.94, r * 0.94, fill="#1c3352", alpha=0.96)
    ctx.restore()


def cloud(layer, rng, cx, cy, w, lit="#fffdf2", shadow="#b9d3cf", alpha=0.9, puffs=7, soft_shadow=True):
    """An opaque, shaded anime cumulus cloud. Puffs are merged inside one group
    so there are no translucent overlapping circles; a shadow rim sits down-right
    of the lit crown, with soft highlight patches on top."""
    ctx = layer.ctx
    h = w * 0.34
    shapes = []
    # flat-ish base row
    for i in range(puffs):
        t = i / max(1, puffs - 1)
        px = cx + (t - 0.5) * w * 0.78 + rng.uniform(-w * 0.02, w * 0.02)
        py = cy + h * rng.uniform(0.02, 0.12)
        rr = w * rng.uniform(0.11, 0.18)
        shapes.append((px, py, rr, rr * 0.62))
    # taller crowns biased slightly toward the upper-left
    for i in range(max(3, puffs - 3)):
        t = (i + 0.5) / max(1, puffs - 3)
        px = cx + (t - 0.56) * w * 0.62 + rng.uniform(-w * 0.02, w * 0.02)
        py = cy - h * rng.uniform(0.18, 0.48)
        rr = w * rng.uniform(0.10, 0.17)
        shapes.append((px, py, rr, rr * 0.8))
    ctx.save()
    ctx.push_group()
    # full shadow silhouette shifted down-right
    for px, py, rx, ry in shapes:
        ellipse(ctx, px + w * 0.014, py + h * 0.16, rx, ry, fill=shadow)
    # base shade band
    ellipse(ctx, cx, cy + h * 0.28, w * 0.44, h * 0.18, fill=shadow)
    # lit silhouette shifted up-left, slightly inset
    for px, py, rx, ry in shapes:
        ellipse(ctx, px - w * 0.02, py - h * 0.06, rx * 0.94, ry * 0.9, fill=lit)
    ellipse(ctx, cx - w * 0.02, cy + h * 0.02, w * 0.33, h * 0.15, fill=lit)
    # soft upper-left highlights and under-shade strokes
    for px, py, rx, ry in shapes[::2]:
        ellipse(ctx, px - rx * 0.28, py - ry * 0.34, rx * 0.48, ry * 0.38, fill="#ffffff", alpha=0.32)
    for px, py, rx, ry in shapes[-max(2, len(shapes) // 3):]:
        glow(ctx, px + rx * 0.15, py + ry * 0.35, rx * 0.9, ry * 0.7, shadow, 0.25)
    ctx.pop_group_to_source()
    ctx.paint_with_alpha(alpha)
    ctx.restore()


def cloud_bank(layer, rng, x0, x1, y, height, lit, shadow, alpha=0.8, count=7, size=(150, 340)):
    for _ in range(count):
        cx = rng.uniform(x0, x1)
        w = rng.uniform(*size)
        cloud(layer, rng, cx, y + rng.uniform(-height * 0.4, height * 0.4), w, lit, shadow, alpha, puffs=8)


def mist(layer, cx, cy, w, h, color, alpha=0.5):
    ctx = layer.ctx
    for i in range(5):
        dx = (i - 2) * w * 0.19
        rr = w * (0.34 - abs(i - 2) * 0.04)
        ellipse(ctx, cx + dx, cy + math.sin(i * 1.7) * h * 0.14, rr, h * 0.55, fill=color, alpha=alpha)


def light_rays(layer, rng, x, y, length, spread_deg, count, color, alpha=0.1):
    ctx = layer.ctx
    ctx.save()
    for _ in range(count):
        ang = math.radians(90 + rng.uniform(-spread_deg, spread_deg))
        w = math.radians(rng.uniform(4, 11))
        x1 = x + math.cos(ang - w) * length
        y1 = y + math.sin(ang - w) * length
        x2 = x + math.cos(ang + w) * length
        y2 = y + math.sin(ang + w) * length
        ctx.move_to(x, y)
        ctx.line_to(x1, y1)
        ctx.line_to(x2, y2)
        ctx.close_path()
        ctx.set_source_rgba(*rgba(color, alpha * rng.uniform(0.5, 1.1)))
        ctx.fill()
    ctx.restore()


# ---------------- distance ----------------

def mountain_range(layer, rng, x0, x1, base_y, height, color, lit_color, alpha=1.0, peaks=5, snow=None, haze=None):
    ctx = layer.ctx
    haze = haze or lit_color
    ridge = [(x0, base_y + 90)]
    step = (x1 - x0) / (peaks * 2)
    for i in range(peaks * 2 + 1):
        x = x0 + i * step
        if i % 2 == 1:
            y = base_y - height * rng.uniform(0.58, 1.0)
        else:
            y = base_y - height * rng.uniform(0.08, 0.34)
        ridge.append((x, y))
    ridge.append((x1, base_y + 90))
    pts = ridge
    ctx.save()
    smooth_path(ctx, pts, closed=True, tension=0.72)
    ctx.clip()
    ctx.rectangle(x0 - 40, base_y - height - 40, (x1 - x0) + 80, height + 180)
    linear(ctx, 0, base_y - height, 0, base_y + 70,
           [(0.0, mix(color, haze, 0.45)), (0.42, color), (0.8, mix(color, haze, 0.45)), (1.0, mix(color, haze, 0.85))])
    ctx.fill_preserve()
    ctx.set_source_rgba(*rgba(mix(color, haze, 0.2), alpha))
    ctx.fill()
    ctx.restore()
    # soft light-facing ridge facets (right side lit in our daylight scenes)
    for i in range(1, len(pts) - 2, 2):
        tx, ty = pts[i]
        prevx, prevy = pts[i - 1]
        nextx, nexty = pts[i + 1]
        facet = [(tx, ty), (tx + (nextx - tx) * 0.55, base_y), (tx + (nextx - tx) * 0.16, ty + (base_y - ty) * 0.48),
                 (tx + (prevx - tx) * 0.14, ty + (base_y - ty) * 0.34)]
        shape(ctx, facet, fill=lit_color, alpha=alpha * 0.34, closed=True, smooth=True, tension=0.7)
        if snow:
            shape(ctx, [(tx, ty + 2), (tx - height * 0.085, ty + height * 0.14), (tx + height * 0.02, ty + height * 0.1),
                        (tx + height * 0.07, ty + height * 0.17)], fill=snow, alpha=alpha * 0.42, closed=True, tension=0.6)
    return pts


def floating_islet(layer, rng, cx, cy, w, h, grass, grass_light, rock, rock_light, foliage=None, waterfall_color=None, alpha=1.0, waterfall_len=0):
    """A small floating island: mossy rock underside, grass cap, painterly trees, optional thread waterfall."""
    ctx = layer.ctx
    ctx.save()
    ctx.push_group()
    # rock underside with two facets
    rock_pts = [(cx - w * 0.46, cy), (cx - w * 0.36, cy + h * 0.24), (cx - w * 0.2, cy + h * 0.46),
                (cx - w * 0.1, cy + h * 0.78), (cx + w * 0.01, cy + h * 0.98), (cx + w * 0.13, cy + h * 0.64),
                (cx + w * 0.28, cy + h * 0.42), (cx + w * 0.4, cy + h * 0.2), (cx + w * 0.47, cy)]
    shape(ctx, rock_pts, fill=rock, closed=True, tension=0.55)
    shape(ctx, [(cx - w * 0.3, cy + h * 0.1), (cx - w * 0.1, cy + h * 0.46), (cx, cy + h * 0.82),
                (cx - w * 0.16, cy + h * 0.38)], fill=rock_light, alpha=0.5, closed=True, tension=0.5)
    shape(ctx, [(cx + w * 0.12, cy + h * 0.2), (cx + w * 0.34, cy + h * 0.16), (cx + w * 0.16, cy + h * 0.5)],
          fill=shade(rock, 0.72), alpha=0.4, closed=True, tension=0.4)
    # grass cap with soft lip
    cap = [(cx - w * 0.52, cy + h * 0.03), (cx - w * 0.36, cy - h * 0.13), (cx - w * 0.12, cy - h * 0.2),
           (cx + w * 0.14, cy - h * 0.2), (cx + w * 0.38, cy - h * 0.12), (cx + w * 0.52, cy + h * 0.03),
           (cx + w * 0.34, cy + h * 0.12), (cx, cy + h * 0.15), (cx - w * 0.34, cy + h * 0.11)]
    shape(ctx, cap, fill=grass, closed=True, tension=0.85)
    shape(ctx, [(cx - w * 0.36, cy - h * 0.08), (cx - w * 0.02, cy - h * 0.19), (cx + w * 0.3, cy - h * 0.1),
                (cx + w * 0.04, cy - h * 0.03)], fill=grass_light, alpha=0.62, closed=True, tension=0.85)
    # moss drips along the lip
    for i in range(7):
        vx = cx + (i / 6 - 0.5) * w * 0.82 + rng.uniform(-w * 0.03, w * 0.03)
        vy = cy + h * rng.uniform(0.06, 0.13)
        ln = rng.uniform(h * 0.14, h * 0.4)
        stroke(ctx, [(vx, vy), (vx + rng.uniform(-4, 4), vy + ln)], grass if i % 2 else shade(grass, 0.82),
               width=max(1.4, w * 0.014), alpha=0.78)
    # painterly trees with tiny trunks and dabbed crowns
    if foliage:
        for i in range(3):
            tx = cx + (i - 1) * w * 0.2 + rng.uniform(-w * 0.04, w * 0.04)
            ty = cy - h * 0.12
            th = h * rng.uniform(0.16, 0.24)
            tr = max(7, w * rng.uniform(0.1, 0.165))
            stroke(ctx, [(tx, ty), (tx + rng.uniform(-3, 3), ty - th)], shade(rock, 0.82), width=max(2.5, tr * 0.26))
            for _ in range(int(34 + tr)):
                a = rng.uniform(0, TAU)
                rr = math.sqrt(rng.random())
                px = tx + math.cos(a) * rr * tr * 1.15
                py = ty - th - tr * 0.62 + math.sin(a) * rr * tr * 0.8
                col = foliage["dark"] if py > ty - th * 0.9 else (foliage["mid"] if rng.random() < 0.65 else foliage["light"])
                dab(ctx, px, py, max(2.2, tr * rng.uniform(0.16, 0.32)), max(1.5, tr * rng.uniform(0.1, 0.2)),
                    rng.uniform(-0.8, 0.8), col, rng.uniform(0.65, 0.96))
    if waterfall_color and waterfall_len > 0:
        fx = cx + w * 0.24
        wh = max(4, w * 0.055)
        pts = [(fx - wh * 0.5, cy + h * 0.04), (fx + wh * 0.5, cy + h * 0.04),
               (fx + wh * 0.72 + rng.uniform(-3, 3), cy + h * 0.04 + waterfall_len),
               (fx - wh * 0.5, cy + h * 0.04 + waterfall_len * rng.uniform(0.7, 0.92))]
        linear(ctx, fx, cy, fx, cy + h * 0.04 + waterfall_len,
               [(0.0, "#ffffff", 0.86), (0.55, waterfall_color, 0.62), (1.0, waterfall_color, 0.02)])
        shape(ctx, pts, fill=ctx.get_source(), closed=True, tension=0.25)
        stroke(ctx, [(fx, cy + h * 0.05), (fx + rng.uniform(-3, 3), cy + h * 0.05 + waterfall_len * 0.85)], "#ffffff", width=max(1.0, wh * 0.3), alpha=0.55)
        glow(ctx, fx, cy + h * 0.04 + waterfall_len, w * 0.16, w * 0.1, "#e9fbf7", 0.4)
    ctx.pop_group_to_source()
    ctx.paint_with_alpha(alpha)
    ctx.restore()


# ---------------- foliage & trees ----------------

def foliage(layer, rng, cx, cy, rx, ry, pal, light=(-0.55, -0.8), n=None, base=True, alpha=1.0, dab_scale=1.0):
    ctx = layer.ctx
    ln = math.hypot(*light) or 1
    lx, ly = light[0] / ln, light[1] / ln
    if base:
        # shrunken soft base mass (dabs define the leafy silhouette)
        pts = []
        for i in range(16):
            a = i / 16 * TAU
            wob = 1 + rng.uniform(-0.12, 0.12)
            pts.append((cx + math.cos(a) * rx * 0.86 * wob, cy + math.sin(a) * ry * 0.86 * wob))
        ctx.save()
        smooth_path(ctx, pts, closed=True, tension=1.0)
        linear(ctx, cx + lx * rx * 0.8, cy + ly * ry * 0.8, cx - lx * rx * 0.8, cy - ly * ry * 0.8,
               [(0.0, with_alpha(mix(pal["mid"], pal["light"], 0.35), alpha)), (0.45, with_alpha(pal["mid"], alpha)),
                (0.78, with_alpha(pal["dark"], alpha)), (1.0, with_alpha(shade(pal["dark"], 0.8), alpha))])
        ctx.fill()
        ctx.restore()
    if n is None:
        n = int(min(640, max(80, rx * ry / 72)))
    if base:
        # perimeter fringe dabs to break the silhouette with leaves
        fringe = int(max(26, (rx + ry) * 0.42))
        for _ in range(fringe):
            a = rng.uniform(0, TAU)
            rr = rng.uniform(0.84, 1.06)
            px = cx + math.cos(a) * rr * rx
            py = cy + math.sin(a) * rr * ry
            illum = math.cos(a) * lx + math.sin(a) * ly + rng.uniform(-0.35, 0.35)
            if illum > 0.45:
                col = mix(pal["light"], pal["highlight"], rng.random() * 0.55)
            elif illum > -0.1:
                col = mix(pal["mid"], pal["light"], rng.random() * 0.7)
            else:
                col = mix(shade(pal["dark"], 0.78), pal["dark"], rng.random())
            size = rng.uniform(0.045, 0.1) * min(rx, ry * 1.6) * dab_scale
            dab(ctx, px, py, size * rng.uniform(1.0, 1.6), size * rng.uniform(0.55, 0.9), rng.uniform(-1.0, 1.0), col, rng.uniform(0.62, 0.95) * alpha)
    for _ in range(n):
        a = rng.uniform(0, TAU)
        rr = math.sqrt(rng.random()) * 0.97
        px = cx + math.cos(a) * rr * rx
        py = cy + math.sin(a) * rr * ry
        illum = ((px - cx) * lx / max(1, rx)) + ((py - cy) * ly / max(1, ry)) + rng.uniform(-0.38, 0.38)
        r = rng.random()
        if illum < -0.42:
            col = mix(shade(pal["dark"], 0.68), pal["dark"], r)
        elif illum < -0.05:
            col = mix(pal["dark"], pal["mid"], r)
        elif illum < 0.32:
            col = mix(pal["mid"], pal["light"], r)
        elif illum < 0.68 or rng.random() > 0.2:
            col = mix(pal["light"], pal["highlight"], r * 0.72)
        else:
            col = mix(pal["highlight"], "#fffbe0", rng.random() * 0.3)
        size = rng.uniform(0.028, 0.082) * min(rx, ry * 1.6) * dab_scale
        dab(ctx, px, py, size * rng.uniform(1.1, 1.9), size * rng.uniform(0.5, 0.92), rng.uniform(-1.1, 1.1), col, rng.uniform(0.5, 0.94) * alpha)
    # a few dark hollows for depth
    for _ in range(int(n * 0.05)):
        a = rng.uniform(0, TAU)
        rr = math.sqrt(rng.random()) * 0.7
        px = cx + math.cos(a) * rr * rx - lx * rx * 0.25
        py = cy + math.sin(a) * rr * ry - ly * ry * 0.25
        size = rng.uniform(0.05, 0.1) * min(rx, ry * 1.6) * dab_scale
        dab(ctx, px, py, size * 1.4, size * 0.7, rng.uniform(-1, 1), shade(pal["dark"], 0.62), rng.uniform(0.3, 0.55) * alpha)


def tree(layer, rng, x, base_y, height, spread, pal, trunk="#6f4f3e", trunk_lit="#b38258", light=(-0.55, -0.8), alpha=1.0, seed_r=1.0):
    """A painterly broadleaf tree: curved trunk, roots, branch boughs, massed canopy."""
    ctx = layer.ctx
    top_y = base_y - height
    trunk_w = max(8, height * 0.095)
    # roots
    for sgn in (-1, 1):
        shape(ctx, [(x - sgn * trunk_w * 0.3, base_y - trunk_w * 0.7),
                    (x - sgn * trunk_w * 1.8 * rng.uniform(0.8, 1.4), base_y + trunk_w * 0.18),
                    (x - sgn * trunk_w * 0.7, base_y + trunk_w * 0.26),
                    (x - sgn * trunk_w * 0.1, base_y + trunk_w * 0.05)],
              fill=shade(trunk, 0.82), alpha=alpha * 0.92, closed=True, tension=0.7)
    # trunk polygon with bend
    bend = rng.uniform(-0.12, 0.12) * spread
    left, right = [], []
    steps = 5
    for i in range(steps + 1):
        t = i / steps
        px = x + bend * math.sin(t * math.pi) + (t * t) * rng.uniform(-0.04, 0.04) * spread
        py = base_y - t * height * 0.72
        w = trunk_w * (1.0 - t * 0.58)
        left.append((px - w * 0.5, py))
        right.append((px + w * 0.5, py))
    trunk_pts = left + right[::-1]
    ctx.save()
    smooth_path(ctx, trunk_pts, closed=True, tension=0.5)
    if light[0] >= 0:
        linear(ctx, x + trunk_w * 0.6, 0, x - trunk_w * 0.6, 0, [(0.0, trunk_lit), (0.32, mix(trunk, trunk_lit, 0.25)), (0.68, trunk), (1.0, shade(trunk, 0.72))])
    else:
        linear(ctx, x - trunk_w * 0.6, 0, x + trunk_w * 0.6, 0, [(0.0, trunk_lit), (0.32, mix(trunk, trunk_lit, 0.25)), (0.68, trunk), (1.0, shade(trunk, 0.72))])
    ctx.fill()
    ctx.restore()
    # bark texture strokes
    for k in range(4):
        yy = base_y - height * (0.12 + k * 0.12)
        xx = x + bend * math.sin((k + 1) * 0.8) + rng.uniform(-trunk_w * 0.25, trunk_w * 0.25)
        stroke(ctx, [(xx, yy), (xx + rng.uniform(-4, 4), yy - height * 0.09)], shade(trunk, 0.7), width=max(1.4, trunk_w * 0.06), alpha=alpha * 0.45)
    # lit rim on the light side
    glow_idx = left if light[0] < 0 else right
    stroke(ctx, [(p[0] + (trunk_w * 0.1 if light[0] > 0 else -trunk_w * 0.1), p[1]) for p in glow_idx[1:-1]],
           trunk_lit, width=max(1.6, trunk_w * 0.14), alpha=alpha * 0.7)
    # branch boughs from upper trunk to canopy clusters
    crown_y = base_y - height * 0.74
    clusters = []
    for i, off in enumerate([-0.62, -0.3, 0.0, 0.3, 0.62]):
        cx = x + off * spread * rng.uniform(0.82, 1.08) + bend * 0.3
        cy = crown_y - height * (0.14 + (1 - abs(off)) * rng.uniform(0.02, 0.2)) + abs(off) * height * 0.06
        cr = spread * rng.uniform(0.3, 0.42) * (1.0 if abs(off) < 0.5 else 0.86)
        clusters.append((cx, cy, cr, cr * rng.uniform(0.62, 0.78)))
        if abs(off) > 0.1:
            stroke(ctx, [(x + bend * 0.2, base_y - height * 0.52), (cx * 0.55 + x * 0.45, cy + cr * 0.35), (cx, cy + cr * 0.2)],
                   shade(trunk, 0.92), width=max(3, trunk_w * 0.32), alpha=alpha)
    # back canopy shadow first, then clusters
    for cx, cy, crx, cry in clusters:
        foliage(layer, rng, cx + 4, cy + 8, crx, cry, {**pal, "mid": shade(pal["mid"], 0.86)}, light, n=70, alpha=alpha * 0.92, dab_scale=seed_r)
    for cx, cy, crx, cry in clusters:
        foliage(layer, rng, cx, cy, crx, cry, pal, light, n=None, alpha=alpha, dab_scale=seed_r)
    return clusters


def canopy_cluster(layer, rng, cx, cy, rx, ry, pal, light=(-0.55, -0.8), alpha=1.0, n=None):
    foliage(layer, rng, cx, cy, rx, ry, pal, light, n=n, alpha=alpha)


def bush(layer, rng, cx, cy, rx, ry, pal, light=(-0.55, -0.8), alpha=1.0):
    foliage(layer, rng, cx, cy, rx, ry, pal, light, n=int(max(30, rx * ry / 130)), alpha=alpha, dab_scale=0.9)


def fern(layer, rng, x, y, size, dark, light, fronds=7, alpha=1.0, spread=1.4):
    ctx = layer.ctx
    for i in range(fronds):
        t = i / max(1, fronds - 1)
        ang = (-spread / 2 + spread * t) + rng.uniform(-0.12, 0.12)
        length = size * rng.uniform(0.65, 1.0) * (1 - 0.25 * abs(t - 0.5))
        tipx = x + math.sin(ang) * length
        tipy = y - math.cos(ang) * length
        midx = x + math.sin(ang) * length * 0.55 + math.sin(ang) * length * 0.12
        midy = y - math.cos(ang) * length * 0.55 - length * 0.04
        stroke(ctx, [(x, y), (midx, midy), (tipx, tipy)], dark if i % 2 else mix(dark, light, 0.35), width=max(1.6, size * 0.045), alpha=alpha * 0.95)
        # leaflets
        for k in range(2, 6):
            u = k / 6
            px = x + (tipx - x) * u + math.sin(ang) * length * 0.1 * math.sin(u * math.pi)
            py = y + (tipy - y) * u - length * 0.03 * math.sin(u * math.pi)
            ll = size * 0.16 * (1 - u * 0.55)
            for sgn in (-1, 1):
                la = ang + sgn * (0.9 - u * 0.25)
                dab(ctx, px + math.sin(la) * ll * 0.5, py - math.cos(la) * ll * 0.5, ll * 0.55, ll * 0.18, la, light if (k + i) % 2 else mix(dark, light, 0.55), alpha * rng.uniform(0.65, 0.9))


def flower(layer, cx, cy, size, petal, center, alpha=1.0, petals=5, stem=None):
    ctx = layer.ctx
    for i in range(petals):
        a = i / petals * TAU + 0.3
        px = cx + math.cos(a) * size * 0.52
        py = cy + math.sin(a) * size * 0.4
        dab(ctx, px, py, size * 0.48, size * 0.30, a, petal, alpha * 0.94)
    ellipse(ctx, cx, cy, size * 0.24, size * 0.2, fill=center, alpha=alpha)


def flower_patch(layer, rng, cx, cy, rx, ry, count, petals, center="#f7d774", size=(5, 12), stems=None, alpha=1.0):
    ctx = layer.ctx
    items = []
    for _ in range(count):
        a = rng.uniform(0, TAU)
        rr = math.sqrt(rng.random())
        items.append((cx + math.cos(a) * rr * rx, cy + math.sin(a) * rr * ry * 0.8, rng.uniform(*size)))
    items.sort(key=lambda t: t[1])
    for x, y, s in items:
        if stems:
            stroke(ctx, [(x, y), (x + rng.uniform(-3, 3), y + s * 1.8)], stems, width=max(1.2, s * 0.16), alpha=alpha * 0.8)
        col = petals[rng.randrange(len(petals))]
        if s > 9 and rng.random() < 0.35:
            # soft warm halo for larger blooms
            glow(ctx, x, y, s * 2.2, s * 2.2, col, 0.12 * alpha)
        flower(layer, x, y, s, col, center, alpha=alpha)
        if rng.random() < 0.25:
            dab(ctx, x - s * 0.5, y - s * 0.3, s * 0.4, s * 0.25, -0.6, "#ffffff", alpha * 0.55)


def grass_blades(layer, rng, x0, x1, y0, y1, count, colors, length=(10, 26), width=2.0, alpha=0.8):
    ctx = layer.ctx
    for _ in range(count):
        x = rng.uniform(x0, x1)
        y = rng.uniform(y0, y1)
        col = colors[rng.randrange(len(colors))]
        ln = rng.uniform(*length)
        blade(ctx, rng, x, y, ln, rng.uniform(-0.35, 0.35), col, width, alpha * rng.uniform(0.6, 1.0))


# ---------------- water ----------------

def water(layer, rng, cx, cy, rx, ry, pal, sparkle_count=26, alpha=1.0, clip_shape=None):
    """Paint a luminous pool/pond ellipse with horizontal painterly streaks."""
    ctx = layer.ctx
    ctx.save()
    pts = clip_shape
    if pts is None:
        outline = []
        for i in range(18):
            a = i / 18 * TAU
            wob = 1 + rng.uniform(-0.05, 0.05)
            outline.append((cx + math.cos(a) * rx * wob, cy + math.sin(a) * ry * wob))
        pts = outline
    smooth_path(ctx, pts, closed=True)
    ctx.clip()
    ctx.rectangle(cx - rx * 1.2, cy - ry * 1.4, rx * 2.4, ry * 2.8)
    linear(ctx, cx - rx * 0.4, cy - ry, cx + rx * 0.2, cy + ry,
           [(0.0, pal["light"]), (0.38, pal["mid"]), (1.0, pal["shadow"])])
    ctx.fill()
    # sky reflection band near the top
    ellipse(ctx, cx - rx * 0.12, cy - ry * 0.26, rx * 0.66, ry * 0.34, fill=pal["sky"], alpha=0.35)
    # dark edge under banks
    ctx.save()
    ctx.set_line_width(max(4, ry * 0.16))
    ctx.set_source_rgba(*rgba(pal["shadow"], 0.55))
    smooth_path(ctx, pts, closed=True)
    ctx.stroke()
    ctx.restore()
    # horizontal painterly streaks
    for _ in range(int(26 + rx * 0.14)):
        sx = cx + rng.uniform(-rx, rx)
        sy = cy + rng.uniform(-ry, ry) * 0.82
        sw = rng.uniform(rx * 0.05, rx * 0.22)
        col = pal["light"] if rng.random() < 0.45 else (pal["sparkle"] if rng.random() < 0.3 else pal["shadow"])
        a = rng.uniform(0.08, 0.34) * alpha
        ellipse(ctx, sx, sy, sw, rng.uniform(1.2, ry * 0.045), fill=col, alpha=a)
    # reflection column / warm glints
    for _ in range(sparkle_count):
        sx = cx + rng.uniform(-rx * 0.85, rx * 0.85)
        sy = cy + rng.uniform(-ry * 0.7, ry * 0.75)
        w = rng.uniform(3, 16) * (rx / 360) ** 0.4
        ellipse(ctx, sx, sy, w, max(0.8, w * 0.16), fill=pal["sparkle"], alpha=rng.uniform(0.35, 0.85) * alpha)
    ctx.restore()
    # rim stroke with light tone
    ctx.save()
    smooth_path(ctx, pts, closed=True)
    ctx.set_source_rgba(*rgba(pal.get("rim", pal["light"]), 0.55))
    ctx.set_line_width(2.5)
    ctx.stroke()
    ctx.restore()


def waterfall(layer, rng, x, y0, y1, width, top="#eafbf6", bottom="#a8dfe0", mist=True, alpha=0.92, streaks=5):
    ctx = layer.ctx
    height = y1 - y0
    ctx.save()
    pts = [(x - width * 0.5, y0), (x + width * 0.5, y0), (x + width * 0.64, y1), (x - width * 0.64, y1)]
    linear(ctx, x, y0, x, y1, [(0.0, top, alpha), (0.55, mix(top, bottom, 0.5), alpha * 0.85), (1.0, bottom, 0.25)])
    smooth_path(ctx, pts, closed=True, tension=0.25)
    ctx.fill()
    for i in range(streaks):
        u = (i + 0.5) / streaks
        sx = x - width * 0.42 + width * 0.84 * u
        stroke(ctx, [(sx + rng.uniform(-3, 3), y0), (sx + rng.uniform(-5, 5), y0 + height * 0.55), (sx + rng.uniform(-6, 6), y1)],
               "#ffffff", width=rng.uniform(1.4, width * 0.07), alpha=rng.uniform(0.25, 0.65) * alpha, smooth=True)
    if mist:
        glow(ctx, x, y1, width * 1.7, width * 0.95, "#e9fbf7", 0.5 * alpha)
        for _ in range(7):
            ellipse(ctx, x + rng.uniform(-width * 1.2, width * 1.2), y1 + rng.uniform(-width * 0.25, width * 0.25),
                    width * rng.uniform(0.35, 0.8), width * rng.uniform(0.16, 0.36), fill="#ffffff", alpha=rng.uniform(0.12, 0.3) * alpha)
    ctx.restore()


def lily(layer, rng, x, y, size, pad="#4f9c67", pad_lit="#7cc47e", petal="#f8d6e2", center="#f6cf6c", open_flower=True):
    ctx = layer.ctx
    ellipse(ctx, x, y, size, size * 0.42, fill=pad, alpha=0.95)
    ellipse(ctx, x - size * 0.18, y - size * 0.06, size * 0.55, size * 0.22, fill=pad_lit, alpha=0.55)
    # notch
    shape(ctx, [(x, y), (x + size * 0.95, y - size * 0.12), (x + size * 1.04, y + size * 0.1)], fill="#2f7d8c", alpha=0.0)
    if open_flower:
        fx, fy = x + size * 0.1, y - size * 0.12
        for i in range(7):
            a = -math.pi + i / 6 * math.pi
            dab(ctx, fx + math.cos(a) * size * 0.25, fy + math.sin(a) * size * 0.18, size * 0.24, size * 0.11, a, petal if i % 2 else "#fdeaf0", 0.95)
        ellipse(ctx, fx, fy, size * 0.14, size * 0.1, fill=center, alpha=0.95)


def reeds(layer, rng, x, y, width, count, stem="#3f7a58", tip="#b18c5a", height=(50, 120), alpha=0.9):
    ctx = layer.ctx
    for _ in range(count):
        rx = x + rng.uniform(-width, width)
        hgt = rng.uniform(*height)
        lean = rng.uniform(-10, 10)
        stroke(ctx, [(rx, y), (rx + lean * 0.4, y - hgt * 0.55), (rx + lean, y - hgt)], stem, width=rng.uniform(1.6, 3), alpha=alpha)
        if rng.random() < 0.4:
            dab(ctx, rx + lean, y - hgt, 3.5, hgt * 0.1, lean * 0.02, tip, alpha * 0.8)


def lily_dock(layer, rng, x, y, w, wood="#9a7448", wood_lit="#c9975d", wood_dark="#6f4f34"):
    ctx = layer.ctx
    # plank deck in slight perspective
    deck = [(x - w * 0.5, y), (x + w * 0.52, y + w * 0.05), (x + w * 0.44, y + w * 0.13), (x - w * 0.44, y + w * 0.1)]
    shape(ctx, deck, fill=wood, closed=True, tension=0.2)
    for i in range(5):
        u = (i + 0.5) / 5
        px = x - w * 0.44 + w * 0.88 * u
        stroke(ctx, [(px, y + w * 0.02), (px - w * 0.01, y + w * 0.12)], wood_dark, width=1.6, alpha=0.6)
    stroke(ctx, [(x - w * 0.45, y + w * 0.015), (x + w * 0.47, y + w * 0.062)], wood_lit, width=2.5, alpha=0.7)
    for dx in (-w * 0.38, w * 0.34):
        rect = [(x + dx, y + w * 0.08), (x + dx + w * 0.05, y + w * 0.085), (x + dx + w * 0.048, y + w * 0.22), (x + dx - 0.004 * w, y + w * 0.215)]
        shape(ctx, rect, fill=wood_dark, closed=True, tension=0.2)
    # reflection hint
    for i in range(3):
        ellipse(ctx, x + rng.uniform(-w * 0.35, w * 0.35), y + w * (0.16 + i * 0.035), w * 0.28, w * 0.018, fill=wood_dark, alpha=0.18)


# ---------------- built objects ----------------

def lantern(layer, x, y, size=18, cord=20, body="#f3bd55", edge="#a86427", core="#fff4c4", lit=True, glow_color="#ffd27a", alpha=1.0):
    ctx = layer.ctx
    if cord > 0:
        stroke(ctx, [(x, y - cord), (x, y - size * 0.5)], "#6f5734", width=max(1.2, size * 0.07), alpha=alpha * 0.9)
    w, h = size * 0.78, size
    if lit:
        glow(ctx, x, y, size * 3.0, size * 3.0, glow_color, 0.34 * alpha)
    # body rounded
    shape(ctx, [(x - w * 0.5, y - h * 0.35), (x - w * 0.36, y - h * 0.55), (x + w * 0.36, y - h * 0.55),
                (x + w * 0.5, y - h * 0.35), (x + w * 0.46, y + h * 0.35), (x + w * 0.3, y + h * 0.55),
                (x - w * 0.3, y + h * 0.55), (x - w * 0.46, y + h * 0.35)],
          fill=body if lit else mix(body, "#8a8f84", 0.6), alpha=alpha, closed=True, tension=0.8)
    if lit:
        ellipse(ctx, x, y, w * 0.24, h * 0.24, fill=core, alpha=0.9 * alpha)
        ellipse(ctx, x, y - h * 0.22, w * 0.3, h * 0.12, fill="#ffeab0", alpha=0.6 * alpha)
    for dy, rw in [(-h * 0.5, 0.42), (h * 0.5, 0.34)]:
        ellipse(ctx, x, y + dy, w * rw, max(1.5, h * 0.08), fill=edge, alpha=alpha)
    # top cap & bottom tassel
    stroke(ctx, [(x, y + h * 0.55), (x, y + h * 0.78)], edge, width=max(1.2, size * 0.07), alpha=alpha)


def stone_arch(layer, rng, cx, base_y, width, height, thickness, dark="#6f7680", mid="#98a0a2", lit="#d6d3bf", moss="#5f9a68", moonlit=False):
    """A mended round stone arch with weathered blocks and moss."""
    ctx = layer.ctx
    outer_r = width * 0.5
    inner_r = outer_r - thickness
    top_y = base_y - height
    spring_y = top_y + outer_r
    # pillars down to base
    for sgn in (-1, 1):
        px = cx + sgn * (outer_r - thickness * 0.5)
        pw = thickness
        rect = [(px - pw * 0.5, spring_y - 2), (px + pw * 0.5, spring_y - 2), (px + pw * 0.54, base_y), (px - pw * 0.54, base_y)]
        linear(ctx, px - pw * 0.5, 0, px + pw * 0.5, 0,
               [(0.0, lit if not moonlit else mix(lit, "#b8c8dc", 0.5), 0.95), (0.28, mid), (0.68, dark), (1.0, shade(dark, 0.72))])
        shape(ctx, rect, fill=ctx.get_source(), closed=True, tension=0.25)
    # arch ring: draw outer circle segment then cut inner
    ctx.save()
    ctx.arc(cx, spring_y, outer_r, math.pi, TAU)
    ctx.line_to(cx + outer_r, spring_y + height * 0.14)
    ctx.line_to(cx - outer_r, spring_y + height * 0.14)
    ctx.close_path()
    # cut inner opening with even-odd by using new path subtract? simpler: stroke thick arc
    ctx.restore()
    # thick arc stroke (outer_r - thickness/2)
    ctx.save()
    ctx.set_line_width(thickness)
    ctx.arc(cx, spring_y, outer_r - thickness * 0.5, math.pi, TAU)
    pat = linear(ctx, cx - outer_r, top_y, cx + outer_r, spring_y, [(0.0, mid), (0.45, lit if not moonlit else mix(lit, "#c4d2e2", 0.5)), (1.0, dark)])
    ctx.set_source(pat)
    ctx.stroke()
    ctx.restore()
    # block seams across arch and pillars
    for i in range(7):
        a = math.pi + (i + 0.5) / 7 * math.pi
        ix, iy = cx + math.cos(a) * inner_r, spring_y + math.sin(a) * inner_r
        ox, oy = cx + math.cos(a) * outer_r, spring_y + math.sin(a) * outer_r
        stroke(ctx, [(ix, iy), (ox, oy)], shade(dark, 0.7), width=1.6, alpha=0.5)
    for sgn in (-1, 1):
        px = cx + sgn * (outer_r - thickness * 0.5)
        for k in range(4):
            yy = spring_y + (base_y - spring_y) * (k + 0.6) / 4.4
            stroke(ctx, [(px - thickness * 0.48, yy), (px + thickness * 0.48, yy + rng.uniform(-3, 3))], shade(dark, 0.72), width=1.5, alpha=0.45)
        # moss on pillar sides
        for _ in range(5):
            ellipse(ctx, px + rng.uniform(-thickness * 0.4, thickness * 0.45), base_y - rng.uniform(0, height * 0.25),
                    rng.uniform(4, 10), rng.uniform(3, 7), fill=moss, alpha=0.55)
    # keystone
    kw = thickness * 0.45
    shape(ctx, [(cx - kw, top_y - 2), (cx + kw, top_y - 2), (cx + kw * 0.7, top_y + thickness * 0.9), (cx - kw * 0.7, top_y + thickness * 0.9)],
          fill=lit if not moonlit else mix(lit, "#c4d2e2", 0.45), closed=True, tension=0.15)
    # moss along arch top
    for _ in range(8):
        a = math.pi + rng.uniform(0.15, 0.85) * math.pi
        ellipse(ctx, cx + math.cos(a) * (outer_r + rng.uniform(-4, 2)), spring_y + math.sin(a) * (outer_r + rng.uniform(-4, 2)),
                rng.uniform(5, 13), rng.uniform(3, 6), fill=moss, alpha=0.6)


def bridge(layer, rng, cx, cy, span, rise, wood="#8a653c", wood_lit="#c08e58", wood_dark="#5c4026"):
    """Arched wooden footbridge with posts and planks."""
    ctx = layer.ctx
    def arc_pt(t, offset=0):
        x = cx - span / 2 + span * t
        y = cy - math.sin(t * math.pi) * rise + offset
        return x, y
    # rail (far)
    rail = [arc_pt(i / 12, -rise * 0.52) for i in range(13)]
    stroke(ctx, rail, wood_dark, width=max(5, span * 0.05), alpha=0.95)
    stroke(ctx, [(x, y - 2) for x, y in rail], wood_lit, width=max(1.6, span * 0.013), alpha=0.7)
    # deck
    pts_top = [arc_pt(i / 16) for i in range(17)]
    pts_bot = [(x, y + max(7, span * 0.055)) for x, y in pts_top]
    shape(ctx, pts_top + pts_bot[::-1], fill=wood, closed=True, tension=0.4)
    # planks
    for i in range(1, 15):
        x, y = arc_pt(i / 15)
        a = math.cos(i / 15 * math.pi)
        stroke(ctx, [(x, y), (x + (x - cx) * 0.04, y + max(8, span * 0.065))], wood_dark, width=max(1.2, span * 0.008), alpha=0.55)
    # lit top edge of deck
    stroke(ctx, pts_top, wood_lit, width=max(2, span * 0.012), alpha=0.75)
    # front rail posts and handrail
    rail_front = [arc_pt(i / 12, -rise * 0.86) for i in range(13)]
    stroke(ctx, rail_front, wood_lit, width=max(4, span * 0.036), alpha=0.95)
    stroke(ctx, [(x, y + 2) for x, y in rail_front], wood_dark, width=max(1.2, span * 0.01), alpha=0.65)
    for i in range(0, 13, 2):
        bx, by = arc_pt(i / 12)
        tx, ty = arc_pt(i / 12, -rise * 0.86)
        stroke(ctx, [(bx, by), (tx, ty)], wood_dark, width=max(3.5, span * 0.028), alpha=0.95)
        ellipse(ctx, tx, ty - 2, max(4, span * 0.024), max(3, span * 0.02), fill=wood_lit, alpha=0.9)
    # a couple of trailing vines
    for i in (2, 9):
        bx, by = arc_pt(i / 12)
        stroke(ctx, [(bx, by), (bx + 4, by + span * 0.09), (bx - 2, by + span * 0.16)], "#4d8a5c", width=2.2, alpha=0.75)


def rock(layer, cx, cy, rx, ry, dark="#62706c", mid="#8b9790", lit="#c6cdbb", moss=None, angle=0.0, alpha=1.0, rng=None):
    rng = rng or __import__("random").Random(3)
    ctx = layer.ctx
    pts = []
    for i in range(9):
        a = i / 9 * TAU
        rr = 1 + rng.uniform(-0.16, 0.16)
        pts.append((cx + math.cos(a) * rx * rr, cy + math.sin(a) * ry * rr))
    ctx.save()
    ctx.translate(cx, cy)
    ctx.rotate(angle)
    ctx.translate(-cx, -cy)
    shape(ctx, pts, fill=mid, closed=True, tension=0.8, alpha=alpha)
    # lit upper-left facet
    shape(ctx, [(cx - rx * 0.72, cy - ry * 0.1), (cx - rx * 0.3, cy - ry * 0.85), (cx + rx * 0.3, cy - ry * 0.72),
                (cx + rx * 0.02, cy - ry * 0.1)], fill=lit, alpha=alpha * 0.55, closed=True, tension=0.5)
    shape(ctx, [(cx - rx * 0.85, cy + ry * 0.15), (cx - rx * 0.3, cy + ry * 0.25), (cx + rx * 0.2, cy + ry * 0.78),
                (cx - rx * 0.45, cy + ry * 0.7)], fill=dark, alpha=alpha * 0.55, closed=True, tension=0.5)
    if moss:
        for _ in range(3):
            ellipse(ctx, cx + rng.uniform(-rx * 0.6, rx * 0.5), cy - ry * rng.uniform(0.35, 0.7),
                    rx * rng.uniform(0.2, 0.42), ry * rng.uniform(0.12, 0.24), fill=moss, alpha=alpha * 0.6)
    ctx.restore()


def petals(layer, rng, count, x0, x1, y0, y1, colors, size=(3, 7), alpha=0.8):
    ctx = layer.ctx
    for _ in range(count):
        x, y = rng.uniform(x0, x1), rng.uniform(y0, y1)
        s = rng.uniform(*size)
        col = colors[rng.randrange(len(colors))]
        dab(ctx, x, y, s, s * rng.uniform(0.35, 0.6), rng.uniform(0, 3.14), col, alpha * rng.uniform(0.5, 0.95))


def fireflies(layer, rng, count, x0, x1, y0, y1, core="#fff6bd", halo="#ffcf66", size=(2.0, 5.0)):
    ctx = layer.ctx
    for _ in range(count):
        x, y = rng.uniform(x0, x1), rng.uniform(y0, y1)
        r = rng.uniform(*size)
        glow(ctx, x, y, r * 5.5, r * 5.5, halo, rng.uniform(0.22, 0.5))
        ellipse(ctx, x, y, r, r, fill=core, alpha=rng.uniform(0.75, 1.0))


def birds(layer, rng, x, y, count, color, alpha=0.7, scale=1.0):
    ctx = layer.ctx
    for i in range(count):
        bx = x + i * 26 * scale + rng.uniform(-8, 8)
        by = y + rng.uniform(-14, 14)
        s = rng.uniform(5, 9) * scale
        stroke(ctx, [(bx - s, by), (bx - s * 0.3, by - s * 0.4), (bx, by)], color, width=1.6 * scale, alpha=alpha)
        stroke(ctx, [(bx, by), (bx + s * 0.35, by - s * 0.45), (bx + s, by)], color, width=1.6 * scale, alpha=alpha)


def grass_mound(layer, rng, pts, stops, tufts=None):
    """Smooth painted hill/top mass with gradient fill."""
    ctx = layer.ctx
    smooth_path(ctx, pts, closed=True)
    linear(ctx, 0, min(p[1] for p in pts), 0, max(p[1] for p in pts), stops)
    ctx.fill()
