# Anatomy

The geometry of an LCARS frame. Every length is a multiple of the unit `u`, so a frame scales as one
piece. Colors are roles, which `guidelines.md` defines.

`u` is `clamp(0.0625rem, 0.025rem + 0.09cqi, 0.109375rem)`: 1 to 1.75 CSS pixels at the default font
size, set in rem so it follows the reader's font size, and in `cqi` so it follows the nearest
container. With no container it follows the viewport. Put `container-type: inline-size` on a
column, or the class `lcars-container`, and the frames inside size to that column.

## Lengths

| Name       | Value                         | What it is                                              |
| ---------- | ----------------------------- | ------------------------------------------------------- |
| `gap`      | per theme, 3u                 | The black between every pair of shapes. The only gap.  |
| `gap-fine` | 1u                            | Between meter segments only.                            |
| `arm`      | per theme                     | A frame's top bar: the elbow's horizontal member.       |
| `bar-section` | 22u                        | A section heading's bar, and a nested frame's arm.      |
| `row`      | 20u                           | A row label or contact row.                             |
| `sidebar`  | per theme                     | The elbow's leg and the sidebar below it.               |
| `overrun`  | max(r-inner, 0.6 × arm)       | How far the arm runs past the leg, and the leg below the arm. |
| `tab`      | overrun − gap                 | The column between the sidebar and the field.           |
| `r-outer`  | per theme, at most 0.8 × sidebar | The elbow's outer sweep.                             |
| `r-inner`  | per theme                     | The elbow's inner fillet.                               |
| `inset`    | 2.75u                         | A label's inset from a block's bottom and right edges.  |

## Frame

A frame is a grid with three columns, `sidebar`, `tab` and the field, and the gap between every
track. The elbow fills the sidebar and tab columns across the arm row and the tab row, so it is
`sidebar + overrun` wide and `arm + overrun` tall. The top bar fills the arm row to the right of the
elbow. The sidebar starts one gap below the elbow. The field starts below the elbow and right of
the tab column.

- **Elbow.** One element that paints only its own shape. The arm, the leg and the fillet's corner are
  three backgrounds under `r-outer`. Nothing covers the page, so the elbow works over any
  ground. Never build it from two halves or mirror it with a transform. Both leave seams.
- **Title.** The title cut hangs from the arm. Its cap top sits on the arm's top edge, and its cap
  height is the larger of the arm and 32u. A thin TNG arm keeps a legible title this way.
- **Top bar.** A row of segments a gap apart, starting with the title cut. One `stub` segment may
  break a long run. A run that stops ends in a separate end cap; an end that meets an elbow or a bar
  stays square.
- **Sidebar.** Blocks a gap apart, `block` color, labels bottom right inset by `inset`, in `ink`. A
  code block in `accent` may head it, reading `XX-NN`, where NN counts the rows it heads.
- **Field.** The page color. Content lives here, never on the frame.

## Cut

Where text interrupts a bar, the bar becomes text, gap, bar. The text's cap height equals the bar
(see `type.md`), its color is `display` on the page, and a gap of black separates it from the shapes
on each side. A section heading reads: a `tab`-wide `accent` square, the heading cut into a
`bar-section` bar, the bar, and an end cap at least `1.5 × bar-section` wide that grows to fit its label.

## End cap

The far end is a half round: its radius is half the bar height. Canon TNG caps are flatter, 0.73 to
0.85 of a half round; Voyager's free-standing pills are true half rounds.

## Geometry per theme

Each theme sets `arm`, `sidebar`, `r-outer`, `r-inner` and `gap` in its token file, under
`geometry`. `roles.css` writes them as `--lcars-arm`, `--lcars-sidebar`, `--lcars-r-out`,
`--lcars-r-in` and `--lcars-gap`. The CSS falls back to TNG's when no theme is set.

| Theme              | arm | sidebar | r-outer | r-inner | Source                          |
| ------------------ | --- | ------- | ------- | ------- | ------------------------------- |
| `tng`, the default | 12u | 120u    | 60u     | 48u     | Measured, `canon.md`            |
| `ds9`              | 44u | 110u    | 26.4u   | 15u     | Measured, low confidence        |
| `voy`              | 40u | 112u    | 60u     | 30u     | Measured, `canon.md`            |
| `pic`, `fc`, `nem`, `ld` | 36u | 112.8u | 36u | 12u     | The reference layout, outside canon scope |

A nested frame, `.panel`, scales the theme's geometry by `--k`, 0.6 by default. Below 48rem the
frame's sidebar narrows to a rail of at least 30u, and the sidebar's blocks move into a strip
under the top bar with their labels kept.

## Closed frame

`.frame.closed` adds a second elbow, `.elbow.end`, at the bottom left, and a bottom bar,
`.bottom`, to its right. The bottom elbow mirrors the top one, so the field sits inside a closed
LCARS loop.

## States

Every state change is a hard cut, never a transition. A pressed or selected control takes the
`stub` role. Focus is a `focus` ring drawn in the gap around the shape.
