/** Charts to look at: every shape, with everything that can be in one. */

const ROWS = `[{ month: "Jan", web: 20, shop: 30 }, { month: "Feb", web: 25, shop: 10 }, { month: "Mar", web: 40, shop: 20 }]`;

/** One chart. `settings` is JavaScript. */
export const chartOf = (id: string, attributes: string, settings: string): string =>
  `<cuttle-chart id="${id}" label="Sales ${id}" ${attributes}></cuttle-chart>
  <script>Object.assign(document.getElementById("${id}"), { rows: ${ROWS}, ${settings} });</script>`;

/** One donut. */
export const donutOf = (id: string, attributes: string, settings: string): string =>
  `<cuttle-donut id="${id}" label="Visits ${id}" ${attributes}></cuttle-donut>
  <script>Object.assign(document.getElementById("${id}"), { segments: [
    { label: "Phone", value: 58 }, { label: "Computer", value: 35 }, { label: "Tablet", value: 4 }, { label: "Watch", value: 3 },
  ], ${settings} });</script>`;

/** The first one is what the tests point at. */
export const CHARTS: string = [
  chartOf(
    "bars",
    `shape="bars" stacked`,
    `targets: [{ value: 45, label: "Goal" }], series: [{ key: "web" }, { key: "shop" }]`,
  ),
  chartOf("lines", `names="lines"`, ""),
  chartOf("areas", `shape="area" patterns`, `hiddenSeries: ["shop"]`),
  chartOf("dots", `shape="dots"`, ""),
  chartOf("table", "table", ""),
  donutOf("devices", "", ""),
  donutOf("pie", `shape="pie" patterns other-below="20"`, ""),
  `<cuttle-chart label="Nothing"></cuttle-chart><cuttle-donut label="No parts"></cuttle-donut>
  <cuttle-chart id="later" label="Later" x-type="time" time-zone="UTC"></cuttle-chart>
  <script>Object.assign(document.getElementById("later"), {
    rows: [0, 1, 2, 3].map((at) => ({ time: at * 3600000, a: at, b: 3 - at })), from: 0, time: 5400000,
  });</script>`,
].join("\n");
