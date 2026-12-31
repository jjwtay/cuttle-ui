/** Draws meters: a value in a range, as a bar and as an arc, and a bar with parts. */
import { choice, colorOf, make, percent } from "./tools.js";

/** From which share of the range something else is true. */
const LIMITS = [
  { from: 0, intent: "primary", text: "Enough room" },
  { from: 0.75, intent: "warning", text: "Almost full" },
  { from: 0.9, intent: "danger", text: "Full soon" },
];
const TURN = (Math.PI * 2) / 3;
/** The line of the arc. Its length counts as 100, so that a dash is as long as the value. */
const [EDGE, DEEP] = [Math.sin(TURN) * 69, -Math.cos(TURN) * 69];
const ARC = `d="M${-EDGE} ${DEEP}A69 69 0 1 1 ${EDGE} ${DEEP}" pathLength="100"`;

/** A meter. `set` gives it another value. */
const meter = (label, shape, max, unit) => {
  const element = make(`<div class="meter" data-shape="${shape}" role="meter" aria-label="${label}"
      aria-valuemin="0" aria-valuemax="${max}">
    <div class="meter-head"><span>${label}</span><b class="meter-value"></b></div>
    ${
      shape === "arc"
        ? `<svg viewBox="-80 -80 160 124" aria-hidden="true"><path class="track" ${ARC}/><path class="fill" ${ARC}/>${LIMITS.slice(
            1,
          )
            .map(({ from }) => {
              const angle = -TURN + 2 * TURN * from;
              const at = (radius) => `${Math.sin(angle) * radius} ${-Math.cos(angle) * radius}`;
              return `<path class="limit" d="M${at(60)}L${at(78)}"/>`;
            })
            .join("")}</svg>`
        : `<div class="meter-track"><div class="fill"></div>${LIMITS.slice(1)
            .map(({ from }) => `<i class="limit" style="inset-inline-start:${from * 100}%"></i>`)
            .join("")}</div>`
    }
    <div class="meter-state"></div>
  </div>`);
  const fill = element.querySelector(".fill");
  const set = (value) => {
    const share = value / max;
    const { intent, text } = LIMITS.findLast(({ from }) => share >= from);
    element.dataset.intent = intent;
    element.setAttribute("aria-valuenow", value);
    element.setAttribute("aria-valuetext", `${value} of ${max} ${unit}, ${text}`);
    element.querySelector(".meter-value").textContent =
      shape === "arc" ? percent(share) : `${value} of ${max} ${unit}`;
    element.querySelector(".meter-state").textContent = text;
    if (shape === "arc") fill.setAttribute("stroke-dasharray", `${share * 100} 200`);
    else fill.style.width = `${share * 100}%`;
  };
  return { element, set };
};

const PARTS = [
  ["Photos", 82],
  ["Apps", 54],
  ["Mail", 21],
  ["Other", 13],
];
const TOTAL = 256;

/** One bar with several parts, such as what fills a disk. */
const parts = () => {
  const used = PARTS.reduce((sum, [, size]) => sum + size, 0);
  const list = PARTS.map(([name, size]) => `${name} ${size} GB`).join(", ");
  return make(`<div class="meter" data-shape="bar">
    <div class="meter-head"><span>Storage</span><b>${used} of ${TOTAL} GB</b></div>
    <div class="meter-track parts" role="img" aria-label="${list}">${PARTS.map(
      ([, size], at) => `<i style="width:${(size / TOTAL) * 100}%;background:${colorOf(at)}"></i>`,
    ).join("")}</div>
    <div class="keys">${PARTS.map(
      ([name, size], at) =>
        `<span><i style="background:${colorOf(at)}"></i>${name} <b>${size} GB</b></span>`,
    ).join("")}</div>
  </div>`);
};

export const draw = (stage, options) => {
  const meters = [
    meter("Disk", "bar", 500, "GB"),
    meter("Memory", "arc", 64, "GB"),
    meter("Server room", "arc", 100, "seats"),
  ];
  const slider = make(
    `<cuttle-slider class="meter-slider" label="How full" unit="%" show-value value="62"></cuttle-slider>`,
  );
  const update = () => {
    for (const [at, max] of [500, 64, 100].entries())
      meters[at].set(Math.round((slider.value / 100) * max));
  };
  slider.addEventListener("input", update);
  const boxes = make(`<div class="meters"></div>`);
  for (const [title, ...elements] of [
    ["As a bar", meters[0].element],
    ["As an arc", meters[1].element, meters[2].element],
    ["With parts", parts()],
  ]) {
    const box = make(`<div><h2>${title}</h2><div class="meter-row"></div></div>`);
    box.lastElementChild.append(...elements);
    boxes.append(box);
  }
  stage.append(boxes);
  options.append(
    slider,
    choice("Bar", { thin: "Thin", thick: "Thick" }, "thin", (size) => (boxes.dataset.size = size)),
  );
  update();
};
