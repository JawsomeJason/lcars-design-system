# Changelog

Versions follow the rules in the README's "Versions" section.

## Unreleased

- **The code is now under the [MIT License](LICENSE).** Antonio and Lato keep their own SIL Open Font
  License.

## 0.9.0

0.8.0 was never released. It was a draft with a different look, and this version replaces it.

Breaking, below 1.0: [MIGRATING.md](MIGRATING.md) has the two-line fix and the table of new names.

- **`docs/` leaves the package.** `lcars-design-system/docs/lcars.css` and `docs/roles.css` no longer
  resolve. The same class names and attributes are in `css/compat/`, without the rules that restyled
  bare elements such as `h3`, `a` and `table`.
- **New CSS** in `css/`: every class, variable and attribute starts with `lcars-`, every rule sits in a
  cascade layer, and sizes follow the box a screen is in. Loading it changes nothing on a page that
  does not use it, and a test proves that.
- **Colors change.** TNG `accent` and `meter-on` go from `#8899ff` to `#9571c6`, the violet measured
  from episode frames. VOY `alert` goes from `#873421` to `#bb5533`, a step brighter
  than the red alert screen in "Cathexis" measures.
- **`warning` now follows the new `yellow` role** instead of `stub`, so a warning no longer looks like a
  pressed button. **`removed` follows `alert-text`** instead of `alert`.
- New roles: `yellow`, `alert-ink`, `alert-pale`, `frame-ink`, `ok-text`, `warning-text`, `muted-text`.
  `alert-text` has its own value in VOY, FC and NEM. Text on the page and ink on every fill reach
  4.5:1 in every theme and mode, and a test holds that. Fills stay as the screen shows them.
- **Screens**: decks with a sidebar, a bar and an elbow on any corner, blocks, buttons, banks, readings, codes and
  a chart. **Controls**: sliders and gauges on real `range` and `meter` elements. **State**: one
  `data-lcars-state` for normal, caution and alert, which on a deck or screen is yellow or red alert.
  `spec/parts.md` and `docs/parts.html` cover them, and `js/lcars.js` is optional.
- Tests: host page safety, layout from 320 to 1920 px, controls, alerts, a picture of every part in every era and
  state, and a full pass in Chromium, Firefox and WebKit.
- The two fonts ship in `fonts/`, with their licenses, and `css/fonts.css` loads them.

## 0.7.0

- **Lower Decks theme**, `ld`: thelcars.com's Lower Decks colors (butter, daybreak, harvest gold,
  honey, october sunset, orange, pumpkin pie) assigned to roles after the TNG theme's structure.
  The assignment is ours; the theme says so.
- The guide shows Lower Decks with the other eras and drops the open Deep Space Nine card: there will
  be no DS9 theme.

## 0.6.0

- The docs site becomes a guide to LCARS: its history and Okuda's rules, an annotated anatomy, every
  era as a live panel, color roles, modes, type, the pill and how to use the tokens, with sources.
  The page is built in the grammar it teaches, and an era and mode switch repaints it.
- `spec/anatomy.md`: the frame's geometry in units of u (gap, arm, sidebar, overrun, radii, cut, end
  cap), with the canon proportions measured from screen captures.
- `docs/roles.css` (generated) sets `--lcars-<role>` and its blink dim for any element with
  `data-theme` and `data-mode`; `docs/lcars.css` draws frames, elbows, cut headings, blocks and pills
  from them. Both ship in the package and are exported as `lcars-design-system/docs/*`.

## 0.5.0

Canon first (breaking below 1.0: color values change and a field is removed):

- Screen-true alerts replace the contrast-lifted ones: VOY `#873421` (still a stand-in), FC `#930021`,
  NEM `#bf0000`.
- Light mode keeps each theme's own meter color; the moves made to reach 3:1 are gone.
- No contrast minimums: `minContrast` leaves `dist/tokens.json`, and the contrast test is removed.

## 0.4.0

Breaking (below 1.0, breaking changes bump the minor):

- Palettes become **themes**, one per era: `tng`, `pic`, `voy`, `fc`, `nem`, from the thejase.com
  LCARS lab (measured from captures, or reconstructed; each cites its sources and marks stand-ins).
  The trekcolors `tng` and `2375` palettes are gone, and so are their named colors.
- **Modes**: `dark` (default), `light` and `print`. Every theme resolves every role in every mode.
- **Roles** merge the lab's structural set (`bg`, `ink`, `frame`, `block`, `accent`, `stub`, `text`,
  `meter-on`, `meter-off`, `alert`, `focus`, `data`, `data-hi`, `display`, `alert-text`) with the
  semantic set, which now aliases it. Minimum contrast per role, enforced by the tests.
- `dist/tokens.json`: `palettes` becomes `themes[id].modes[mode]`; `default` becomes `{ theme, mode }`;
  adds `minContrast`.
- Shell: `LCARS_THEME` selects the theme (`LCARS_PALETTE` still works); dark mode only.

## 0.3.0

- Typography: `tokens/type.tokens.json` (display and body families, weights, tracking, the display cap-height ratio, six type levels) and `spec/type.md`. Resolved into `dist/tokens.json` under `type`. Minor: new tokens.

## 0.2.1

- `exports` now allows the DTCG source (`lcars-design-system/tokens/...`) and the specs (`lcars-design-system/spec/...`); 0.1.0 and 0.2.0 blocked them.

## 0.2.0

- New role `text`: body text on the background (TNG tanoi, 2375 sandy-brown). Minor: a new role.

## 0.1.0

- First release: roles and the TNG and 2375 palettes as DTCG tokens, the pill spec, the guidelines,
  the shell implementation and the reference page.
- `dist/tokens.json`: the tokens resolved to plain hex per palette, for consumers.
