# Canon

What LCARS measures on screen in The Next Generation, Deep Space Nine and Voyager, and how far the
other eras' themes sit from their own frames. `anatomy.md` gives the system's reference layout;
this file gives the canon it is measured against. The gap audit (`npm run audit`) compares the two.

Every number comes from `research/canon/measure.py`, `palette.py`, `drift.py` and
`research/type/fit.py`, run on frames listed in `research/canon/frames.json`. The frames are
Paramount's and stay out of git: `node research/fetch.mjs` downloads them into `reference/`. Each
elbow fit was checked against an overlay, and a rejected value never reaches a ratio
(`research/canon/elbows.json`, field `qa`).

## Sources

| Series | Frames                                                     | Quality                                |
| ------ | ---------------------------------------------------------- | -------------------------------------- |
| TNG    | Descent II (remastered), Conspiracy (remastered), a personnel file | Blu-ray remasters; best of the set |
| DS9    | The Maquis I, Paradise Lost, The Nagus                     | DVD captures off set monitors: blur, shear |
| VOY    | Master Replicas MSD panel, Riddles, Equinox II             | The MSD replica is flat production art |

DS9 was never remastered, so its frames are standard definition and photographed off monitors. Its
numbers have the lowest confidence of the three.

## Elbows

Ratios of the elbow's parts: `arm` is the horizontal member's thickness, `sidebar` the vertical
member's width, `r_out` the outer radius, `r_in` the inner fillet's radius. Ranges are min to max
over the accepted fits, with the count.

| Ratio         | TNG             | DS9           | VOY              | `anatomy.md` |
| ------------- | --------------- | ------------- | ---------------- | ------------ |
| sidebar / arm | 8.1–15.0 (4)    | 1.7–3.4 (2)   | 2.0–3.4 (3)      | 3.13         |
| r_out / arm   | 4.6–6.6 (3)     | 0.6 (1)       | 1.3–2.5 (3)      | 1            |
| r_in / arm    | 3.5–5.8 (2)     | none accepted | 0.5–2.6 (3)      | 0.33         |
| r_out / sidebar | 0.39–0.79 (3) | 0.36 (1)      | 0.17–0.80 (5)    | 0.32         |

What the numbers say:

- **TNG and VOY are two geometries, not one.** TNG pairs a thin arm with a wide sidebar (8 to 15
  arms) and large radii. VOY's arm is about three times thicker for the same sidebar, so its ratios
  sit near the reference layout's.
- **The outer radius follows the sidebar, not the arm.** Across both series it stays between 0.2
  and 0.8 sidebars, while it ranges from 1.3 to 6.6 arms.
- **The inner fillet is large in TNG and small in VOY**: 3.5 to 5.8 arms against 0.5 to 2.6.
- **The reference layout is VOY-shaped.** Its sidebar ratio sits inside VOY's range, and both radii
  sit below every series.

## Gaps and bars

The black gap between blocks measures 2 to 3 px in the TNG frames (about 1,000 px wide) and 5 to 7
px in the VOY panel (1,920 px wide): about 0.3 percent of the screen width in both, or 0.2 to 0.35
arms. The reference layout's gap is 3u against a 36u arm, 0.08 arms: thinner than canon.

Bars keep their thickness and stretch their length. The VOY panel's bottom bar runs as segments of
175, 619 and 160 px at one thickness; TNG sidebars stack blocks of 65 to 171 px at one width.

## Color

Captures read darker and less saturated than the panels, so hue is the reliable signal and lightness
is not (`research/canon/palette-samples.json`). Against the sampled hues, measured in OKLCh:

- **TNG**: frame, block, stub, text and alert sit within 10 degrees of canon. Accent `#8899ff`
  (thelcars' periwinkle) sits 27 degrees from the nearest canon hue, a violet near `#9571c6`. The
  sampled frames show violet and lilac, not periwinkle blue.
- **VOY**: all structural roles sit within 12 degrees. Focus and data, pale yellow-greens, sit 30
  to 45 degrees from the nearest sampled tan.
- **DS9**: Starfleet screens sample as tans, slate blues and a khaki green (`#865c37`, `#55566e`,
  `#b9c981`). The system has no DS9 theme yet; round 2 adds one from these hues, with lightness
  matched to TNG.

## Type

The canon face is Swiss 911 Ultra Compressed, which is commercial. `research/type/fit.py` renders
free condensed faces at canon's cap height and compares them with four canon title lines.

| Face                | Shape overlap | Tracking to match canon | Stroke weight vs canon |
| ------------------- | ------------- | ----------------------- | ---------------------- |
| Antonio 400         | 0.42          | −0.11 em                | 0.99                   |
| Antonio 700         | 0.47          | −0.13 em                | 1.23                   |
| League Gothic       | 0.47          | −0.08 em                | 1.21                   |
| Oswald 700          | 0.51          | −0.23 em                | 1.40                   |
| Six Caps            | 0.27          | +0.09 em                | 0.62                   |

Shape overlap rises with stroke weight because the canon text blooms on screen, so a heavier face
covers more of it. The overlap therefore cannot rank the top faces; the spread among them is 0.05.
Two numbers do separate them. Antonio 400 matches canon's stroke weight (0.99), and every face needs
negative tracking: canon sets its caps tighter than any free face's default. Antonio needs about
−0.11 em, where `type.md` sets −0.04 to −0.06 em.

Antonio stays the display face: it matches the weight, it is variable from 100 to 700, and it is
already in use. Its tracking moves to about −0.1 em for text cut into a bar.

## Other eras

The `pic`, `fc`, `nem` and `ld` themes stay in the package, outside the canon scope of TNG, DS9 and
VOY. Measured against their own frames:

| Theme | Frames                                        | Color                                                                                         | Geometry                                   | Type                                  |
| ----- | --------------------------------------------- | --------------------------------------------------------------------------------------------- | ------------------------------------------ | ------------------------------------- |
| `pic` | 1 from season 1, 3 from season 3              | Matches season 1 within 12 degrees. Season 3 is teal and cyan (`#3ba0a4`, `#74d4d3`), which no role covers | Thin line elbows, sidebar ≈ arm (0.78)     | A wider, lighter face: Antonio overlaps 0.21 and needs +0.05 em |
| `fc`  | Holosuite display, ops and helm consoles      | Accent `#99ccdd` and data `#44ffee` have no hue within 46 degrees in these frames             | Not measured: no flat elbow in the set     | Not measured                          |
| `nem` | Shield failure, red alert, tactical console   | Every role within 10 degrees                                                                  | r_out 0.67 and r_in 0.20 sidebars, VOY-like | Not measured: the title is cut by the frame |
| `ld`  | Four planetary and alert displays             | Every role within 7 degrees of the orange screens; the teal, green and purple screens have no role | Outline brackets, sidebar 1.4 arms, r_out 3.1 arms | League Gothic overlaps best (0.65); Antonio 600 overlaps 0.58 at −0.05 em |

The FC frames are mostly set photographs with small screens in them, so its color check has the
least weight. The theme file cites Blu-ray frames that this set does not include.
