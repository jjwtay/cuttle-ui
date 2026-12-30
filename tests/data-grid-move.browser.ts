/** Moving the columns of a data grid: by dragging a header, with the keyboard, and in the menu. */
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";

import type { CuttleDataGrid } from "../src/data-grid.js";
import "../src/data-grid.js";
import { animationsEnded } from "../src/internal/animations.js";
import { setStyleTheme } from "../src/theme.js";
import { material2 } from "../src/themes/material-2.js";
import { loadGridParts } from "./data-grid-parts.js";
import { inside, mount, rendered } from "./helpers.js";

const ROWS = Array.from({ length: 30 }, (_, at) => ({ a: `a${at}`, b: at, c: `c${at}`, d: "d" }));
const WIDTHS = { a: { width: 100 }, b: { width: 60 }, c: { width: 200 }, d: { width: 100 } };

const frame = (): Promise<unknown> => new Promise((resolve) => requestAnimationFrame(resolve));
const pause = (time: number): Promise<unknown> =>
  new Promise((resolve) => setTimeout(resolve, time));
const settle = async (element: Element): Promise<void> => {
  await rendered(element);
  await frame();
  await rendered(element);
};
/** Waits until nothing moves any longer. */
const still = async (element: Element): Promise<void> => {
  await settle(element);
  if (element.shadowRoot) await animationsEnded(inside(element, '[part~="header-row"], .menu'));
  await settle(element);
};
const all = (element: Element, selector: string): HTMLElement[] => [
  ...(element.shadowRoot?.querySelectorAll<HTMLElement>(selector) ?? []),
];
const headers = (element: Element): HTMLElement[] => all(element, '[role="columnheader"]');
const order = (element: Element): string =>
  headers(element)
    .map((one) => one.textContent.trim() || "[]")
    .join("");
const headerOf = (element: Element, title: string): HTMLElement => {
  const found = headers(element).find((one) => one.textContent.trim() === title);
  if (!found) throw new Error(`There is no ${title}`);
  return found;
};
const leftOf = (element: Element, title: string): number =>
  headerOf(element, title).getBoundingClientRect().left -
  inside(element, '[part="grid"]').getBoundingClientRect().left;
const cellsOf = (element: Element, title: string): HTMLElement[] =>
  all(
    element,
    `[part~="row"] > :nth-child(${headers(element).indexOf(headerOf(element, title)) + 1})`,
  );

const grid = async (
  properties: Partial<CuttleDataGrid> = {},
  attributes = "",
): Promise<CuttleDataGrid> => {
  const element = await mount<CuttleDataGrid>(
    `<cuttle-data-grid label="Test" borders="none" style="width: 460px; height: 300px" ${attributes}></cuttle-data-grid>`,
    "cuttle-data-grid",
  );
  Object.assign(element, { rows: ROWS, uiSchema: WIDTHS, ...properties });
  await settle(element);
  return element;
};
/** What the grid tells, by the name of the event. */
const listen = (element: Element): string[] => {
  const told: string[] = [];
  for (const type of ["cuttle-reorder", "cuttle-state", "cuttle-sort", "cuttle-click"])
    element.addEventListener(type, () => told.push(type));
  return told;
};

const point = (
  type: string,
  target: EventTarget,
  [clientX, clientY]: readonly [number, number],
  pointerType = "mouse",
): void => {
  target.dispatchEvent(
    new PointerEvent(type, {
      clientX,
      clientY,
      pointerType,
      pointerId: 1,
      isPrimary: true,
      bubbles: true,
      composed: true,
      cancelable: true,
    }),
  );
};
const middleOf = (target: Element): readonly [number, number] => {
  const { left, top, width, height } = target.getBoundingClientRect();
  return [left + width / 2, top + height / 2];
};
/** Presses, and moves this far sideways, without letting go. Gives what lets go there. */
const drag = async (
  target: Element,
  by: number,
  { down = 0, pointerType = "mouse" }: { down?: number; pointerType?: string } = {},
): Promise<() => void> => {
  const [x, y] = middleOf(target);
  point("pointerdown", target, [x, y], pointerType);
  if (pointerType === "touch") await pause(450);
  point("pointermove", document.body, [x + by / 2, y + down / 2], pointerType);
  point("pointermove", document.body, [x + by, y + down], pointerType);
  await frame();
  return () => {
    point("pointerup", document.body, [x + by, y + down], pointerType);
    // The browser sends it to what the press and the release have in common.
    target.dispatchEvent(new MouseEvent("click", { bubbles: true, composed: true, detail: 1 }));
  };
};
const columnsMenu = async (element: Element): Promise<HTMLElement> => {
  const menu = await vi.waitFor(() =>
    inside(inside(element, "cuttle-grid-toolbar"), "cuttle-grid-columns"),
  );
  await vi.waitFor(() => inside(menu, "cuttle-button").click());
  await settle(menu);
  await pause(300);
  return menu;
};

beforeAll(async () => {
  setStyleTheme(material2);
  await loadGridParts();
});
afterEach(() => {
  vi.restoreAllMocks();
  document.body.replaceChildren();
});

describe("dragging a header", () => {
  it("lifts the whole column, and the others make room", async () => {
    const element = await grid();
    const told = listen(element);
    const drop = await drag(headerOf(element, "A"), 70);
    await still(element);
    expect(headerOf(element, "A").part.contains("header-moving")).toBe(true);
    expect(cellsOf(element, "A").every((one) => one.part.contains("cell-moving"))).toBe(true);
    // It is where the pointer is, with all of its cells, and B is at its old place.
    expect(leftOf(element, "A")).toBeCloseTo(70, 0);
    for (const cell of cellsOf(element, "A"))
      expect(cell.getBoundingClientRect().left).toBeCloseTo(
        headerOf(element, "A").getBoundingClientRect().left,
        0,
      );
    expect(leftOf(element, "B")).toBeCloseTo(0, 0);
    expect(leftOf(element, "C")).toBeCloseTo(160, 0);
    const [around, own] = [
      inside(element, '[part="moving-frame"]').getBoundingClientRect(),
      headerOf(element, "A").getBoundingClientRect(),
    ];
    expect([around.left, around.width]).toEqual([own.left, own.width]);
    // Until it is dropped, that is only what it looks like.
    expect(told).toEqual([]);
    expect(order(element)).toBe("ABCD");
    drop();
    expect(told).toEqual(["cuttle-reorder", "cuttle-state"]);
    expect(element.state.columnOrder).toEqual(["b", "a", "c", "d"]);
    await still(element);
    expect(order(element)).toBe("BACD");
    expect([leftOf(element, "B"), leftOf(element, "A")]).toEqual([0, 60]);
    expect(all(element, '[part~="header-moving"], [part~="cell-moving"]')).toEqual([]);
    expect(inside(element, '[part="moving-frame"]').hidden).toBe(true);
  });
  it("goes from where it was dropped to its place, without a jump", async () => {
    const element = await grid();
    const drop = await drag(headerOf(element, "A"), 130);
    await still(element);
    const before = leftOf(element, "A");
    drop();
    await rendered(element);
    expect(order(element)).toBe("BACD");
    expect(Math.abs(leftOf(element, "A") - before)).toBeLessThan(15);
    await still(element);
    expect(leftOf(element, "A")).toBe(60);
  });
  it("can go to both ends, and never further", async () => {
    const element = await grid();
    const { scrollWidth } = inside(element, '[part="grid"]');
    const drop = await drag(headerOf(element, "B"), 2000);
    expect(leftOf(element, "B")).toBeCloseTo(400, 0);
    expect(inside(element, '[part="grid"]').scrollWidth).toBe(scrollWidth);
    drop();
    await still(element);
    expect(order(element)).toBe("ACDB");
    (await drag(headerOf(element, "B"), -2000))();
    await still(element);
    expect(order(element)).toBe("BACD");
  });
  it("is a press when the pointer hardly moves", async () => {
    const element = await grid();
    const told = listen(element);
    (await drag(headerOf(element, "A"), 2))();
    expect(told).toEqual(["cuttle-click", "cuttle-sort", "cuttle-state"]);
    expect(element.state).toEqual({ sort: { a: 1 } });
  });
  it("tells nothing when it comes back to its place", async () => {
    const element = await grid();
    const told = listen(element);
    (await drag(headerOf(element, "A"), 20))();
    await still(element);
    expect(told).toEqual([]);
    expect(leftOf(element, "A")).toBe(0);
  });
  it("stops with Escape, also when the pointer is let go after that", async () => {
    const element = await grid();
    const told = listen(element);
    const drop = await drag(headerOf(element, "A"), 200);
    await userEvent.keyboard("{Escape}");
    drop();
    await still(element);
    expect(told).toEqual([]);
    expect(order(element)).toBe("ABCD");
    expect(leftOf(element, "A")).toBe(0);
  });
  it("leaves the edge and the button of the filter alone", async () => {
    const element = await grid();
    const header = headerOf(element, "A");
    const edge = await drag(header.querySelector('[part="resizer"]') ?? header, 30);
    expect(all(element, '[part~="header-moving"]')).toEqual([]);
    edge();
    expect(element.state).toEqual({ widths: { a: 130 } });
    const button = inside(header.querySelector("cuttle-grid-header") ?? header, '[part="filter"]');
    await drag(button, 60);
    expect(all(element, '[part~="header-moving"]')).toEqual([]);
    await userEvent.keyboard("{Escape}");
  });
  it("starts on a touch screen after holding it, and scrolls before that", async () => {
    const element = await grid();
    const drop = await drag(headerOf(element, "A"), 70, { pointerType: "touch" });
    expect(headerOf(element, "A").part.contains("header-moving")).toBe(true);
    const touch = new Event("touchmove", { bubbles: true, composed: true, cancelable: true });
    headerOf(element, "A").dispatchEvent(touch);
    expect(touch.defaultPrevented).toBe(true);
    drop();
    await still(element);
    expect(order(element)).toBe("BACD");
    const header = headerOf(element, "B");
    const [x, y] = middleOf(header);
    point("pointerdown", header, [x, y], "touch");
    point("pointermove", document.body, [x + 30, y], "touch");
    await pause(450);
    point("pointermove", document.body, [x + 90, y], "touch");
    await frame();
    expect(all(element, '[part~="header-moving"]')).toEqual([]);
    const other = new Event("touchmove", { bubbles: true, composed: true, cancelable: true });
    header.dispatchEvent(other);
    expect(other.defaultPrevented).toBe(false);
    point("pointercancel", document.body, [x + 90, y], "touch");
  });
  it("keeps a pinned column among those at the same edge", async () => {
    const pinned = {
      ...WIDTHS,
      a: { width: 100, pinned: "start" },
      b: { width: 60, pinned: "start" },
    };
    const element = await grid({ uiSchema: pinned as typeof WIDTHS });
    const drop = await drag(headerOf(element, "A"), 300);
    expect(leftOf(element, "A")).toBeCloseTo(60, 0);
    drop();
    await still(element);
    expect(order(element)).toBe("BACD");
    (await drag(headerOf(element, "C"), -400))();
    await still(element);
    expect(order(element)).toBe("BACD");
  });
  it("shows the checkboxes where they stay", async () => {
    const element = await grid({ choose: "several", columnOrder: ["a", "$choose"] });
    expect(order(element)).toBe("A[]BCD");
    const drop = await drag(headerOf(element, "A"), 90);
    await still(element);
    const checkbox = headers(element)[1] as HTMLElement;
    const { left } = inside(element, '[part="grid"]').getBoundingClientRect();
    expect(leftOf(element, "B")).toBeCloseTo(0, 0);
    expect(checkbox.getBoundingClientRect().left - left).toBeCloseTo(60, 0);
    drop();
    await still(element);
    expect(order(element)).toBe("B[]ACD");
  });
  it("goes back by itself when the page undoes it", async () => {
    const element = await grid({ columnOrder: ["a", "b", "c", "d"] });
    element.addEventListener("cuttle-reorder", () => {
      element.columnOrder = ["a", "b", "c", "d"];
    });
    const drop = await drag(headerOf(element, "A"), 200);
    drop();
    await rendered(element);
    expect(order(element)).toBe("ABCD");
    expect(leftOf(element, "A")).toBeGreaterThan(150);
    await still(element);
    expect(leftOf(element, "A")).toBe(0);
  });
  it("scrolls at the edge of the grid", async () => {
    const element = await grid({}, 'class="narrow"');
    element.style.width = "250px";
    await settle(element);
    const scroller = inside(element, '[part="grid"]');
    const header = headerOf(element, "A");
    const [x, y] = middleOf(header);
    const { right } = scroller.getBoundingClientRect();
    point("pointerdown", header, [x, y]);
    point("pointermove", document.body, [right - 3, y]);
    await vi.waitFor(() =>
      expect(scroller.scrollLeft).toBe(scroller.scrollWidth - scroller.clientWidth),
    );
    await frame();
    point("pointerup", document.body, [right - 3, y]);
    await still(element);
    expect(order(element)).toBe("BCDA");
  });
  it("stops when the columns change", async () => {
    const element = await grid();
    const drop = await drag(headerOf(element, "A"), 200);
    element.state = { visible: { d: false } };
    await still(element);
    expect(all(element, '[part~="header-moving"]')).toEqual([]);
    drop();
    await still(element);
    expect(order(element)).toBe("ABC");
  });
  it.each([
    [
      "the columns change",
      (element: CuttleDataGrid) => (element.columnOrder = ["d", "c", "b", "a"]),
    ],
    ["the window loses the focus", () => window.dispatchEvent(new Event("blur"))],
  ] as const)("does not sort when it is let go after %s", async (_, change) => {
    const element = await grid();
    const told = listen(element);
    const header = headerOf(element, "A");
    const drop = await drag(header, 70);
    change(element);
    await still(element);
    drop();
    await still(element);
    expect(told).toEqual([]);
    expect(element.state).toEqual({});
    // The next press is one again.
    await pause(0);
    point("pointerdown", header, middleOf(header));
    point("pointerup", header, middleOf(header));
    header.dispatchEvent(new MouseEvent("click", { bubbles: true, composed: true, detail: 1 }));
    await settle(element);
    expect(told).toContain("cuttle-sort");
  });
  it("does not lose the next press when the pointer was let go somewhere else", async () => {
    const element = await grid();
    const header = headerOf(element, "A");
    await drag(header, 70);
    window.dispatchEvent(new Event("blur"));
    await still(element);
    const told = listen(element);
    point("pointerdown", header, middleOf(header));
    point("pointerup", header, middleOf(header));
    header.dispatchEvent(new MouseEvent("click", { bubbles: true, composed: true, detail: 1 }));
    await settle(element);
    expect(told).toContain("cuttle-sort");
  });
  it("goes the other way from right to left", async () => {
    const element = await grid({}, 'dir="rtl"');
    expect(leftOf(element, "A")).toBe(360);
    const drop = await drag(headerOf(element, "A"), -70);
    await still(element);
    expect(leftOf(element, "A")).toBeCloseTo(290, 0);
    expect(leftOf(element, "B")).toBeCloseTo(400, 0);
    drop();
    await still(element);
    expect(order(element)).toBe("BACD");
  });
  it("only shows a line to a reader who wants less motion", async () => {
    const real = window.matchMedia.bind(window);
    vi.spyOn(window, "matchMedia").mockImplementation((query) =>
      query.includes("prefers-reduced-motion")
        ? ({ matches: true } as MediaQueryList)
        : real(query),
    );
    const element = await grid();
    const line = inside(element, '[part="drop-line"]');
    expect(line.hidden).toBe(true);
    const drop = await drag(headerOf(element, "A"), 100);
    expect([leftOf(element, "A"), leftOf(element, "B")]).toEqual([0, 100]);
    expect(line.hidden).toBe(false);
    const [{ left }, header] = [line, headerOf(element, "B")].map((one) =>
      one.getBoundingClientRect(),
    ) as [DOMRect, DOMRect];
    expect(Math.abs(left - header.right)).toBeLessThan(3);
    drop();
    await rendered(element);
    expect(leftOf(element, "A")).toBe(60);
    expect(line.hidden).toBe(true);
  });
});

describe("the columns on their way to another place", () => {
  it("slide there, also when the page sets the order", async () => {
    const element = await grid();
    element.columnOrder = ["d"];
    await rendered(element);
    expect(order(element)).toBe("DABC");
    expect(leftOf(element, "D")).toBeGreaterThan(200);
    await still(element);
    expect(leftOf(element, "D")).toBe(0);
  });
  it("do not slide when only the rows change", async () => {
    const element = await grid();
    element.rows = ROWS.slice(3);
    await rendered(element);
    expect(inside(element, '[part="header-row"]').getAnimations({ subtree: true })).toEqual([]);
  });
});

describe("moving a column with the keyboard", () => {
  it("goes one place, keeps the focus, and is heard", async () => {
    const element = await grid();
    element.focus();
    await userEvent.keyboard("{ArrowRight}{Alt>}{Shift>}{ArrowRight}{/Shift}{/Alt}");
    await still(element);
    expect(order(element)).toBe("ACBD");
    expect(element.shadowRoot?.activeElement).toBe(headerOf(element, "B"));
    expect(inside(element, ".status").textContent).toBe("B: 3 of 4");
    await userEvent.keyboard("{Alt>}{Shift>}{ArrowLeft}{ArrowLeft}{ArrowLeft}{/Shift}{/Alt}");
    await still(element);
    expect(order(element)).toBe("BACD");
    expect(element.state.widths).toBeUndefined();
  });
  it("goes over a hidden column at once, and shows the column when it was out of view", async () => {
    const element = await grid({ state: { visible: { b: false } } });
    element.style.width = "250px";
    await settle(element);
    element.focus();
    await userEvent.keyboard("{Alt>}{Shift>}{ArrowRight}{/Shift}{/Alt}");
    await still(element);
    expect(order(element)).toBe("CAD");
    const { right } = inside(element, '[part="grid"]').getBoundingClientRect();
    expect(headerOf(element, "A").getBoundingClientRect().right).toBeLessThanOrEqual(right + 1);
  });
});

const items = (menu: Element): string =>
  all(menu, '[part="column"]')
    .map((one) => one.textContent.trim())
    .join("");
const itemOf = (menu: Element, title: string): HTMLElement => {
  const found = all(menu, "[data-key]").find((one) => one.textContent.trim().startsWith(title));
  if (!found) throw new Error(`There is no ${title}`);
  return found;
};

describe("dragging in the menu with the columns", () => {
  it("moves a row, and the column with it", async () => {
    const element = await grid({ toolbar: ["columns"] });
    const told = listen(element);
    const menu = await columnsMenu(element);
    const grip = itemOf(menu, "A").querySelector('[part="grip"]') as HTMLElement;
    const { height } = itemOf(menu, "A").getBoundingClientRect();
    const drop = await drag(grip, 0, { down: height * 1.5 });
    await pause(400);
    const [a, b] = ["A", "B"].map((one) => itemOf(menu, one).getBoundingClientRect().top);
    expect(b).toBeLessThan(a ?? 0);
    expect(told).toEqual([]);
    drop();
    expect(told).toEqual(["cuttle-reorder", "cuttle-state"]);
    await still(element);
    await settle(menu);
    expect(items(menu)).toBe("BACD");
    expect(order(element)).toBe("BACD");
  });
  it("does not change whether a column shows", async () => {
    const element = await grid({ toolbar: ["columns"] });
    const menu = await columnsMenu(element);
    const box = inside(menu, '[part="column"]');
    (await drag(box, 0, { down: 60 }))();
    await still(element);
    expect(element.state.visible).toBeUndefined();
    expect(element.state.columnOrder?.[0]).toBe("b");
  });
  it("only stops the drag with Escape, and leaves the menu open", async () => {
    const element = await grid({ toolbar: ["columns"] });
    const menu = await columnsMenu(element);
    const drop = await drag(itemOf(menu, "A").querySelector('[part="grip"]') as Element, 0, {
      down: 100,
    });
    await userEvent.keyboard("{Escape}");
    drop();
    await still(element);
    expect(element.state).toEqual({});
    expect(inside<HTMLElement & { open: boolean }>(menu, "cuttle-popover").open).toBe(true);
  });
  it("does nothing while the reader searches", async () => {
    const element = await grid({ toolbar: ["columns"] });
    const menu = await columnsMenu(element);
    const search = inside<HTMLInputElement>(menu, "cuttle-text-field");
    search.value = "a";
    search.dispatchEvent(new Event("input", { bubbles: true }));
    await settle(menu);
    expect(all(menu, '[part="grip"]')).toEqual([]);
  });
});
