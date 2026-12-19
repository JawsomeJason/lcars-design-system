"""Score the elbow screenshots from run.mjs against the exact geometry.

For each engine, geometry and construction: build the reference elbow mask at 8x supersampling from
the same numbers as index.html, then report

  iou        overlap of the painted color with the reference shape (1.0 is exact)
  cutout     share of the reference's empty area that shows the stripes behind it, not a painted
             patch (1.0 means the inside of the elbow is really transparent)

Usage: python3 -I analyze.py
"""

import json
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
SHOTS = HERE.parents[2] / "reference" / "experiments" / "elbow"
GEO = {"tng": (28, 234, 176, 98), "voy": (58, 198, 80, 30)}
W, H, SS = 400, 300, 8
COLOR = np.array([0xFF, 0x99, 0x66])


def reference(arm, side, r_out, r_in):
    y, x = (np.mgrid[0 : H * SS, 0 : W * SS] + 0.5) / SS
    shape = (y < arm) | (x < side)
    shape &= ~((x < r_out) & (y < r_out) & ((x - r_out) ** 2 + (y - r_out) ** 2 > r_out**2))
    fx, fy = side + r_in, arm + r_in
    shape |= (x >= side) & (x < fx) & (y >= arm) & (y < fy) & ((x - fx) ** 2 + (y - fy) ** 2 > r_in**2)
    return shape.reshape(H, SS, W, SS).mean((1, 3)) > 0.5


def main():
    rows = []
    for geo, params in GEO.items():
        ref = reference(*params)
        for engine in ("chromium", "firefox", "webkit"):
            for v in "abcde":
                path = SHOTS / f"{engine}-{geo}-{v}.png"
                px = np.asarray(Image.open(path).convert("RGB")).astype(int)[:H, :W]
                painted = np.abs(px - COLOR).sum(2) < 60
                iou = (painted & ref).sum() / (painted | ref).sum()
                # Stripes are blue-dominant; a painted patch (black or color) is not.
                empty = ~ref
                stripes = (px[..., 2] > px[..., 0] + 20)[empty]
                rows.append({"engine": engine, "geometry": geo, "variant": v,
                             "iou": round(float(iou), 4), "cutout": round(float(stripes.mean()), 3)})
    (SHOTS / "scores.json").write_text(json.dumps(rows, indent=2))
    names = {"a": "pseudo cutout", "b": "inline SVG", "c": "clip-path shape()", "d": "backgrounds", "e": "corner-shape"}
    print(f"{'variant':20} " + " ".join(f"{e[:6]+'-'+g:>12}" for g in GEO for e in ("chromium", "firefox", "webkit")))
    for v in "abcde":
        cells = []
        for g in GEO:
            for e in ("chromium", "firefox", "webkit"):
                r = next(r for r in rows if r["engine"] == e and r["geometry"] == g and r["variant"] == v)
                cells.append(f"{r['iou']:.3f}/{r['cutout']:.2f}")
        print(f"{names[v]:20} " + " ".join(f"{c:>12}" for c in cells))


if __name__ == "__main__":
    main()
