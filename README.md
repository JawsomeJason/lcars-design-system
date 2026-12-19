# LCARS Design System

An LCARS-inspired design system: design tokens, component specs and reference implementations.
Terminal first; CSS and SVG later.

**[Read the guide](https://jawsomejason.github.io/lcars-design-system/)**: how LCARS is built, era by
era, with every theme, role, mode and type level live on the page. It is generated from the tokens
into `docs/`, which GitHub Pages serves from `main`.

## Layout

| Path                     | What it is                                                      |
| ------------------------ | --------------------------------------------------------------- |
| `tokens/roles.tokens.json` | Every role: structural and semantic, with defaults; blink and dim |
| `dist/tokens.json`       | Generated. The tokens resolved to plain hex, for consumers       |
| `tokens/themes/*.tokens.json` | Themes (eras): each role's color, light-mode measurements, sources |
| `tokens/modes/*.tokens.json` | Modes: shared `light` and `print` values                 |
| `spec/anatomy.md`        | Frame geometry: gap, arm, sidebar, elbow radii, cut, end cap    |
| `spec/canon.md`          | What canon measures: elbows, gaps, color and type per series, with sources |
| `spec/pill.md`           | The pill component: anatomy, states, roles                      |
| `spec/components.md`     | Block, button, meter, note, readout, list, text field, end cap  |
| `tokens/type.tokens.json`, `spec/type.md` | Typography: faces, weights, tracking, cap ratio, levels |
| `spec/guidelines.md`     | What colors mean, escalation, shape rules                       |
| `impl/shell/`            | Terminal implementation: generated theme files and the renderer |
| `css/`                   | The CSS package: `index.css` loads `roles.css` (generated) and `lcars.css` (hand-written) in two cascade layers |
| `dist/index.js`, `dist/index.d.ts` | Generated. The resolved tokens as an ES module, with types |
| `docs/`                  | The guide: `index.html` generated, `site.css` hand-written, `css/` a generated copy of the package CSS |
| `scripts/build.mjs`      | Generates every committed output from the tokens                |
| `scripts/audit.mjs`      | Gap audit: unused, duplicate and hard-coded tokens, spec and canon drift |
| `research/`              | Measurement scripts, experiments and round findings; frames stay in git-ignored `reference/` |
| `examples/`              | Real screens rebuilt on the system                              |

Tokens use the [Design Tokens Community Group format](https://www.designtokens.org/tr/drafts/format/)
(`$value`, `$type`). Themes: `tng` (default), `ds9`, `voy`, `pic`, `fc`, `nem` and `ld`, measured or reconstructed
in the thejase.com LCARS lab; each file cites its sources. Modes: `dark` (default), `light`, `print`.
Canon scope is TNG, DS9 and VOY. The `pic`, `fc`, `nem` and `ld` themes ship unchanged outside it,
and [`spec/canon.md`](spec/canon.md) measures how far each sits from its own frames.

## Implementations

The spec layer (`tokens/`, `spec/`) describes components without reference to any medium: shapes
in proportions of block height, colors as roles, blink as a period and a dim factor. Each
implementation under `impl/` maps that onto one medium and documents the mapping in its own README.
A consumer reads the resolved `dist/tokens.json`, never the DTCG files, or uses an implementation.

- `impl/shell/` draws pills in truecolor terminals and zsh prompts. See
  [`impl/shell/README.md`](impl/shell/README.md).
- `css/` is the CSS implementation: role variables and geometry per theme and mode, and the
  frame, elbow, cut heading, block, button, readout, list, text field and pill.

## Use it from JavaScript

The package is ready for npm but not published yet. Until it is, pin a release from GitHub:

```json
"devDependencies": { "lcars-design-system": "github:JawsomeJason/lcars-design-system#semver:^0.8.0" }
```

```js
import tokens from 'lcars-design-system';      // dist/index.js, typed by dist/index.d.ts
const { theme, mode } = tokens.default;        // 'tng', 'dark'
const roles = tokens.themes[theme].modes[mode];
roles.ok;                                       // '#9571c6'
tokens.themes.tng.geometry.arm;                 // 12, in units u
tokens.themes.voy.modes.light.display;          // '#555566'
tokens.type.capRatio;                           // 0.859375
```

`require('lcars-design-system')` still returns `dist/tokens.json`. Each theme has `name`, `era`,
`source`, an optional `standIn`, `geometry` (arm, sidebar, radii and gap in units u), and
`modes.{dark,light,print}` (role to hex). `type` holds typography, and `state` holds
`dim`, `dimSnap` and `blinkPeriodMs`.

## Use it from CSS

```css
@import "lcars-design-system/css";
```

```html
<html data-theme="tng" data-mode="dark">
```

The import loads the roles in the cascade layer `lcars.tokens` and the components in
`lcars.components`, so your own unlayered rules win without `!important`. Set `data-theme` and
`data-mode` on any element to repaint it and its children. See [`spec/components.md`](spec/components.md)
for the markup of each component.

## Use it from a shell

```sh
LCARS_DS=${LCARS_DS:-$HOME/code/personal/lcars-design-system}
. "$LCARS_DS/impl/shell/palette.sh"
. "$LCARS_DS/impl/shell/pill.sh"
lcars_pill accent PATH "$PWD" && printf '%s\n' "$lcars_pill_out"
```

The generated files are committed, so consumers need no build step. Keep a fallback for machines
without the repo.

## Versions

Releases are git tags (`v0.1.0`) with GitHub releases, listed in `CHANGELOG.md`. A version says what
a consumer has to do:

- **Major:** a role, theme or mode is removed or renamed, or a role's meaning changes.
- **Minor:** a new role, theme, mode or component spec, or a color value changes.
- **Patch:** descriptions, docs or metadata only.

Below 1.0, a breaking change bumps the minor version instead (0.3 to 0.4), so pin with a caret
(`^0.7.0`), which stays within one minor.

To release: update `version` in `package.json` and `CHANGELOG.md`, run the tests, commit, then
`git tag vX.Y.Z && git push --tags && gh release create vX.Y.Z --notes-from-tag` or with the changelog
entry as notes.

## Change it

Edit `tokens/` or `scripts/build.mjs`, then:

```sh
node scripts/build.mjs   # regenerate outputs
sh test/run.sh           # tests (node and zsh needed)
sh demo/pills.sh         # look at it
npm run audit            # gap audit
```

The frames and fonts stay out of git. To rerun the canon measurements, fetch them first, then run
the scripts under `research/` with Python 3, Pillow and NumPy. `python3 -I` skips user site-packages,
so install Pillow and NumPy into the interpreter itself or into an active venv:

```sh
node research/fetch.mjs
python3 -I research/canon/measure.py && python3 -I research/canon/palette.py && python3 -I research/canon/drift.py
python3 -I research/type/fit.py
```

## Credit

LCARS (Library Computer Access/Retrieval System) was designed by Michael Okuda for Star Trek: The
Next Generation and is the property of Paramount. This is a fan project, not affiliated with or
endorsed by Paramount. Theme colors come from the thejase.com LCARS lab: measured from screen
captures and Blu-ray frames, or reconstructed by thelcars.com; each theme file cites its sources.

## License

MIT, in `LICENSE`. The license covers the code and tokens only. It grants no rights in the LCARS
or Star Trek trademarks, which belong to Paramount.
