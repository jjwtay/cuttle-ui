/** A page changes the look of one table with CSS. */
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";

import type { CuttleDataGrid } from "../src/data-grid.js";
import "../src/data-grid.js";
import { setStyleTheme } from "../src/theme.js";
import { material2 } from "../src/themes/material-2.js";
import { loadGridParts } from "./data-grid-parts.js";
import { inside, mount, rendered } from "./helpers.js";
import { THEMES } from "./themes.js";

beforeAll(loadGridParts);
beforeEach(() => setStyleTheme(material2));
afterEach(() => {
  document.body.innerHTML = "";
  vi.restoreAllMocks();
});

const RED = "rgb(200, 0, 0)";
const BLUE = "rgb(0, 0, 200)";
const NONE = "rgba(0, 0, 0, 0)";
const ROWS = Array.from({ length: 6 }, (_, at) => ({
  id: at + 1,
  name: `Person ${at + 1}`,
  home: { city: "Oslo" },
}));

const settle = async (element: Element): Promise<void> => {
  await rendered(element);
  await new Promise((resolve) => {
    requestAnimationFrame(() => setTimeout(resolve));
  });
  await rendered(element);
};
/** A grid with the id `a`, and this CSS of the page. */
const grid = async (
  css: string,
  properties: Partial<CuttleDataGrid> = {},
): Promise<CuttleDataGrid> => {
  const element = await mount<CuttleDataGrid>(
    `<style>${css}</style><cuttle-data-grid id="a" label="People" style="width: 700px; height: 400px"></cuttle-data-grid><p id="away">Away</p>`,
    "cuttle-data-grid",
  );
  Object.assign(element, { rows: ROWS, ...properties });
  await settle(element);
  // The mouse can still be where another test left it, and a row under it has a color.
  await userEvent.hover(document.querySelector("#away") ?? document.body);
  return element;
};
const rowAt = (element: Element, number: number): HTMLElement =>
  inside(element, `[aria-rowindex="${number + 1}"]`);
const cellAt = (element: Element, row: number, column: number): HTMLElement => {
  const cell = rowAt(element, row).querySelector<HTMLElement>(`[aria-colindex="${column}"]`);
  if (!cell) throw new Error("There is no cell");
  return cell;
};
const fill = (element: Element, pseudo?: string): string =>
  getComputedStyle(element, pseudo).backgroundColor;

describe("the look of one table", () => {
  it("has other colors for even and odd rows, and leaves other tables alone", async () => {
    const element = await grid(
      `#a::part(cell-even) { background: ${RED}; } #a::part(cell-odd) { background: ${BLUE}; }`,
    );
    expect([1, 2, 3, 4].map((row) => fill(cellAt(element, row, 1)))).toEqual([
      BLUE,
      RED,
      BLUE,
      RED,
    ]);
    element.id = "b";
    expect(fill(cellAt(element, 2, 1))).toBe(NONE);
  });
  it("still counts even and odd after sorting", async () => {
    const element = await grid(`#a::part(cell-even) { background: ${RED}; }`);
    element.state = { sort: { id: -1 } };
    await settle(element);
    expect(cellAt(element, 2, 1).textContent.trim()).toBe("5");
    expect([1, 2, 3].map((row) => fill(cellAt(element, row, 1)))).toEqual([NONE, RED, NONE]);
  });
  it("changes one column, only its cells, or only its header", async () => {
    const element = await grid(
      `
      #a::part(column-name) { font-family: monospace; }
      #a::part(cell column-name) { color: ${RED}; }
      #a::part(header column-name) { color: ${BLUE}; }
      #a::part(column-home-city) { font-size: 20px; }
    `,
      { uiSchema: { "home.city": {} } },
    );
    const [head, cell] = [cellAt(element, 0, 2), cellAt(element, 1, 2)].map((one) =>
      getComputedStyle(one),
    );
    expect([head?.fontFamily, cell?.fontFamily]).toEqual(["monospace", "monospace"]);
    expect([head?.color, cell?.color]).toEqual([BLUE, RED]);
    expect(getComputedStyle(cellAt(element, 1, 3)).fontSize).toBe("20px");
    expect(getComputedStyle(cellAt(element, 1, 1)).color).not.toBe(RED);
  });
  it("has lines between the columns", async () => {
    const element = await grid(`#a::part(cell) { border-right: 2px dotted ${RED}; }`);
    const { borderRightWidth, borderRightStyle, borderRightColor } = getComputedStyle(
      cellAt(element, 1, 1),
    );
    expect([borderRightWidth, borderRightStyle, borderRightColor]).toEqual(["2px", "dotted", RED]);
    // The header stays above its column.
    const [head, cell] = [cellAt(element, 0, 2), cellAt(element, 1, 2)];
    expect(cell.getBoundingClientRect().left).toBeCloseTo(head.getBoundingClientRect().left, 0);
  });
  it("has other backgrounds for its bars and headers, also in what stays in view", async () => {
    const element = await grid(
      `#a::part(toolbar) { background: ${RED}; } #a::part(header-row) { background: ${BLUE}; color: white; }`,
      { toolbar: ["count"], uiSchema: { id: { pinned: "start" } } },
    );
    expect(fill(inside(element, '[part="toolbar"]'))).toBe(RED);
    expect(fill(cellAt(element, 0, 1))).toBe(BLUE);
    expect(getComputedStyle(cellAt(element, 0, 2)).color).toBe("rgb(255, 255, 255)");
  });
  it("gives a column that stays in view the background of its row, or of the grid", async () => {
    const element = await grid(
      `#a::part(base) { background: ${BLUE}; } #a::part(row-even) { background: ${RED}; }`,
      { uiSchema: { id: { pinned: "start" } } },
    );
    expect([1, 2].map((row) => fill(cellAt(element, row, 1)))).toEqual([BLUE, RED]);
    expect(fill(cellAt(element, 0, 1))).toBe(BLUE);
  });
  it("says which rows are chosen", async () => {
    const element = await grid(
      `#a::part(cell-selected) { color: ${RED}; } #a::part(row-selected) { font-weight: 900; }`,
      { choose: "several", values: [2] },
    );
    expect(getComputedStyle(cellAt(element, 2, 2)).color).toBe(RED);
    expect(getComputedStyle(rowAt(element, 2)).fontWeight).toBe("900");
    expect(getComputedStyle(cellAt(element, 1, 2)).color).not.toBe(RED);
    element.values = [];
    await settle(element);
    expect(getComputedStyle(cellAt(element, 2, 2)).color).not.toBe(RED);
  });
  it.each(THEMES.map((theme) => [theme.name, theme] as const))(
    "still shows a chosen row over the colors of the page, once, in %s",
    async (_, theme) => {
      setStyleTheme(theme);
      const element = await grid(`#a::part(cell) { background: ${RED}; }`, {
        choose: "several",
        values: [2],
        uiSchema: { id: { pinned: "start" } },
      });
      for (const column of [1, 2, 3]) {
        const cell = cellAt(element, 2, column);
        expect(fill(cell)).toBe(RED);
        expect(fill(cell, "::before")).not.toBe(NONE);
        expect(fill(cellAt(element, 1, column), "::before")).toBe(NONE);
        // Behind the text, and over the background.
        expect(getComputedStyle(cell, "::before").zIndex).toBe("-1");
        expect(getComputedStyle(cell).isolation).toBe("isolate");
      }
    },
  );
  it.each(THEMES.map((theme) => [theme.name, theme] as const))(
    "takes the color of the texts in all headers from their row in %s",
    async (_, theme) => {
      setStyleTheme(theme);
      const element = await grid(`#a::part(header-row) { color: ${RED}; }`);
      expect(getComputedStyle(cellAt(element, 0, 2)).color).toBe(RED);
    },
  );
  it.each(THEMES.map((theme) => [theme.name, theme] as const))(
    "shows a chosen row the same with and without stripes in %s",
    async (_, theme) => {
      setStyleTheme(theme);
      const element = await grid("", { choose: "one", values: [3] });
      const plain = fill(cellAt(element, 3, 1), "::before");
      element.striped = true;
      await settle(element);
      expect(fill(cellAt(element, 3, 1), "::before")).toBe(plain);
      expect(fill(cellAt(element, 1, 1), "::before")).not.toBe(plain);
      expect(fill(cellAt(element, 1, 1), "::before")).not.toBe(NONE);
    },
  );
  it("has a title in the middle of its bar", async () => {
    const element = await grid("");
    element.innerHTML = `<b slot="toolbar-start">People</b>`;
    await settle(element);
    const [bar, title] = [inside(element, '[part="toolbar"]'), element.querySelector("b")].map(
      (one) => one?.getBoundingClientRect() ?? new DOMRect(),
    );
    if (!bar || !title) throw new Error("There is no title");
    expect(Math.abs(bar.top + bar.bottom - title.top - title.bottom) / 2).toBeLessThan(1.5);
  });
  it("shows a chosen row up to the edge when its columns are narrower than the grid", async () => {
    const width = 100;
    const element = await grid("", {
      choose: "several",
      values: [2],
      uiSchema: { id: { width }, name: { width }, "home.city": { width } },
    });
    const rest = getComputedStyle(rowAt(element, 2), "::after");
    expect(Number.parseFloat(rest.width)).toBeGreaterThan(300);
    expect(rest.backgroundColor).toBe(fill(cellAt(element, 2, 2), "::before"));
    expect(cellAt(element, 2, 2).getBoundingClientRect().width).toBe(100);
  });
});

const heightOf = (element: Element): number => element.getBoundingClientRect().height;

describe("the sizes of one table", () => {
  it.each(THEMES.map((theme) => [theme.name, theme] as const))(
    "come from the page, over those of the theme and its sizes, in %s",
    async (_, theme) => {
      setStyleTheme(theme);
      const element = await grid(
        "#a { --cuttle-grid-row-height: 28px; --cuttle-grid-header-height: 60px; --cuttle-grid-cell-padding: 3px; }",
      );
      for (const size of ["small", "medium", "large"] as const) {
        element.size = size;
        await settle(element);
        expect([1, 2].map((row) => heightOf(rowAt(element, row)))).toEqual([28, 28]);
        expect(heightOf(inside(element, '[part="header-row"]'))).toBe(60);
        const paddings = [0, 1].map(
          (row) => getComputedStyle(cellAt(element, row, 2)).paddingInlineStart,
        );
        expect(paddings).toEqual(["3px", "3px"]);
      }
    },
  );
  it("still finds every row by scrolling, also after a change", async () => {
    const rows = Array.from({ length: 1000 }, (_, id) => ({ id }));
    const element = await grid("#a { --cuttle-grid-row-height: 20px; }", { rows });
    const view = inside(element, '[part="grid"]');
    const head = heightOf(inside(element, '[part="header-row"]'));
    const lastRow = async (): Promise<number> => {
      view.scrollTop = view.scrollHeight;
      await settle(element);
      await settle(element);
      return (
        view.getBoundingClientRect().top +
        view.clientHeight -
        rowAt(element, 1000).getBoundingClientRect().bottom
      );
    };
    expect(view.scrollHeight).toBeCloseTo(20_000 + head, 0);
    expect(Math.abs(await lastRow())).toBeLessThan(2);
    element.style.setProperty("--cuttle-grid-row-height", "50px");
    await vi.waitFor(() => expect(view.scrollHeight).toBeCloseTo(50_000 + head, 0));
    expect(Math.abs(await lastRow())).toBeLessThan(2);
  });
  it("says so when a height is not a length", async () => {
    const warn = vi.spyOn(console, "warn").mockReturnValue();
    const element = await grid("#a { --cuttle-grid-row-height: 32; }");
    expect(warn.mock.calls.flat().join(" ")).toContain("--cuttle-grid-row-height");
    element.remove();
    warn.mockClear();
    const hidden = await grid("#a { display: none; }");
    expect(warn).not.toHaveBeenCalled();
    hidden.remove();
  });
});
