/** The pages of a data tree: the pager, rows that are still to come, and going to a row. */
import { afterEach, beforeEach, describe, expect, expectTypeOf, it, vi } from "vitest";
import { userEvent } from "vitest/browser";

import type {
  CuttleDataTree,
  CuttleDataTreeItem,
  CuttleDataTreePager,
  DataTreeLoadDetail,
  DataTreePageDetail,
  DataTreeRow,
} from "../src/data-tree.js";
import "../src/data-tree.js";
import { setStyleTheme } from "../src/theme.js";
import { material2 } from "../src/themes/material-2.js";
import { inside, mount, rendered } from "./helpers.js";
import { THEMES } from "./themes.js";

beforeEach(() => setStyleTheme(material2));
afterEach(() => {
  document.body.innerHTML = "";
});

const many = (id: string, count: number, start = 0): DataTreeRow[] =>
  Array.from({ length: count }, (_, at) => ({
    id: `${id}${start + at}`,
    name: `${id} ${start + at}`,
  }));
/** Sixty places in a folder, and something after it. */
const PLACES: DataTreeRow = { id: "places", name: "Places", children: many("p", 60) };
const NOTES: DataTreeRow = { id: "notes", name: "Notes" };

const settled = async (): Promise<void> => {
  for (let turn = 0; turn < 3; turn += 1)
    for (const element of document.body.querySelectorAll("*")) await rendered(element);
};
const tree = async (
  settings: Partial<CuttleDataTree> = {},
  style = "height: 200px; overflow: auto",
): Promise<CuttleDataTree> => {
  const element = await mount<CuttleDataTree>(
    `<cuttle-data-tree label="Layers" style="${style}"></cuttle-data-tree>`,
  );
  Object.assign(element, { data: [PLACES, NOTES], openRows: ["places"], ...settings });
  await settled();
  // The browser says how high a pager is when it draws.
  await new Promise((done) => requestAnimationFrame(() => setTimeout(done)));
  return element;
};
const item = (id: string): CuttleDataTreeItem => {
  const found = [...document.querySelectorAll<CuttleDataTreeItem>("cuttle-data-tree-item")].find(
    ({ value }) => value === id,
  );
  if (!found) throw new Error(`There is no row ${id}`);
  return found;
};
/** The rows directly in an element, with `?` for one that is still to come. */
const rowsIn = (parent: Element): string[] =>
  [...parent.querySelectorAll<CuttleDataTreeItem>(":scope > cuttle-data-tree-item")].map(
    ({ value }) => value || "?",
  );
const pagerIn = (parent: Element): CuttleDataTreePager => {
  const found = parent.querySelector<CuttleDataTreePager>(":scope > cuttle-data-tree-pager");
  if (!found) throw new Error("There is no pager");
  return found;
};
const textOf = (pager: Element, part: string): string =>
  inside(pager, `[part="${part}"]`).textContent.replaceAll(/\s+/g, " ").trim();
const press = async (keys: string): Promise<void> => {
  await userEvent.keyboard(keys);
  await settled();
};
const clickOn = async (pager: Element, part: string): Promise<void> => {
  await userEvent.click(inside(pager, `[part="${part}"]`));
  await settled();
};
const focused = (): string | undefined => {
  const { activeElement } = document;
  return activeElement?.localName === "cuttle-data-tree-item"
    ? (activeElement as CuttleDataTreeItem).value
    : activeElement?.localName;
};
const told = (element: Element): ElementInternals =>
  (element as unknown as { internals: ElementInternals }).internals;
const status = (element: Element): string => inside(element, '[role="status"]').textContent.trim();
const boxOf = (row: Element): DOMRect => inside(row, '[part="row"]').getBoundingClientRect();
const pagesOf = (element: Element): string[] => {
  const pages: string[] = [];
  element.addEventListener("cuttle-page", (event) => {
    const { row, page, pageSize } = (event as CustomEvent<DataTreePageDetail>).detail;
    pages.push(`${row?.id} ${page} of ${pageSize}`);
  });
  return pages;
};
const loadsOf = (element: Element): string[] => {
  const loads: string[] = [];
  element.addEventListener("cuttle-load", (event) => {
    const { row, first, last } = (event as CustomEvent<DataTreeLoadDetail>).detail;
    loads.push(`${row?.id} ${first}-${last}`);
  });
  return loads;
};
/** The data of a folder in which only some rows have come. */
const partly = (rows: readonly DataTreeRow[], first = 0, total = 60): DataTreeRow => {
  const children: DataTreeRow[] = [];
  for (const [at, row] of rows.entries()) children[first + at] = row;
  return { id: "places", name: "Places", total, children };
};

describe("the pages of a data tree", () => {
  it("have 25 rows, and a small pager under them", async () => {
    await tree();
    expect(rowsIn(item("places"))).toEqual(many("p", 25).map(({ id }) => id));
    const pager = pagerIn(item("places"));
    expect(textOf(pager, "number")).toBe("1 / 3");
    expect(textOf(pager, "range")).toBe("1–25 of 60");
    expect(pager.nextElementSibling).toBeNull();
  });

  it("have as many rows as the app says, also at the top, and all of them with 0", async () => {
    const element = await tree({ data: many("t", 30), openRows: [] });
    expect(rowsIn(element)).toHaveLength(25);
    expect(textOf(pagerIn(element), "number")).toBe("1 / 2");
    element.setAttribute("page-size", "10");
    await settled();
    expect(rowsIn(element)).toHaveLength(10);
    element.pageSize = 0;
    await settled();
    expect(rowsIn(element)).toHaveLength(30);
    expect(element.querySelector("cuttle-data-tree-pager")).toBeNull();
  });

  it("are turned with the buttons, and the tree says so", async () => {
    const element = await tree();
    const pages = pagesOf(element);
    const pager = pagerIn(item("places"));
    const isOff = (part: string): boolean =>
      inside<HTMLButtonElement>(pager, `[part="${part}"]`).disabled;
    expect([isOff("previous"), isOff("next")]).toEqual([true, false]);
    await clickOn(pager, "next");
    await clickOn(pager, "next");
    expect(rowsIn(item("places"))).toEqual(many("p", 10, 50).map(({ id }) => id));
    expect([isOff("previous"), isOff("next")]).toEqual([false, true]);
    await clickOn(pager, "previous");
    expect(pages).toEqual(["places 2 of 25", "places 3 of 25", "places 2 of 25"]);
    // It is the same pager all the time, and the rest of the tree has not changed.
    expect(pagerIn(item("places"))).toBe(pager);
    expect(rowsIn(element)).toEqual(["places", "notes"]);
  });

  it("stay as they are while a row is closed", async () => {
    const element = await tree();
    await clickOn(pagerIn(item("places")), "next");
    element.openRows = [];
    await settled();
    expect(element.querySelector("cuttle-data-tree-pager")).toBeNull();
    element.openRows = ["places"];
    await settled();
    expect(rowsIn(item("places"))[0]).toBe("p25");
  });

  it("are fewer when there are fewer rows, and keep the first row with another size", async () => {
    const element = await tree();
    await clickOn(pagerIn(item("places")), "next");
    element.pageSize = 10;
    await settled();
    expect(rowsIn(item("places"))).toContain("p25");
    element.data = [{ ...PLACES, children: many("p", 12) }];
    await settled();
    expect(rowsIn(item("places"))).toEqual(["p10", "p11"]);
    expect(textOf(pagerIn(item("places")), "number")).toBe("2 / 2");
  });

  it("can be chosen by number", async () => {
    const element = await tree({ pageSize: 2 });
    const events: string[] = [];
    for (const type of ["input", "change", "cuttle-click"])
      element.addEventListener(type, () => events.push(type));
    const pager = pagerIn(item("places"));
    await clickOn(pager, "number");
    const field = inside<HTMLInputElement>(pager, '[part="field"]');
    expect(pager.shadowRoot?.activeElement).toBe(field);
    // The number is selected, so typing replaces it.
    await press("12{Enter}");
    expect(textOf(pager, "number")).toBe("12 / 30");
    expect(focused()).toBe("cuttle-data-tree-pager");
    // Too high is the last page, and no number is nothing.
    await press("{Enter}");
    await press("99{Enter}");
    expect(textOf(pager, "number")).toBe("30 / 30");
    await press("{Enter}");
    await press("ab{Enter}");
    expect(textOf(pager, "number")).toBe("30 / 30");
    await press("{Enter}");
    await press("3{Escape}");
    expect(textOf(pager, "number")).toBe("30 / 30");
    expect(focused()).toBe("cuttle-data-tree-pager");
    expect(events).toEqual([]);
  });

  it("keep what the reader does in the field to themselves, also at the top", async () => {
    const element = await tree({ data: many("t", 100), pageSize: 10 });
    const events = vi.fn();
    for (const type of ["input", "change"]) element.addEventListener(type, events);
    const pager = pagerIn(element);
    await clickOn(pager, "next");
    await press("{Enter}5{ArrowLeft}{Home}{PageDown}");
    expect(pager.shadowRoot?.activeElement?.localName).toBe("input");
    expect(rowsIn(element)[0]).toBe("t10");
    await press("{Enter}");
    expect(textOf(pager, "number")).toBe("5 / 10");
    expect(events).not.toHaveBeenCalled();
  });

  it("have texts and numbers in another language", async () => {
    await tree({
      data: [partly(many("p", 25), 0, 30_000)],
      locale: "de",
      labels: { range: "{from} bis {to} von {all}", page: "Seite" },
    });
    const pager = pagerIn(item("places"));
    expect(textOf(pager, "range")).toBe("1 bis 25 von 30.000");
    expect(textOf(pager, "number")).toBe("1 / 1.200");
    expect(inside(pager, '[part="next"]').ariaLabel).toBe("Next page");
  });
});

describe("the pager of a data tree", () => {
  it("stays in view for as long as its rows are, with that of an outer row under it", async () => {
    const inner: DataTreeRow = { id: "inner", name: "Inner", children: many("i", 30) };
    const element = await tree({
      data: [{ ...PLACES, children: [inner, ...many("p", 60)] }, ...many("t", 30)],
      openRows: ["places", "inner"],
    });
    const frame = element.getBoundingClientRect();
    const [outer, middle, closest] = [element, item("places"), item("inner")].map((one) =>
      pagerIn(one).getBoundingClientRect(),
    );
    expect(outer?.bottom).toBeCloseTo(frame.bottom, 0);
    expect(middle?.bottom).toBeCloseTo(outer?.top ?? 0, 0);
    expect(closest?.bottom).toBeCloseTo(middle?.top ?? 0, 0);
    // At the end of the inner rows, it goes along with them.
    element.scrollTop = item("p0").offsetTop;
    await settled();
    expect(pagerIn(item("inner")).getBoundingClientRect().bottom).toBeLessThan(frame.top + 1);
  });

  it("stays where it is when a page has fewer rows", async () => {
    const element = await tree(
      { data: [PLACES, ...many("t", 20)] },
      "height: 400px; overflow: auto",
    );
    const pager = pagerIn(item("places"));
    await clickOn(pager, "next");
    // To the end of the page, with rows after it, so that the browser has no need to scroll.
    element.scrollTop = item("t0").offsetTop - 200;
    const { top } = pager.getBoundingClientRect();
    const before = element.scrollTop;
    await clickOn(pager, "next");
    expect(element.scrollTop).toBeLessThan(before);
    expect(pager.getBoundingClientRect().top).toBeCloseTo(top, 0);
  });

  it("does not cover the row with the focus", async () => {
    const element = await tree();
    element.focus();
    for (let step = 0; step < 12; step += 1) {
      await press("{ArrowDown}");
      const row = boxOf(item(focused() ?? ""));
      expect(row.bottom).toBeLessThanOrEqual(
        pagerIn(item("places")).getBoundingClientRect().top + 1,
      );
    }
  });

  it.each(THEMES)("is as high as a row in $name", async (theme) => {
    setStyleTheme(theme);
    const element = await tree();
    for (const size of ["medium", "small"] as const) {
      element.size = size;
      await settled();
      expect(boxOf(pagerIn(item("places"))).height).toBeCloseTo(boxOf(item("p0")).height, 0);
    }
  });

  it("does not lie over what the page puts on the tree", async () => {
    const element = await tree();
    const { bottom, left } = element.getBoundingClientRect();
    const menu = document.createElement("div");
    menu.style.cssText = `position: fixed; z-index: 1; top: ${bottom - 30}px; left: ${left}px; width: 50px; height: 30px`;
    document.body.append(menu);
    expect(document.elementFromPoint(left + 40, bottom - 10)).toBe(menu);
  });

  it("is in line with the rows, and covers what is under it", async () => {
    await tree();
    const pager = pagerIn(item("places"));
    const text = inside(item("p0"), '[part="text"]').getBoundingClientRect().left;
    const button = inside(pager, '[part="previous"]').getBoundingClientRect();
    expect(Math.abs(button.left - text)).toBeLessThan(10);
    expect(getComputedStyle(pager).backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
    // Big enough for a finger, as WCAG 2.2 asks for.
    for (const part of ["previous", "number", "next"]) {
      const { width, height } = inside(pager, `[part="${part}"]`).getBoundingClientRect();
      expect(Math.min(width, height)).toBeGreaterThanOrEqual(24);
    }
  });
});

describe("the keyboard and the pages of a data tree", () => {
  it("turns the page from any row on it, and goes to the first row there", async () => {
    const element = await tree();
    const pages = pagesOf(element);
    item("p3").focus();
    await press("{PageDown}");
    expect(focused()).toBe("p25");
    expect(boxOf(item("p25")).top).toBeGreaterThanOrEqual(element.getBoundingClientRect().top);
    await press("{PageDown}{PageDown}{PageDown}");
    expect(focused()).toBe("p50");
    await press("{PageUp}");
    expect(focused()).toBe("p25");
    expect(pages).toEqual(["places 2 of 25", "places 3 of 25", "places 2 of 25"]);
  });

  it("turns the page around a row that has no pages itself", async () => {
    const folder: DataTreeRow = { id: "f", name: "F", children: many("in", 2) };
    await tree({
      data: [{ ...PLACES, children: [folder, ...many("p", 60)] }],
      openRows: ["places", "f"],
    });
    item("in1").focus();
    await press("{PageDown}");
    expect(rowsIn(item("places"))[0]).toBe("p24");
    expect(focused()).toBe("p24");
  });

  it("leaves the keys to the browser when there are no pages", async () => {
    const element = await tree({ data: [PLACES, NOTES] });
    const isTaken = (id: string, more: KeyboardEventInit = {}): boolean =>
      !item(id).dispatchEvent(
        new KeyboardEvent("keydown", { key: "PageDown", bubbles: true, cancelable: true, ...more }),
      );
    expect(isTaken("notes")).toBe(false);
    // With Ctrl, a browser goes to another tab.
    expect(isTaken("p0", { ctrlKey: true })).toBe(false);
    await settled();
    expect(rowsIn(item("places"))[0]).toBe("p0");
    expect(isTaken("p0")).toBe(true);
    element.data = [NOTES];
  });

  it("goes to the pager as to a row, which has the arrows for the pages", async () => {
    await tree();
    item("notes").focus();
    await press("{ArrowUp}");
    expect(focused()).toBe("cuttle-data-tree-pager");
    const pager = pagerIn(item("places"));
    await press("{ArrowRight}");
    expect(textOf(pager, "number")).toBe("2 / 3");
    await press("{ArrowRight}{ArrowRight}{ArrowLeft}");
    expect(textOf(pager, "number")).toBe("2 / 3");
    await press("{PageDown}");
    expect(textOf(pager, "number")).toBe("3 / 3");
    expect(focused()).toBe("cuttle-data-tree-pager");
    await press("{ArrowUp}");
    expect(focused()).toBe("p59");
    await press("{ArrowDown}{ArrowDown}");
    expect(focused()).toBe("notes");
  });

  it("goes the other way in a language from right to left", async () => {
    const element = await tree();
    element.dir = "rtl";
    pagerIn(item("places")).focus();
    await press("{ArrowLeft}");
    expect(textOf(pagerIn(item("places")), "number")).toBe("2 / 3");
  });

  it("stays on the pager after a press on a button, also on one that is off then", async () => {
    await tree({ pageSize: 30 });
    const pager = pagerIn(item("places"));
    await clickOn(pager, "next");
    expect(focused()).toBe("cuttle-data-tree-pager");
    await press("{ArrowLeft}");
    expect(textOf(pager, "number")).toBe("1 / 2");
  });

  it("only opens what is on the page with a star", async () => {
    const children = many("f", 30).map((row) => ({ ...row, children: many(`${row.id}-`, 1) }));
    const element = await tree({ data: [{ ...PLACES, children }] });
    item("f0").focus();
    await press("*");
    expect(element.openRows).toHaveLength(26);
  });
});

describe("rows of a data tree that are still to come", () => {
  it("are asked for once, and show gray shapes until then", async () => {
    const element = await mount<CuttleDataTree>("<cuttle-data-tree label='A'></cuttle-data-tree>");
    const loads = loadsOf(element);
    Object.assign(element, { data: [{ id: "places", name: "Places", total: 60 }, NOTES] });
    await settled();
    expect(loads).toEqual([]);
    inside(item("places"), '[part="arrow"]').click();
    await settled();
    expect(loads).toEqual(["places 0-24"]);
    expect(rowsIn(item("places"))).toEqual(Array.from({ length: 25 }, () => "?"));
    expect(inside(pagerIn(item("places")), '[part="number"]').textContent.trim()).toBe("1 / 3");
    const [first] = item("places").items;
    expect(first && inside(first, '[part="skeleton"]').checkVisibility()).toBe(true);
    // A change of something else does not ask again.
    element.data = [
      { id: "places", name: "Places", total: 60 },
      { ...NOTES, name: "New" },
    ];
    await settled();
    expect(loads).toEqual(["places 0-24"]);
    element.data = [partly(many("p", 25)), NOTES];
    await settled();
    expect(rowsIn(item("places"))).toEqual(many("p", 25).map(({ id }) => id));
    expect(element.querySelectorAll("cuttle-skeleton")).toHaveLength(0);
  });

  it.each(THEMES)("are as high as the others in $name, so that nothing jumps", async (theme) => {
    setStyleTheme(theme);
    const element = await tree({ data: [partly([])] });
    const before = item("places").offsetHeight;
    element.data = [partly(many("p", 25))];
    await settled();
    expect(item("places").offsetHeight).toBe(before);
  });

  it("are asked for on each page, and again when the reader comes back", async () => {
    const element = await tree({ data: [partly(many("p", 25))] });
    const loads = loadsOf(element);
    const pager = pagerIn(item("places"));
    await clickOn(pager, "next");
    await clickOn(pager, "previous");
    await clickOn(pager, "next");
    await clickOn(pager, "next");
    expect(loads).toEqual(["places 25-49", "places 25-49", "places 50-59"]);
  });

  it("can be at the top, with the total of the tree", async () => {
    const element = await mount<CuttleDataTree>("<cuttle-data-tree total='70'></cuttle-data-tree>");
    await settled();
    const loads = loadsOf(element);
    await clickOn(pagerIn(element), "next");
    expect(loads).toEqual(["undefined 25-49"]);
    expect(inside(element, '[part="base"]').ariaBusy).toBe("true");
    const data: DataTreeRow[] = [];
    for (const [at, row] of many("t", 25).entries()) data[25 + at] = row;
    element.data = data;
    await settled();
    expect(rowsIn(element)[0]).toBe("t0");
    expect(inside(element, '[part="base"]').ariaBusy).not.toBe("true");
  });

  it("cannot be reached or pressed, and do not take the focus when they come", async () => {
    const element = await tree({ data: [partly([]), NOTES] });
    const clicks = vi.fn();
    element.addEventListener("cuttle-click", clicks);
    element.focus();
    await press("{ArrowDown}");
    expect(focused()).toBe("cuttle-data-tree-pager");
    const [first] = item("places").items;
    first?.click();
    expect(clicks).not.toHaveBeenCalled();
    // It does not look as if it can be pressed either.
    expect(first && getComputedStyle(first).pointerEvents).toBe("none");
    element.data = [partly(many("p", 25)), NOTES];
    await settled();
    expect(focused()).toBe("cuttle-data-tree-pager");
  });

  it("tell a screen reader that they are coming, and that they have come", async () => {
    const element = await tree({ data: [partly(many("p", 25))] });
    const pager = pagerIn(item("places"));
    await clickOn(pager, "next");
    expect(status(element)).toBe("Places, page 2 of 3: Loading");
    expect(told(item("places")).ariaBusy).toBe("true");
    expect(item("places").items.every((one) => one.ariaHidden === "true")).toBe(true);
    element.data = [partly(many("p", 50))];
    await settled();
    expect(status(element)).toBe("Places, page 2 of 3: Loaded");
    expect(told(item("places")).ariaBusy).not.toBe("true");
  });
});

describe("going to a row of a data tree", () => {
  const DEEP: readonly DataTreeRow[] = [
    ...many("t", 40),
    { ...PLACES, children: [...many("p", 60), { id: "f", name: "F", children: many("in", 40) }] },
  ];

  it("opens what is around it, turns to its page, and puts it in view", async () => {
    const element = await tree({ data: [], openRows: [] });
    const events: string[] = [];
    for (const type of ["cuttle-open", "cuttle-page", "cuttle-click", "change"])
      element.addEventListener(type, () => events.push(type));
    // In the same breath as the data, as an app does.
    element.data = DEEP;
    expect(await element.showRow("in30")).toBe(true);
    expect(rowsIn(element).at(-1)).toBe("places");
    expect(rowsIn(item("places")).at(-1)).toBe("f");
    const [row, frame] = [boxOf(item("in30")), element.getBoundingClientRect()];
    expect(row.top).toBeGreaterThan(frame.top);
    expect(row.bottom).toBeLessThanOrEqual(pagerIn(item("f")).getBoundingClientRect().top + 1);
    // The app did it, so it is no news.
    expect(events).toEqual([]);
    expect(element.openRows).toEqual(["places", "f"]);
  });

  it("shows for a moment which one it is", async () => {
    const element = await tree();
    await element.showRow("p30");
    expect(item("p30").matches(":state(found)")).toBe(true);
    await vi.waitFor(() => expect(item("p30").matches(":state(found)")).toBe(false), 3000);
  });

  it("leaves the focus alone, unless the app wants it there", async () => {
    const element = await tree();
    await element.showRow("p30");
    expect(document.activeElement).toBe(document.body);
    await element.showRow("p55", { focus: true });
    expect(focused()).toBe("p55");
  });

  it("does not scroll when the row is in view", async () => {
    const element = await tree();
    element.scrollTop = 20;
    await element.showRow("p2");
    expect(element.scrollTop).toBe(20);
  });

  it("says when there is no such row", async () => {
    const element = await tree();
    expect(await element.showRow("nowhere")).toBe(false);
  });
});

describe("the focus and the pages of a data tree", () => {
  it("comes to a parent that is above what is in view", async () => {
    const element = await tree();
    item("p10").focus();
    await settled();
    expect(element.scrollTop).toBeGreaterThan(0);
    await press("{ArrowLeft}");
    expect(focused()).toBe("places");
    expect(boxOf(item("places")).top).toBeGreaterThanOrEqual(
      element.getBoundingClientRect().top - 1,
    );
  });

  it("has its stop where the reader was when the chosen row is on another page", async () => {
    const element = await tree({ value: "p3" });
    expect(item("p3").tabIndex).toBe(0);
    await clickOn(pagerIn(item("places")), "next");
    (document.activeElement as HTMLElement).blur();
    await settled();
    expect(pagerIn(item("places")).tabIndex).toBe(0);
    element.data = [NOTES];
    await settled();
    expect(item("notes").tabIndex).toBe(0);
  });

  it("goes to the next row when it was in a tree in a form", async () => {
    if (!customElements.get("my-tree-form"))
      customElements.define(
        "my-tree-form",
        class extends HTMLElement {
          connectedCallback(): void {
            const inner = document.createElement("cuttle-data-tree");
            inner.data = many("x", 2);
            this.append(inner);
          }
        },
      );
    const element = await tree({
      data: [{ id: "form", name: "Form", kind: "form" }, ...many("t", 3)],
      editWidgets: { form: "my-tree-form" },
      openRows: ["form"],
    });
    item("x1").focus();
    element.data = many("t", 3);
    await settled();
    expect(focused()).toBe("t0");
  });

  it("goes to a row when its pager is gone", async () => {
    const element = await tree();
    pagerIn(item("places")).focus();
    element.data = [{ ...PLACES, children: many("p", 3) }, NOTES];
    await settled();
    expect(focused()).toBe("places");
  });
});

describe("the pages of a data tree for a screen reader", () => {
  it("are a row with a name, because a button in a tree cannot be found", async () => {
    const element = await tree();
    const pager = pagerIn(item("places"));
    const { role, ariaLabel, ariaDescription } = told(pager);
    expect([role, ariaLabel]).toEqual(["treeitem", "Places, page 1 of 3"]);
    expect(ariaDescription).toContain("arrow");
    await clickOn(pager, "next");
    expect(status(element)).toBe("Places, page 2 of 3");
    expect(told(pager).ariaLabel).toBe("Places, page 2 of 3");
    const { ariaPosInSet, ariaSetSize } = told(item("p25"));
    expect([ariaPosInSet, ariaSetSize]).toEqual(["26", "60"]);
  });

  it("have a button whose name starts with what it shows, for who says that to press it", async () => {
    await tree();
    const button = inside(pagerIn(item("places")), '[part="number"]');
    expect(button.ariaLabel).toBe("1 / 3, Go to a page");
  });

  it("show the field for a press on the row itself, which some of them do instead of a key", async () => {
    await tree();
    const pager = pagerIn(item("places"));
    pager.click();
    await settled();
    expect(pager.shadowRoot?.activeElement?.localName).toBe("input");
  });
});

it("has types for what its events say", () => {
  expectTypeOf<DataTreePageDetail["row"]>().toEqualTypeOf<DataTreeRow | undefined>();
  expectTypeOf<DataTreeLoadDetail["first"]>().toEqualTypeOf<number>();
});

describe("what the pages of a data tree say", () => {
  const INNER: DataTreeRow = { id: "inner", name: "Inner", total: 60 };

  it("is where the rows belong, also deep in the data and at the top", async () => {
    const element = await tree({
      data: [NOTES, { id: "outer", name: "Outer", children: [INNER] }],
      openRows: [],
    });
    const said: string[] = [];
    for (const type of ["cuttle-load", "cuttle-page"])
      element.addEventListener(type, (event) => {
        const { index, parents, row } = (event as CustomEvent<DataTreeLoadDetail>).detail;
        said.push(`${type} ${[...parents.map(({ id }) => id), `${index}:${row?.id}`].join(" > ")}`);
      });
    element.openRows = ["outer", "inner"];
    await settled();
    await clickOn(pagerIn(item("inner")), "next");
    element.data = many("t", 30);
    await settled();
    await clickOn(pagerIn(element), "next");
    expect(said).toEqual([
      "cuttle-load outer > 0:inner",
      "cuttle-page outer > 0:inner",
      "cuttle-load outer > 0:inner",
      "cuttle-page undefined:undefined",
    ]);
  });
});
