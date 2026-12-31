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

## A meter

`<cuttle-meter>` is a value in a range, as a bar or as an arc: how full a disk is, or how warm a room. For something that goes on until it is done, use `<cuttle-progress>`.

```html
<cuttle-meter label="Disk" value="310" max="500" shows="value" unit=" GB"></cuttle-meter>
<cuttle-meter label="Memory" value="62" shape="arc"></cuttle-meter>
```

**`limits` say from where on something else is true.** They change the color, and write in words what it means:

```js
meter.limits = [
  { from: 0, label: "Enough room" },
  { from: 375, intent: "warning", label: "Almost full" },
  { from: 450, intent: "danger", label: "Full soon" },
];
```

- **`from` is a value,** as `value` and `max` are, and not a percentage.
- **Give every limit a `label`.** The color alone says nothing to somebody who does not see it.
- **Too little can be bad too:** give the lowest one `intent: "danger"`, and a higher one `intent: "success"`.

**`segments` show what fills it,** as one bar with several parts and a legend. All of them together are the value:

```js
meter.segments = [
  { label: "Photos", value: 82 },
  { label: "Apps", value: 54 },
  { label: "Mail", value: 21, color: "var(--cuttle-color-series-5)" },
];
```

## How numbers are written

They follow the language of the page, or `locale`. For a currency or a unit, give `format` the options of [`Intl.NumberFormat`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat/NumberFormat), or a function:

```js
sparkline.format = { style: "currency", currency: "EUR" };
sparkline.format = (value) => `${value} km`;
```

The texts of ours can be in another language with `labels`, such as `meter.labels = { value: "{value} av {max}" }`.

## Patterns

With the attribute `patterns` each part or series gets a pattern too, such as stripes. Then they can be told apart without colors, also in print. In Windows high contrast mode they always have one.

## Colors

A color theme has eight colors for the series of a chart, `--cuttle-color-series-1` to `--cuttle-color-series-8`. They can be seen on the background of the theme, and neighbors look different, also to somebody who does not see red or green. For one chart you can set another one:

```css
#requests {
  --cuttle-color-series-1: var(--cuttle-color-series-3);
}
```
