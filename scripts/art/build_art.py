#!/usr/bin/env python3
"""Builds all original painted raster art for The Resting World into public/art/.

Usage:  python3 scripts/art/build_art.py [out_dir]

Outputs:
  public/art/island-{first-light,soft-morning,golden-hour,blue-hour}.webp   1600x974
  public/art/place-{fern,pond,lantern,meadow,brook,fireflies,moonwell}.webp 1380x660
  public/art/keepsake-{chimes,sky-garden,aurora,star-bridge}.webp           transparent overlays

Everything is painted procedurally from scratch by these scripts. No reference
image pixels are used. Requires Python 3 with pycairo and Pillow (WebP enabled).
"""
from __future__ import annotations

import sys
import time
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))


def main():
    out = Path(sys.argv[1]) if len(sys.argv) > 1 else HERE.parents[1] / "public" / "art"
    out.mkdir(parents=True, exist_ok=True)
    import places
    from island import build as build_islands

    t0 = time.time()
    for season, path in build_islands(str(out), quality=82).items():
        print(f"island  {season:12s} -> {path} ({path.stat().st_size // 1024} KB)")
    for key, path in places.build(str(out), quality=80).items():
        print(f"art     {key:12s} -> {path} ({path.stat().st_size // 1024} KB)")
    print(f"done in {time.time() - t0:.1f}s -> {out}")


if __name__ == "__main__":
    main()
