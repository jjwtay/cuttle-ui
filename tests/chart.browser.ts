/** The chart: what it shows, and what a reader does with it. */
import { afterEach, beforeEach, describe, expect, expectTypeOf, it, vi } from "vitest";
import { userEvent } from "vitest/browser";

import type { ChartClickDetail, ChartSeries, CuttleChart } from "../src/chart.js";
import "../src/chart.js";
import { setStyleTheme } from "../src/theme.js";
import { ios } from "../src/themes/ios.js";
import { material2 } from "../src/themes/material-2.js";
import { inside, mount, rendered } from "./helpers.js";

const ROWS = [
  { month: "Jan", web: 20, shop: 30 },
  { month: "Feb", web: 25, shop: 10 },
  { month: "Mar", web: 40, shop: 20 },
];
const all = <T extends Element = HTMLElement>(element: Element, part: string): T[] => [
  ...(element.shadowRoot?.querySelectorAll<T>(`[part~="${part}"]`) ?? []),
];
const textsOf = (element: Element, part: string): string[] =>
  all(element, part).map((one) => one.textContent.replaceAll(/\s+/g, " ").trim());
const plotOf = (element: Element): HTMLElement => inside(element, '[part="plot"]');

/** A chart that has drawn itself. */
const make = async (
  attributes = "",
  properties: Partial<CuttleChart> = {},
  content = "",
): Promise<CuttleChart> => {
  const element = await mount<CuttleChart>(
    `<cuttle-chart lang="en" label="Sales" style="width: 500px" ${attributes}>${content}</cuttle-chart>`,
  );
  Object.assign(element, { rows: ROWS, ...properties });
  await vi.waitFor(() => plotOf(element));
  await rendered(element);
  return element;
};
/** Points at a row, with the mouse or a finger. */
const pointAt = async (
  element: CuttleChart,
  {
    row,
    y = 0.5,
    type = "pointermove",
    pointerType = "mouse",
  }: {
    readonly row: number;
    readonly y?: number;
    readonly type?: string;
    readonly pointerType?: string;
  },
): Promise<void> => {
  const plot = plotOf(element);
  const box = plot.getBoundingClientRect();
  plot.dispatchEvent(
    new PointerEvent(type, {
      clientX: box.left + ((row + 0.5) / element.rows.length) * box.width,
      clientY: box.top + y * box.height,
      pointerType,
      bubbles: true,
    }),
  );
  await rendered(element);
};
const isShown = (element: Element, part: string): boolean =>
  all(element, part).some((one) => one.checkVisibility({ visibilityProperty: true }));

/** Collects what the chart says when it is pressed. */
const listen = (element: CuttleChart): ChartClickDetail[] => {
  const details: ChartClickDetail[] = [];
  element.addEventListener("cuttle-click", (event) =>
    details.push((event as CustomEvent<ChartClickDetail>).detail),
  );
  return details;
};

beforeEach(() => setStyleTheme(material2));
afterEach(() => {
  document.body.innerHTML = "";
  document.documentElement.removeAttribute("dir");
});

describe("a chart", () => {
  it("draws what is in its rows, without anything else from the app", async () => {
    const element = await make();
    expect(all(element, "line")).toHaveLength(2);
    expect(textsOf(element, "legend-item")).toEqual(["Web", "Shop"]);
    expect(textsOf(element, "axis-label")).toEqual(
      expect.arrayContaining(["Jan", "Feb", "Mar", "40"]),
    );
    expect(textsOf(element, "label")).toEqual(["Sales"]);
  });

  it("has series with their own names, shapes and colors", async () => {
    const element = await make("", {
      series: [
        { key: "web", label: "Website", shape: "bars", color: "rgb(1, 2, 3)" },
        { key: "shop", label: "Last year" },
      ],
    });
    expect(textsOf(element, "legend-item")).toEqual(["Website", "Last year"]);
    expect(getComputedStyle(inside(element, '[part="bar"]')).fill).toBe("rgb(1, 2, 3)");
    expect(all(element, "line")).toHaveLength(1);
  });

  it("is there at once, and not one picture later", async () => {
    const element = await mount<CuttleChart>("<cuttle-chart></cuttle-chart>");
    element.rows = ROWS;
    await element.updateComplete;
    expect(all(element, "line")).toHaveLength(2);
  });

  it("follows its size", async () => {
    const element = await make();
    const width = (): number => plotOf(element).getBoundingClientRect().width;
    const before = width();
    element.style.width = "300px";
    await vi.waitFor(() => expect(width()).toBeCloseTo(before - 200, 0));
    element.style.height = "500px";
    await vi.waitFor(() =>
      expect(plotOf(element).getBoundingClientRect().height).toBeGreaterThan(380),
    );
    expect(element.getBoundingClientRect().height).toBe(500);
  });

  it.each(["legend", "lines"] as const)("stays inside its own width: %s", async (names) => {
    const element = await make("", {
      targets: [{ value: 35, label: "Goal" }],
      series: [{ key: "web", label: "Our website" }, { key: "shop" }],
      names,
    });
    const { left, right } = element.getBoundingClientRect();
    for (const one of element.shadowRoot?.querySelectorAll("text") ?? []) {
      const box = one.getBoundingClientRect();
      expect(box.left).toBeGreaterThanOrEqual(left - 1);
      expect(box.right).toBeLessThanOrEqual(right + 1);
    }
    expect(textsOf(element, "target-label")).toEqual(["Goal 35"]);
  });

  it("says when there is nothing to show", async () => {
    const element = await mount<CuttleChart>("<cuttle-chart></cuttle-chart>");
    expect(textsOf(element, "empty")).toEqual(["No data"]);
    expect(all(element, "table-button")).toEqual([]);
    expect(element.shadowRoot?.querySelector('[part="plot"]')).toBeNull();
    element.rows = ROWS;
    await vi.waitFor(() => plotOf(element));
    expect(all(element, "empty")).toEqual([]);
    expect(all(element, "table-button")).toHaveLength(1);
  });

  it("looks as the theme says, also after another one is chosen", async () => {
    const element = await make('shape="bars"');
    const path = (): string => inside(element, '[part="bar"]').getAttribute("d") ?? "";
    const left = (): number =>
      plotOf(element).getBoundingClientRect().left - element.getBoundingClientRect().left;
    expect(path()).not.toContain("Q");
    expect(left()).toBeGreaterThan(10);
    setStyleTheme(ios);
    await vi.waitFor(() => expect(path()).toContain("Q"));
    // The values are at the right there.
    expect(left()).toBe(0);
  });

  it("starts at the right where a text does", async () => {
    document.documentElement.dir = "rtl";
    const element = await make();
    const placeOf = (text: string): number =>
      all(element, "axis-label")
        .find((one) => one.textContent.trim() === text)
        ?.getBoundingClientRect().left ?? 0;
    expect(placeOf("Jan")).toBeGreaterThan(placeOf("Mar"));
    expect(placeOf("40")).toBeGreaterThan(placeOf("Jan"));
  });

  it("has patterns when the app wants them", async () => {
    const element = await make('shape="bars"');
    const over = inside(element, "svg .over");
    expect(over.checkVisibility()).toBe(false);
    element.patterns = true;
    await rendered(element);
    expect(over.checkVisibility()).toBe(true);
    element.shape = "line";
    await rendered(element);
    const dashes = all(element, "line").map((one) => getComputedStyle(one).strokeDasharray);
    expect(new Set(dashes).size).toBe(2);
  });
});

describe("the legend of a chart", () => {
  it("hides a series and shows it again, and says so to the page", async () => {
    const element = await make();
    const changed = vi.fn();
    element.addEventListener("change", () => changed(element.hiddenSeries));
    const [web] = all<HTMLButtonElement>(element, "legend-item");
    const color = getComputedStyle(all(element, "line")[1] as Element).stroke;
    web?.click();
    await rendered(element);
    expect(web?.getAttribute("aria-pressed")).toBe("false");
    expect(all(element, "line")).toHaveLength(1);
    // The other one keeps its color.
    expect(getComputedStyle(inside(element, '[part="line"]')).stroke).toBe(color);
    web?.click();
    await rendered(element);
    expect(all(element, "line")).toHaveLength(2);
    expect(changed.mock.calls).toEqual([[["web"]], [[]]]);
  });

  it("does not hide the last one", async () => {
    const element = await make();
    const changed = vi.fn();
    element.addEventListener("change", changed);
    for (const one of all<HTMLButtonElement>(element, "legend-item")) {
      one.click();
      await rendered(element);
    }
    expect(element.hiddenSeries).toEqual(["web"]);
    expect(changed).toHaveBeenCalledOnce();
  });

  it("is not there for one series, or with names at the lines", async () => {
    const element = await make("", { series: [{ key: "web" }] });
    expect(all(element, "legend-item")).toEqual([]);
    element.series = [];
    element.names = "lines";
    await rendered(element);
    expect(all(element, "legend-item")).toEqual([]);
    expect(textsOf(element, "line-name").toSorted()).toEqual(["Shop", "Web"]);
  });
});

describe("the values of a chart", () => {
  it("show beside the mouse, and go away with it", async () => {
    const element = await make("", {
      format: { style: "currency", currency: "EUR", maximumFractionDigits: 0 },
    });
    expect(isShown(element, "tip")).toBe(false);
    await pointAt(element, { row: 2 });
    expect(textsOf(element, "tip")).toEqual(["Mar Web €40 Shop €20"]);
    const [tip, box] = [inside(element, '[part="tip"]'), element].map((one) =>
      one.getBoundingClientRect(),
    );
    expect(tip?.right).toBeLessThanOrEqual(box?.right ?? 0);
    await pointAt(element, { row: 2, type: "pointerleave" });
    expect(isShown(element, "tip")).toBe(false);
  });

  it("stay after a finger is lifted", async () => {
    const element = await make();
    await pointAt(element, { row: 1, type: "pointerdown", pointerType: "touch" });
    await pointAt(element, { row: 1, type: "pointerleave", pointerType: "touch" });
    expect(isShown(element, "tip")).toBe(true);
  });

  it("have their sum when they are on each other", async () => {
    const element = await make('shape="bars" stacked');
    await pointAt(element, { row: 0 });
    expect(textsOf(element, "tip")).toEqual(["Jan Web 20 Shop 30 Together 50"]);
  });

  it("come with the arrow keys too, and are what a screen reader gets", async () => {
    const element = await make();
    const plot = plotOf(element);
    expect(plot.getAttribute("role")).toBe("slider");
    expect(plot.getAttribute("aria-label")).toBe("Sales");
    expect(plot.getAttribute("aria-valuetext")).toContain("arrow keys");
    plot.focus();
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    await rendered(element);
    expect(plot.getAttribute("aria-valuetext")).toBe("Feb: Web 25, Shop 10");
    expect(plot.getAttribute("aria-valuenow")).toBe("2");
    expect(isShown(element, "tip")).toBe(true);
    await userEvent.keyboard("{Escape}");
    await rendered(element);
    expect(isShown(element, "tip")).toBe(false);
  });

  it("stay when they came with the keys and the mouse goes away", async () => {
    const element = await make();
    await pointAt(element, { row: 0 });
    plotOf(element).focus();
    await userEvent.keyboard("{End}");
    await pointAt(element, { row: 0, type: "pointerleave" });
    expect(textsOf(element, "tip-title")).toEqual(["Mar"]);
    // They go away with the focus.
    plotOf(element).blur();
    await rendered(element);
    expect(isShown(element, "tip")).toBe(false);
  });

  it("are one dot at a time in a chart with dots", async () => {
    const element = await make('shape="dots"', {
      rows: [
        { size: 40, center: 100 },
        { size: 60, outside: 80 },
      ],
      x: "size",
    } as Partial<CuttleChart>);
    plotOf(element).focus();
    await userEvent.keyboard("{End}");
    await rendered(element);
    expect(plotOf(element).getAttribute("aria-valuetext")).toBe("60: Outside 80");
    expect(all(element, "dot")).toHaveLength(2);
  });
});

describe("what a chart says to the page", () => {
  it("is the row that the reader presses, and the series in it", async () => {
    const element = await make('shape="bars" stacked');
    const details = listen(element);
    // The highest value is 60, and the first bar goes to 20.
    await pointAt(element, { row: 0, y: 0.9, type: "click" });
    await pointAt(element, { row: 0, y: 0.02, type: "click" });
    expect(details).toMatchObject([{ row: ROWS[0], key: "web", value: 20 }, { row: ROWS[0] }]);
    expect(details[1]).not.toHaveProperty("key");
  });

  it("works with Enter", async () => {
    const element = await make();
    const details = listen(element);
    plotOf(element).focus();
    await userEvent.keyboard("{Enter}{End}{Enter}");
    expect(details.map(({ row }) => row)).toEqual([ROWS[2]]);
  });
});

describe("a chart as a table", () => {
  it("has every value, also of hidden series", async () => {
    const element = await make("", { hiddenSeries: ["web"] });
    const button = inside(element, '[part="table-button"]');
    expect(button.getAttribute("aria-label")).toBe("Show as a table");
    button.click();
    await rendered(element);
    expect(element.table).toBe(true);
    expect(button.getAttribute("aria-pressed")).toBe("true");
    expect(button).toHaveProperty("active", true);
    const rows = [...(element.shadowRoot?.querySelectorAll("tr") ?? [])].map((row) =>
      [...row.children].map((cell) => cell.textContent.trim()),
    );
    expect(rows).toEqual([
      ["Month", "Web", "Shop"],
      ["Jan", "20", "30"],
      ["Feb", "25", "10"],
      ["Mar", "40", "20"],
    ]);
    expect(isShown(element, "plot")).toBe(false);
  });

  it("does not write a million rows", async () => {
    const rows = Array.from({ length: 3000 }, (_, at) => ({ at, value: at }));
    const element = await mount<CuttleChart>('<cuttle-chart lang="en" table></cuttle-chart>');
    element.rows = rows;
    await rendered(element);
    expect(element.shadowRoot?.querySelectorAll("tbody tr")).toHaveLength(1000);
    expect(element.shadowRoot?.querySelector("caption")?.textContent).toContain("1,000 of 3,000");
  });
});

describe("a chart that follows the player", () => {
  const START = Date.UTC(2026, 11, 29);
  const HOUR = 3_600_000;
  const rows = Array.from({ length: 25 }, (_, at) => ({
    time: START + at * HOUR,
    a: at,
    b: 24 - at,
  }));

  it("shows what is until now clearly, with its values in the legend", async () => {
    const element = await make('x="time" x-type="time" time-zone="UTC"', { rows });
    expect(all(element, "later")).toEqual([]);
    Object.assign(element, { from: START, time: START + 6 * HOUR });
    await rendered(element);
    const clip = inside(element, "clipPath rect");
    const width = plotOf(element).getBoundingClientRect().width;
    expect(Number(clip.getAttribute("width"))).toBeCloseTo(width / 4, 0);
    expect(textsOf(element, "legend-item")).toEqual(["A 6", "B 18"]);
    expect(all(element, "now")).toHaveLength(1);
  });

  it("does not draw everything again in each frame", async () => {
    const element = await make('x="time" x-type="time"', {
      rows,
      from: START,
      time: START,
    } as never);
    const changes: MutationRecord[] = [];
    const observer = new MutationObserver((records) => changes.push(...records));
    observer.observe(element.shadowRoot as ShadowRoot, {
      attributes: true,
      childList: true,
      subtree: true,
    });
    element.time = START + 90 * 60_000;
    await rendered(element);
    changes.push(...observer.takeRecords());
    observer.disconnect();
    const touched = new Set(changes.map(({ target }) => (target as Element).getAttribute("part")));
    expect(touched.has("line")).toBe(false);
    expect(changes.length).toBeLessThan(8);
  });
});

it("is named by what the page puts in its slot", async () => {
  const element = await make("", {}, `<b slot="label">All sales</b>`);
  await rendered(element);
  expect(plotOf(element).getAttribute("aria-label")).toBe("All sales");
  expect((Reflect.get(element, "internals") as ElementInternals).ariaLabel).toBe("All sales");
});

it("has texts in another language", async () => {
  const element = await make("", { labels: { table: "Som tabell", hint: "{count} rader" } });
  expect(inside(element, '[part="table-button"]').getAttribute("aria-label")).toBe("Som tabell");
  expect(plotOf(element).getAttribute("aria-valuetext")).toBe("3 rader");
});

it("has types for its series and its event", () => {
  expectTypeOf<CuttleChart["series"]>().toEqualTypeOf<readonly ChartSeries[]>();
  expectTypeOf<ChartClickDetail["row"]>().toEqualTypeOf<object>();
  expectTypeOf<ChartClickDetail["key"]>().toEqualTypeOf<string | undefined>();
});
