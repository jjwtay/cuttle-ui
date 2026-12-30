/** The lines of a table and of a data grid: all, between rows, or none. */
import { afterEach, beforeAll, beforeEach, describe, expect, expectTypeOf, it } from "vitest";
import { page } from "vitest/browser";

import type { CuttleDataGrid } from "../src/data-grid.js";
import "../src/data-grid.js";
import type { CuttleTable, TableBorders } from "../src/table.js";
import "../src/table.js";
import { setStyleTheme } from "../src/theme.js";
import { material2 } from "../src/themes/material-2.js";
import { loadGridParts } from "./data-grid-parts.js";
import { inside, mount, rendered } from "./helpers.js";
import { THEMES } from "./themes.js";

beforeAll(async () => {
  await page.viewport(900, 700);
  await loadGridParts();
});
beforeEach(() => setStyleTheme(material2));
afterEach(() => {
  document.body.innerHTML = "";
});

const named = THEMES.map((theme) => [theme.name, theme] as const);
const settle = async (element: Element): Promise<void> => {
  await rendered(element);
  await new Promise((resolve) => {
    requestAnimationFrame(() => setTimeout(resolve));
  });
  await rendered(element);
};
/** The widths of the lines above, after, under and before it. */
const lines = (element: Element): string => {
  const style = getComputedStyle(element);
  return [
    style.borderBlockStartWidth,
    style.borderInlineEndWidth,
    style.borderBlockEndWidth,
    style.borderInlineStartWidth,
  ]
    .map((width) => Number.parseFloat(width))
    .join(" ");
};

const rowOf = (element: Element, row: number): HTMLElement[] =>
  Array.from(inside(element, `[aria-rowindex="${row}"]`).children, (one) => one as HTMLElement);
const baseOf = (element: Element): HTMLElement => inside(element, '[part="base"]');

const tableWith = (attributes = ""): Promise<CuttleTable> =>
  mount<CuttleTable>(
    `<cuttle-table ${attributes}><table><caption>A</caption><thead><tr><th>A</th><th>B</th></tr></thead><tbody><tr><td>1</td><td>2</td></tr><tr><td>3</td><td>4</td></tr></tbody></table></cuttle-table>`,
    "cuttle-table",
  );
const sidesOf = (element: Element): string[] => [...element.querySelectorAll("th, td")].map(lines);

describe("the lines of a data grid", () => {
  const ROWS = [
    { a: "a", b: "b", c: "c" },
    { a: "d", b: "e", c: "f" },
  ];
  const grid = async (
    attributes = "",
    properties: Partial<CuttleDataGrid> = {},
  ): Promise<CuttleDataGrid> => {
    const element = await mount<CuttleDataGrid>(
      `<cuttle-data-grid label="A" ${attributes} style="width: 600px; height: 300px"></cuttle-data-grid>`,
      "cuttle-data-grid",
    );
    Object.assign(element, { rows: ROWS, ...properties });
    await settle(element);
    return element;
  };
  it.each(named)("are around it and between all cells by default in %s", async (_, theme) => {
    setStyleTheme(theme);
    const element = await grid();
    expect(element.borders).toBe("all");
    expect(lines(baseOf(element))).toBe("1 1 1 1");
    for (const row of [1, 2])
      // The last one is beside the line around the grid.
      expect(rowOf(element, row).map(lines)).toEqual(["0 1 0 0", "0 1 0 0", "0 0 0 0"]);
    expect(lines(inside(element, '[aria-rowindex="2"]'))).toBe("0 0 1 0");
    const { borderInlineEndColor, borderInlineEndStyle } = getComputedStyle(
      rowOf(element, 2)[0] ?? element,
    );
    expect(borderInlineEndStyle).toBe("solid");
    expect(borderInlineEndColor).toBe(getComputedStyle(baseOf(element)).borderTopColor);
  });
  it.each(named)("are only between the rows, or nowhere, in %s", async (_, theme) => {
    setStyleTheme(theme);
    const element = await grid(`borders="rows"`, { toolbar: ["count"], pageSizes: [1] });
    expect(lines(baseOf(element))).toBe("0 0 0 0");
    expect(rowOf(element, 2).map(lines)).toEqual(["0 0 0 0", "0 0 0 0", "0 0 0 0"]);
    expect(lines(inside(element, '[aria-rowindex="2"]'))).toBe("0 0 1 0");
    element.borders = "none";
    await settle(element);
    for (const part of ["base", "toolbar", "header-row", "pages"])
      expect(lines(inside(element, `[part="${part}"]`))).toBe("0 0 0 0");
    expect(lines(inside(element, '[aria-rowindex="2"]'))).toBe("0 0 0 0");
  });
  it("are also after the last column when there is room beside it", async () => {
    const width = 100;
    const uiSchema = { a: { width }, b: { width }, c: { width } };
    const element = await grid("", { uiSchema });
    expect(rowOf(element, 2).map(lines)).toEqual(["0 1 0 0", "0 1 0 0", "0 1 0 0"]);
    element.style.width = "250px";
    await settle(element);
    await settle(element);
    expect(rowOf(element, 2).map(lines)).toEqual(["0 1 0 0", "0 1 0 0", "0 0 0 0"]);
  });
  it("are never double beside a column that stays in view", async () => {
    const width = 200;
    const uiSchema = {
      a: { width, pinned: "end" },
      b: { width },
      c: { width },
      d: { width, pinned: "start" },
    } as const;
    const rows = ROWS.map((row) => ({ ...row, d: "d" }));
    const element = await grid("", { rows, uiSchema });
    inside(element, '[part="grid"]').scrollLeft = 1000;
    await settle(element);
    for (const row of [1, 2]) {
      const cells = rowOf(element, row);
      expect(cells.map(lines)).toEqual(["0 1 0 0", "0 1 0 0", "0 1 0 0", "0 0 0 1"]);
      const [before, last] = [cells[2], cells[3]].map((one) => one?.getBoundingClientRect());
      // Its line lies over that of the column before it.
      expect((before?.right ?? 0) - (last?.left ?? 0)).toBeCloseTo(1, 0);
    }
  });
  it("leave the CSS of the page in charge", async () => {
    const style = document.createElement("style");
    style.textContent =
      "cuttle-data-grid::part(cell) { border-right: 3px dotted rgb(200, 0, 0); } cuttle-data-grid::part(base) { border: 0; }";
    const element = await grid();
    document.body.append(style);
    expect(rowOf(element, 2).map(lines)).toEqual(["0 3 0 0", "0 3 0 0", "0 3 0 0"]);
    expect(lines(baseOf(element))).toBe("0 0 0 0");
  });
});

describe("the lines of a table", () => {
  it.each(named)(
    "are between the rows by default, and all around on request, in %s",
    async (_, theme) => {
      setStyleTheme(theme);
      const element = await tableWith();
      expect(element.borders).toBe("rows");
      for (const sides of sidesOf(element)) expect(sides).toMatch(/^0 0 [01] 0$/);
      element.borders = "all";
      await settle(element);
      expect(element.getAttribute("borders")).toBe("all");
      expect(new Set(sidesOf(element))).toEqual(new Set(["1 1 1 1"]));
      element.borders = "none";
      await settle(element);
      expect(
        new Set([...sidesOf(element), ...[...element.querySelectorAll("tr")].map(lines)]),
      ).toEqual(new Set(["0 0 0 0"]));
    },
  );
  it("leave the CSS of the page in charge", async () => {
    const element = await tableWith(`borders="all"`);
    const style = document.createElement("style");
    style.textContent = "td { border-right: 3px dotted red; }";
    document.body.append(style);
    expect(getComputedStyle(element.querySelector("td") ?? element).borderRightStyle).toBe(
      "dotted",
    );
  });
});

it("has types", () => {
  expectTypeOf<TableBorders>().toEqualTypeOf<"all" | "rows" | "none">();
  expectTypeOf<CuttleDataGrid["borders"]>().toEqualTypeOf<TableBorders>();
});
