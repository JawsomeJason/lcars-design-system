#!/usr/bin/env python3
"""Measures the alert colors in tokens/themes from four Memory Alpha captures, which it downloads
(they are show frames, so they are not in the repo). Needs Pillow and numpy:

    python3 research/alert/measure.py

Each row selects one color family inside one region of a frame and prints its median and upper
quartile. The upper quartile is the panel's lit color with the least film grade, and the theme takes
it snapped to doubled hex digits, as the VOY theme does for its other roles."""
import io, json, urllib.parse, urllib.request
import numpy as np
from PIL import Image

API = "https://memory-alpha.fandom.com/api.php?"
AGENT = {"User-Agent": "Mozilla/5.0"}
get = lambda url: urllib.request.urlopen(urllib.request.Request(url, headers=AGENT)).read()

VOY, NEM, TNG = "Vehicle status, condition red.jpg", "Red alert (sovereign class).jpg", "Galaxy alert status indicators.jpg"
red = lambda a: (a[:, 0] > 1.6 * a[:, 1]) & (a[:, 0] > 110)
dark_red = lambda a: (a[:, 0] > 2 * a[:, 1]) & (a[:, 0] > 90)
pale = lambda a: (a[:, 1] > 150) & (a[:, 1] > 1.2 * a[:, 2])
amber = lambda a: (a[:, 0] > 190) & (a[:, 1] > 130) & (a[:, 1] > 1.4 * a[:, 2])
# role, frame, region (left, top, right, bottom), color family, token
ROWS = [
    ("voy alert", VOY, (48, 40, 230, 300), red, "#bb5533"),
    ("voy alert-pale", VOY, (48, 20, 98, 300), pale, "#dddd99"),
    ("nem alert, ungraded", NEM, (160, 0, 360, 820), dark_red, "#bf0000, from the Blu-ray"),
    ("nem alert-pale", NEM, (160, 0, 360, 820), pale, "#99ee99"),
    ("tng yellow", TNG, (138, 0, 186, 540), amber, "#eebb55"),
]

def frame(title, cache={}):
    if title not in cache:
        query = urllib.parse.urlencode(dict(action="query", titles="File:" + title, prop="imageinfo", iiprop="url", format="json"))
        page = next(iter(json.loads(get(API + query))["query"]["pages"].values()))
        cache[title] = Image.open(io.BytesIO(get(page["imageinfo"][0]["url"] + "&format=original"))).convert("RGB")
    return cache[title]

hexes = lambda c: "#%02x%02x%02x" % tuple(int(round(v)) for v in c)
for role, title, box, family, token in ROWS:
    pixels = np.asarray(frame(title).crop(box)).reshape(-1, 3).astype(float)
    pixels = pixels[family(pixels)]
    print(f"{role:22} {len(pixels):6} px  median {hexes(np.median(pixels, 0))}  upper quartile {hexes(np.percentile(pixels, 75, axis=0))}  token {token}")
