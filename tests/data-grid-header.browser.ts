/** The header of a column in the data grid, and headers and cells of a page for all columns. */
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";

import type { CellInfo, CuttleDataGrid, CuttleGridHeader, HeaderInfo } from "../src/data-grid.js";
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

const ROWS = [
  { id: 1, name: "Bo", age: 7 },
  { id: 2, name: "Ada", age: 36 },
];
const settle = async (element: Element): Promise<void> => {
  await rendered(element);
  await new Promise((resolve) => setTimeout(resolve, 30));
  await rendered(element);
};
const grid = async (
  properties: Partial<CuttleDataGrid> = {},
  attributes = "",
): Promise<CuttleDataGrid> => {
  const element = await mount<CuttleDataGrid>(
    `<cuttle-data-grid lang="en" label="People" style="width: 800px; height: 300px" ${attributes}></cuttle-data-grid>`,
    "cuttle-data-grid",
  );
  Object.assign(element, { rows: ROWS, ...properties });
  await settle(element);
  return element;
};
const cells = (element: Element): HTMLElement[] => [
  ...(element.shadowRoot?.querySelectorAll<HTMLElement>('[role="columnheader"]') ?? []),
];
const cellAt = (element: Element, index: number): HTMLElement => {
  const cell = cells(element)[index];
  if (!cell) throw new Error("There is no such header");
  return cell;
};
const own = (element: Element, index: number): CuttleGridHeader => {
  const header = cellAt(element, index).querySelector("cuttle-grid-header");
  if (!header) throw new Error("It has another header");
  return header;
};
const box = (element: Element): DOMRect => element.getBoundingClientRect();

/** Ours, with a star in the place of the arrow. */
class StarHeader extends HTMLElement {
  set header(header: HeaderInfo) {
    if (!this.firstElementChild)
      this.innerHTML = `<cuttle-grid-header><span slot="start">★</span></cuttle-grid-header>`;
    this.querySelector("cuttle-grid-header")!.header = header;
  }
}
customElements.define("test-star-header", StarHeader);
/** Nothing of ours. */
class BareHeader extends HTMLElement {
  set header({ title }: HeaderInfo) {
    this.textContent = `Bare ${title}`;
  }
}
customElements.define("test-bare-header", BareHeader);
class LoudCell extends HTMLElement {
  set cell({ text }: CellInfo) {
    this.textContent = `${text}!`;
  }
}
customElements.define("test-loud-cell", LoudCell);

describe("our own header", () => {
  it("has the arrow before the title and the filter after it, also over numbers", async () => {
    const element = await grid({
      state: { sort: { name: 1, age: 1 }, filters: { name: { $ne: "x" }, age: { $gt: 1 } } },
    });
    for (const at of [1, 2]) {
      const title = box(inside(own(element, at), '[part="title"]'));
      expect(box(inside(own(element, at), '[part="sort-icon"]')).right).toBeLessThanOrEqual(
        title.left,
      );
      expect(box(inside(own(element, at), '[part="sort-number"]')).right).toBeLessThanOrEqual(
        title.left,
      );
      expect(box(inside(own(element, at), '[part="filter"]')).left).toBeGreaterThanOrEqual(
        title.right,
      );
    }
  });
  it("lines its title up with the cells under it, or leaves only the room of its arrow and its filter", async () => {
    const element = await grid();
    const first = inside(element, '[part~="row"]').children;
    const title = box(inside(own(element, 1), '[part="title"]'));
    const start = box(first[1]!.querySelector(".text")!).left;
    expect(title.left - start).toBeCloseTo(18 + 4, 0);
    const number = box(inside(own(element, 2), '[part="title"]'));
    const end = box(first[2]!.querySelector(".text")!).right;
    expect(end - number.right).toBeCloseTo(24 + 4, 0);
    element.uiSchema = { name: { sort: false }, age: { filter: false } };
    await settle(element);
    expect(box(inside(own(element, 1), '[part="title"]')).left).toBeCloseTo(start, 0);
    expect(box(inside(own(element, 2), '[part="title"]')).right).toBeCloseTo(end, 0);
  });
  it("shows the arrow of an order, and faintly under the mouse beside the title", async () => {
    const element = await grid({ state: { sort: { name: 1, age: -1 } } });
    const arrow = (at: number): HTMLElement => inside(own(element, at), '[part="sort-icon"]');
    for (const at of [1, 2]) {
      expect(getComputedStyle(arrow(at)).opacity).toBe("1");
      expect(box(arrow(at)).width).toBeCloseTo(18, 0);
    }
    expect(getComputedStyle(arrow(2)).rotate).toBe("180deg");
    await userEvent.hover(inside(element, '[part~="row"]'));
    expect(getComputedStyle(arrow(0)).opacity).toBe("0");
    element.state = {};
    await settle(element);
    for (const at of [1, 2]) {
      await userEvent.hover(cellAt(element, at));
      expect(Number(getComputedStyle(arrow(at)).opacity)).toBeCloseTo(0.6);
      const gap = box(inside(own(element, at), '[part="title"]')).left - box(arrow(at)).right;
      expect(Math.abs(gap)).toBeLessThan(8);
    }
  });
  it.each(THEMES.map((theme) => [theme.name, theme] as const))(
    "does not move or shorten its title under the mouse, with the focus, a filter or an order, in %s",
    async (_, theme) => {
      setStyleTheme(theme);
      const rows = [{ name: "Ada", age: 36, nameThatIsMuchTooLong: "Bo", amountThatIsTooLong: 7 }];
      const element = await grid({ rows, state: { sort: { age: 1 } } });
      element.style.width = "520px";
      await settle(element);
      const places = (): readonly (readonly number[])[] =>
        [0, 1, 2, 3].map((at) => {
          const { left, width } = box(inside(own(element, at), '[part="title"]'));
          // In its header, because the grid scrolls to the one under the mouse.
          return [left - box(cellAt(element, at)).left, width].map((one) => Math.round(one * 10));
        });
      const before = places();
      for (const at of [0, 1, 2, 3]) {
        await userEvent.hover(cellAt(element, at));
        await settle(element);
        const filter = inside(own(element, at), '[part="filter"]');
        expect(getComputedStyle(filter).opacity).toBe("1");
        expect(places()).toEqual(before);
      }
      element.focus();
      await settle(element);
      expect(places()).toEqual(before);
      element.state = { sort: { age: 1 }, filters: { name: { $ne: "x" }, age: { $gt: 1 } } };
      await settle(element);
      expect(places()).toEqual(before);
      const orders = [
        {},
        { name: 1 },
        { name: -1, age: 1 },
        { age: 1, name: 1, nameThatIsMuchTooLong: 1, amountThatIsTooLong: -1 },
      ] as const;
      for (const sort of orders) {
        element.state = { sort };
        await settle(element);
        expect(places()).toEqual(before);
      }
    },
  );
  it.each(THEMES.map((theme) => [theme.name, theme] as const))(
    "keeps the faint arrow between the line of the column and the title in %s",
    async (_, theme) => {
      setStyleTheme(theme);
      const element = await grid();
      await userEvent.hover(cellAt(element, 1));
      await settle(element);
      const arrow = box(inside(own(element, 1), '[part="sort-icon"]'));
      // The drawing has an empty edge of more than a pixel.
      expect(arrow.left).toBeGreaterThanOrEqual(box(cellAt(element, 1)).left - 1.1);
      expect(arrow.width).toBeCloseTo(18, 0);
      expect(arrow.right).toBeLessThanOrEqual(
        box(inside(own(element, 1), '[part="title"]')).left + 1.1,
      );
    },
  );
  it("has its filter at the end, so that a press in the middle sorts", async () => {
    const element = await grid({}, `default-header="test-star-header"`);
    for (const at of [0, 1]) {
      const cell = cellAt(element, at);
      await userEvent.hover(cell);
      const header = element.querySelectorAll("cuttle-grid-header")[at]!;
      const filter = box(inside(header, '[part="filter"]'));
      expect(filter.width).toBe(24);
      expect(box(cell).right - filter.right).toBeLessThan(20);
    }
  });
  it("is still open to the CSS of the page under the names of before", async () => {
    document.head.insertAdjacentHTML(
      "beforeend",
      `<style id="own">cuttle-data-grid::part(sort-icon), cuttle-data-grid::part(filter), cuttle-data-grid::part(header-title) { color: rgb(1, 2, 3); }</style>`,
    );
    const element = await grid({ state: { sort: { name: 1 } } });
    for (const part of ["sort-icon", "filter", "title"])
      expect(getComputedStyle(inside(own(element, 1), `[part="${part}"]`)).color).toBe(
        "rgb(1, 2, 3)",
      );
    document.querySelector("#own")?.remove();
  });
});

describe("a header of the page for all columns", () => {
  it("replaces ours in every column that does not have its own", async () => {
    const element = await grid(
      { headerWidgets: { bare: "test-bare-header" }, uiSchema: { age: { header: "bare" } } },
      `default-header="test-star-header"`,
    );
    expect(element.defaultHeader).toBe("test-star-header");
    expect(element.querySelectorAll("test-star-header")).toHaveLength(2);
    expect(element.querySelector("test-bare-header")?.textContent).toBe("Bare Age");
    element.defaultHeader = "";
    await settle(element);
    expect(element.querySelector("test-star-header")).toBeNull();
    expect(own(element, 1).textContent.trim()).toBe("Name");
  });
  it("can keep all of ours, apart from the slot that it fills", async () => {
    const element = await grid({ defaultHeader: "test-star-header" });
    const header = element.querySelectorAll("cuttle-grid-header")[1]!;
    expect(
      inside<HTMLSlotElement>(header, 'slot[name="start"]').assignedElements()[0]?.textContent,
    ).toBe("★");
    expect(inside(header, '[part="title"]').textContent.trim()).toBe("Name");
    // A screen reader hears the title, and not the star or the button.
    expect(cellAt(element, 1).getAttribute("aria-label")).toBe("Name");
    await userEvent.click(header);
    await settle(element);
    expect(element.state.sort).toEqual({ name: 1 });
    expect(cellAt(element, 1).getAttribute("aria-sort")).toBe("ascending");
    inside(header, '[part="filter"]').click();
    await vi.waitFor(() => inside(element, "cuttle-grid-filter"));
    expect(element.state.sort).toEqual({ name: 1 });
  });
  it("sorts with Enter and space, and F2 goes to what is in it", async () => {
    const element = await grid({ defaultHeader: "test-star-header" });
    element.focus();
    await userEvent.keyboard("{Enter}");
    expect(element.state.sort).toEqual({ id: 1 });
    await userEvent.keyboard(" ");
    expect(element.state.sort).toEqual({ id: -1 });
    await userEvent.keyboard("{F2}");
    expect(document.activeElement?.localName).toBe("cuttle-grid-header");
    await userEvent.keyboard("{Escape}");
    expect(element.shadowRoot?.activeElement).toBe(cellAt(element, 0));
  });
  it("shows the text of the page for the title, and says that one", async () => {
    class NamedHeader extends HTMLElement {
      set header(header: HeaderInfo) {
        if (!this.firstElementChild) this.innerHTML = `<cuttle-grid-header></cuttle-grid-header>`;
        const ours = this.querySelector("cuttle-grid-header")!;
        ours.header = header;
        // A framework leaves comments.
        ours.innerHTML = `<!--x-->The ${header.key}`;
      }
    }
    customElements.define("test-named-header", NamedHeader);
    const element = await grid({ defaultHeader: "test-named-header" });
    expect(cellAt(element, 1).getAttribute("aria-label")).toBe("The name");
  });
  it("does nothing by itself in a header without ours", async () => {
    const element = await grid({ defaultHeader: "test-bare-header" });
    await userEvent.click(element.querySelector("test-bare-header")!);
    expect(element.state.sort).toBeUndefined();
    expect(cellAt(element, 0).hasAttribute("aria-label")).toBe(false);
  });
  it("shows our header until that of the page has loaded", async () => {
    const element = await grid({ defaultHeader: "test-late-header" });
    expect(own(element, 1).textContent.trim()).toBe("Name");
    customElements.define("test-late-header", class extends BareHeader {});
    await settle(element);
    expect(element.querySelectorAll("test-late-header")).toHaveLength(3);
  });
});

describe("a cell of the page for all columns", () => {
  it("shows in every column that does not have its own", async () => {
    const element = await grid({}, `default-cell="test-loud-cell"`);
    expect([...element.querySelectorAll("test-loud-cell")].map((one) => one.textContent)).toContain(
      "Ada!",
    );
    expect(element.querySelectorAll("test-loud-cell")).toHaveLength(6);
  });
});
