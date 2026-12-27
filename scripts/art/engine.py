"""Original painterly raster illustration engine for The Resting World.

Uses pycairo for antialiased organic shapes, gradients and brush dabs, then
Pillow for soft atmospheric compositing, grain and WebP export. All scenes are
painted procedurally from scratch; no reference image pixels are used.
"""
from __future__ import annotations

import io
import math
import random
from pathlib import Path

import cairo
from PIL import Image, ImageChops, ImageFilter

TAU = math.pi * 2


def rgba(color, alpha=None):
    """Accept '#rrggbb' or (r,g,b[,a]) in 0..1; return (r,g,b,a) floats."""
    if isinstance(color, tuple):
        if len(color) == 4:
            return color if alpha is None else (color[0], color[1], color[2], alpha)
        return (color[0], color[1], color[2], 1.0 if alpha is None else alpha)
    c = color.lstrip("#")
    r, g, b = int(c[0:2], 16) / 255, int(c[2:4], 16) / 255, int(c[4:6], 16) / 255
    return (r, g, b, 1.0 if alpha is None else alpha)


def mix(c1, c2, t):
    a, b = rgba(c1), rgba(c2)
    return tuple(a[i] + (b[i] - a[i]) * t for i in range(3)) + (1.0,)


def shade(c, factor):
    r, g, b, _ = rgba(c)
    if factor >= 1:
        return tuple(min(1.0, v * factor) for v in (r, g, b)) + (1.0,)
    return tuple(v * factor for v in (r, g, b)) + (1.0,)


def with_alpha(c, alpha):
    r, g, b, _ = rgba(c)
    return (r, g, b, alpha)


class Layer:
    """A transparent cairo layer."""

    def __init__(self, w, h, opaque=False):
        self.w, self.h = w, h
        self.surface = cairo.ImageSurface(cairo.FORMAT_ARGB32, w, h)
        self.ctx = cairo.Context(self.surface)
        self.ctx.set_line_cap(cairo.LINE_CAP_ROUND)
        self.ctx.set_line_join(cairo.LINE_JOIN_ROUND)
        if opaque:
            self.ctx.set_source_rgb(1, 1, 1)
            self.ctx.paint()

    def to_pil(self):
        buf = io.BytesIO()
        self.surface.write_to_png(buf)
        buf.seek(0)
        return Image.open(buf).convert("RGBA")


def composite(base, overlay, blur=0.0, opacity=1.0, offset=(0, 0)):
    """Composite a Layer or RGBA image onto an RGBA base."""
    if isinstance(overlay, Layer):
        overlay = overlay.to_pil()
    if blur:
        overlay = overlay.filter(ImageFilter.GaussianBlur(blur))
    if opacity < 1.0:
        r, g, b, a = overlay.split()
        a = a.point(lambda v: int(v * opacity))
        overlay = Image.merge("RGBA", (r, g, b, a))
    if offset != (0, 0):
        canvas = Image.new("RGBA", base.size, (0, 0, 0, 0))
        canvas.paste(overlay, offset, overlay)
        overlay = canvas
    return Image.alpha_composite(base, overlay)


# ---------------- cairo paint helpers ----------------

def linear(ctx, x0, y0, x1, y1, stops):
    pat = cairo.LinearGradient(x0, y0, x1, y1)
    pat.set_extend(cairo.EXTEND_PAD)
    for stop in stops:
        off, col = stop[0], stop[1]
        alpha = stop[2] if len(stop) > 2 else None
        pat.add_color_stop_rgba(off, *rgba(col, alpha))
    ctx.set_source(pat)
    return pat


def radial(ctx, cx, cy, r0, r1, stops, fx=None, fy=None):
    pat = cairo.RadialGradient(cx if fx is None else fx, cy if fy is None else fy, r0, cx, cy, r1)
    pat.set_extend(cairo.EXTEND_PAD)
    for stop in stops:
        off, col = stop[0], stop[1]
        alpha = stop[2] if len(stop) > 2 else None
        pat.add_color_stop_rgba(off, *rgba(col, alpha))
    ctx.set_source(pat)
    return pat


def smooth_path(ctx, pts, closed=True, tension=1.0):
    n = len(pts)
    if n < 2:
        return
    if closed:
        ctx.move_to(*pts[0])
        for i in range(n):
            p0 = pts[(i - 1) % n]
            p1 = pts[i]
            p2 = pts[(i + 1) % n]
            p3 = pts[(i + 2) % n]
            c1 = (p1[0] + (p2[0] - p0[0]) / 6 * tension, p1[1] + (p2[1] - p0[1]) / 6 * tension)
            c2 = (p2[0] - (p3[0] - p1[0]) / 6 * tension, p2[1] - (p3[1] - p1[1]) / 6 * tension)
            ctx.curve_to(*c1, *c2, *p2)
        ctx.close_path()
    else:
        ctx.move_to(*pts[0])
        for i in range(n - 1):
            p0 = pts[i - 1] if i > 0 else pts[i]
            p1 = pts[i]
            p2 = pts[i + 1]
            p3 = pts[i + 2] if i + 2 < n else pts[i + 1]
            c1 = (p1[0] + (p2[0] - p0[0]) / 6 * tension, p1[1] + (p2[1] - p0[1]) / 6 * tension)
            c2 = (p2[0] - (p3[0] - p1[0]) / 6 * tension, p2[1] - (p3[1] - p1[1]) / 6 * tension)
            ctx.curve_to(*c1, *c2, *p2)


def shape(ctx, pts, fill=None, stroke=None, width=1.0, alpha=1.0, closed=True, smooth=True, tension=1.0):
    ctx.save()
    if smooth:
        smooth_path(ctx, pts, closed=closed, tension=tension)
    else:
        ctx.move_to(*pts[0])
        for p in pts[1:]:
            ctx.line_to(*p)
        if closed:
            ctx.close_path()
    if fill is not None:
        if isinstance(fill, cairo.Pattern):
            ctx.set_source(fill)
        else:
            ctx.set_source_rgba(*rgba(fill, alpha))
        if stroke is not None:
            ctx.fill_preserve()
        else:
            ctx.fill()
    if stroke is not None:
        ctx.set_source_rgba(*rgba(stroke, alpha))
        ctx.set_line_width(width)
        ctx.stroke()
    ctx.restore()


def ellipse(ctx, cx, cy, rx, ry, fill=None, stroke=None, width=1.0, alpha=1.0, angle=0.0):
    ctx.save()
    ctx.translate(cx, cy)
    if angle:
        ctx.rotate(angle)
    ctx.scale(max(rx, 1e-4), max(ry, 1e-4))
    ctx.arc(0, 0, 1, 0, TAU)
    if fill is not None:
        if isinstance(fill, cairo.Pattern):
            ctx.set_source(fill)
        else:
            ctx.set_source_rgba(*rgba(fill, alpha))
        if stroke is not None:
            ctx.fill_preserve()
        else:
            ctx.fill()
    if stroke is not None:
        ctx.set_source_rgba(*rgba(stroke, alpha))
        ctx.set_line_width(width)
        ctx.stroke()
    ctx.restore()


def dab(ctx, x, y, rx, ry, angle, color, alpha=1.0):
    ellipse(ctx, x, y, rx, ry, fill=color, alpha=alpha, angle=angle)


def glow(ctx, cx, cy, rx, ry, color, alpha=0.5, inner=0.0):
    """Soft radial glow drawn directly (scale-safe)."""
    ctx.save()
    ctx.translate(cx, cy)
    ctx.scale(max(rx, 0.01), max(ry, 0.01))
    pat = cairo.RadialGradient(0, 0, 0, 0, 0, 1)
    r, g, b, _ = rgba(color)
    pat.add_color_stop_rgba(inner, r, g, b, alpha)
    pat.add_color_stop_rgba(min(1.0, inner + 0.35), r, g, b, alpha * 0.55)
    pat.add_color_stop_rgba(1, r, g, b, 0)
    ctx.set_source(pat)
    ctx.arc(0, 0, 1, 0, TAU)
    ctx.fill()
    ctx.restore()


def stroke(ctx, pts, color, width=2.0, alpha=1.0, smooth=True, tension=1.0, dash=None):
    ctx.save()
    if dash:
        ctx.set_dash(dash)
    if smooth:
        smooth_path(ctx, pts, closed=False, tension=tension)
    else:
        ctx.move_to(*pts[0])
        for p in pts[1:]:
            ctx.line_to(*p)
    ctx.set_source_rgba(*rgba(color, alpha))
    ctx.set_line_width(width)
    ctx.stroke()
    ctx.restore()


def blade(ctx, rng, x, y, length, angle, color, width=2.0, alpha=0.85, curl=0.25):
    dx = math.sin(angle) * length
    dy = -math.cos(angle) * length
    mx = x + dx * 0.5 + rng.uniform(-length * curl, length * curl)
    my = y + dy * 0.5
    stroke(ctx, [(x, y), (mx, my), (x + dx, y + dy)], color, width, alpha, tension=1.1)


# ---------------- finished image helpers ----------------

def finish(im, rng, grain=0.10, vignette=0.26, vignette_color=(12, 28, 30), grade=None):
    """Add subtle painted grain, soft vignette and optional colour grade."""
    im = im.convert("RGBA")
    if grade:
        # grade = (tint_hex, strength) blended softly
        tint, strength = grade
        tint_layer = Image.new("RGBA", im.size, with_alpha(tint, 1.0)[:3] + (255,))
        im = Image.blend(im, Image.alpha_composite(im, _alpha_image(tint_layer, int(255 * strength))), 0.55)
    w, h = im.size
    # grain: low-amplitude monochrome noise blended in overlay
    noise = Image.effect_noise((max(2, w // 2), max(2, h // 2)), 42).resize((w, h), Image.Resampling.BILINEAR).convert("L")
    noise_rgb = Image.merge("RGB", (noise, noise, noise)).convert("RGBA")
    base_rgb = im.convert("RGB")
    over = ImageChops.overlay(base_rgb, noise_rgb.convert("RGB")).convert("RGBA")
    im = Image.blend(im, over, grain)
    # vignette
    if vignette > 0:
        mask = Image.radial_gradient("L").resize((w, h))
        mask = mask.point(lambda v: int((v / 255.0) ** 1.7 * 255 * vignette))
        dark = Image.new("RGBA", (w, h), tuple(vignette_color) + (255,))
        dark.putalpha(mask)
        im = Image.alpha_composite(im, dark)
    return im.convert("RGB")


def _alpha_image(im, alpha):
    r, g, b, _ = im.split()
    return Image.merge("RGBA", (r, g, b, Image.new("L", im.size, alpha)))


def save_webp(im, path, quality=82):
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    im.save(path, "WEBP", quality=quality, method=6)
    return path


def fit_placeholder():
    """Silence unused import warnings for random in some editors."""
    return random
