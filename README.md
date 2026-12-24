# LCARS Design System

An LCARS-inspired design system: design tokens, component specs and reference implementations.
For web pages and terminals.

**[Read the guide](https://jawsomejason.github.io/lcars-design-system/)**: how LCARS is built, era by
era, with every theme, role, mode and type level live on the page. It is generated from the tokens
into `docs/`, which GitHub Pages serves from `main`.

## Use it on a web page

```html
<link rel="stylesheet" href="lcars-design-system/css/fonts.css">
<link rel="stylesheet" href="lcars-design-system/css/index.css">

<div class="lcars-box" data-lcars-theme="tng">
  <div class="lcars-screen">
    <section class="lcars-deck">
      <div class="lcars-side">
        <button class="lcars-block"><span>01</span><span class="lcars-name">Helm</span></button>
      </div>
      <div class="lcars-elbow"></div>
      <div class="lcars-bar"><h2 class="lcars-cut">Bridge</h2><span class="lcars-seg"></span><span class="lcars-seg lcars-end"></span></div>
      <div class="lcars-field"><p class="lcars-prose">Your page goes here.</p></div>
    </section>
  </div>
</div>
```

```js
import { enhance } from 'lcars-design-system/js';
enhance(); // keeps slider and bank numbers in step
```

Loading the CSS changes nothing else on your page. [`docs/parts.html`](docs/parts.html) has every part with its
markup, and [`spec/parts.md`](spec/parts.md) says what each is for. Coming from 0.7? See
[MIGRATING.md](MIGRATING.md).

It needs a browser with container queries, cascade layers and `:has()`.

## Layout

| Path                     | What it is                                                      |
| ------------------------ | --------------------------------------------------------------- |
| `tokens/roles.tokens.json` | Every role: structural and semantic, with defaults; blink and dim |
| `dist/tokens.json`       | Generated. The tokens resolved to plain hex, for consumers       |
| `tokens/themes/*.tokens.json` | Themes (eras): each role's color, light-mode measurements, sources |
| `tokens/modes/*.tokens.json` | Modes: shared `light` and `print` values                 |
| `spec/anatomy.md`        | Frame geometry: gap, arm, sidebar, elbow radii, cut, end cap    |
| `css/`                   | The parts, the generated role variables, the fonts sheet, and `compat/` for 0.7 names |
| `js/lcars.js`            | Optional. Keeps slider and bank numbers in step                 |
| `fonts/`                 | Antonio and Lato, with their licenses                           |
| `spec/parts.md`          | The CSS parts: what each is for, states and alerts              |
| `spec/pill.md`           | The pill component: anatomy, states, roles                      |
| `tokens/type.tokens.json`, `spec/type.md` | Typography: faces, weights, tracking, cap ratio, levels |
| `spec/guidelines.md`     | What colors mean, escalation, shape rules                       |
| `impl/shell/`            | Terminal implementation: generated theme files and the renderer |
| `docs/`                  | The site: the guide and the parts page, generated               |
| `scripts/build.mjs`      | Generates every committed output from the tokens                |

Tokens use the [Design Tokens Community Group format](https://www.designtokens.org/tr/drafts/format/)
(`$value`, `$type`). Themes: `tng` (default), `pic`, `voy`, `fc`, `nem` and `ld`, measured or reconstructed
in the thejase.com LCARS lab; each file cites its sources. Modes: `dark` (default), `light`, `print`.

## Implementations

The spec layer (`tokens/`, `spec/`) describes components without reference to any medium: shapes
in proportions of block height, colors as roles, blink as a period and a dim factor. Each
implementation under `impl/` maps that onto one medium and documents the mapping in its own README.
A consumer reads the resolved `dist/tokens.json`, never the DTCG files, or uses an implementation.

- `impl/shell/` draws pills in truecolor terminals and zsh prompts. See
  [`impl/shell/README.md`](impl/shell/README.md).
- `css/` and `js/` are the web parts.

## Use it from JavaScript

Pin a release straight from GitHub; it is not on npm:

```json
"devDependencies": { "lcars-design-system": "github:JawsomeJason/lcars-design-system#semver:^0.9.0" }
```

```js
const tokens = require('lcars-design-system'); // dist/tokens.json
const { theme, mode } = tokens.default;        // 'tng', 'dark'
const roles = tokens.themes[theme].modes[mode];
roles.ok;                                       // '#9571c6'
tokens.themes.voy.modes.light.display;          // '#555566'
tokens.type.capRatio;                           // 0.859375
```

Each theme has `name`, `era`, `source`, an optional `standIn`, and `modes.{dark,light,print}` (role to
hex). `type` holds typography; `state` holds
`dim`, `dimSnap` and `blinkPeriodMs`.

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
(`^0.9.0`), which stays within one minor.

To release: update `version` in `package.json` and `CHANGELOG.md`, run the tests, commit, then
`git tag vX.Y.Z && git push --tags && gh release create vX.Y.Z --notes-from-tag` or with the changelog
entry as notes.

## Change it

Edit `tokens/` or `scripts/build.mjs`, then:

```sh
node scripts/build.mjs   # regenerate outputs
npm run dev              # the site on localhost: rebuilds and reloads when you save
npm test                 # tokens, terminal, host page safety, layout, controls (seconds)
npm run test:pictures    # a picture of every part in every era and state (seconds, Mac only)
npm run test:full        # axe, keyboard, motion and contrast in three browsers (about a minute)
sh demo/pills.sh         # look at the terminal pills
```

The first run needs `npm install` and `npx playwright install`. After a change you meant, run
`npm run test:pictures -- --update-snapshots=changed` and look at each new picture before you commit it.

| Mistake made before                              | What catches it now                              |
| ------------------------------------------------ | ------------------------------------------------ |
| CSS that restyles the page it joins              | `test/safety.check.mjs`                          |
| A label cut off or painted over at some width    | `test/layout.check.mjs`, 320 to 1920 px          |
| Text too dim to read in one era                  | `test/contrast.mjs`, and axe in `test:full`      |
| A look that breaks while every check passes      | `npm run test:pictures`                          |
| A part that works in one browser only            | `npm run test:full`                              |

## Credit

LCARS (Library Computer Access/Retrieval System) was designed by Michael Okuda for Star Trek: The
Next Generation. Theme colors come from the thejase.com LCARS lab: measured from screen
captures and Blu-ray frames, or reconstructed by thelcars.com; each theme file cites its sources.

## License

The code is under the [MIT License](LICENSE). The bundled fonts keep their own SIL Open Font License:
[Antonio](fonts/OFL-antonio.txt) and [Lato](fonts/OFL-lato.txt).

LCARS and Star Trek belong to CBS Studios. This is an unofficial fan project, not affiliated with or
endorsed by CBS Studios or Paramount.
