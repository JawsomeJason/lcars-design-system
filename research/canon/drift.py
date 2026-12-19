"""Compare each theme's colors with the colors sampled from its own era's frames.

For every theme (tng, voy, pic, fc, nem, ld) and every structural role, find the nearest cluster in
palette-samples.json among that era's frames, in OKLab, and report:

  hue     hue difference in degrees (OKLCh). Captures are dim and graded, so hue is the reliable signal.
  dL      lightness difference, theme minus canon. Positive is normal: captures read darker than panels.
  dE      OKLab distance x 100 on chroma and hue only (lightness left out, for the same reason).

A role whose nearest canon hue is over 25 degrees away drifts. Canon clusters with no role within
25 degrees are listed as missing. Run palette.py first. Usage: python3 -I drift.py
"""

import json
import math
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
ROLES = ["frame", "block", "accent", "stub", "text", "meter-on", "meter-off", "alert", "focus", "data"]
ERA = {"tng": "TNG", "voy": "VOY", "pic": "PIC", "fc": "FC", "nem": "NEM", "ld": "LD"}
DRIFT = 25


def oklab(hex_):
    rgb = [int(hex_[i : i + 2], 16) / 255 for i in (1, 3, 5)]
    r, g, b = [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in rgb]
    l = (0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b) ** (1 / 3)
    m = (0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b) ** (1 / 3)
    s = (0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b) ** (1 / 3)
    return (
        0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
        1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
        0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s,
    )


def hue(lab):
    return math.degrees(math.atan2(lab[2], lab[1])) % 360


def hue_gap(a, b):
    d = abs(hue(a) - hue(b)) % 360
    return min(d, 360 - d)


def main():
    tokens = json.loads((ROOT / "dist" / "tokens.json").read_text())
    samples = json.loads((HERE / "palette-samples.json").read_text())
    out = {}
    for theme, era in ERA.items():
        canon = [c["hex"] for s in samples if s["series"] == era for c in s["colors"]]
        if not canon:
            continue
        roles = tokens["themes"][theme]["modes"]["dark"]
        rows, near = [], set()
        for role in ROLES:
            t = oklab(roles[role])
            best = min(canon, key=lambda c: hue_gap(t, oklab(c)) + 100 * abs(math.hypot(*t[1:]) - math.hypot(*oklab(c)[1:])))
            c = oklab(best)
            gap = hue_gap(t, c)
            near |= {x for x in canon if hue_gap(t, oklab(x)) <= DRIFT}
            rows.append({
                "role": role, "theme": roles[role], "canon": best, "hue": round(gap),
                "dL": round(100 * (t[0] - c[0])), "dE": round(100 * math.hypot(t[1] - c[1], t[2] - c[2])),
                "drift": gap > DRIFT and math.hypot(*t[1:]) >= 0.03,
            })
        missing = sorted({c for c in canon if c not in near and math.hypot(*oklab(c)[1:]) > 0.05})
        out[theme] = {"roles": rows, "missing": missing,
                      "frames": sorted({s["id"] for s in samples if s["series"] == era})}
        drifts = [r for r in rows if r["drift"]]
        print(f"== {theme} ({len(drifts)} of {len(rows)} roles drift; missing canon hues: {' '.join(missing) or 'none'})")
        for r in rows:
            print(f"   {r['role']:9} {r['theme']} -> {r['canon']}  hue {r['hue']:3}  dL {r['dL']:+3}  dE {r['dE']:3}{'  DRIFT' if r['drift'] else ''}")
    (HERE / "drift.json").write_text(json.dumps(out, indent=2) + "\n")


if __name__ == "__main__":
    main()
