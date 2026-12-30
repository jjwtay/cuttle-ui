/** The column with the checkboxes, which a page sets up with the key `$choose`. */
import { afterEach, beforeAll, beforeEach, describe, expect, expectTypeOf, it, vi } from "vitest";
import { userEvent } from "vitest/browser";

import type { ChoiceInfo, CuttleDataGrid, GridClickDetail } from "../src/data-grid.js";
import "../src/data-grid.js";
import { setStyleTheme } from "../src/theme.js";
import { material2 } from "../src/themes/material-2.js";
import { loadGridParts } from "./data-grid-parts.js";
import { inside, mount, rendered } from "./helpers.js";

beforeAll(loadGridParts);
beforeEach(() => setStyleTheme(material2));
afterEach(() => {
  document.body.innerHTML = "";
  vi.restoreAllMocks();
});

customElements.define(
  "test-star",
  class extends HTMLElement {
    info: ChoiceInfo | undefined;
    set choice(choice: ChoiceInfo) {
      this.info = choice;
      this.textContent = choice.checked === "mixed" ? "~" : choice.checked ? "★" : "☆";
    }
  },
);

const ROWS = [1, 2, 3].map((id) => ({ id, a: `a${id}`, b: `b${id}`, c: `c${id}` }));
const settle = async (element: Element): Promise<void> => {
  await rendered(element);
  await new Promise((resolve) => {
    requestAnimationFrame(() => setTimeout(resolve));
  });
  await rendered(element);
};
const grid = async (properties: Partial<CuttleDataGrid> = {}): Promise<CuttleDataGrid> => {
  const element = await mount<CuttleDataGrid>(
    `<cuttle-data-grid label="People" lang="en" style="width: 700px; height: 300px"></cuttle-data-grid>`,
    "cuttle-data-grid",
  );
  Object.assign(element, { rows: ROWS, choose: "several", ...properties });
  await settle(element);
  return element;
};
const cellsOf = (element: Element, row: number): HTMLElement[] =>
  Array.from(inside(element, `[aria-rowindex="${row + 1}"]`).children, (one) => one as HTMLElement);
/** The texts of a row, with a box for the checkbox. */
const order = (element: Element, row = 1): string =>
  cellsOf(element, row)
    .map((cell) => (cell.querySelector('[role="checkbox"]') ? "[]" : cell.textContent.trim()))
    .join(" ");
const boxes = (element: Element): HTMLElement[] => [
  ...(element.shadowRoot?.querySelectorAll<HTMLElement>('[role="checkbox"]') ?? []),
];

const stars = (element: Element): string =>
  [...element.querySelectorAll("test-star")].map((one) => one.textContent).join("");

describe("the place of the checkboxes", () => {
  it("is first, without a column in the data or a warning", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const element = await grid({ uiSchema: { $choose: {} } });
    expect(order(element)).toBe("[] 1 a1 b1 c1");
    expect(cellsOf(element, 1).map((cell) => cell.getAttribute("aria-colindex"))).toEqual([
      "1",
      "2",
      "3",
      "4",
      "5",
    ]);
    expect(warn).not.toHaveBeenCalled();
    element.choose = "none";
    await settle(element);
    expect(order(element)).toBe("1 a1 b1 c1");
  });
  it("is last at the end, and stays there while the others scroll", async () => {
    const width = 300;
    const uiSchema = {
      $choose: { pinned: "end", width: 60 },
      a: { width },
      b: { width },
      c: { width },
    } as const;
    const element = await grid({ uiSchema });
    expect(order(element)).toBe("1 a1 b1 c1 []");
    const { right } = inside(element, '[part="grid"]').getBoundingClientRect();
    for (const row of [0, 1]) {
      const box = cellsOf(element, row).at(-1)?.getBoundingClientRect();
      expect(box?.right).toBeCloseTo(right, 0);
      // Its line lies over that of the column before it.
      expect(box?.width).toBeCloseTo(60, -1);
    }
  });
  it("stays at the start before the others that do", async () => {
    const width = 300;
    const element = await grid({
      uiSchema: { $choose: { pinned: "start" }, a: { width }, b: { width }, c: { width } },
    });
    inside(element, '[part="grid"]').scrollLeft = 400;
    await settle(element);
    const { left } = inside(element, '[part="grid"]').getBoundingClientRect();
    expect(cellsOf(element, 1)[0]?.getBoundingClientRect().left).toBeCloseTo(left, 0);
    element.uiSchema = { $choose: { pinned: "start" }, b: { pinned: "start" } };
    await settle(element);
    expect(order(element)).toBe("[] b1 1 a1 c1");
  });
  it("can be between other columns, with columnOrder", async () => {
    const element = await grid({ columnOrder: ["id", "a", "$choose"] });
    expect(order(element)).toBe("1 a1 [] b1 c1");
    await userEvent.click(boxes(element)[2] ?? element);
    expect(element.values).toEqual([2]);
    await userEvent.click(boxes(element)[0] ?? element);
    expect(element.values).toHaveLength(3);
  });
  it("stays where the page has put it when the reader moves a column", async () => {
    const element = await grid({ columnOrder: ["id", "a", "$choose"], toolbar: ["columns"] });
    const up = await vi.waitFor(() =>
      inside(
        inside(inside(element, "cuttle-grid-toolbar"), "cuttle-grid-columns"),
        '[part="up"][aria-label="Move up: B"]',
      ),
    );
    up.click();
    await settle(element);
    expect(order(element)).toBe("1 b1 [] a1 c1");
    expect(element.state.columnOrder).toEqual(["id", "b", "$choose", "a", "c"]);
  });
  it("can be hidden, and the rows can still be chosen", async () => {
    const element = await grid({ uiSchema: { $choose: { hide: true } } });
    expect(boxes(element)).toEqual([]);
    expect(order(element)).toBe("1 a1 b1 c1");
    await userEvent.click(cellsOf(element, 2)[1] ?? element);
    expect(element.values).toEqual([2]);
    await userEvent.keyboard("{Control>}a{/Control}");
    expect(element.values).toHaveLength(3);
    expect(inside(element, '[aria-rowindex="2"]').getAttribute("aria-selected")).toBe("true");
  });
  it("is not for the reader to change, sort, filter or export", async () => {
    const element = await grid({
      uiSchema: { $choose: { pinned: "end" } },
      toolbar: ["columns", "export"],
    });
    // The toolbar loads by itself.
    await vi.waitFor(() => {
      const columns = inside(inside(element, "cuttle-grid-toolbar"), "cuttle-grid-columns");
      expect(columns.shadowRoot?.querySelectorAll('[part="column"]')).toHaveLength(4);
    });
    const header = cellsOf(element, 0).at(-1);
    expect(header?.querySelector('[part="resizer"], cuttle-grid-header')).toBeNull();
    const told = vi.fn();
    for (const type of ["cuttle-resize", "cuttle-sort"]) element.addEventListener(type, told);
    element.focus();
    await userEvent.keyboard("{End}{Alt>}{ArrowLeft}{ArrowDown}{/Alt}");
    expect(told).not.toHaveBeenCalled();
    expect(element.state).toEqual({});
  });
  it("works with the keyboard and tells no column, wherever it is", async () => {
    const element = await grid({ uiSchema: { $choose: { pinned: "end" } } });
    const told: GridClickDetail[] = [];
    element.addEventListener("cuttle-click", (event) =>
      told.push((event as CustomEvent<GridClickDetail>).detail),
    );
    element.focus();
    await userEvent.keyboard("{ArrowDown}{End}");
    expect(element.shadowRoot?.activeElement?.getAttribute("role")).toBe("checkbox");
    await userEvent.keyboard(" ");
    expect(element.values).toEqual([1]);
    expect(told).toHaveLength(1);
    expect(told[0]?.key).toBeUndefined();
    expect(told[0]?.row).toBe(ROWS[0]);
  });
  it("keeps the focus in its column when the checkboxes come and go", async () => {
    const element = await grid({ choose: "none" });
    element.focus();
    await userEvent.keyboard("{ArrowDown}{ArrowRight}");
    const focused = (): string | undefined => element.shadowRoot?.activeElement?.textContent.trim();
    expect(focused()).toBe("a1");
    element.choose = "several";
    await settle(element);
    expect(focused()).toBe("a1");
    element.uiSchema = { $choose: { pinned: "end" } };
    await settle(element);
    expect(focused()).toBe("a1");
  });
});

describe("a component of the page instead of the checkbox", () => {
  const own = {
    uiSchema: { $choose: { cell: "star", header: "star" } },
    cellWidgets: { star: "test-star" },
    headerWidgets: { star: "test-star" },
  };

  it("shows what is chosen, and is still a checkbox for a screen reader", async () => {
    const element = await grid({ ...own, values: [2] });
    expect(new Set(stars(element))).toEqual(new Set(["~", "☆", "★"]));
    expect(boxes(element)).toHaveLength(4);
    expect(boxes(element).map((box) => box.getAttribute("aria-checked"))).toEqual([
      "mixed",
      "false",
      "true",
      "false",
    ]);
    expect(boxes(element)[1]?.getAttribute("aria-label")).toBe("Choose 1");
    // Ours is not there too.
    expect(element.shadowRoot?.querySelector('[part="checkbox"]')).toBeNull();
    const info = [...element.querySelectorAll("test-star")].map(
      (one) => (one as unknown as { info: ChoiceInfo }).info,
    );
    expect(info.map(({ row }) => row)).toEqual(expect.arrayContaining([undefined, ROWS[0]]));
    expect(info.every(({ isDisabled }) => !isDisabled)).toBe(true);
  });
  it("chooses with a press on it, once, and with space", async () => {
    const element = await grid(own);
    const changed = vi.fn();
    element.addEventListener("change", changed);
    const star = [...element.querySelectorAll("test-star")].find(
      (one) => (one as unknown as { info: ChoiceInfo }).info.row === ROWS[1],
    );
    await userEvent.click(star ?? element);
    expect(element.values).toEqual([2]);
    expect(changed).toHaveBeenCalledOnce();
    await settle(element);
    expect(star?.textContent).toBe("★");
    await userEvent.keyboard(" ");
    expect(element.values).toEqual([]);
  });
  it("does not get the components for all other columns", async () => {
    const element = await grid({ defaultCell: "test-star", defaultHeader: "test-star" });
    expect(element.shadowRoot?.querySelectorAll('[part="checkbox"]')).toHaveLength(4);
  });
});

it("has types", () => {
  expectTypeOf<ChoiceInfo["checked"]>().toEqualTypeOf<boolean | "mixed">();
  expectTypeOf<ChoiceInfo["row"]>().toEqualTypeOf<object | undefined>();
});
