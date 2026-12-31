/** The sparkline: what it draws, what a screen reader gets, and how it works in a data grid. */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { CuttleDataGrid } from "../src/data-grid.js";
import "../src/data-grid.js";
import type { CuttleSparkline } from "../src/sparkline.js";
import "../src/sparkline.js";
import { setStyleTheme } from "../src/theme.js";
import { material2 } from "../src/themes/material-2.js";
import { inside, mount, rendered } from "./helpers.js";

const make = (attributes = ""): Promise<CuttleSparkline> =>
  mount<CuttleSparkline>(`<cuttle-sparkline ${attributes}></cuttle-sparkline>`);
const nameOf = (element: Element): string | null =>
  (element as unknown as { internals: ElementInternals }).internals.ariaLabel;
const has = (element: Element, part: string): boolean =>
  Boolean(element.shadowRoot?.querySelector(`[part~="${part}"]`));
/** Where a drawing is, in parts of the height of the element. */
const placeOf = (element: Element, part: string): { top: number; bottom: number } => {
  const outside = element.getBoundingClientRect();
  const box = (inside(element, `[part~="${part}"]`) as Element).getBoundingClientRect();
  return {
    top: (box.top - outside.top) / outside.height,
    bottom: (box.bottom - outside.top) / outside.height,
  };
};

beforeEach(() => setStyleTheme(material2));
afterEach(() => {
  document.body.innerHTML = "";
  document.documentElement.removeAttribute("lang");
  document.documentElement.removeAttribute("dir");
});

describe("a sparkline", () => {
  it("is a line with a dot at its last value", async () => {
    const element = await make('values="1 5 2 9"');
    expect([has(element, "line"), has(element, "dot")]).toEqual([true, true]);
    expect([has(element, "area"), has(element, "bar")]).toEqual([false, false]);
    const outside = element.getBoundingClientRect();
    const dot = inside(element, '[part="dot"]').getBoundingClientRect();
    expect(dot.left + dot.width / 2).toBeCloseTo(outside.right, 0);
    // The last value is the highest one.
    expect(dot.top - outside.top).toBeLessThan(outside.height / 4);
  });

  it("can be an area, or bars of which the last stands out", async () => {
    const element = await make('shape="area" values="1 5 2 9"');
    expect([has(element, "line"), has(element, "area")]).toEqual([true, true]);
    element.shape = "bars";
    await rendered(element);
    expect([has(element, "line"), has(element, "area"), has(element, "dot")]).toEqual([
      false,
      false,
      false,
    ]);
    const colors = [...(element.shadowRoot?.querySelectorAll('[part~="bar"]') ?? [])].map(
      (bar) => getComputedStyle(bar).fill,
    );
    expect(new Set(colors).size).toBe(2);
    expect(has(element, "bar-last")).toBe(true);
  });

  it("has its bars start at zero, also when some are below it", async () => {
    const element = await make('shape="bars" values="0 10 5"');
    expect(placeOf(element, "bar-last").top).toBeCloseTo(0.5, 1);
    expect(placeOf(element, "bar-last").bottom).toBeCloseTo(1, 1);
    element.values = [10, 0, -10];
    await rendered(element);
    expect(placeOf(element, "bar-last").top).toBeCloseTo(0.5, 1);
    expect(placeOf(element, "bar-last").bottom).toBeCloseTo(1, 1);
  });

  it("is in the middle when nothing changes", async () => {
    const element = await make('values="4 4 4"');
    const { top, bottom } = placeOf(element, "dot");
    expect((top + bottom) / 2).toBeCloseTo(0.5, 1);
  });

  it("leaves a gap open", async () => {
    const element = await make();
    element.values = [1, 2, null, 4, 5];
    await rendered(element);
    const line = inside(element, '[part="line"]').getAttribute("d") ?? "";
    expect(line.match(/M/g)).toHaveLength(2);
    element.values = [1, 2, null];
    await rendered(element);
    const outside = element.getBoundingClientRect();
    const dot = inside(element, '[part="dot"]').getBoundingClientRect();
    expect(dot.left + dot.width / 2).toBeCloseTo(outside.left + outside.width / 2, 0);
  });

  it("draws one value, and nothing without any", async () => {
    const element = await make('values="4"');
    expect(has(element, "dot")).toBe(true);
    element.values = [];
    await rendered(element);
    expect([has(element, "dot"), has(element, "line")]).toEqual([false, false]);
  });

  it("starts at the right where a text does", async () => {
    document.documentElement.dir = "rtl";
    const element = await make('values="1 5 2 9"');
    const outside = element.getBoundingClientRect();
    const dot = inside(element, '[part="dot"]').getBoundingClientRect();
    expect(dot.left + dot.width / 2).toBeCloseTo(outside.left, 0);
    const matrix = new DOMMatrix(getComputedStyle(inside(element, "svg")).transform);
    expect(matrix.a).toBe(-1);
  });
});

describe("what a screen reader gets from a sparkline", () => {
  it("is a picture with a name that has its values", async () => {
    const element = await make('label="Revenue" values="3000 5000 1000 4000" locale="en"');
    const { internals } = element as unknown as { internals: ElementInternals };
    expect(internals.role).toBe("img");
    expect(nameOf(element)).toBe("Revenue. From 3,000 to 4,000. Lowest 1,000, highest 5,000.");
    element.label = "";
    await rendered(element);
    expect(nameOf(element)).toBe("From 3,000 to 4,000. Lowest 1,000, highest 5,000.");
  });

  it("follows the language, the format and the texts of the app", async () => {
    document.documentElement.lang = "de";
    const element = await make('values="1000 2000"');
    expect(nameOf(element)).toContain("From 1.000 to 2.000");
    element.format = (value) => `${value / 1000} km`;
    element.labels = { summary: "Von {first} bis {last}", empty: "Nichts" };
    await rendered(element);
    expect(nameOf(element)).toBe("Von 1 km bis 2 km");
    element.values = [];
    await rendered(element);
    expect(nameOf(element)).toBe("Nichts");
  });
});

it("is a cell of a data grid without any code", async () => {
  const grid = await mount<CuttleDataGrid>("<cuttle-data-grid></cuttle-data-grid>");
  grid.cellWidgets = { trend: "cuttle-sparkline" };
  grid.uiSchema = { trend: { cell: "trend" } };
  grid.rows = [{ id: 1, trend: [1, 2, 3] }];
  await vi.waitFor(() => {
    const cell = grid.querySelector("cuttle-sparkline");
    expect(cell && nameOf(cell)).toContain("From 1 to 3");
  });
});
