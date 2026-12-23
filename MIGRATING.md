# Moving from 0.7

## Keep your page working

The old class names and attributes still work for now. Change the two imports:

```diff
- lcars-design-system/docs/roles.css
- lcars-design-system/docs/lcars.css
+ lcars-design-system/css/compat/roles.css
+ lcars-design-system/css/compat/lcars.css
```

Three things change even then:

- Bare elements are yours again. The old file styled `body`, `h3`, `a`, `table`, `pre`, `blockquote`
  and more. If you relied on that, copy the rules you need from
  [`docs/site.css`](docs/site.css).
- Some colors change. The changelog lists them.
- `warning` is a yellow now, not the stub color.

`css/compat/` goes away at 1.0.

## Move to the new names

Load `css/index.css`, wrap the screen in a `lcars-box`, and rename. You can load both sets of files
on one page and move one panel at a time.

| 0.7                                | Now                                                               |
| ---------------------------------- | ----------------------------------------------------------------- |
| `data-theme`, `data-mode`          | `data-lcars-theme`, `data-lcars-mode`. Dark needs no mode         |
| `.panel`, `.frame`                 | `.lcars-box` > `.lcars-screen` > `.lcars-deck`                    |
| `.elbow`, `.side`, `.field`        | `.lcars-elbow`, `.lcars-side`, `.lcars-field`                     |
| `.top.bar`, `.bar`                 | `.lcars-bar`                                                      |
| `.seg`, `.seg.cap`                 | `.lcars-seg`, `.lcars-seg.lcars-end`                              |
| `.seg.stub`, `.block.accent`, …    | `data-lcars-color="stub"`, `"accent"`, `"frame"`, `"block"`       |
| `.cut`                             | `.lcars-cut`                                                      |
| `.block`, `.block.grow`            | `.lcars-block`, `.lcars-block.lcars-grow`                         |
| `.btn`                             | `.lcars-button`                                                   |
| `.pill` with `.label`, `.value`, `.end` | `.lcars-pill` with two spans. The end cap draws itself       |
| `.pill.blink`                      | `data-lcars-state="alert"`                                        |
| `.read`                            | `.lcars-read`, with a `div` round each `dt` and its `dd`          |
| `.meter`                           | `.lcars-gauge` round a real `<meter>`, or `.lcars-slider`         |
| `--u`, `--gap`, `--bar`, `--sidebar`, … | `--lcars-u`, `--lcars-gap`, `--lcars-arm`, `--lcars-side`, …. Set them on `.lcars-screen` |
| `--blink`                          | `--lcars-blink`                                                   |

The `--lcars-<role>` color variables keep their names.

`.sh`, `.note`, `.controls` and `.swatch` styles belonged to the docs site. They have no new name.

## If your own CSS wins too often

The parts sit in cascade layers, so any rule of yours outside a layer beats them. That is what you want
for overrides, but a bare `button { … }` or `label { … }` in your CSS also reaches ours. Put your base
styles in an earlier layer:

```css
@layer base, lcars;
@layer base { button { … } }
```
