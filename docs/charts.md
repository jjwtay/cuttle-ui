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

In a [data grid](./data-grid.md) it can be a cell. Import it, because the grid does not. The value in the data is the list of numbers:

```js
import "cuttle-ui/sparkline.js";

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

## What the chart and the donut need

The math of their lines, axes and circles comes from [d3](https://d3js.org). Only these two widgets use it, so your app installs it itself:

| Widget           | Install                         |
| ---------------- | ------------------------------- |
| `<cuttle-chart>` | `npm install d3-shape d3-array` |
| `<cuttle-donut>` | `npm install d3-shape`          |

In a page without a build step, also add them to the import map. `d3-path` comes with `d3-shape`, and only the chart needs `d3-array`. These files are in `d3-shape` 3.2.1 and `d3-array` 3.2.5, and newer:

```html
<script type="importmap">
  {
    "imports": {
      "cuttle-ui/": "/node_modules/cuttle-ui/dist/",
      "d3-shape": "/node_modules/d3-shape/dist/d3-shape.mjs",
      "d3-path": "/node_modules/d3-path/dist/d3-path.mjs",
      "d3-array": "/node_modules/d3-array/dist/d3-array.mjs"
    }
  }
</script>
```

## A chart

`<cuttle-chart>` shows lines, areas, bars and dots, also together. It needs [two more packages](#what-the-chart-and-the-donut-need).

Give it rows with the same keys, as from a database:

```html
<cuttle-chart label="Sales in each month"></cuttle-chart>

<script type="module">
  import "cuttle-ui/chart.js";

  const chart = document.querySelector("cuttle-chart");
  chart.format = { style: "currency", currency: "EUR", maximumFractionDigits: 0 };
  chart.rows = [
    { month: "Jan", web: 24000, shop: 36000 },
    { month: "Feb", web: 27000, shop: 34000 },
    { month: "Mar", web: 26000, shop: 35000 },
  ];
</script>
```

- **`x`** is the key of what the rows are about. Default: the first one.
- **`series`** says which keys to show, in which order: `{ key, label, shape, color }`. Default: every key with numbers.
- **`shape`** is `line`, `area`, `bars` or `dots`. A series can have one of its own, such as a line over bars.
- **`stacked`** puts bars or areas on each other, and **`horizontal`** lets bars lie down, for long names.
- **`targets`** are lines across the chart: `[{ value: 45000, label: "Goal" }]`.
- **Set another list to change the data.** What you change inside a list does not show.

**What goes from left to right** is a group by default, such as a month, and all have the same room. Numbers and times get a real axis, where a gap in the data is a gap in the chart:

```html
<cuttle-chart x="time" x-type="time" time-zone="Europe/Oslo"></cuttle-chart>
```

- **Times are numbers,** in milliseconds, as from `Date.now()`.
- **`xFormat`** says how to write them: the options of `Intl.DateTimeFormat` or `Intl.NumberFormat`, or a function.
- **A chart can have many rows:** a line of 100,000 takes less than a tenth of a second.

**The reader** hides a series with a press on its name in the legend, and gets a table with every value from the button. Your page can follow both, and what is pressed:

```js
chart.addEventListener("change", () => save(chart.hiddenSeries));
chart.addEventListener("cuttle-click", ({ detail }) => open(detail.row, detail.key));
```

### With the player

A chart of times can follow the [player](./player.md). What is later shows faintly, and the legend has the values of now:

```js
player.addEventListener("cuttle-time", ({ detail }) => {
  chart.from = detail.from;
  chart.time = detail.time;
});
```

### Not in it

- **Two scales for the values.** Where the lines cross then means nothing. Use two charts, one under the other.
- **More than eight series.** The ninth has the first color again. Put small ones together, or use more charts.

## A donut

`<cuttle-donut>` shows the parts of a whole, with a legend that says how much each one is. It needs [one more package](#what-the-chart-and-the-donut-need).

```html
<cuttle-donut label="Visits by device"></cuttle-donut>

<script type="module">
  import "cuttle-ui/donut.js";

  document.querySelector("cuttle-donut").segments = [
    { label: "Phone", value: 58 },
    { label: "Computer", value: 35 },
    { label: "Tablet", value: 7 },
  ];
</script>
```

- **`shape="pie"`** has no hole.
- **`other-below="5"`** puts all parts smaller than 5% together as "Other". The legend still names them.
- **The middle has the sum.** The slots `value` and `note` replace it and the text under it.
- **A press on a part** sends `cuttle-click`, with the part in `detail.segments`.
- **Its size** is that of its part `plot`: `cuttle-donut::part(plot) { width: 300px; }`.

A circle is good for a few parts that differ a lot. To compare many parts, or some that are almost the same, use a chart with bars that lie down.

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
