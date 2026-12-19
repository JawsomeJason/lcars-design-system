# Round 1: findings, recommendations and backlog

Goal: an expert-grade, publishable LCARS package, canon to The Next Generation, Deep Space Nine and
Voyager. This round measured canon, audited the system against it, settled what experiments could
settle, and rebuilt one real screen on the system. The measured spec is in
[`spec/canon.md`](../../spec/canon.md).

## What this repo is halfway to

The token layer is solid: DTCG tokens, six themes by three modes, one build that generates every
output, a `--check` for stale outputs, and 31 tests. The CSS layer is not a package yet. It is the
docs site's stylesheet (`docs/lcars.css`): one era's geometry for every theme, a unit tied to the
viewport, one component spec (the pill), and no export meant for building apps.

So the repo is halfway to a tokens-first, CSS-first LCARS kit. Tokens and specs are there. A
component layer that apps can import, with each era's geometry and not only its colors, is not.

### What the other LCARS repos tried

| Repo                | Year | What it was                                                        | What happened                              |
| ------------------- | ---- | ------------------------------------------------------------------ | ------------------------------------------ |
| `pebbLCARS-47`      | 2015 | Pebble watch face                                                  | Not examined                               |
| `LCARS-SDK` (fork)  | 2016 | jQuery API, Antonio Bold, an elbow class per corner, Illustrator sizing files | Dropped; the JS API never came back |
| `ember-lcars`       | 2016 | Ember playground                                                   | Empty scaffold                             |
| `resume`            | 2017 | React and Storybook, Antonio, SCSS variables                       | Succeeded by thejase.com's LCARS resume    |
| `lcars-ui`          | 2025 | Described as CSS-first; its spec-kit branch built Shadow DOM web components | Stalled after one commit; bordered 12 px boxes, not canon |
| thejase.com resume  | 2026 | ADR 0015: `--u` pinned to 0.125rem, fixed type, one container-query breakpoint | The most advanced sizing model of all |
| `claude-hud-lcars` (fork) | 2026 | 7,600-line generator emitting one static HTML dashboard     | The proof target for this round            |
| `lcars-mainframe`   | 2026 | Obsidian theme built from `dist/tokens.json`, copies `roles.css` and `lcars.css` | Live consumer, pins `^0.7.0` |

What recurred: Antonio standing in for Swiss 911, colors by era, the elbow as the signature shape,
and a theme switch on a data attribute. What got dropped every time: a JavaScript component API
(jQuery, Ember, web components). No issues are open on this repo, one PR is merged, and the one
stale branch (`chore/rulesync-packs`) holds agent-rule plumbing, not design work.

## Gap audit

`npm run audit` (`scripts/audit.mjs`) reports, today:

- **10 roles no consumer reads**: `alert`, `emphasis-ink`, `ok`, `warning`, `added`, `removed`,
  and `accent-2` to `accent-5`. The shell and the docs use none of them.
- **13 role pairs equal in every theme and mode**, such as `data` = `value` = `added` and `stub` =
  `warning` = `accent-5`. Most are the semantic layer aliasing the structural one by design; none
  yet differs anywhere.
- **3 literal colors and 6 px lengths** in `docs/lcars.css`. The colors are `white` in two hover
  mixes and one table rule. Hover lightening is not canon: LCARS states are hard cuts.
- **1 spec-to-CSS drift**: `gap-fine` (1u) is in `anatomy.md` but not in the CSS.
- **Every elbow ratio sits outside TNG's canon range**, and both radii sit below VOY's.
- **5 components without a spec**: `.btn`, `.meter`, `.note`, `.chip`, `.strip`.

## Experiments and recommendations

### Elbow construction: paint it with backgrounds

`research/experiments/elbow/` draws one elbow five ways, in two canon geometries, over a striped
ground, in Chromium 161, Firefox 162 and WebKit 27.2, and scores each against the exact shape.

| Construction                          | Shape match (IoU) | Inside shows the ground | Needs                     |
| ------------------------------------- | ----------------- | ----------------------- | ------------------------- |
| Pseudo-element cutout (today)         | 0.998–0.999       | 3–13 %                  | A solid page color        |
| Inline SVG                            | 0.998–0.999       | 100 %                   | JavaScript or known sizes |
| `clip-path: shape()`                  | 0.998–0.999       | 100 %                   | Baseline 2026             |
| Backgrounds and `border-radius`       | 0.998–1.000       | 100 %                   | Nothing new               |
| `corner-shape: scoop` fillet          | 0.927 in Firefox  | 89 % in Firefox         | Chromium or WebKit        |

Recommendation: backgrounds. Two solid layers paint the arm and the leg, a radial layer paints the
fillet, and `border-radius` clips the outer corner. It matches the exact shape, the inside is truly
empty, it uses only Baseline widely available features, and unlike `clip-path` it clips neither the children nor
the focus ring. Use `shape()` only where the cutout must also pass pointer events through.
Today's cutout paints the page color, so an elbow over anything but flat black shows a black patch.

### Font: keep Antonio, tighten it

`research/type/fit.py` (results in `spec/canon.md`): Antonio 400 matches canon's stroke weight
(0.99) and needs −0.11 em to match canon's width; `type.md` sets −0.04 to −0.06 em. No free face
separates from the others on shape at this capture quality. Keep Antonio; move bar text to about
−0.1 em.

### Scaling: thickness from rem, length from the container, ratios from the era

`research/experiments/scale/run.mjs` on the docs guide:

| Viewport | `--u` | Arm | Sidebar | Sidebar / arm | Title |
| -------- | ----- | --- | ------- | ------------- | ----- |
| 360      | 1.00  | 26  | 30      | 1.2           | 30 px |
| 768      | 1.08  | 28  | 33      | 1.2           | 33 px |
| 1280     | 1.55  | 56  | 175     | 3.1           | 65 px |
| 1920     | 1.75  | 63  | 197     | 3.1           | 73 px |

The 48rem breakpoint doubles the arm and multiplies the sidebar by five. A mini panel measures a
37 px arm in a 280 px column and in a 900 px column: the unit follows the viewport, not the
container. Canon keeps bar thickness fixed and stretches lengths. Recommendation: adopt the resume's
ADR 0015 model (`--u: 0.125rem`, so user font size scales geometry), let lengths come from the
container (`fr`, flex, container queries), and let each era's theme set its own ratios (TNG's thin
arm and wide sidebar, VOY's thick arm).

### Packaging: CSS first, no web components

The consumers are an Obsidian theme (CSS only), a generated static HTML page, an Astro site and a
shell prompt. The components are presentational, which is the case the platform guidance says to
build as classes on native elements, not custom elements. Every earlier JS component API stalled.
Recommendation: ship the CSS as the package's component layer (`lcars-design-system/css`, in a
cascade layer), keep tokens in `dist/tokens.json` with a `.d.ts`, and add a custom element only
where behavior needs one.

## Proof: the HUD skill registry

`examples/hud/index.html` rebuilds claude-hud-lcars' Skill Registry view on `docs/roles.css` and
`docs/lcars.css`. It needed 12 page-local rules. `research/experiments/proof/run.mjs` checked it at
390, 1024 and 1440 px and ran axe in two themes.

What broke:

- **The end cap clips its label.** The date in the top bar's cap overruns the cap into the segment
  before it: caps are a fixed 1.5 bars wide.
- **A block cannot hold a label and a value.** The HUD's nav blocks read "Skills … 085"; the system
  aligns one label bottom right.
- **No readout, list row, text field or bottom elbow.** The stat strip, the registry rows, the
  "ask the computer" field and a closed frame were all page-local.
- **TNG draws with VOY's geometry**: a thick arm and a sidebar of 3.1 arms, against canon's 8 to 15.
- **The sidebar's labels vanish below 48rem** (9 on this screen). The docs work around it with a
  second copy of the nav.
- axe: one moderate `region` finding on the HUD (decorative blocks outside landmarks). The docs
  guide also has a serious `color-contrast` finding: VOY's alert text `#873421` on black is 2.54:1.

## Ranked backlog

Ranked by canon impact per unit of work, then by what a published package needs.

1. **Era geometry.** Move arm, sidebar, radii and gap ratios into the themes; default TNG to its
   measured thin arm. Fixes the largest canon gap in every screen.
2. **Elbow by backgrounds.** Replace the pseudo-element cutout so elbows work over any ground and in
   nested panels.
3. **Publishable package.** Export the CSS (`./css/*`) in a cascade layer, add a `.d.ts` for
   `dist/tokens.json`, set `sideEffects`, and publish to npm.
4. **Sizing model.** `--u` in rem, lengths from the container, collapse by container query; one nav
   that moves, not a second copy.
5. **Components the proof needed.** End caps sized to their label, a two-slot block, a readout, a
   list row, a text field, a bottom elbow; a spec for each, and for `.btn`, `.meter`, `.note`,
   `.chip` and `.strip`.
6. **DS9 theme.** Hues from the three sampled episodes, lightness matched to TNG, its lower
   confidence stated in the theme file.
7. **Type tracking** to about −0.1 em for bar text; add the missing `gap-fine` to the CSS.
8. **Gap ratio.** Canon's gap is 0.2 to 0.35 arms; the reference layout's is 0.08.
9. **Hard cuts only.** Replace the `color-mix(…, white)` hovers with a role change.
10. **Role cleanup.** Decide whether the 10 unused roles and 13 always-equal pairs stay as a
    semantic API or go.
11. **Era fixes.** A `pic` season 3 variant (teal and cyan), an `ld` variant for its teal screens,
    `fc` re-measured from Blu-ray frames, and a wider face for `pic`.
12. **More canon frames.** TNG has 4 accepted elbows, VOY 3 and DS9 one partial; more flat frames
    would narrow every range in `spec/canon.md`.

## Decisions for Jason

- **TNG accent hue.** The sampled frames show violet near `#9571c6`; the theme uses thelcars'
  periwinkle `#8899ff`, 27 degrees away. Recommendation: keep `#8899ff` until more frames confirm,
  since three frames is a thin basis for changing the most visible color.
- **Readable alert text.** VOY's screen-true alert text reads at 2.54:1 on black. 0.5.0 chose canon
  over contrast minimums. For a published package, recommendation: keep the screen-true color for
  shapes and lift only `alert-text` to 4.5:1.
- **Default geometry.** Recommendation: TNG's measured proportions as the default, VOY's on the
  `voy` theme, the reference layout kept as a compact option.
