/** Draws a donut or a pie, with a legend that also has the values. */
import { arc, pie } from "d3-shape";
import { draw as svg } from "./chart-marks.js";
import { choice, colorOf, make, percent, whole } from "./tools.js";

const COSTS = [
  ["Salaries", 412],
  ["Rent", 168],
  ["Transport", 121],
  ["Marketing", 87],
  ["Software", 41],
  ["Travel", 23],
  ["Insurance", 17],
  ["Phone", 9],
];
const BROWSERS = [
  ["Phone", 58],
  ["Computer", 35],
  ["Tablet", 7],
];
/** Smaller parts than this go together. */
const SMALL = 0.06;

/** The small parts as one, when there are at least two. It is last, and has a gray color. */
const together = (parts, total) => {
  const isSmall = ([, value]) => value / total < SMALL;
  const small = parts.filter(isSmall);
  if (small.length < 2) return parts;
  const sum = small.reduce((all, [, value]) => all + value, 0);
  return [
    ...parts.filter((part) => !isSmall(part)),
    ["Other", sum, small.map(([name]) => name).join(", ")],
  ];
};

/** The part that an event is about, if any. */
const partOf = ({ target }) => {
  const part = target.closest?.("[data-part]")?.dataset.part;
  return part === undefined ? undefined : Number(part);
};

let count = 0;
const donut = (title, all, format, note) => {
  const id = `donut-${(count += 1)}`;
  const total = all.reduce((sum, [, value]) => sum + value, 0);
  const element = make(`<figure class="donut" aria-labelledby="${id}">
    <figcaption id="${id}">${title}</figcaption>
    <div class="donut-row">
      <div class="donut-plot" tabindex="0" role="group" aria-roledescription="chart"
        aria-label="${title}. Use the arrow keys to go through it"><div class="middle"><b></b><span></span></div></div>
      <ul></ul>
    </div>
    <output class="visually-hidden"></output>
  </figure>`);
  const plot = element.querySelector(".donut-plot");
  const list = element.querySelector("ul");
  let active;
  let parts = all;

  const mark = (index) => {
    active = index;
    for (const one of element.querySelectorAll("[data-part]")) {
      const isOn = Number(one.dataset.part) === index;
      one.toggleAttribute("data-on", isOn);
      one.toggleAttribute("data-off", index !== undefined && !isOn);
    }
    const [name, value] = index === undefined ? [note, total] : parts[index];
    element.querySelector(".middle b").textContent = format(value);
    element.querySelector(".middle span").textContent = name;
    if (index !== undefined && plot.matches(":focus-visible"))
      element.querySelector("output").textContent =
        `${name}: ${format(value)}, ${percent(value / total)}`;
  };
  const draw = ({ isPie, isTogether }) => {
    parts = isTogether ? together(all, total) : all;
    const ring = arc()
      .innerRadius(isPie ? 0 : 66)
      .outerRadius(100)
      .cornerRadius(isPie ? 0 : 3);
    // The parts keep their order, and start at the top.
    const angles = pie()
      .sortValues(null)
      .value(([, value]) => value)(parts);
    const color = (index) =>
      parts[index][2] ? "var(--cuttle-color-on-surface-muted)" : colorOf(index);
    const drawing = svg("svg", { viewBox: "-108 -108 216 216", "aria-hidden": "true" });
    for (const one of angles) {
      const path = svg("path", { d: ring(one), "data-part": one.index });
      path.style.fill = color(one.index);
      drawing.append(path);
    }
    plot.querySelector("svg")?.remove();
    plot.prepend(drawing);
    element.toggleAttribute("data-pie", isPie);
    list.replaceChildren(
      ...parts.map(([name, value, names], index) => {
        const item = make(`<li data-part="${index}"><i></i><span></span><b></b><em></em></li>`);
        item.querySelector("i").style.background = color(index);
        item.querySelector("span").textContent = names ? `${name} (${names})` : name;
        item.querySelector("b").textContent = format(value);
        item.querySelector("em").textContent = percent(value / total);
        return item;
      }),
    );
    mark(undefined);
  };
  element.addEventListener("pointerover", (event) => mark(partOf(event)));
  element.addEventListener("pointerleave", () => mark(undefined));
  plot.addEventListener("blur", () => mark(undefined));
  plot.addEventListener("keydown", (event) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (event.key === "Escape") mark(undefined);
    if (!step) return;
    event.preventDefault();
    const from = active ?? (step > 0 ? -1 : parts.length);
    mark((from + step + parts.length) % parts.length);
  });
  return { element, draw };
};

export const draw = (stage, options) => {
  const donuts = [
    donut("Costs in 2026", COSTS, (value) => `€${whole(value)}K`, "All costs"),
    donut("Visits by device", BROWSERS, (value) => `${value}K`, "All visits"),
  ];
  const box = make(`<div class="donuts"></div>`);
  box.append(...donuts.map(({ element }) => element));
  stage.append(box);
  const settings = { isPie: false, isTogether: false };
  const change = (more) => {
    Object.assign(settings, more);
    for (const one of donuts) one.draw(settings);
  };
  options.append(
    choice("Shape", { donut: "Donut", pie: "Pie" }, "donut", (shape) =>
      change({ isPie: shape === "pie" }),
    ),
    choice("Small parts", { all: "Show all", other: 'Together as "Other"' }, "all", (value) =>
      change({ isTogether: value === "other" }),
    ),
  );
};
