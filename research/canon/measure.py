"""Measure LCARS elbows and bars in reference frames.

Each elbow in elbows.json names a frame, a crop, a seed pixel inside the elbow, and the corner the
elbow turns (tl, tr, bl, br). The crop is flipped so every elbow turns top left, then:

  arm      thickness of the horizontal member, median of column runs at the crop's far right
  sidebar  width of the vertical member, median of row runs at the crop's bottom
  r_out    radius of a circle fitted to the outer corner's boundary
  r_in     radius of a circle fitted to the inner fillet's boundary
  color    median sRGB of the elbow's pixels

Bars in bars.json give a scan line across a run of shapes; the tool reports each shape's length and
each gap, so gap and bar sizes come out in the same pixels as the elbow beside them.

Frames are not in the repo: run fetch.mjs first. Usage: python3 -I measure.py [--debug]
"""

import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
FRAMES = HERE.parents[1] / "reference" / "frames"
DEBUG = HERE.parents[1] / "reference" / "debug"


def load(name):
    return np.asarray(Image.open(FRAMES / name).convert("RGB")).astype(np.int16)


def flood(mask, seed):
    """The connected region of mask that holds seed (4-connected)."""
    h, w = mask.shape
    out = np.zeros_like(mask)
    stack = [seed]
    while stack:
        y, x = stack.pop()
        if 0 <= y < h and 0 <= x < w and mask[y, x] and not out[y, x]:
            out[y, x] = True
            stack += [(y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)]
    return out


def fit_circle(points):
    """Algebraic (Kasa) least-squares circle: returns cx, cy, r."""
    p = np.asarray(points, dtype=float)
    if len(p) < 4:
        return None
    a = np.c_[2 * p[:, 0], 2 * p[:, 1], np.ones(len(p))]
    b = (p ** 2).sum(1)
    cx, cy, c = np.linalg.lstsq(a, b, rcond=None)[0]
    return cx, cy, float(np.sqrt(c + cx * cx + cy * cy))


def region(spec):
    img = load(spec["frame"])
    x, y, w, h = spec["crop"]
    crop = img[y : y + h, x : x + w]
    sx, sy = spec["seed"][0] - x, spec["seed"][1] - y
    turn = spec["turn"]
    if turn[0] == "b":
        crop, sy = crop[::-1], h - 1 - sy
    if turn[1] == "r":
        crop, sx = crop[:, ::-1], w - 1 - sx
    seed_color = np.median(crop[max(sy - 2, 0) : sy + 3, max(sx - 2, 0) : sx + 3].reshape(-1, 3), 0)
    dist = np.abs(crop - seed_color).sum(2)
    mask = flood(dist < spec.get("tolerance", 90), (sy, sx))
    return crop, mask


def edges(mask):
    """Per row: first and last lit column. Per column: first and last lit row. -1 where unlit."""
    h, w = mask.shape
    lit_r, lit_c = mask.any(1), mask.any(0)
    left = np.where(lit_r, mask.argmax(1), -1)
    right = np.where(lit_r, w - 1 - mask[:, ::-1].argmax(1), -1)
    top = np.where(lit_c, mask.argmax(0), -1)
    bottom = np.where(lit_c, h - 1 - mask[::-1].argmax(0), -1)
    return left, right, top, bottom


def curve_points(index, edge, straight, tol=1.5):
    """Points of edge that leave the straight line fitted over the indices in straight."""
    ok = edge >= 0
    s = straight & ok
    if s.sum() < 3:
        return []
    k, m = np.polyfit(index[s], edge[s], 1)
    off = ok & (np.abs(edge - (k * index + m)) > tol)
    # Keep only the run that starts nearest the corner (low indices): later strays are text or blur.
    hits = np.nonzero(off)[0]
    if not len(hits):
        return []
    run = [hits[0]]
    for i in hits[1:]:
        if i - run[-1] > 2:
            break
        run.append(i)
    run = np.array(run)
    return list(zip(index[run], edge[run]))


def robust_circle(points):
    """Kasa fit, then refit without points more than 1.5 px off the circle."""
    f = fit_circle(points)
    if not f:
        return None
    p = np.asarray(points, dtype=float)
    resid = np.abs(np.hypot(p[:, 0] - f[0], p[:, 1] - f[1]) - f[2])
    keep = p[resid < 1.5]
    return fit_circle(keep) if len(keep) >= 4 else f


def measure_elbow(spec):
    crop, mask = region(spec)
    ys, xs = np.nonzero(mask)
    y0, x0, y1, x1 = ys.min(), xs.min(), ys.max(), xs.max()
    left, right, top, bottom = edges(mask)
    rows, cols = np.arange(mask.shape[0]), np.arange(mask.shape[1])
    # Extents, not run lengths, so a label cut into a block does not shorten it.
    far_c = (cols > x1 - max(3, (x1 - x0) // 8)) & (cols <= x1) & (top >= 0)
    arm = float(np.median(bottom[far_c] - top[far_c] + 1))
    far_r = (rows > y1 - max(3, (y1 - y0) // 8)) & (rows <= y1) & (left >= 0)
    sidebar = float(np.median(right[far_r] - left[far_r] + 1))

    # Each corner is where an edge leaves the straight line it follows far from the corner.
    leg_rows = rows > y1 - (y1 - y0) // 3
    arm_cols = cols > x1 - (x1 - x0) // 3
    outer = [(x, y) for y, x in curve_points(rows, left, leg_rows)]
    outer += curve_points(cols, top, arm_cols)
    near_r = rows > y0 + arm
    inner_rows = [(x, y) for y, x in curve_points(rows, np.where(near_r, right, -1), leg_rows)]
    near_c = cols > x0 + sidebar
    inner_cols = curve_points(cols, np.where(near_c, bottom, -1), arm_cols)
    inner = [(x, y) for x, y in inner_rows if x > x0 + sidebar - 2] + [
        (x, y) for x, y in inner_cols if y > y0 + arm - 2
    ]

    fo, fi = robust_circle(outer), robust_circle(inner)
    color = np.median(crop[mask].reshape(-1, 3), 0).astype(int)
    result = {
        "id": spec["id"],
        "arm": arm,
        "sidebar": sidebar,
        "r_out": round(fo[2], 1) if fo else None,
        "r_in": round(fi[2], 1) if fi else None,
        "color": "#%02x%02x%02x" % tuple(color),
    }
    if "--debug" in sys.argv:
        DEBUG.mkdir(exist_ok=True)
        im = Image.fromarray(np.where(mask[..., None], crop, crop // 3).astype(np.uint8))
        d = ImageDraw.Draw(im)
        for f, col in ((fo, (255, 0, 0)), (fi, (0, 255, 0))):
            if f:
                d.ellipse([f[0] - f[2], f[1] - f[2], f[0] + f[2], f[1] + f[2]], outline=col)
        im.resize((im.width * 3, im.height * 3), Image.NEAREST).save(DEBUG / f"{spec['id']}.png")
    return result


def measure_bar(spec):
    img = load(spec["frame"])
    (ax, ay), (bx, by) = spec["from"], spec["to"]
    n = int(max(abs(bx - ax), abs(by - ay))) + 1
    xs = np.linspace(ax, bx, n).round().astype(int)
    ys = np.linspace(ay, by, n).round().astype(int)
    lum = img[ys, xs].max(1)
    lit = lum > spec.get("threshold", 90)
    segments, gaps, n, state = [], [], 0, lit[0]
    for v in lit:
        if v == state:
            n += 1
        else:
            (segments if state else gaps).append(n)
            n, state = 1, v
    (segments if state else gaps).append(n)
    if not lit[0] and gaps:
        gaps = gaps[1:]
    if not lit[-1] and gaps:
        gaps = gaps[:-1]
    return {"id": spec["id"], "segments": segments, "gaps": gaps}


def main():
    elbows = json.loads((HERE / "elbows.json").read_text())
    bars = json.loads((HERE / "bars.json").read_text())
    out = {"elbows": [], "bars": []}
    for spec in elbows:
        m = measure_elbow(spec)
        # Values the overlay check rejected stay out of every ratio and summary.
        for key in spec["qa"]["reject"]:
            m[key] = None
        out["elbows"].append({**m, "series": spec["series"], "frame": spec["frame"], "qa": spec["qa"]})
    out["bars"] = [{**measure_bar(b), "series": b["series"], "frame": b["frame"]} for b in bars]

    def ratio(a, b):
        return round(a / b, 2) if a and b else None

    for e in out["elbows"]:
        e["ratios"] = {
            "sidebar/arm": ratio(e["sidebar"], e["arm"]),
            "r_out/arm": ratio(e["r_out"], e["arm"]),
            "r_in/arm": ratio(e["r_in"], e["arm"]),
            "r_out/sidebar": ratio(e["r_out"], e["sidebar"]),
            "r_in/sidebar": ratio(e["r_in"], e["sidebar"]),
        }
    summary = {}
    for series in sorted({e["series"] for e in out["elbows"]}):
        rows = [e["ratios"] for e in out["elbows"] if e["series"] == series]
        summary[series] = {
            k: [min(v), max(v), len(v)]
            for k in rows[0]
            if (v := [r[k] for r in rows if r[k] is not None])
        }
    out["summary"] = summary
    (HERE / "measurements.json").write_text(json.dumps(out, indent=2) + "\n")
    for series, ranges in summary.items():
        print(series, "  ".join(f"{k} {lo}-{hi} (n={n})" for k, (lo, hi, n) in ranges.items()))
    for b in out["bars"]:
        print(f"{b['series']:4} {b['id']:28} segments {b['segments']} gaps {b['gaps']}")


if __name__ == "__main__":
    main()
