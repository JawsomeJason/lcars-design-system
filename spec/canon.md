# Canon

What LCARS measures on screen in The Next Generation, Deep Space Nine and Voyager, and how far the
other eras' themes sit from their own frames. `anatomy.md` gives the system's reference layout,
and this file gives the canon it is measured against. The gap audit (`npm run audit`) compares the two.

Every number comes from `research/canon/measure.py`, `palette.py`, `drift.py` and
`research/type/fit.py`, run on frames listed in `research/canon/frames.json`. The frames are
Paramount's and stay out of git. `node research/fetch.mjs` downloads them into `reference/`. Each
elbow fit was checked against an overlay. The `qa` field in `research/canon/elbows.json` records
the verdict, and no rejected fit reaches a ratio.

## Sources

| Series | Frames                                                     | Quality                                |
| ------ | ---------------------------------------------------------- | -------------------------------------- |
| TNG    | Descent II (remastered), Conspiracy (remastered), a personnel file | Blu-ray remasters; best of the set |
| DS9    | The Maquis I, Paradise Lost, The Nagus                     | DVD captures off set monitors: blur, shear |
| VOY    | Master Replicas MSD panel, Riddles, Equinox II             | The MSD replica is flat production art |

DS9 was never remastered, so its frames are standard definition and photographed off monitors. Its
numbers have the lowest confidence of the three.

## Elbows

The table gives ratios of the elbow's parts. `arm` is the horizontal member's thickness, `sidebar`
is the vertical member's width, `r_out` is the outer radius, and `r_in` is the inner fillet's
radius. Each range runs from the minimum to the maximum over the accepted fits, with the count in
parentheses.

| Ratio         | TNG             | DS9           | VOY              | `anatomy.md` |
| ------------- | --------------- | ------------- | ---------------- | ------------ |
| sidebar / arm | 8.1–15.0 (4)    | 1.7–3.4 (2)   | 2.0–3.4 (3)      | 3.13         |
| r_out / arm   | 4.6–6.6 (3)     | 0.6 (1)       | 1.3–2.5 (3)      | 1            |
| r_in / arm    | 3.5–5.8 (2)     | none accepted | 0.5–2.6 (3)      | 0.33         |
| r_out / sidebar | 0.39–0.79 (3) | 0.36 (1)      | 0.17–0.80 (5)    | 0.32         |

The ratios show four patterns.

- **TNG and VOY have different geometries.** TNG pairs a thin arm with a wide sidebar (8 to 15
  arms) and large radii. VOY's arm is about three times thicker for the same sidebar, so its ratios
  sit near the reference layout's.
- **The outer radius scales with the sidebar.** Across both series it stays between 0.2 and 0.8
  sidebars but ranges from 1.3 to 6.6 arms.
- **The inner fillet is large in TNG and small in VOY.** It measures 3.5 to 5.8 arms in TNG and
  0.5 to 2.6 arms in VOY.
- **The reference layout is VOY-shaped.** Its sidebar ratio sits inside VOY's range. Both radii sit
  below the TNG and VOY ranges. Its outer radius sits above the single DS9 measurement.

## Gaps and bars

The black gap between blocks measures 2 to 3 px in the TNG frames, which are about 1,000 px wide,
and 5 to 7 px in the VOY panel, which is 1,920 px wide. In both, the gap is about 0.3 percent of
the screen width, or 0.2 to 0.35 arms. The reference layout's gap is 3u against a 36u arm, or 0.08
arms, so it is thinner than canon.

Bars keep their thickness and stretch their length. The VOY panel's bottom bar runs as segments of
175, 619 and 160 px at one thickness. TNG sidebars stack blocks of 65 to 171 px at one width.

## Color

Captures read darker and less saturated than the panels, so hue is reliable and lightness is not.
The samples are in `research/canon/palette-samples.json`. Measured in OKLCh, each theme compares
with the sampled hues as follows.

- **TNG.** Frame, block, stub, text and alert sit within 10 degrees of canon. Accent and meter-on
  were `#8899ff`, thelcars' periwinkle, 27 degrees from the nearest canon hue. Since 0.8.0 they are
  that hue, the violet `#9571c6` sampled from the remastered frames. Focus `#ffff99` sits 34
  degrees from the nearest canon hue and is unchanged.
- **VOY.** All structural roles sit within 12 degrees. Focus and data, pale yellow-greens, sit 30
  to 45 degrees from the nearest sampled tan.
- **DS9.** Starfleet screens sample as tans, slate blues and a khaki green (`#865c37`, `#55566e`,
  `#b9c981`). The `ds9` theme, built by `research/canon/ds9.mjs`, takes each role's hue from these
  samples. Its confidence is lower than TNG's and VOY's for three reasons. The frames are DVD
  captures shot off set monitors. The hues come from three episodes. Lightness and chroma are
  matched to the TNG roles, because the captures read darker and greyer than the panels. Alert,
  focus and the inks are TNG stand-ins.

Alert text must reach 4.5:1 on black. The canon reds stay as fills (`alert`), and each theme whose
red falls short sets a lighter `alert-text` of the same OKLab hue: VOY `#b55d49` for `#873421`, FC
`#cd474f` for `#930021` and NEM `#de3528` for `#bf0000`, each at about 4.6:1.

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
covers more of it. The overlap therefore cannot rank the top faces. The spread among them is 0.05.
Two numbers do separate them. Antonio 400 matches canon's stroke weight at 0.99. Every face except
Six Caps needs negative tracking, because canon sets its caps tighter than those faces' defaults.
Antonio needs about −0.11 em, and `type.md` sets −0.04 to −0.06 em.

Antonio stays the display face. It matches the weight, it is a variable font from 100 to 700, and
it is already in use. Its tracking moves to about −0.1 em for text cut into a bar.

## Other eras

The `pic`, `fc`, `nem` and `ld` themes stay in the package, outside the canon scope of TNG, DS9 and
VOY. The table measures each one against its own frames.

| Theme | Frames                                        | Color                                                                                         | Geometry                                   | Type                                  |
| ----- | --------------------------------------------- | --------------------------------------------------------------------------------------------- | ------------------------------------------ | ------------------------------------- |
| `pic` | 1 from season 1, 3 from season 3              | Matches season 1 within 12 degrees. Season 3 is teal and cyan (`#3ba0a4`, `#74d4d3`), which no role covers | Thin line elbows, sidebar ≈ arm (0.78)     | A wider, lighter face: Antonio overlaps 0.21 and needs +0.05 em |
| `fc`  | Holosuite display, ops and helm consoles      | Accent `#99ccdd` and data `#44ffee` have no hue within 46 degrees in these frames             | Not measured: no flat elbow in the set     | Not measured                          |
| `nem` | Shield failure, red alert, tactical console   | Every role within 10 degrees                                                                  | r_out 0.67 and r_in 0.20 sidebars, VOY-like | Not measured: the title is cut by the frame |
| `ld`  | Four planetary and alert displays             | Every role within 7 degrees of the orange screens; the teal, green and purple screens have no role | Outline brackets, sidebar 1.4 arms, r_out 3.1 arms | League Gothic overlaps best (0.65); Antonio 600 overlaps 0.58 at −0.05 em |

The FC frames are mostly set photographs with small screens in them, so the `fc` color check has
the least weight. The theme file cites Blu-ray frames that this set does not include. Round 2 looked
for Blu-ray captures to re-measure `fc`. Memory Alpha has none of its LCARS screens, and TrekCore
refuses scripted requests, so `fc` is unchanged until someone adds Blu-ray frames to
`research/canon/frames.json`.
