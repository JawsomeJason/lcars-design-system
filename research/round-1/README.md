# Round 1: findings, recommendations and backlog

The goal is an expert-grade, publishable LCARS package that follows the canon of The Next
Generation, Deep Space Nine and Voyager. This round measured canon, audited the system against it, settled what experiments could
settle, and rebuilt one real screen on the system. The measured spec is in
[`spec/canon.md`](../../spec/canon.md).

## What this repo is halfway to

The token layer is solid: DTCG tokens, six themes by three modes, one build that generates every
output, a `--check` for stale outputs, and 31 tests. The CSS layer is not a package yet. It is the
docs site's stylesheet, `docs/lcars.css`. It applies one era's geometry to every theme, ties its
unit to the viewport, has one component spec (the pill), and exports nothing meant for building
apps.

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

Four ideas recurred: Antonio standing in for Swiss 911, colors by era, the elbow as the signature shape,
and a theme switch on a data attribute. One idea was dropped every time: a JavaScript component API,
whether jQuery, Ember or web components. This repo has no open issues and one merged PR. Its one
stale branch, `chore/rulesync-packs`, holds agent rules, not design work.

## Gap audit

`npm run audit` runs `scripts/audit.mjs`. Today it reports these gaps:

- **1 role that no consumer reads.** No file reads `accent-5`. The CSS, the docs generator or the
  shell read every other role.
- **13 role pairs that are equal in every theme and mode.** Examples are `data` = `value` = `added`
  and `stub` = `warning` = `accent-5`. Most are semantic roles that alias structural roles by
  design. No pair differs anywhere yet.
- **3 literal colors and 6 literal `px` lengths in `docs/lcars.css`.** The colors are `white` in
  two hover mixes and one table rule. Hover lightening is not canon, because LCARS states change
  as hard cuts.
- **1 drift between spec and CSS.** `anatomy.md` defines `gap-fine` (1u), and the CSS lacks it.
- **Every elbow ratio sits outside TNG's canon range.** Both radii also sit below VOY's range.
- **5 components without a spec.** They are `.btn`, `.meter`, `.note`, `.chip` and `.strip`.

## Experiments and recommendations

### Elbow construction: paint it with backgrounds

`research/experiments/elbow/` draws one elbow five ways, in two canon geometries, over a striped
ground. It runs in Chromium 161, Firefox 162 and WebKit 27.2 and scores each construction against
the exact shape.

| Construction                          | Shape match (IoU) | Inside shows the ground | Needs                     |
| ------------------------------------- | ----------------- | ----------------------- | ------------------------- |
| Pseudo-element cutout (today)         | 0.998–0.999       | 3–13 %                  | A solid page color        |
| Inline SVG                            | 0.998–0.999       | 100 %                   | JavaScript or known sizes |
| `clip-path: shape()`                  | 0.998–0.999       | 100 %                   | Baseline 2026             |
| Backgrounds and `border-radius`       | 0.998–1.000       | 100 %                   | Nothing new               |
| `corner-shape: scoop` fillet          | 0.927 in Firefox  | 89 % in Firefox         | Chromium or WebKit        |

Recommendation: build elbows from backgrounds. Two solid layers paint the arm and the sidebar, a
radial layer paints the fillet, and `border-radius` clips the outer corner. This construction
matches the exact shape and leaves the inside empty, so the ground shows through. It uses only
Baseline widely available features. Unlike `clip-path`, it clips neither the children nor the focus
ring. Use `shape()` only where the empty inside must also pass pointer events through.
Today's cutout paints the page color, so an elbow over anything but flat black shows a black patch.

### Font: keep Antonio, tighten it

`research/type/fit.py` measured the faces, and `spec/canon.md` has the results. Antonio 400 matches
canon's stroke weight (0.99) and needs −0.11 em to match canon's width. `type.md` sets −0.04 to
−0.06 em. At this capture quality, no free face separates from the others on shape. Keep Antonio,
and move bar text to about −0.1 em.

### Scaling: thickness from rem, length from the container, ratios from the era

`research/experiments/scale/run.mjs` measured the docs guide at four viewport widths.

| Viewport | `--u` | Arm | Sidebar | Sidebar / arm | Title |
| -------- | ----- | --- | ------- | ------------- | ----- |
| 360      | 1.00  | 26  | 30      | 1.2           | 30 px |
| 768      | 1.08  | 28  | 33      | 1.2           | 33 px |
| 1280     | 1.55  | 56  | 175     | 3.1           | 65 px |
| 1920     | 1.75  | 63  | 197     | 3.1           | 73 px |

The 48rem breakpoint doubles the arm and multiplies the sidebar by five. A mini panel measures a
37 px arm in a 280 px column and in a 900 px column, so the unit follows the viewport, not the
container. Canon keeps bar thickness fixed and stretches lengths. Recommendation: adopt the resume's
ADR 0015 model, which sets `--u: 0.125rem` so the user's font size scales the geometry. Let lengths
come from the container through `fr`, flex and container queries. Let each era's theme set its own
ratios, such as TNG's thin arm and wide sidebar and VOY's thick arm.

### Packaging: CSS first, no web components

The consumers are an Obsidian theme (CSS only), a generated static HTML page, an Astro site and a
shell prompt. The components are presentational, so classes on native elements fit them and custom elements add
nothing. Every earlier JS component API stalled.
Recommendation: ship the CSS as the package's component layer (`lcars-design-system/css`, in a
cascade layer), keep tokens in `dist/tokens.json` with a `.d.ts`, and add a custom element only
where behavior needs one.

## Proof: the HUD skill registry

`examples/hud/index.html` rebuilds claude-hud-lcars' Skill Registry view on `docs/roles.css` and
`docs/lcars.css`. It needed 12 page-local rules. `research/experiments/proof/run.mjs` checked it at
390, 1024 and 1440 px and ran axe in two themes.

The proof exposed these gaps.

- **The end cap does not fit its label.** The date in the top bar's cap overruns the cap into the
  segment before it, because caps are a fixed 1.5 bars wide.
- **A block cannot hold a label and a value.** The HUD's nav blocks read "Skills … 085". The system
  aligns one label bottom right.
- **The system has no readout, list row, text field or bottom elbow.** The stat strip, the registry rows, the
  "ask the computer" field and a closed frame were all page-local.
- **TNG draws with VOY's geometry.** It has a thick arm and a sidebar of 3.1 arms, where canon has
  8 to 15.
- **The sidebar's labels vanish below 48rem.** This screen loses 9 labels. The docs work around
  the loss with a second copy of the nav.
- **axe found two issues.** The HUD has one moderate `region` finding, for decorative blocks
  outside landmarks. The docs guide has a serious `color-contrast` finding, because VOY's alert
  text `#873421` on black is 2.54:1.

## Ranked backlog

Ranked by canon impact per unit of work, then by what a published package needs.

1. **Era geometry.** Move the arm, sidebar, radius and gap ratios into the themes, and default
   TNG to its measured thin arm. This change fixes the largest canon gap on every screen.
2. **Elbow by backgrounds.** Replace the pseudo-element cutout so elbows work over any ground and in
   nested panels.
3. **Publishable package.** Export the CSS (`./css/*`) in a cascade layer, add a `.d.ts` for
   `dist/tokens.json`, set `sideEffects`, and publish to npm.
4. **Sizing model.** Set `--u` in rem, take lengths from the container, and collapse the layout by
   container query. Keep one nav that moves instead of a second copy.
5. **Components the proof needed.** Add end caps sized to their label, a two-slot block, a readout,
   a list row, a text field and a bottom elbow. Write a spec for each, and for `.btn`, `.meter`,
   `.note`, `.chip` and `.strip`.
6. **DS9 theme.** Build it from the hues of the three sampled episodes, with lightness matched to
   TNG. State its lower confidence in the theme file.
7. **Type tracking and `gap-fine`.** Set bar text tracking to about −0.1 em, and add the missing
   `gap-fine` to the CSS.
8. **Gap ratio.** Canon's gap is 0.2 to 0.35 arms, and the reference layout's is 0.08.
9. **Hard cuts only.** Replace the `color-mix(…, white)` hovers with a role change.
10. **Role cleanup.** Decide whether `accent-5` and the 13 always-equal pairs stay as a
    semantic API or go.
11. **Era fixes.** Add a `pic` season 3 variant in teal and cyan and an `ld` variant for its teal
    screens. Re-measure `fc` from Blu-ray frames, and give `pic` a wider face.
12. **More canon frames.** TNG has 4 accepted elbows, VOY has 3 and DS9 has one partial. More flat
    frames would narrow every range in `spec/canon.md`.

## Decisions for Jason

- **TNG accent hue.** The sampled frames show violet near `#9571c6`. The theme uses thelcars'
  periwinkle `#8899ff`, 27 degrees away. Recommendation: keep `#8899ff` until more frames confirm
  the violet. Three frames are too few to justify changing the most visible color.
- **Readable alert text.** VOY's screen-true alert text reads at 2.54:1 on black. Version 0.5.0 chose
  canon over contrast minimums. Recommendation for a published package: keep the screen-true color
  for shapes, and lift only `alert-text` to 4.5:1.
- **Default geometry.** Recommendation: TNG's measured proportions as the default, VOY's on the
  `voy` theme, the reference layout kept as a compact option.
