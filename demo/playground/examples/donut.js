/** The examples of the donut. */

const VISITS = `[
    { label: "Phone", value: 58000 },
    { label: "Computer", value: 35000 },
    { label: "Tablet", value: 7000 },
  ]`;
const COSTS = `[
    { label: "Salaries", value: 412000 },
    { label: "Rent", value: 168000 },
    { label: "Transport", value: 121000 },
    { label: "Marketing", value: 87000 },
    { label: "Software", value: 41000 },
    { label: "Travel", value: 23000 },
    { label: "Insurance", value: 17000 },
    { label: "Phone", value: 9000 },
  ]`;
const EURO = `{ style: "currency", currency: "EUR", maximumFractionDigits: 0 }`;
const START = `  const donut = document.querySelector("cuttle-donut");`;

export const donut = {
  name: "donut",
  title: "Donut",
  category: "Charts",
  needs: ["d3-shape"],
  text: "The parts of a whole. Point at a part or its name, or go to it with Tab and use the arrow keys. Use it for a few parts that differ a lot. Bars that lie down are better to compare many.",
  examples: [
    {
      title: "Donut",
      text: "The legend has every value and its share, so nothing is only to be seen in the circle.",
      wide: true,
      code: `<cuttle-donut label="Visits by device"></cuttle-donut>

<script type="module">
${START}
  donut.segments = ${VISITS};
</script>`,
    },
    {
      title: "Pie",
      wide: true,
      code: `<cuttle-donut label="Visits by device" shape="pie"></cuttle-donut>

<script type="module">
${START}
  donut.segments = ${VISITS};
</script>`,
    },
    {
      title: "Small parts",
      text: "All of them show by default. With other-below, those under that many percent go together as Other, and the legend still names them.",
      wide: true,
      code: `<style>
  body { display: grid; gap: 16px; }
</style>

<cuttle-checkbox>Small parts together</cuttle-checkbox>
<cuttle-donut label="Costs in 2026"></cuttle-donut>

<script type="module">
${START}
  donut.format = ${EURO};
  donut.segments = ${COSTS};
  document.querySelector("cuttle-checkbox").addEventListener("change", (event) => {
    donut.otherBelow = event.target.checked ? 6 : 0;
  });
</script>`,
    },
    {
      title: "Patterns",
      text: "They help who does not see all colors, and on paper. In high contrast mode they always show.",
      wide: true,
      code: `<cuttle-donut label="Visits by device" patterns></cuttle-donut>

<script type="module">
${START}
  donut.segments = ${VISITS};
</script>`,
    },
    {
      title: "Your own texts, colors and size",
      text: "The slots value and note are in the middle, until the reader looks at a part.",
      wide: true,
      code: `<style>
  cuttle-donut::part(plot) { width: 280px; }
</style>

<cuttle-donut>
  <span slot="label">Tickets <small>this week</small></span>
  <span slot="value">82%</span>
  <span slot="note">was solved in a day</span>
</cuttle-donut>

<script type="module">
${START}
  donut.segments = [
    { label: "In a day", value: 246, color: "var(--cuttle-color-success)" },
    { label: "Later", value: 42, color: "var(--cuttle-color-warning)" },
    { label: "Open", value: 12, color: "var(--cuttle-color-danger)" },
  ];
</script>`,
    },
    {
      title: "Press a part",
      text: "cuttle-click says which one, also with Enter. There are several when small ones are together.",
      wide: true,
      code: `<cuttle-donut label="Costs in 2026" other-below="6"></cuttle-donut>
<output>Press a part.</output>

<script type="module">
${START}
  donut.segments = ${COSTS};
  donut.addEventListener("cuttle-click", ({ detail }) => {
    const names = detail.segments.map(({ label }) => label);
    document.querySelector("output").textContent = names.join(", ");
  });
</script>`,
    },
  ],
};
