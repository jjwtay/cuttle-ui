---
"cuttle-ui": minor
---

**A color picker,** `<cuttle-color-picker>`: a field with a color, to type or to choose. Its value is always a code such as `#2885fd`, and it takes part in forms. A page chooses one of six designs with `color-view`:

- `area` has every color, with a slider for the hue. This is the standard.
- `swatches` are a few ready colors, or your own.
- `shades` are families of colors, each from light to dark.
- `grid` has many colors at once.
- `wheel` has all hues in a circle.
- `sliders` are for red, green and blue, with their numbers.

With `alpha` a color can let something through, and with `swatches` a page gives its own colors. In Chrome and Edge a reader can take a color from the screen.

**A color panel,** `<cuttle-color-panel>`: the same designs without the field. It stays open on a page, or goes in a popover for a small button in a toolbar.
