# The Charts

Charts for what most apps show: where a number is going, how full something is, and how numbers compare. The [playground](https://jjwtay.github.io/cuttle-ui/demo/playground/index.html?component=sparkline) has live examples of everything on this page.

## A sparkline

`<cuttle-sparkline>` is a small line without axes, for in a card, a text or a table:

```html
<script type="module">
  import "cuttle-ui/sparkline.js";
</script>

<cuttle-sparkline label="Revenue" values="38 41 39 44 47 52 58"></cuttle-sparkline>
```

- **`shape`** is `line`, `area` or `bars`.
- **It says where a number is going, and not what it is.** Write that number beside it.
- **It fills the size that you give it,** with `width` and `height` in the CSS of your page.
- **`values` can also be a property,** with a list of numbers. `null` leaves a gap.
- **Always give it a `label`.** A screen reader gets that, with the first, the last, the lowest and the highest value.

In a [data grid](./data-grid.md) it can be a cell, without any code. The value in the data is the list of numbers:

```js
grid.cellWidgets = { trend: "cuttle-sparkline" };
grid.uiSchema = { trend: { cell: "trend" } };
grid.rows = [{ id: 1, city: "Bergen", trend: [60, 74, 69, 88, 97, 120] }];
```

## How numbers are written

They follow the language of the page, or `locale`. For a currency or a unit, give `format` the options of [`Intl.NumberFormat`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat/NumberFormat), or a function:

```js
sparkline.format = { style: "currency", currency: "EUR" };
sparkline.format = (value) => `${value} km`;
```

## Colors

A color theme has eight colors for the series of a chart, `--cuttle-color-series-1` to `--cuttle-color-series-8`. They can be seen on the background of the theme, and neighbors look different, also to somebody who does not see red or green. For one chart you can set another one:

```css
#requests {
  --cuttle-color-series-1: var(--cuttle-color-series-3);
}
```
