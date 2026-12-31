/** The examples of the charts. */
import { COLUMN } from "./shared.js";

/** One value for each week. */
const REVENUE = "38 41 39 44 47 43 46 52 50 49 55 53 58";
const REQUESTS = "180 171 176 160 164 149 155 141 128 133 119 104 96";

export const sparkline = {
  name: "sparkline",
  title: "Sparkline",
  category: "Charts",
  text: "Where a number is going, in the size of a word: in a card, a text or a table. It has no axes, so write the number itself beside it.",
  examples: [
    {
      title: "Line, area and bars",
      text: "It fills the width and the height that you give it. The last value stands out.",
      code: `${COLUMN}<cuttle-sparkline label="Revenue" values="${REVENUE}"></cuttle-sparkline>
<cuttle-sparkline shape="area" label="Revenue" values="${REVENUE}" style="width: 240px; height: 56px"></cuttle-sparkline>
<cuttle-sparkline shape="bars" label="Revenue" values="${REVENUE}" style="width: 240px; height: 56px"></cuttle-sparkline>`,
    },
    {
      title: "In a card",
      code: `<style>
  body { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; }
  strong { font-size: 28px; }
  p { margin: 4px 0 12px; }
  .good { color: var(--cuttle-color-success-text); }
  cuttle-sparkline { width: calc(100% - 6px); height: 56px; }
</style>

<cuttle-card>
  <span slot="title">Revenue</span>
  <strong>€58,000</strong>
  <p class="good">▲ 53% more than 12 weeks ago</p>
  <cuttle-sparkline shape="area" label="Revenue in thousands of euros" values="${REVENUE}"></cuttle-sparkline>
</cuttle-card>
<cuttle-card>
  <span slot="title">Open requests</span>
  <strong>96</strong>
  <p class="good">▼ 47% fewer than 12 weeks ago</p>
  <cuttle-sparkline shape="area" label="Open requests" values="${REQUESTS}"></cuttle-sparkline>
</cuttle-card>`,
    },
    {
      title: "In a text",
      code: `<style>
  p { max-width: 60ch; line-height: 2; }
  cuttle-sparkline { width: 72px; height: 20px; margin-inline: 4px 8px; }
</style>

<p>
  Revenue <cuttle-sparkline label="Revenue" values="${REVENUE}"></cuttle-sparkline>
  went up, while the open requests
  <cuttle-sparkline label="Open requests" values="${REQUESTS}"></cuttle-sparkline> went down.
</p>`,
    },
    {
      title: "In a data grid",
      text: "It is ready to be the component of a cell. The value in the data is the list of numbers.",
      code: `<cuttle-data-grid label="Orders of each city" borders="rows" style="height: 240px"></cuttle-data-grid>

<script type="module">
  const grid = document.querySelector("cuttle-data-grid");
  grid.cellWidgets = { trend: "cuttle-sparkline" };
  grid.uiSchema = {
    id: { hide: true },
    city: { title: "City", rowHeader: true, width: 140 },
    trend: { title: "Last weeks", cell: "trend", width: 140, sort: false, filter: false },
    orders: { title: "Orders now", width: 140 },
  };
  grid.rows = [
    { id: 1, city: "Bergen", trend: [60, 74, 69, 88, 97, 120], orders: 120 },
    { id: 2, city: "Lisbon", trend: [110, 104, 121, 96, 88, 91], orders: 91 },
    { id: 3, city: "Osaka", trend: [40, 42, 39, 41, 44, 42], orders: 42 },
  ];
</script>`,
    },
    {
      title: "Another color, a gap and a format",
      text: "null leaves a gap. format takes the options of Intl.NumberFormat, or a function. A screen reader gets the first, the last, the lowest and the highest value with it. The color is that of the first series, which you can set for one element.",
      code: `<cuttle-sparkline
  label="Temperature"
  style="width: 240px; height: 56px; --cuttle-color-series-1: var(--cuttle-color-series-3)"
></cuttle-sparkline>

<script type="module">
  const sparkline = document.querySelector("cuttle-sparkline");
  sparkline.values = [4, 6, 5, 8, null, null, 9, 12, 11, 7];
  sparkline.format = { style: "unit", unit: "celsius" };
</script>`,
    },
  ],
};
