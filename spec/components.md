# Components

The components in `css/lcars.css` beyond the frame of `anatomy.md` and the pill of `pill.md`. Each
is a class on native HTML. Colors are roles. Lengths are in units u or derived from the frame.

## Block

A sidebar block: `block` color, `ink` text, label bottom right, inset by `inset`.

```html
<a class="block" href="#skills"><span>Skills</span><span>085</span></a>
```

- **One slot.** One child sits bottom right.
- **Two slots.** With two children, the first is a label pushed to the left and the second a value
  at the bottom right.
- **States.** Hover takes `accent`. `aria-current` takes `stub`. Both are hard cuts.
- **Variants.** `.accent`, `.stub` and `.frame-c` change the color. `.grow` fills the remaining
  height.

## Button

`.btn` on a `<button>` or `<a>`: a pill, half round at both ends, label bottom right, at least 32
CSS pixels tall. Hover takes `accent`. `aria-pressed="true"` takes `stub`.

## Meter

`.meter` holds `<i>` segments a `u` apart, 9u tall. A segment is `meter-on`, or `meter-off` with
the class `off`. Mark the meter `aria-hidden` and state its value in text.

## Note

`.note` is a two-column aside: a block on the left, at 3.5 rows wide, and the note in the field.

## Readout

A list of keys and values. Each pair sits behind a `gap`-wide rule in `block` color, with the key
in `muted` display type above the value in `value` display type, at 28u and tabular figures.

```html
<dl class="readout" aria-label="Totals">
  <div><dt>Skills</dt><dd>085</dd></div>
</dl>
```

Pairs flow into as many columns of at least 5.5rem as fit.

## List

Each row is one line, with a label on the left and an optional trailing slot on the right, in `text`
and the mono face, ruled with a 1px `unlit` line.

```html
<ul class="list">
  <li><a href="#s1"><span>archive</span><span aria-hidden="true">›</span></a></li>
</ul>
```

A linked row takes `data-hi` on hover.

## Text field

A label cap in `accent`, the input on `unlit` in `text`, and an optional `.btn` as the end cap.

```html
<search><form class="input" action="#">
  <label for="ask">Computer</label>
  <input id="ask" name="q" placeholder="Ask the computer anything">
  <button class="btn" type="submit"><span>Send</span></button>
</form></search>
```

The placeholder is `muted`. Focus draws the page's `focus` outline. Without a button, the input
takes the round end itself.

## End cap

`.seg.cap` is at least 1.5 bars wide and grows to fit its label. The label is 0.45 of the bar
height, at least 0.75rem, but never taller than 0.8 of the bar, so a thin TNG bar still holds it.
The label is in `frame-ink`, which is `ink` unless a theme sets it. `nem` and `pic` set white,
because their dark frames give `ink` less than 4.5:1.
