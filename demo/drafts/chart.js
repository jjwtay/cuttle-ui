/** Six charts to look at. `chart-view.js` draws them. */
import { chart } from "./chart-view.js";
import { chance, choice, euro, make, whole } from "./tools.js";

const MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
const SHOPS = [
  { key: "web", label: "Website" },
  { key: "shop", label: "Shops" },
  { key: "phone", label: "Phone" },
];
const next = chance(11);
const SALES = MONTHS.map((month, at) => ({
  month,
  web: Math.round(22_000 + at * 2600 + next() * 6000),
  shop: Math.round(31_000 - at * 500 + next() * 7000),
  phone: Math.round(9000 + Math.sin(at / 2) * 2500 + next() * 2500),
}));
const QUARTERS = [0, 3, 6, 9].map((from, at) => {
  const sum = (key) => SALES.slice(from, from + 3).reduce((all, row) => all + row[key], 0);
  return { quarter: `Q${at + 1}`, web: sum("web"), shop: sum("shop"), phone: sum("phone") };
});
const TEAMS = [
  ["Customer service", 184],
  ["Development", 141],
  ["Warehouse and transport", 122],
  ["Sales", 87],
  ["Finance", 34],
].map(([team, people]) => ({ team, people }));
const HOUSES = ["center", "outside"]
  .flatMap((place, at) =>
    Array.from({ length: 45 }, () => {
      const size = 40 + next() * 130;
      const price = size * (at ? 2.6 : 4.4) + 60 + (next() - 0.5) * 130;
      return { size: Math.round(size), [place]: Math.round(price) };
    }),
  )
  .toSorted((a, b) => a.size - b.size);

const HOUR = 3_600_000;
const START = Date.UTC(2026, 11, 29);
const STATIONS = [
  { key: "harbor", label: "Harbor" },
  { key: "hill", label: "Hill" },
  { key: "airport", label: "Airport" },
];
const DAY = Array.from({ length: 289 }, (_, at) => {
  const value = (shift) =>
    4 + 7 * Math.sin(at / 46 + shift) + 1.5 * Math.sin(at / 11 + shift * 5) - shift * 1.6;
  return { time: START + at * 300_000, harbor: value(4.4), hill: value(3.9), airport: value(5) };
});
const clock = (time) =>
  new Date(time).toLocaleTimeString("en-GB", { timeStyle: "short", timeZone: "UTC" });
const degrees = (value) => `${value.toFixed(1)} °C`;
const month = { key: "month", type: "group" };

const CHARTS = [
  {
    title: "Lines: sales in each month",
    rows: SALES,
    x: month,
    format: euro,
    series: SHOPS.map((one) => ({ ...one, type: "line" })),
  },
  {
    title: "Areas on each other: the same sales",
    rows: SALES,
    x: month,
    format: euro,
    isStacked: true,
    series: SHOPS.map((one) => ({ ...one, type: "area" })),
  },
  {
    title: "Bars: sales in each quarter",
    rows: QUARTERS,
    x: { key: "quarter", type: "group" },
    format: euro,
    series: SHOPS.map((one) => ({ ...one, type: "bar" })),
    hasLayouts: true,
  },
  {
    title: "Bars that lie down: people in each team",
    rows: TEAMS,
    x: { key: "team", type: "group" },
    format: whole,
    isLying: true,
    series: [{ key: "people", label: "People", type: "bar" }],
  },
  {
    title: "Bars and a line, with a target",
    rows: SALES.map((row, at) => ({ ...row, before: 26_000 + at * 1100 })),
    x: month,
    format: euro,
    limit: { value: 45_000, label: "Target" },
    series: [
      { key: "web", label: "Website", type: "bar" },
      { key: "before", label: "Website last year", type: "line" },
    ],
  },
  {
    title: "Dots: size and price of houses",
    rows: HOUSES,
    x: { key: "size", type: "number", format: (value) => `${value} m²` },
    format: (value) => `€${whole(value)}K`,
    series: [
      { key: "center", label: "In the center", type: "dots" },
      { key: "outside", label: "Outside", type: "dots" },
    ],
  },
];

/** A chart that follows our player. */
const following = () => {
  const view = chart({
    title: "Follows the player: temperature of three stations",
    rows: DAY,
    x: {
      key: "time",
      type: "number",
      format: clock,
      ticks: DAY.map(({ time }) => time).filter((_, at) => at % 36 === 0),
    },
    format: degrees,
    series: STATIONS.map((one) => ({ ...one, type: "line" })),
    follow: { from: START, time: START + 7 * HOUR },
  });
  const player = make(`<cuttle-player label="Temperature" time-zone="UTC" loop></cuttle-player>`);
  Object.assign(player, {
    min: START,
    max: START + 24 * HOUR,
    speed: 7200,
    speeds: [1800, 3600, 7200, 14_400],
    time: START + 7 * HOUR,
  });
  player.addEventListener("cuttle-time", ({ detail }) => view.follow(detail));
  const box = make(`<div class="wide"></div>`);
  box.append(view.element, player);
  return { box, view };
};

export const draw = (stage, options) => {
  const charts = make(`<div class="charts"></div>`);
  const views = CHARTS.map(({ hasLayouts, ...settings }) => {
    const view = chart(settings);
    const box = make("<div></div>");
    box.append(view.element);
    if (hasLayouts) {
      box.append(
        choice("Bars", { beside: "Beside each other", stacked: "On each other" }, "beside", (way) =>
          view.set({ isStacked: way === "stacked" }),
        ),
      );
    }
    charts.append(box);
    return view;
  });
  const { box, view } = following();
  charts.append(box);
  views.push(view);
  stage.append(charts);
  const all = (settings) => {
    for (const one of views) one.set(settings);
  };
  options.append(
    choice("Names", { legend: "Legend", lines: "At the lines" }, "legend", (names) =>
      all({ namesAtLines: names === "lines" }),
    ),
    choice("Patterns", { no: "Only in high contrast", yes: "Always" }, "no", (value) =>
      all({ hasPatterns: value === "yes" }),
    ),
    choice("Lines", { round: "Round", straight: "Straight" }, "straight", (value) =>
      all({ isRound: value === "round" }),
    ),
  );
};
