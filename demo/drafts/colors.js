/** The eight trial colors: by themselves, on each other, as lines, and as others see them. */
import { chart } from "./chart-view.js";
import { chance, choice, colorOf, make, whole } from "./tools.js";

const EIGHT = [0, 1, 2, 3, 4, 5, 6, 7];
/** How somebody sees them who does not see all colors. From Machado and others, 2009. */
const EYES = {
  deuteranopia: "0.367 0.861 -0.228 0 0 0.280 0.673 0.047 0 0 -0.012 0.043 0.969 0 0 0 0 0 1 0",
  protanopia: "0.152 1.053 -0.205 0 0 0.115 0.786 0.099 0 0 -0.004 -0.048 1.052 0 0 0 0 0 1 0",
  tritanopia: "1.256 -0.077 -0.179 0 0 -0.078 0.931 0.148 0 0 0.005 0.691 0.304 0 0 0 0 0 1 0",
};
const filters = () =>
  make(
    `<svg class="visually-hidden" aria-hidden="true">${Object.entries(EYES)
      .map(
        ([name, values]) =>
          `<filter id="${name}"><feColorMatrix type="matrix" values="${values}"/></filter>`,
      )
      .join("")}</svg>`,
  );

export const draw = (stage, options) => {
  const next = chance(29);
  const series = EIGHT.map((index) => ({ key: `s${index}`, label: `Series ${index + 1}` }));
  const rows = "Jan Feb Mar Apr May Jun Jul Aug".split(" ").map((month, at) => {
    const values = series.map(({ key }, index) => [
      key,
      Math.round(12 + index * 11 + Math.sin(at / 1.7 + index) * 9 + next() * 7),
    ]);
    return { month, ...Object.fromEntries(values) };
  });
  const base = { rows, x: { key: "month", type: "group" }, format: whole };
  const swatches = make(
    `<div class="swatches">${EIGHT.map((index) => `<div><i style="background:${colorOf(index)}"></i>${index + 1}</div>`).join("")}</div>`,
  );
  const charts = make(`<div class="charts"></div>`);
  const views = [
    chart({ ...base, title: "Lines", series: series.map((one) => ({ ...one, type: "line" })) }),
    chart({
      ...base,
      title: "Bars on each other",
      isStacked: true,
      series: series.map((one) => ({ ...one, type: "bar" })),
    }),
  ];
  charts.append(...views.map(({ element }) => element));
  stage.append(filters(), swatches, charts);
  options.append(
    choice(
      "Seen by",
      {
        all: "Everybody",
        deuteranopia: "No green",
        protanopia: "No red",
        tritanopia: "No blue",
        gray: "In gray",
      },
      "all",
      (eyes) => {
        const filter = { all: "", gray: "grayscale(1)" }[eyes] ?? `url(#${eyes})`;
        for (const one of [swatches, charts]) one.style.filter = filter;
      },
    ),
    choice("Patterns", { no: "No", yes: "Yes" }, "no", (value) => {
      for (const view of views) view.set({ hasPatterns: value === "yes" });
    }),
  );
};
