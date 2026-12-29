/** The data grid tells the page what the reader presses. */
import { afterEach, beforeAll, beforeEach, describe, expect, expectTypeOf, it } from "vitest";
import { userEvent } from "vitest/browser";

import type { CuttleDataGrid, GridClickDetail } from "../src/data-grid.js";
import "../src/data-grid.js";
import { setStyleTheme } from "../src/theme.js";
import { material2 } from "../src/themes/material-2.js";
import { loadGridParts } from "./data-grid-parts.js";
import { inside, mount, rendered } from "./helpers.js";

beforeAll(loadGridParts);
beforeEach(() => setStyleTheme(material2));
afterEach(() => {
  document.body.innerHTML = "";
});

const ROWS = [
  { id: 1, name: "Ada", price: 1200 },
  { id: 2, name: "Bo", price: 30 },
];
customElements.define(
  "test-link-cell",
  class extends HTMLElement {
    set cell(_: unknown) {
      if (!this.firstChild) this.innerHTML = `<i>Text</i> <a href="#here">Link</a>`;
    }
  },
);

const settle = async (element: Element): Promise<void> => {
  await rendered(element);
  await new Promise((resolve) => {
    requestAnimationFrame(() => setTimeout(resolve));
  });
  await rendered(element);
};
interface Told extends GridClickDetail {
  readonly type: string;
}
const grid = async (
  properties: Partial<CuttleDataGrid> = {},
): Promise<{ element: CuttleDataGrid; told: Told[] }> => {
  const element = await mount<CuttleDataGrid>(
    `<cuttle-data-grid label="Orders" lang="en" style="width: 700px; height: 300px"></cuttle-data-grid>`,
    "cuttle-data-grid",
  );
  Object.assign(element, { rows: ROWS, ...properties });
  await settle(element);
  const told: Told[] = [];
  for (const type of ["cuttle-click", "cuttle-dblclick"])
    element.addEventListener(type, (event) =>
      told.push({ type, ...(event as CustomEvent<GridClickDetail>).detail }),
    );
  return { element, told };
};
const cellAt = (element: Element, row: number, column: number): HTMLElement =>
  inside(element, `[aria-rowindex="${row + 1}"] > [aria-colindex="${column}"]`);
const stopAll = (element: Element): void =>
  element.addEventListener("cuttle-click", (event) => event.preventDefault());

describe("a press in a data grid", () => {
  it("says which row, column and value it is on", async () => {
    const { element, told } = await grid();
    await userEvent.click(cellAt(element, 1, 3));
    expect(told).toHaveLength(1);
    expect(told[0]).toMatchObject({
      type: "cuttle-click",
      area: "cell",
      key: "price",
      value: 1200,
      text: "1,200",
    });
    expect(told[0]?.row).toBe(ROWS[0]);
    expect(told[0]?.event).toBeInstanceOf(MouseEvent);
  });
  it("says which header it is on, before it sorts", async () => {
    const { element, told } = await grid();
    const order: string[] = [];
    for (const type of ["cuttle-click", "cuttle-sort"])
      element.addEventListener(type, () => order.push(type));
    await userEvent.click(cellAt(element, 0, 2));
    expect(told).toHaveLength(1);
    expect(told[0]).toMatchObject({ area: "header", key: "name" });
    expect(told[0]?.row).toBeUndefined();
    expect(order).toEqual(["cuttle-click", "cuttle-sort"]);
  });
  it("comes twice, and then as a double one", async () => {
    const { element, told } = await grid();
    await userEvent.dblClick(cellAt(element, 2, 2));
    expect(told.map(({ type }) => type)).toEqual([
      "cuttle-click",
      "cuttle-click",
      "cuttle-dblclick",
    ]);
    expect(told[2]).toMatchObject({ area: "cell", key: "name", value: "Bo" });
    expect(told[2]?.row).toBe(ROWS[1]);
  });
  it("can be stopped, so that nothing is sorted or chosen", async () => {
    const { element } = await grid({ choose: "one" });
    stopAll(element);
    await userEvent.click(cellAt(element, 0, 2));
    await userEvent.click(cellAt(element, 1, 2));
    expect(element.state).toEqual({});
    expect(element.values).toEqual([]);
  });
  it("does not bubble, so that a grid in something else is not mistaken for it", async () => {
    const { element } = await grid();
    const outside: Event[] = [];
    document.body.addEventListener("cuttle-click", (event) => outside.push(event), { once: true });
    await userEvent.click(cellAt(element, 1, 1));
    expect(outside).toEqual([]);
  });
  it("has no column on a checkbox, and stopping it keeps the choice", async () => {
    const { element, told } = await grid({ choose: "several" });
    await userEvent.click(cellAt(element, 1, 1));
    expect(told[0]).toMatchObject({ area: "cell" });
    expect(told[0]?.key).toBeUndefined();
    expect(told[0]?.row).toBe(ROWS[0]);
    expect(element.values).toEqual([1]);
    stopAll(element);
    await userEvent.click(cellAt(element, 2, 1));
    expect(element.values).toEqual([1]);
  });
  it("is also in the room beside the last column", async () => {
    const width = 100;
    const { element, told } = await grid({
      choose: "one",
      uiSchema: { id: { width }, name: { width }, price: { width } },
    });
    await userEvent.click(inside(element, '[aria-rowindex="3"]'), { position: { x: 500, y: 10 } });
    expect(told).toHaveLength(1);
    expect(told[0]).toMatchObject({ area: "cell" });
    expect(told[0]?.key).toBeUndefined();
    expect(told[0]?.row).toBe(ROWS[1]);
    expect(element.values).toEqual([2]);
  });
  it("is not on a link in a cell, but is on the text beside it", async () => {
    const { element, told } = await grid({ defaultCell: "test-link-cell" });
    const [text, link] = [element.querySelector("i"), element.querySelector("a")];
    if (!text || !link) throw new Error("There is no widget");
    await userEvent.dblClick(link);
    expect(told).toEqual([]);
    await userEvent.click(text);
    expect(told).toHaveLength(1);
  });
  it("is not on the button of a filter, or the edge of a header", async () => {
    const { element, told } = await grid();
    const header = cellAt(element, 0, 2);
    await userEvent.hover(header);
    const own = header.querySelector("cuttle-grid-header");
    if (!own) throw new Error("There is no header");
    await userEvent.click(inside(own, '[part="filter"]'));
    await userEvent.keyboard("{Escape}");
    const edge = inside(element, '[part~="column-name"] > [part="resizer"]');
    await userEvent.dblClick(edge);
    expect(told).toEqual([]);
  });
  it("is not on a row that is still to come", async () => {
    const { element, told } = await grid({ rows: [], server: true, uiSchema: { name: {} } });
    element.addEventListener("cuttle-load", () => undefined);
    Object.assign(element, { total: 5 });
    await settle(element);
    element.shadowRoot?.querySelector<HTMLElement>('[part~="cell"]')?.click();
    expect(told.filter(({ area }) => area === "cell")).toEqual([]);
  });
});

describe("the keyboard in a data grid", () => {
  it("presses a cell with Enter, once, and a header with Enter and space", async () => {
    const { element, told } = await grid();
    element.focus();
    await userEvent.keyboard("{ArrowDown}{Enter}");
    expect(told).toHaveLength(1);
    expect(told[0]).toMatchObject({ type: "cuttle-click", area: "cell", key: "id", value: 1 });
    expect(told[0]?.event).toBeInstanceOf(KeyboardEvent);
    await userEvent.keyboard("{ArrowUp}{Enter} ");
    expect(told.slice(1).map(({ area, key }) => [area, key])).toEqual([
      ["header", "id"],
      ["header", "id"],
    ]);
  });
  it("only chooses with space in a cell, and presses the checkbox with it", async () => {
    const { element, told } = await grid({ choose: "several" });
    element.focus();
    await userEvent.keyboard("{ArrowDown}{ArrowRight} ");
    expect(element.values).toEqual([1]);
    expect(told).toEqual([]);
    await userEvent.keyboard("{ArrowLeft} ");
    expect(element.values).toEqual([]);
    expect(told).toHaveLength(1);
  });
  it("goes into a cell with a link instead", async () => {
    const { element, told } = await grid({ defaultCell: "test-link-cell" });
    element.focus();
    await userEvent.keyboard("{ArrowDown}{Enter}");
    expect(document.activeElement?.localName).toBe("a");
    expect(told).toEqual([]);
  });
  it("can be stopped too", async () => {
    const { element } = await grid();
    stopAll(element);
    element.focus();
    await userEvent.keyboard("{Enter} ");
    expect(element.state).toEqual({});
  });
});

it("has types", () => {
  expectTypeOf<GridClickDetail["area"]>().toEqualTypeOf<"cell" | "header">();
  expectTypeOf<GridClickDetail["row"]>().toEqualTypeOf<object | undefined>();
  expectTypeOf<GridClickDetail["event"]>().toEqualTypeOf<MouseEvent | KeyboardEvent>();
});
