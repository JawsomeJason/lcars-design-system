"""Sample the lit colors of LCARS frames per series.

For each frame in palette.json, take the pixels inside its crop that are lit (brightest channel above
100) and saturated enough to be paint rather than white text, cluster them with k-means in sRGB,
and report each cluster's center and share. Frames are not in the repo: run fetch.mjs first.

Usage: python3 -I palette.py
"""

import json
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
FRAMES = HERE.parents[1] / "reference" / "frames"


def kmeans(px, k, rounds=25, seed=7):
    rng = np.random.default_rng(seed)
    centers = px[rng.choice(len(px), k, replace=False)]
    for _ in range(rounds):
        label = ((px[:, None] - centers[None]) ** 2).sum(2).argmin(1)
        centers = np.array([px[label == i].mean(0) if (label == i).any() else centers[i] for i in range(k)])
    return centers, np.bincount(label, minlength=k) / len(px)


def main():
    specs = json.loads((HERE / "palette.json").read_text())
    out = []
    for spec in specs:
        img = np.asarray(Image.open(FRAMES / spec["frame"]).convert("RGB")).astype(float)
        x, y, w, h = spec.get("crop", [0, 0, img.shape[1], img.shape[0]])
        px = img[y : y + h, x : x + w].reshape(-1, 3)
        hi, lo = px.max(1), px.min(1)
        px = px[(hi > 100) & ((hi - lo) / np.maximum(hi, 1) > 0.18)]
        centers, share = kmeans(px, spec.get("k", 6))
        order = share.argsort()[::-1]
        colors = [
            {"hex": "#%02x%02x%02x" % tuple(int(round(c)) for c in centers[i]), "share": round(float(share[i]), 3)}
            for i in order
            if share[i] >= 0.03
        ]
        out.append({"id": spec["id"], "series": spec["series"], "frame": spec["frame"], "colors": colors})
        print(f"{spec['series']:4} {spec['id']:24}", " ".join(f"{c['hex']}({c['share']:.2f})" for c in colors))
    (HERE / "palette-samples.json").write_text(json.dumps(out, indent=2) + "\n")


if __name__ == "__main__":
    main()
