"""Score free condensed faces against canon LCARS display text (Swiss 911 Ultra Compressed on screen).

For each canon sample (samples.json: a frame, a crop around one line of all-caps text, the text) and
each candidate face (fonts.json), the script renders the same text and reports:

  tracking  the letter-spacing, in em, that makes the face's line as wide as canon at the same cap
            height. Near zero means the face is as condensed as canon out of the box.
  iou       overlap of the glyph masks once the rendered line is fitted to canon's box. Letterform
            similarity, independent of width.
  weight    ink coverage of the face's line over canon's. 1.0 is the same stroke weight.

Frames and fonts are not in the repo: run research/fetch.mjs first. Usage: python3 -I fit.py
"""

import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
REF = HERE.parents[1] / "reference"
SIZE = 400
CANON = {"TNG", "DS9", "VOY"}


def ink_box(mask):
    ys, xs = np.nonzero(mask)
    return mask[ys.min() : ys.max() + 1, xs.min() : xs.max() + 1]


def canon_mask(spec):
    img = Image.open(REF / "frames" / spec["frame"]).convert("L")
    x, y, w, h = spec["crop"]
    a = np.asarray(img.crop((x, y, x + w, y + h)), dtype=float)
    # Otsu threshold: text is the bright class.
    hist = np.bincount(a.astype(int).ravel(), minlength=256)
    best, t_best = 0, 128
    for t in range(1, 255):
        w0, w1 = hist[:t].sum(), hist[t:].sum()
        if w0 and w1:
            m0 = (hist[:t] * np.arange(t)).sum() / w0
            m1 = (hist[t:] * np.arange(t, 256)).sum() / w1
            if w0 * w1 * (m0 - m1) ** 2 > best:
                best, t_best = w0 * w1 * (m0 - m1) ** 2, t
    return ink_box(a > t_best)


AXIS_TAGS = {"Weight": "wght", "Width": "wdth"}


def load_font(spec, axes):
    font = ImageFont.truetype(str(REF / "fonts" / spec["file"]), SIZE)
    if axes:
        # PIL names axes ("Weight"); fonts.json keys them by tag ("wght").
        font.set_variation_by_axes(
            [axes.get(AXIS_TAGS.get(ax["name"].decode(), ""), ax["default"]) for ax in font.get_variation_axes()]
        )
    return font


def render(font, text, tracking_px=0):
    width = int(SIZE * len(text) * 1.2) + 100
    im = Image.new("L", (width, SIZE * 2), 0)
    d = ImageDraw.Draw(im)
    x = 20
    for ch in text:
        d.text((x, SIZE // 2), ch, font=font, fill=255)
        x += font.getlength(ch) + tracking_px
    return ink_box(np.asarray(im) > 127)


def score(font, sample, canon):
    text = sample["text"]
    plain = render(font, text)
    cap = plain.shape[0]
    # Width canon would have at this cap height; solve for the tracking that reaches it.
    target = canon.shape[1] * cap / canon.shape[0]
    gaps = len(text) - 1
    tracking_px = (target - plain.shape[1]) / gaps
    fitted = render(font, text, tracking_px)
    resized = np.asarray(
        Image.fromarray(fitted.astype(np.uint8) * 255).resize(canon.shape[::-1], Image.BILINEAR)
    ) > 127
    iou = (resized & canon).sum() / (resized | canon).sum()
    return {
        "tracking": round(tracking_px / SIZE, 3),
        "iou": round(float(iou), 3),
        "weight": round(float(resized.mean() / canon.mean()), 2),
    }


def main():
    samples = json.loads((HERE / "samples.json").read_text())
    fonts = json.loads((HERE / "fonts.json").read_text())
    canons = {s["id"]: canon_mask(s) for s in samples}
    rows = []
    for f in fonts:
        # A variable face runs at every weight it lists; a static face once.
        for w in f.get("weights", [None]):
            font = load_font(f, {"wght": w} if w else {})
            per = {s["id"]: score(font, s, canons[s["id"]]) for s in samples}
            # The mean ranks faces for canon scope only; other eras stay in the per-sample scores.
            scoped = [per[s["id"]] for s in samples if s["series"] in CANON]
            mean = {k: round(float(np.mean([p[k] for p in scoped])), 3) for k in ("tracking", "iou", "weight")}
            rows.append({"font": f["name"] + (f" {w}" if w else ""), "mean": mean, "samples": per})
    rows.sort(key=lambda r: -r["mean"]["iou"])
    (HERE / "results.json").write_text(json.dumps(rows, indent=2) + "\n")
    print(f"{'face':28} {'iou':>6} {'tracking em':>12} {'weight':>7}")
    for r in rows:
        m = r["mean"]
        print(f"{r['font']:28} {m['iou']:6.3f} {m['tracking']:12.3f} {m['weight']:7.2f}")


if __name__ == "__main__":
    main()
