# Parts

What each part is for and what it promises. [`docs/parts.html`](../docs/parts.html) shows every one live with
the markup to copy. Lengths are in `spec/anatomy.md`, colors in `spec/guidelines.md`.

## Screens

| Part | Class | Use it for |
| ---- | ----- | ---------- |
| Box | `lcars-box` | The outside of everything. Put `data-lcars-theme` here. Sizes follow its width |
| Screen | `lcars-screen` | One display. Holds one or more decks |
| Deck | `lcars-deck` | A sidebar, a bar and the elbow that joins them, round a field |
| Bar | `lcars-bar` | A run of `lcars-seg`. `lcars-cut` puts a heading in it, `lcars-end` closes it |
| Block | `lcars-block` | A square label or button in a sidebar. `lcars-grow` takes the spare height |
| Button | `lcars-button` | A `button`, a link, or a `label` round a radio or checkbox |
| Split, stack | `lcars-split`, `lcars-stack` | Columns that fold on a narrow screen, and a column with even gaps |
| Title | `lcars-title` | The largest line, once per screen |
| Bank | `lcars-bank`, `lcars-set` | Settings: a number, a name and the buttons that set it. Each row is a `fieldset` |
| Readings | `lcars-read` | A `dl` with a `div` round each row |
| Codes | `lcars-codes` | Number texture. Always `aria-hidden` |
| Chart | `lcars-chart`, `lcars-levels` | An `ol` of columns. Each `li` holds its reading as text |
| Pill | `lcars-pill` | One labeled reading. See `spec/pill.md` |

- `data-lcars-bar="bottom"` on a deck puts its bar at the bottom. A bottom deck over a top deck makes the
  classic pair of parallel bars.
- `data-lcars-side="end"` on the screen moves the sidebars to the far side. `"both"` makes a bracket from the
  `lcars-mirror` parts, which are decoration and stay hidden otherwise.
- `data-lcars-color` picks a fill: `frame`, `block`, `accent`, `stub` or `unlit`. Its ink comes along.
- `data-lcars-size` on a segment is `s`, `m` or `l`. A bar needs one segment without it to take the rest.
- Below 46rem the sidebar shows short codes only. Names stay for screen readers.

A screen reads as LCARS when it is many small parts round one large one. Break bars into uneven segments, put
codes on some of them, and leave the field mostly black.

## Controls

A `lcars-control` holds a name, a `lcars-value` and one of these:

- **Slider.** `lcars-slider` on an `<input type="range">`. Move it with a pointer or the arrow keys.
- **Gauge.** `lcars-gauge` round a `<meter>`. It cannot be moved.

Set `--lcars-at`, `--lcars-caution-at` and `--lcars-alert-at` on the control, from 0 to 100. Add `lcars-bands` to
show the zones. `data-lcars-upright` stands it up, and `--lcars-length` sets its height.

`enhance()` from `lcars-design-system/js` keeps the number, the word, the fill and the state in step with a
slider, and the number in a bank in step with its buttons. Without it, a slider shows its zones in color and
hides the number it cannot keep true. Gauges, charts and readings never need it.

## State

`data-lcars-state` is `normal`, `caution` or `alert`. Any part reads it.

- On a part, it colors that part. Say it in a word too: `lcars-word`, or the last `dd` of a reading.
- On a deck or a screen, `caution` is yellow alert and `alert` is red alert. The frame turns to one color, a few
  blocks stay pale, and readings keep their own colors so a bad one still stands out.
- `lcars-sign` announces it. Its bars light in hard cuts, each once in two seconds on red and once in four on
  yellow. Reduced motion and high contrast modes hold them still.
