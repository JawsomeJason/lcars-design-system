# Changelog

Versions follow the rules in the README's "Versions" section.

## 0.8.0

Canon geometry and a publishable package. Breaking below 1.0: a color changes, CSS paths move and
the default geometry changes.

- **License.** MIT, in `LICENSE`, with a note that the LCARS and Star Trek trademarks belong to
  Paramount. `package.json` sets `"license": "MIT"`.
- **`frame-ink` role.** End cap labels use `frame-ink`, which aliases `ink`. `nem` and `pic` set it
  to white, which lifts their caps from 4.38:1 and 3.97:1 to 4.79:1 and 4.64:1.
- **`alert-ink` role.** Labels on an `alert` block use `alert-ink`, which aliases `label-ink`.
  `fc`, `nem` and `voy` set it to white. Every theme and mode reaches 4.5:1 on its alert red, which
  stays. `emphasis-ink` no longer applies to alert blocks.
- **Off pills.** The docs mark off pills `aria-disabled="true"`.
- **Geometry per theme.** Each theme sets `arm`, `sidebar`, `r-out`, `r-in` and `gap` in units u,
  in its token file under `geometry`, in `dist/tokens.json` and as `--lcars-arm` and its siblings
  in `css/roles.css`. TNG, the default, takes its measured thin arm, with a sidebar of 10 arms and radii
  of 5 and 4 arms. VOY and DS9 take theirs. `pic`, `fc`, `nem` and `ld` keep the reference layout.
- **DS9 theme**, `ds9`: hues from three DVD episodes, lightness and chroma matched to TNG. Its
  confidence is lower than TNG's and VOY's, and the theme file says why.
- **TNG accent.** `accent` and `meter-on` move from `#8899ff` to the canon violet `#9571c6`.
- **Alert text.** VOY, FC and NEM set a lighter `alert-text` that reaches 4.5:1 on black. The canon
  reds stay as `alert`, for fills. `removed` now aliases `alert-text`.
- **Elbows** paint only their own shape with backgrounds, so they work over any ground. The title
  hangs from the arm at a cap height of at least 32u.
- **Sizing.** `--u` is set in rem and `cqi`, so it follows the reader's font size and the nearest
  container. Below 48rem the sidebar's blocks move into a strip with their labels kept.
- **Components**: two-slot blocks, end caps sized to their label, `.readout`, `.list`, `.input`,
  and a closed frame with `.elbow.end` and `.bottom`. Hovers are role changes. See
  `spec/components.md`.
- **Package.** `lcars-design-system/css` loads `css/roles.css` and `css/lcars.css` in the cascade
  layers `lcars.tokens` and `lcars.components`. `import` gives `dist/index.js`, typed by
  `dist/index.d.ts`, and `require` still gives `dist/tokens.json`, typed by `dist/tokens.d.cts`. `docs/roles.css` and
  `docs/lcars.css` are gone. Use `lcars-design-system/css` instead.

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
