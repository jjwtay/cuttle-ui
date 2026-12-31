/** Draws a chart with lines, areas, bars and dots, and what a reader does with it. */
import { area, curveLinear, curveMonotoneX, line } from "d3-shape";
import { barPath, DASHES, dotPath, draw, hasPattern, patterns } from "./chart-marks.js";
import { scale, spans, valueAxis } from "./chart-scale.js";
import { colorOf, make } from "./tools.js";

const TABLE = `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 4h14v12H3zM3 8h14M3 12h14M8 4v12"/></svg>`;
const HIGH_CONTRAST = matchMedia("(forced-colors: active)");
let count = 0;

/** A short line, a square or a dot in the color of a series. */
const keyOf = ({ type }, index, isBroken) => {
  const key = draw("svg", { class: "key", viewBox: "-9 -6 18 12", "aria-hidden": "true" });
  key.style.setProperty("--_series", colorOf(index));
  if (type === "line")
    key.append(
      draw("path", { class: "line", d: "M-8 0H8", "stroke-dasharray": isBroken && DASHES[index] }),
    );
  else if (type === "dots") key.append(draw("path", { class: "fill", d: dotPath(index, 60) }));
  else {
    const box = { x: -6, y: -6, width: 12, height: 12, rx: 2 };
    key.append(draw("rect", { class: "fill", ...box }));
    if (isBroken && hasPattern(index)) {
      const id = `key-${(count += 1)}`;
      key.append(draw("defs", {}, ...patterns(id, [index])));
      key.append(draw("rect", { class: "over", fill: `url(#${id}-${index})`, ...box }));
    }
  }
  return key;
};

/** A cell of the table with the data. */
const tableCell = (name, text, scope) => {
  const one = document.createElement(name);
  if (scope) one.scope = scope;
  one.textContent = text;
  return one;
};
const tableRow = (...cells) => {
  const one = document.createElement("tr");
  one.append(...cells);
  return one;
};
/** A text at an axis. */
const axisLabel = (text, side, at) => {
  const one = document.createElement("span");
  one.textContent = text;
  one.style[side] = `${at}px`;
  return one;
};

export const chart = (first) => {
  let settings = { hasPatterns: false, isRound: false, namesAtLines: false, ...first };
  const id = `chart-${(count += 1)}`;
  const hidden = new Set();
  /** The row that the reader looks at, and in a chart with dots also the series. */
  let active;
  /** What the last drawing has measured. */
  let shape;

  const element = make(`<figure class="chart" aria-labelledby="${id}">
    <figcaption><span id="${id}"></span>
      <button type="button" class="as-table" aria-pressed="false" aria-label="Show as a table" title="Show as a table">${TABLE}</button>
    </figcaption>
    <div class="legend" role="group" aria-label="Series"></div>
    <div class="body">
      <div class="y-axis" aria-hidden="true"></div>
      <div class="plot" tabindex="0" role="group" aria-roledescription="chart">
        <div class="names" aria-hidden="true"></div>
        <div class="tip" aria-hidden="true" hidden></div>
      </div>
      <div class="x-axis" aria-hidden="true"></div>
    </div>
    <cuttle-table hidden><table></table></cuttle-table>
    <output class="visually-hidden"></output>
  </figure>`);
  const find = (selector) => element.querySelector(selector);
  const [plot, tip, legend, names] = [".plot", ".tip", ".legend", ".names"].map(find);
  const [xAxis, yAxis, words, table] = [".x-axis", ".y-axis", "output", "cuttle-table"].map(find);
  find("figcaption span").textContent = settings.title;
  element.toggleAttribute("data-lying", Boolean(settings.isLying));
  plot.setAttribute("aria-label", `${settings.title}. Use the arrow keys to go through it`);

  const xText = (row) => (settings.x.format ?? String)(row[settings.x.key]);
  const isDots = () => settings.series.every(({ type }) => type === "dots");
  /** The series that show, with the place that gives them their color. It never changes. */
  const shown = () =>
    settings.series.map((one, index) => ({ ...one, index })).filter(({ key }) => !hidden.has(key));
  const usesPatterns = () => settings.hasPatterns || HIGH_CONTRAST.matches;

  /** What a row says, with one line for each series. */
  const linesOf = (row, series) =>
    series.filter(({ key }) => row[key] != null).map((one) => [one, settings.format(row[one.key])]);

  const drawLegend = () => {
    const { series, namesAtLines, follow } = settings;
    const hasLines = series.every(({ type }) => type === "line");
    legend.hidden = series.length < 2 || (namesAtLines && hasLines && !follow);
    legend.replaceChildren(
      ...series.map((one, index) => {
        const button = make(`<button type="button"><span></span><b></b></button>`);
        button.prepend(keyOf(one, index, usesPatterns()));
        button.querySelector("span").textContent = one.label;
        button.setAttribute("aria-pressed", String(!hidden.has(one.key)));
        button.addEventListener("click", () => {
          if (hidden.has(one.key)) hidden.delete(one.key);
          // The last one stays, because an empty chart says nothing.
          else if (shown().length > 1) hidden.add(one.key);
          drawAll();
          legend.children[index].focus();
        });
        return button;
      }),
    );
  };

  const drawTable = () => {
    const { rows, x, series, title } = settings;
    const head = document.createElement("thead");
    const heading = x.key[0].toUpperCase() + x.key.slice(1);
    head.append(
      tableRow(
        tableCell("th", heading, "col"),
        ...series.map((one) => tableCell("th", one.label, "col")),
      ),
    );
    const body = document.createElement("tbody");
    body.append(
      ...rows.map((one) =>
        tableRow(
          tableCell("th", xText(one), "row"),
          ...series.map(({ key }) =>
            tableCell("td", one[key] == null ? "" : settings.format(one[key])),
          ),
        ),
      ),
    );
    table.firstElementChild.replaceChildren(head, body);
    table.firstElementChild.setAttribute("aria-label", title);
  };

  const drawAxes = ({ width, height, values, up, along, groups }) => {
    const { isLying, x, rows, format } = settings;
    const valueLabels = (side) => values.map((value) => axisLabel(format(value), side, up(value)));
    let groupLabels;
    if (groups) {
      // Leaves some out when there is no room for all of them.
      const every = isLying ? 1 : Math.ceil(44 / groups);
      groupLabels = (side) =>
        rows.flatMap((row, at) => (at % every ? [] : [axisLabel(xText(row), side, along(at))]));
    } else {
      groupLabels = (side) =>
        shape.xTicks.map((value) => axisLabel((x.format ?? String)(value), side, along.of(value)));
    }
    yAxis.replaceChildren(...(isLying ? groupLabels("top") : valueLabels("top")));
    xAxis.replaceChildren(...(isLying ? valueLabels("left") : groupLabels("left")));
    // The first and the last text stay above the plot.
    for (const one of xAxis.children) {
      const half = one.offsetWidth / 2;
      const at = Number.parseFloat(one.style.left);
      one.style.left = `${Math.min(Math.max(at, half), width - half)}px`;
    }
    // One that would touch its neighbor goes away. The last one always stays.
    let end = Number.POSITIVE_INFINITY;
    for (const one of [...xAxis.children].toReversed()) {
      const half = one.offsetWidth / 2;
      const at = Number.parseFloat(one.style.left);
      if (at + half + 6 > end) one.remove();
      else end = at - half;
    }
    // The gutter is as wide as its widest text.
    const widest = Math.max(...[...yAxis.children].map((one) => one.offsetWidth));
    element.style.setProperty("--_gutter", `${Math.ceil(widest) + 10}px`);
    const lines = values.map((value) =>
      draw("path", {
        class: "grid",
        d: isLying ? `M${up(value)} 0V${height}` : `M0 ${up(value)}H${width}`,
      }),
    );
    const zero = values.includes(0) ? up(0) : isLying ? 0 : height;
    lines.push(
      draw("path", {
        class: "axis",
        d: isLying ? `M${zero} 0V${height}` : `M0 ${zero}H${width}`,
      }),
    );
    return lines;
  };

  /** Names at the end of the lines, when there is room between them. */
  const drawNames = (series, ends) => {
    names.replaceChildren();
    const sorted = ends.toSorted((a, b) => a.y - b.y);
    // Those that are too close move down, and the lowest one stays in the plot.
    for (const [at, end] of sorted.entries())
      if (at) end.y = Math.max(end.y, sorted[at - 1].y + 18);
    for (const { index, label, type, x, y } of sorted) {
      const name = document.createElement("span");
      name.append(keyOf({ type }, index, usesPatterns()), label);
      name.style.cssText = `inset-inline-start:${x + 10}px;top:${y}px`;
      names.append(name);
    }
  };

  const drawPlot = () => {
    const { rows, x, isStacked, isLying, isRound, limit, follow, format } = settings;
    const series = shown();
    const atLines =
      settings.namesAtLines && !follow && settings.series.every(({ type }) => type === "line");
    const { clientWidth, clientHeight: height } = plot;
    if (!clientWidth) return;
    const room = atLines ? 12 + Math.max(...series.map(({ label }) => label.length * 8 + 26)) : 0;
    const width = clientWidth - room;
    const values = spans(rows, series, isStacked);
    const flat = [...values.values()].flatMap((list) =>
      list.flatMap((one) => (one ? (isStacked ? one : [one[1]]) : [])),
    );
    if (limit) flat.push(limit.value);
    const fromZero = series.some(({ type }) => type === "bar" || type === "area");
    const axis = valueAxis(flat, { fromZero, count: isLying ? width / 90 : height / 60 });
    const up = scale(axis.range, isLying ? [0, width] : [height, 0]);
    const length = isLying ? height : width;
    const step = length / rows.length;
    let along;
    let xTicks;
    if (x.type === "group") along = (at) => (at + 0.5) * step;
    else {
      const numbers = rows.map((row) => row[x.key]);
      const across = x.ticks
        ? { range: [Math.min(...numbers), Math.max(...numbers)], ticks: x.ticks }
        : valueAxis(numbers, { fromZero: false, count: width / 90 });
      const of = scale(across.range, [0, width]);
      along = Object.assign((at) => of(numbers[at]), { of });
      xTicks = across.ticks;
    }
    shape = { width, height, up, along, step, xTicks, values, series };
    const gutter = element.style.getPropertyValue("--_gutter");
    const lines = drawAxes({
      width,
      height,
      values: axis.ticks,
      up,
      along,
      groups: x.type === "group" ? step : 0,
    });
    // Another gutter leaves another width. It settles in one more turn.
    if (gutter !== element.style.getPropertyValue("--_gutter")) return void drawPlot();

    const isBroken = usesPatterns();
    const radius = Number.parseFloat(getComputedStyle(element).getPropertyValue("--_bar-radius"));
    const curve = isRound ? curveMonotoneX : curveLinear;
    const marks = draw("g", { class: "marks" });
    const bars = series.filter(({ type }) => type === "bar");
    const slots = isStacked ? 1 : bars.length;
    const size = Math.min(isStacked ? 40 : 32, (step * 0.72 - 2 * (slots - 1)) / slots);
    const ends = [];
    const add = (index, className, attributes) => {
      const mark = draw("path", { class: className, ...attributes });
      mark.style.setProperty("--_series", colorOf(index));
      marks.append(mark);
      return mark;
    };
    const fill = (index, className, attributes) => {
      add(index, className, attributes);
      if (isBroken && hasPattern(index))
        add(index, `${className} over`, { ...attributes, fill: `url(#${id}-${index})` });
    };
    // Bars are behind lines, whatever the order of the series is.
    for (const { key, type, index, label } of series.toSorted(
      (a, b) => (a.type === "line") - (b.type === "line"),
    )) {
      const list = values.get(key);
      const has = (_, at) => list[at] !== undefined;
      if (type === "area") {
        const make2 = area(
          (_, at) => along(at),
          (_, at) => up(list[at][0]),
          (_, at) => up(list[at][1]),
        );
        fill(index, "area", { d: make2.curve(curve).defined(has)(rows) });
      }
      if (type === "area" || type === "line") {
        const path = line(
          (_, at) => along(at),
          (_, at) => up(list[at][1]),
        );
        // An edge around a line that goes over bars.
        if (bars.length) add(index, "edge", { d: path.curve(curve).defined(has)(rows) });
        add(index, "line", {
          d: path.curve(curve).defined(has)(rows),
          "stroke-dasharray": isBroken ? DASHES[index] : undefined,
        });
        ends.push({ index, label, type, x: along(rows.length - 1), y: up(list.at(-1)[1]) });
      }
      if (type === "bar") {
        const slot = isStacked ? 0 : bars.findIndex((one) => one.key === key);
        const start = -(slots * size + (slots - 1) * 2) / 2 + slot * (size + 2);
        for (const at of rows.keys()) {
          if (!list[at]) continue;
          const [from, to] = list[at];
          const isTop = !isStacked || series.at(-1).key === key;
          // Two pixels between parts that lie on each other.
          const gap = isStacked && from !== 0 ? (isLying ? 2 : -2) : 0;
          fill(index, "bar", {
            "data-row": at,
            d: barPath({
              at: along(at) + start,
              size,
              from: up(from) + gap,
              to: up(to),
              radius: isTop ? radius : 0,
              isLying,
            }),
          });
        }
      }
      if (type === "dots") {
        for (const at of rows.keys()) {
          if (!list[at]) continue;
          const transform = `translate(${along(at)} ${up(list[at][1])})`;
          add(index, "dot", { d: dotPath(index), transform, "data-row": at });
        }
      }
    }

    const svg = draw("svg", { width: clientWidth, height, "aria-hidden": "true" });
    const defs = draw(
      "defs",
      {},
      ...patterns(
        id,
        series.map(({ index }) => index),
      ),
    );
    svg.append(defs, ...lines);
    if (follow) {
      const past = draw("rect", { y: -10, height: height + 20 });
      defs.append(draw("clipPath", { id: `${id}-past` }, past));
      const later = marks.cloneNode(true);
      later.classList.add("later");
      const now = draw("path", { class: "now", d: `M0 0V${height}` });
      marks.setAttribute("clip-path", `url(#${id}-past)`);
      svg.append(later, marks, now);
      Object.assign(shape, { past, now });
    } else svg.append(marks);
    if (limit) {
      const at = up(limit.value);
      svg.append(draw("path", { class: "limit", d: `M0 ${at}H${width}` }));
      const text = draw("text", { class: "limit-text", x: 4, y: at - 6 });
      text.textContent = `${limit.label} ${format(limit.value)}`;
      svg.append(text);
    }
    const focus = draw("g", { class: "focus" });
    svg.append(focus);
    shape.focus = focus;
    plot.querySelector(":scope > svg")?.remove();
    plot.prepend(svg);
    if (atLines) drawNames(series, ends);
    else names.replaceChildren();
    if (follow) moveTo(follow);
    showActive();
  };

  const moveTo = ({ from, time }) => {
    settings.follow = { from, time };
    if (!shape?.past) return;
    const [start, end] = [shape.along.of(from), shape.along.of(time)];
    shape.past.setAttribute("x", start);
    shape.past.setAttribute("width", Math.max(0, end - start));
    shape.now.setAttribute("transform", `translate(${end} 0)`);
    const { rows, x, series, format } = settings;
    const at = rows.findLastIndex((row) => row[x.key] <= time);
    for (const [index, { key }] of series.entries())
      legend.children[index].querySelector("b").textContent = format(rows[Math.max(0, at)][key]);
  };

  /** The line, the points and the box at what the reader looks at. */
  function showActive() {
    if (!shape) return;
    const { focus, up, along, width, height, step, series, values } = shape;
    focus.replaceChildren();
    tip.hidden = active === undefined;
    element.toggleAttribute("data-active", active !== undefined);
    for (const mark of plot.querySelectorAll("[data-row]"))
      mark.toggleAttribute("data-on", Number(mark.dataset.row) === active?.row);
    if (active === undefined) return;
    const { rows, isLying, isStacked, format } = settings;
    const row = rows[active.row];
    const at = along(active.row);
    const here = active.key ? series.filter(({ key }) => key === active.key) : series;
    const hasBars = series.some(({ type }) => type === "bar");
    if (hasBars) {
      const [x, y] = isLying ? [0, at - step / 2] : [at - step / 2, 0];
      const [w, h] = isLying ? [width, step] : [step, height];
      focus.append(draw("rect", { class: "band", x, y, width: w, height: h }));
    } else if (!active.key) focus.append(draw("path", { class: "cross", d: `M${at} 0V${height}` }));
    for (const { key, index, type } of here) {
      const span = values.get(key)[active.row];
      if (!span || type === "bar") continue;
      const point = draw("path", {
        class: "point",
        d: dotPath(isDots() ? index : 0, isDots() ? 130 : 60),
        transform: `translate(${at} ${up(span[1])})`,
      });
      point.style.setProperty("--_series", colorOf(index));
      focus.append(point);
    }
    const lines = linesOf(row, here);
    if (isStacked && lines.length > 1) {
      const total = here.reduce((sum, { key }) => sum + (row[key] ?? 0), 0);
      lines.push([{ label: "Together" }, format(total)]);
    }
    const title = document.createElement("strong");
    title.textContent = xText(row);
    tip.replaceChildren(
      title,
      ...lines.map(([one, text]) => {
        const item = make(`<div><span></span><b></b></div>`);
        if (one.type) item.prepend(keyOf(one, one.index, usesPatterns()));
        item.querySelector("span").textContent = one.label;
        item.querySelector("b").textContent = text;
        return item;
      }),
    );
    // Beside what it is about, at the side where there is room.
    const tops = here
      .map(({ key }) => values.get(key)[active.row]?.[1])
      .filter((one) => one != null);
    const [x, y] = isLying ? [up(Math.max(...tops)), at] : [at, up(Math.max(...tops))];
    const { offsetWidth, offsetHeight } = tip;
    const left = x + 14 + offsetWidth > plot.clientWidth ? x - 14 - offsetWidth : x + 14;
    tip.style.left = `${Math.max(0, left)}px`;
    tip.style.top = `${Math.min(Math.max(0, y - offsetHeight / 2), height - offsetHeight)}px`;
    if (plot.matches(":focus-visible"))
      words.textContent = `${xText(row)}: ${lines.map(([{ label }, text]) => `${label} ${text}`).join(", ")}`;
  }

  const activate = (next) => {
    if (next?.row === active?.row && next?.key === active?.key) return;
    active = next;
    showActive();
  };

  /** Every dot, in the order of the rows, for the keyboard and the mouse. */
  const dots = () =>
    settings.rows.flatMap((row, at) =>
      shape.series
        .filter(({ key }) => row[key] != null)
        .map(({ key }) => ({ row: at, key, x: shape.along(at), y: shape.up(row[key]) })),
    );
  const nearest = ({ clientX, clientY }) => {
    const box = plot.getBoundingClientRect();
    const [x, y] = [clientX - box.left, clientY - box.top];
    if (isDots()) {
      const far = (dot) => Math.hypot(dot.x - x, dot.y - y);
      const best = dots().reduce((a, b) => (far(b) < far(a) ? b : a));
      return far(best) < 40 ? { row: best.row, key: best.key } : undefined;
    }
    const { rows, isLying } = settings;
    const place = isLying ? y : x;
    let best = 0;
    for (const at of rows.keys())
      if (Math.abs(shape.along(at) - place) < Math.abs(shape.along(best) - place)) best = at;
    return { row: best };
  };
  plot.addEventListener("pointermove", (event) => activate(nearest(event)));
  plot.addEventListener("pointerdown", (event) => activate(nearest(event)));
  plot.addEventListener("pointerleave", () => activate(undefined));
  plot.addEventListener("blur", () => activate(undefined));
  plot.addEventListener("keydown", (event) => {
    const places = isDots() ? dots() : [...settings.rows.keys()].map((row) => ({ row }));
    const now = places.findIndex(({ row, key }) => row === active?.row && key === active?.key);
    const last = places.length - 1;
    const to = {
      ArrowRight: now + 1,
      ArrowDown: now + 1,
      ArrowLeft: now < 0 ? last : now - 1,
      ArrowUp: now < 0 ? last : now - 1,
      Home: 0,
      End: last,
    }[event.key];
    if (event.key === "Escape") activate(undefined);
    if (to === undefined) return;
    event.preventDefault();
    const { row, key } = places[Math.min(last, Math.max(0, to))];
    activate(key ? { row, key } : { row });
  });

  const asTable = find(".as-table");
  asTable.addEventListener("click", () => {
    const isTable = table.hidden;
    asTable.setAttribute("aria-pressed", String(isTable));
    if (isTable) drawTable();
    table.hidden = !isTable;
    find(".body").hidden = isTable;
    if (isTable) legend.hidden = true;
    else drawAll();
  });

  function drawAll() {
    if (!table.hidden) return;
    drawLegend();
    drawPlot();
  }
  new ResizeObserver(drawAll).observe(element);
  addEventListener("draft-theme", drawAll);
  HIGH_CONTRAST.addEventListener("change", drawAll);

  return {
    element,
    /** Changes some of the settings. */
    set(more) {
      settings = { ...settings, ...more };
      drawAll();
    },
    /** Shows what is between two times clearly, and the rest faintly. */
    follow: moveTo,
  };
};
