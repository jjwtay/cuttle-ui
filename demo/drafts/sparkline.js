/** Draws sparklines in the three places where they are used: a card, a text and a data grid. */
import { chance, choice, euro, make, whole } from "./tools.js";

const SVG = "http://www.w3.org/2000/svg";

/**
 * A round line through points that are equally far apart. It never goes higher or lower than the
 * points themselves. Our own, so that a sparkline needs no other package.
 */
const roundLine = (points) => {
  const steps = points.slice(1).map(([, y], at) => y - points[at][1]);
  const inner = steps.slice(1).map((step, at) => {
    const before = steps[at];
    if (before * step <= 0) return 0;
    const least = Math.min(Math.abs(before), Math.abs(step), Math.abs(before + step) / 4);
    return 2 * Math.sign(step) * least;
  });
  const slopes = [
    inner.length ? (3 * steps[0] - inner[0]) / 2 : steps[0],
    ...inner,
    inner.length ? (3 * steps.at(-1) - inner.at(-1)) / 2 : steps.at(-1),
  ];
  const third = (points[1][0] - points[0][0]) / 3;
  const curves = points.slice(1).map(([x, y], at) => {
    const [x0, y0] = points[at];
    return `C${x0 + third} ${y0 + slopes[at] / 3} ${x - third} ${y - slopes[at + 1] / 3} ${x} ${y}`;
  });
  return `M${points[0].join(" ")}${curves.join("")}`;
};

/** A sparkline as wide as its place. The dot is at the last value. */
class DraftSparkline extends HTMLElement {
  #values = [];
  #kind = "line";

  set values(values) {
    this.#values = values;
    this.#draw();
  }
  set kind(kind) {
    this.#kind = kind;
    this.#draw();
  }
  /** What the data grid gives a cell. */
  set cell({ value }) {
    if (value !== this.#values) this.values = value;
  }

  #draw() {
    const values = this.#values;
    if (values.length < 2) return;
    const isBars = this.#kind === "bars";
    const low = Math.min(...values, ...(isBars ? [0] : []));
    const high = Math.max(...values);
    // A little room, so that the line is not cut off.
    const y = (value) => 94 - (88 * (value - low)) / (high - low || 1);
    const svg = document.createElementNS(SVG, "svg");
    svg.setAttribute("viewBox", "0 0 100 100");
    svg.setAttribute("preserveAspectRatio", "none");
    const add = (className, d) => {
      const path = document.createElementNS(SVG, "path");
      path.setAttribute("class", className);
      path.setAttribute("d", d);
      svg.append(path);
    };
    if (isBars) {
      const width = 100 / values.length;
      const bar = (value, at) =>
        `M${at * width + width * 0.15} 100V${y(value)}h${width * 0.7}V100Z`;
      add("bars", values.slice(0, -1).map(bar).join(""));
      add("bars last", bar(values.at(-1), values.length - 1));
    } else {
      const line = roundLine(
        values.map((value, at) => [(100 * at) / (values.length - 1), y(value)]),
      );
      if (this.#kind === "area") add("area", `${line}V100H0Z`);
      add("line", line);
    }
    this.replaceChildren(svg);
    if (!isBars) {
      const dot = document.createElement("i");
      dot.style.top = `${y(values.at(-1))}%`;
      this.append(dot);
    }
    this.setAttribute("role", "img");
    this.setAttribute(
      "aria-label",
      `From ${whole(values[0])} to ${whole(values.at(-1))}, lowest ${whole(Math.min(...values))}, highest ${whole(Math.max(...values))}`,
    );
  }
}
customElements.define("draft-sparkline", DraftSparkline);

/** Values that go up or down, with some chance in them. */
const walk = (seed, from, to, count = 24) => {
  const next = chance(seed);
  return Array.from({ length: count }, (_, at) => {
    const straight = from + ((to - from) * at) / (count - 1);
    return Math.round(straight + (next() - 0.5) * Math.abs(to - from + from * 0.2) * 0.7);
  });
};
const CARDS = [
  ["Revenue", walk(7, 38_000, 58_000), euro, true],
  ["New customers", walk(21, 420, 510), whole, true],
  ["Open requests", walk(5, 180, 96), whole, false],
];

const card = ([title, values, format, isUpGood]) => {
  const change = values.at(-1) / values[0] - 1;
  const isGood = change > 0 === isUpGood;
  const share = Math.abs(change).toLocaleString("en", { style: "percent" });
  const element = make(`<cuttle-card>
    <span slot="title">${title}</span>
    <div class="number">${format(values.at(-1))}</div>
    <div class="change" data-good="${isGood}">${change > 0 ? "▲ Up" : "▼ Down"} ${share} in 24 weeks</div>
    <draft-sparkline></draft-sparkline>
  </cuttle-card>`);
  element.querySelector("draft-sparkline").values = values;
  return element;
};

const grid = () => {
  const cities = ["Bergen", "Hamburg", "Lisbon", "Osaka", "Quito", "Turin"];
  const element = make(
    `<cuttle-data-grid label="Orders of each city" borders="rows"></cuttle-data-grid>`,
  );
  element.cellWidgets = { trend: "draft-sparkline" };
  element.uiSchema = {
    id: { hide: true },
    city: { title: "City", rowHeader: true, width: 160 },
    trend: { title: "Last 24 weeks", cell: "trend", width: 200, sort: false, filter: false },
    orders: { title: "Orders now", width: 160 },
    before: { title: "24 weeks ago", width: 170 },
  };
  element.rows = cities.map((city, id) => {
    const trend = walk(id * 13 + 3, 60 + id * 25, 190 - id * 18);
    return { id, city, trend, orders: trend.at(-1), before: trend[0] };
  });
  return element;
};

export const draw = (stage, options) => {
  const cards = make(`<div><h2>In a card</h2><div class="spark-cards"></div></div>`);
  cards.lastElementChild.append(...CARDS.map(card));
  const text = make(`<div><h2>In a text</h2><p class="spark-text">Revenue
    <draft-sparkline></draft-sparkline> went up, while the open requests
    <draft-sparkline></draft-sparkline> went down.</p></div>`);
  const [up, down] = text.querySelectorAll("draft-sparkline");
  up.values = CARDS[0][1];
  down.values = CARDS[2][1];
  const table = make(`<div><h2>In a data grid</h2></div>`);
  table.append(grid());
  stage.append(cards, text, table);
  options.append(
    choice("Kind", { line: "Line", area: "Area", bars: "Bars" }, "line", (kind) => {
      for (const one of stage.querySelectorAll(".spark-cards draft-sparkline, p draft-sparkline"))
        one.kind = kind;
    }),
  );
};
