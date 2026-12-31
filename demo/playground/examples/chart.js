/** The examples of the chart. */

const MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
const WEB = [24, 27, 26, 32, 35, 33, 40, 44, 41, 48, 53, 56];
const SHOP = [36, 34, 35, 33, 34, 30, 31, 29, 32, 30, 27, 31];
const PHONE = [11, 12, 10, 13, 11, 10, 8, 9, 7, 8, 7, 6];

/** The rows as text, one on each line. */
const rowsOf = (count, keys) => {
  const values = { web: WEB, shop: SHOP, phone: PHONE };
  return MONTHS.slice(0, count)
    .map((month, at) => {
      const numbers = keys.map((key) => `${key}: ${values[key][at] * 1000}`);
      return `    { month: "${month}", ${numbers.join(", ")} },`;
    })
    .join("\n");
};
const EURO = `{ style: "currency", currency: "EUR", maximumFractionDigits: 0 }`;
const START = `  const chart = document.querySelector("cuttle-chart");`;

export const chart = {
  name: "chart",
  title: "Chart",
  category: "Charts",
  needs: ["d3-shape", "d3-array"],
  text: "Lines, areas, bars and dots, also together. Point at it, or go to it with Tab and use the arrow keys, for the values. The legend hides a series, and the button shows everything as a table.",
  examples: [
    {
      title: "Lines",
      text: "Give it rows with the same keys, as from a database. Every key with numbers is a series.",
      wide: true,
      code: `<cuttle-chart label="Sales in each month"></cuttle-chart>

<script type="module">
${START}
  chart.format = ${EURO};
  chart.rows = [
${rowsOf(12, ["web", "shop", "phone"])}
  ];
</script>`,
    },
    {
      title: "Areas on each other",
      text: "stacked shows the parts and the whole. series says which keys there are, what they are called, and in which order.",
      wide: true,
      code: `<cuttle-chart label="Sales in each month" shape="area" stacked></cuttle-chart>

<script type="module">
${START}
  chart.format = ${EURO};
  chart.series = [
    { key: "shop", label: "Shops" },
    { key: "web", label: "Website" },
    { key: "phone", label: "Phone" },
  ];
  chart.rows = [
${rowsOf(12, ["web", "shop", "phone"])}
  ];
</script>`,
    },
    {
      title: "Bars",
      text: "Beside each other to compare the parts, and on each other to compare the whole.",
      wide: true,
      code: `<style>
  body { display: grid; gap: 16px; }
</style>

<cuttle-toggle-group label="Bars" size="small" value="beside">
  <cuttle-toggle value="beside">Beside each other</cuttle-toggle>
  <cuttle-toggle value="stacked">On each other</cuttle-toggle>
</cuttle-toggle-group>
<cuttle-chart label="Sales in each quarter" shape="bars"></cuttle-chart>

<script type="module">
${START}
  chart.format = ${EURO};
  chart.rows = [
    { quarter: "Q1", web: 77000, shop: 105000, phone: 33000 },
    { quarter: "Q2", web: 100000, shop: 97000, phone: 34000 },
    { quarter: "Q3", web: 125000, shop: 92000, phone: 24000 },
    { quarter: "Q4", web: 157000, shop: 88000, phone: 21000 },
  ];
  document.querySelector("cuttle-toggle-group").addEventListener("change", (event) => {
    chart.stacked = event.target.value === "stacked";
  });
</script>`,
    },
    {
      title: "Bars that lie down",
      text: "For long names. Its height is yours to set.",
      wide: true,
      code: `<cuttle-chart
  label="People in each team"
  shape="bars"
  horizontal
  style="height: 320px"
></cuttle-chart>

<script type="module">
${START}
  chart.rows = [
    { team: "Customer service", people: 184 },
    { team: "Development", people: 141 },
    { team: "Warehouse and transport", people: 122 },
    { team: "Sales", people: 87 },
    { team: "Finance", people: 34 },
  ];
</script>`,
    },
    {
      title: "Bars and a line, with a target",
      text: "A series can have a shape of its own. targets are lines across the chart, such as a goal.",
      wide: true,
      code: `<cuttle-chart label="Sales on the website"></cuttle-chart>

<script type="module">
${START}
  chart.format = ${EURO};
  chart.targets = [{ value: 45000, label: "Goal" }];
  chart.series = [
    { key: "now", label: "This year", shape: "bars" },
    { key: "before", label: "Last year" },
  ];
  chart.rows = [
${MONTHS.map(
  (month, at) =>
    `    { month: "${month}", now: ${WEB[at] * 1000}, before: ${26_000 + at * 1100} },`,
).join("\n")}
  ];
</script>`,
    },
    {
      title: "Dots",
      text: "For how two numbers go together. x is the one that goes from left to right. A row does not need every key.",
      wide: true,
      code: `<cuttle-chart label="Size and price of houses" shape="dots" x="size"></cuttle-chart>

<script type="module">
${START}
  chart.format = { notation: "compact", style: "currency", currency: "EUR" };
  chart.xFormat = (value) => value + " m²";
  chart.series = [
    { key: "center", label: "In the center" },
    { key: "outside", label: "Outside" },
  ];
  // Houses that do not exist, always the same ones.
  let state = 11;
  const chance = () => (state = (state * 16807) % 2147483647) / 2147483647;
  chart.rows = Array.from({ length: 80 }, (_, at) => {
    const size = Math.round(40 + chance() * 130);
    const isCenter = at % 2 === 0;
    const price = size * (isCenter ? 4400 : 2600) + 60000 + (chance() - 0.5) * 130000;
    return { size, [isCenter ? "center" : "outside"]: Math.round(price) };
  });
</script>`,
    },
    {
      title: "With the player",
      text: "Give it what the player says in cuttle-time. What is later shows faintly, and the legend has the values of now.",
      wide: true,
      code: `<style>
  cuttle-player { margin-top: 12px; }
</style>

<cuttle-chart label="Temperature" x="time" x-type="time" time-zone="UTC"></cuttle-chart>
<cuttle-player label="Temperature" time-zone="UTC" speed="7200"></cuttle-player>

<script type="module">
${START}
  const player = document.querySelector("cuttle-player");
  const HOUR = 3_600_000;
  const start = Date.UTC(2026, 11, 29);
  const valueAt = (at, shift) =>
    4 + 7 * Math.sin(at / 46 + shift) + 1.5 * Math.sin(at / 11 + shift * 5);

  chart.format = { style: "unit", unit: "celsius", minimumFractionDigits: 1, maximumFractionDigits: 1 };
  chart.rows = Array.from({ length: 289 }, (_, at) => ({
    time: start + (at * HOUR) / 12,
    harbor: valueAt(at, 4.4),
    hill: valueAt(at, 3.9) - 3,
  }));
  Object.assign(player, { min: start, max: start + 24 * HOUR, time: start + 7 * HOUR });
  Object.assign(chart, { from: start, time: start + 7 * HOUR });
  player.addEventListener("cuttle-time", ({ detail }) => {
    chart.from = detail.from;
    chart.time = detail.time;
  });
</script>`,
    },
    {
      title: "Names, round lines and patterns",
      text: "With names at the lines there is no legend. Patterns help who does not see all colors, and on paper. In high contrast mode they always show.",
      wide: true,
      code: `<style>
  body { display: grid; gap: 16px; }
  .choices { display: flex; flex-wrap: wrap; gap: 8px 24px; }
</style>

<div class="choices">
  <cuttle-checkbox name="lines" checked>Names at the lines</cuttle-checkbox>
  <cuttle-checkbox name="smooth">Round lines</cuttle-checkbox>
  <cuttle-checkbox name="patterns">Patterns</cuttle-checkbox>
</div>
<cuttle-chart label="Sales in each month" names="lines"></cuttle-chart>

<script type="module">
${START}
  chart.format = { notation: "compact", style: "currency", currency: "EUR" };
  chart.rows = [
${rowsOf(12, ["web", "shop", "phone"])}
  ];
  addEventListener("change", ({ target }) => {
    if (target.name === "lines") chart.names = target.checked ? "lines" : "legend";
    if (target.name === "smooth") chart.smooth = target.checked;
    if (target.name === "patterns") chart.patterns = target.checked;
  });
</script>`,
    },
    {
      title: "Press a bar",
      text: "cuttle-click says which row and which series the reader has pressed, also with Enter. What you put in the slot tools is beside the button for the table.",
      wide: true,
      code: `<cuttle-chart label="Sales in each month" shape="bars" stacked>
  <cuttle-button slot="tools" size="small" variant="outline">All months</cuttle-button>
</cuttle-chart>
<output>Press a bar.</output>

<script type="module">
${START}
  const output = document.querySelector("output");
  chart.rows = [
${rowsOf(6, ["web", "shop"])}
  ];
  chart.addEventListener("cuttle-click", ({ detail }) => {
    const { row, key, value } = detail;
    output.textContent = key ? row.month + ", " + key + ": " + value : row.month;
  });
</script>`,
    },
    {
      title: "Your own look",
      text: "Every piece is a part for your CSS, and a series can have a color of its own.",
      wide: true,
      code: `<style>
  cuttle-chart::part(grid-line) { stroke-dasharray: 2 4; }
  cuttle-chart::part(line) { stroke-width: 4px; }
  cuttle-chart::part(label) { font-size: 1.25rem; }
</style>

<cuttle-chart shape="area" smooth>
  <span slot="label">Visitors <small>in the last 6 months</small></span>
</cuttle-chart>

<script type="module">
${START}
  chart.series = [{ key: "web", label: "Visitors", color: "var(--cuttle-color-success)" }];
  chart.rows = [
${rowsOf(6, ["web"])}
  ];
</script>`,
    },
  ],
};
