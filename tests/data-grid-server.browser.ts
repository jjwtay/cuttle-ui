/** The data grid with rows from a server. */
import { afterEach, beforeAll, beforeEach, describe, expect, expectTypeOf, it, vi } from "vitest";
import { userEvent } from "vitest/browser";

import type { CuttleDataGrid, GridExportDetail, GridLoadDetail } from "../src/data-grid.js";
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

const wait = (time: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, time));
const settle = async (element: Element): Promise<void> => {
  await rendered(element);
  await wait(30);
  await rendered(element);
};
const all = (element: Element, selector: string): HTMLElement[] => [
  ...(element.shadowRoot?.querySelectorAll<HTMLElement>(selector) ?? []),
];
const texts = (element: Element, selector: string): string[] =>
  all(element, selector).map(({ textContent }) => textContent.trim());
const scroller = (element: Element): HTMLElement => inside(element, '[part="grid"]');
const rowAt = (element: Element, index: number): HTMLElement | undefined =>
  all(element, '[part~="row"]').find((row) => row.ariaRowIndex === String(index + 2));
const people = (first: number, last: number, name = "Person") =>
  Array.from({ length: last - first + 1 }, (_, at) => ({
    id: first + at,
    name: `${name} ${first + at}`,
  }));

/** A grid that keeps what it asks for, to answer it later. */
const server = async (
  properties: Partial<CuttleDataGrid> = {},
): Promise<{ element: CuttleDataGrid; asked: GridLoadDetail[] }> => {
  const element = await mount<CuttleDataGrid>(
    `<cuttle-data-grid lang="en" label="People" style="height: 300px"></cuttle-data-grid>`,
    "cuttle-data-grid",
  );
  const asked: GridLoadDetail[] = [];
  element.addEventListener("cuttle-load", (event) =>
    asked.push((event as CustomEvent<GridLoadDetail>).detail),
  );
  Object.assign(element, { server: true, ...properties });
  await settle(element);
  return { element, asked };
};
const answer = async (
  element: CuttleDataGrid,
  detail: GridLoadDetail | undefined,
  total = 1000,
  name = "Person",
): Promise<void> => {
  if (!detail) throw new Error("The grid has not asked");
  detail.show(people(detail.first, Math.min(detail.last, total - 1), name), total);
  await settle(element);
};

describe("rows from a server", () => {
  it("asks for the first rows, and shows them", async () => {
    const { element, asked } = await server();
    expect(asked).toHaveLength(1);
    expect(asked[0]).toMatchObject({ first: 0, last: 49, sort: {}, filters: {} });
    expect(asked[0]?.signal.aborted).toBe(false);
    expect(element.loading).toBe(true);
    expect(scroller(element).getAttribute("aria-busy")).toBe("true");
    expect(texts(element, '[part="empty"]')).toEqual(["Loading rows"]);
    await answer(element, asked[0]);
    expect(element.loading).toBe(false);
    expect(element.total).toBe(1000);
    expect(scroller(element).getAttribute("aria-rowcount")).toBe("1001");
    expect(rowAt(element, 0)?.textContent).toContain("Person 0");
    expect(texts(element, '[part="empty"]')).toEqual([]);
    expect(element.view).toHaveLength(50);
    expect(asked).toHaveLength(1);
  });
  it("shows skeletons for rows that are still to come, when it knows the columns", async () => {
    const schema = { properties: { id: { type: "integer" }, name: { type: "string" } } };
    const { element, asked } = await server({ schema });
    const cells = rowAt(element, 0)?.querySelectorAll('[role="gridcell"]');
    expect(cells).toHaveLength(2);
    expect(cells?.[0]?.getAttribute("aria-label")).toBe("Loading rows");
    expect(rowAt(element, 0)?.querySelectorAll('[part="skeleton"]')).toHaveLength(2);
    await answer(element, asked[0]);
    expect(rowAt(element, 0)?.querySelector("cuttle-skeleton")).toBeNull();
    expect(rowAt(element, 0)?.children[0]?.hasAttribute("aria-label")).toBe(false);
  });
  it("asks for what comes into view, but not for what a fast scroll goes past", async () => {
    const { element, asked } = await server();
    await answer(element, asked[0]);
    const height = rowAt(element, 0)?.offsetHeight ?? 0;
    for (const row of [200, 400, 600]) {
      scroller(element).scrollTop = row * height;
      await wait(20);
    }
    await vi.waitFor(() => expect(asked).toHaveLength(2));
    await wait(150);
    expect(asked).toHaveLength(2);
    expect(asked[1]?.first).toBe(550);
    expect(asked[1]?.last).toBe(649);
    expect(rowAt(element, 600)?.querySelector('[part="skeleton"]')).not.toBeNull();
    await answer(element, asked[1]);
    expect(rowAt(element, 600)?.textContent).toContain("Person 600");
    scroller(element).scrollTop = 0;
    await wait(250);
    expect(rowAt(element, 0)?.textContent).toContain("Person 0");
    expect(asked).toHaveLength(2);
  });
  it("stops what is no longer needed, and ignores its answer", async () => {
    const { element, asked } = await server();
    await answer(element, asked[0]);
    const height = rowAt(element, 0)?.offsetHeight ?? 0;
    scroller(element).scrollTop = 300 * height;
    await vi.waitFor(() => expect(asked).toHaveLength(2));
    scroller(element).scrollTop = 800 * height;
    await vi.waitFor(() => expect(asked).toHaveLength(3));
    expect(asked[1]?.signal.aborted).toBe(true);
    expect(asked[2]?.signal.aborted).toBe(false);
    await answer(element, asked[1]);
    expect(element.view).toHaveLength(50);
    expect(element.loading).toBe(true);
  });
  it("asks again for another order or filter, and starts at the top", async () => {
    const { element, asked } = await server();
    await answer(element, asked[0]);
    scroller(element).scrollTop = 500;
    element.state = { sort: { name: -1 }, filters: { name: { $regex: "7" } } };
    await settle(element);
    expect(scroller(element).scrollTop).toBe(0);
    expect(asked).toHaveLength(2);
    expect(asked[1]).toMatchObject({
      first: 0,
      sort: { name: -1 },
      filters: { name: { $regex: "7" } },
    });
    expect(texts(element, '[role="columnheader"]')).toHaveLength(2);
    expect(rowAt(element, 0)?.querySelector('[part="skeleton"]')).not.toBeNull();
    // The server decides. The grid does not sort or filter the rows itself.
    await answer(element, asked[1], 60, "Other");
    expect(rowAt(element, 0)?.textContent).toContain("Other 0");
    expect(element.total).toBe(60);
  });
  it("ignores an answer to the order from before", async () => {
    const { element, asked } = await server();
    element.state = { sort: { id: -1 } };
    asked[0]?.show(people(0, 49, "Old"), 1000);
    await settle(element);
    expect(rowAt(element, 0)?.textContent ?? "").not.toContain("Old");
    await answer(element, asked[1], 1000, "New");
    expect(rowAt(element, 0)?.textContent).toContain("New 0");
  });
  it("keeps the columns when nothing matches, and says so", async () => {
    const { element, asked } = await server();
    await answer(element, asked[0]);
    element.state = { filters: { name: { $eq: "Nobody" } } };
    await settle(element);
    asked[1]?.show([], 0);
    await settle(element);
    expect(texts(element, '[role="columnheader"]')).toHaveLength(2);
    expect(texts(element, '[part="empty"]')).toEqual(["No rows match the filters"]);
    expect(element.loading).toBe(false);
  });
  it("tells how many rows match, when the reader has filtered", async () => {
    const { element, asked } = await server({ toolbar: ["count"] });
    await answer(element, asked[0]);
    inside(element, '[role="columnheader"]').focus();
    await userEvent.keyboard("{Alt>}{ArrowDown}{/Alt}");
    const input = await vi.waitFor(() => {
      const menu = inside(element, "cuttle-grid-filter");
      return inside<HTMLInputElement>(
        inside(menu, "cuttle-number-field, cuttle-text-field"),
        "input",
      );
    });
    input.focus();
    await userEvent.keyboard("5{Enter}");
    await settle(element);
    expect(texts(element, ".status")).not.toEqual(["1,000 rows"]);
    await answer(element, asked.at(-1), 1);
    expect(texts(element, ".status")).toEqual(["1 rows"]);
  });
  it("does not ask twice when the server has given fewer rows than it says", async () => {
    const warn = vi.spyOn(console, "warn").mockReturnValue();
    const { element, asked } = await server();
    asked[0]?.show(people(0, 9), 1000);
    await settle(element);
    await wait(200);
    expect(asked).toHaveLength(1);
    expect(element.loading).toBe(false);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("fewer rows"));
  });
  it("follows rows and total, for a page that keeps them itself", async () => {
    const { element, asked } = await server({ rows: people(0, 49), total: 200 });
    expect(asked).toEqual([]);
    scroller(element).scrollTop = 100 * (rowAt(element, 0)?.offsetHeight ?? 0);
    // WebKit only tells about scrolling when it draws, which it does not do for an idle test.
    await new Promise(requestAnimationFrame);
    await vi.waitFor(() => expect(asked).toHaveLength(1));
    await wait(150);
    expect(asked).toHaveLength(1);
    const rows: object[] = [...element.rows];
    for (const [at, row] of people(50, 149).entries()) rows[50 + at] = row;
    element.rows = rows;
    await settle(element);
    expect(element.loading).toBe(false);
    expect(rowAt(element, 100)?.textContent).toContain("Person 100");
  });
  it("asks for all again with reload, and stays where it is", async () => {
    const { element, asked } = await server();
    await answer(element, asked[0]);
    scroller(element).scrollTop = 300;
    await wait(150);
    element.reload();
    await settle(element);
    expect(asked).toHaveLength(2);
    expect(scroller(element).scrollTop).toBe(300);
    await answer(element, asked[1], 1000, "Newer");
    expect(rowAt(element, 6)?.textContent).toContain("Newer 6");
  });
  it("stops when it leaves the page, and asks again when it comes back", async () => {
    const { element, asked } = await server();
    const parent = element.parentElement;
    element.remove();
    expect(asked[0]?.signal.aborted).toBe(true);
    parent?.append(element);
    await settle(element);
    expect(asked).toHaveLength(2);
  });
  it("does not sort by a column that only the page can calculate", async () => {
    const { element, asked } = await server({
      uiSchema: {
        both: { derived: true, format: "both" },
        more: { derived: true, format: "both", sort: "both" },
      },
      formatters: { both: () => "x" },
    });
    await answer(element, asked[0]);
    const [, , both, more] = all(element, '[role="columnheader"]');
    expect(both?.hasAttribute("aria-sort")).toBe(false);
    expect(more?.hasAttribute("aria-sort")).toBe(true);
  });
  it("has a type for what it asks", () => {
    expectTypeOf<GridLoadDetail["signal"]>().toEqualTypeOf<AbortSignal>();
    expectTypeOf<GridLoadDetail["show"]>().toEqualTypeOf<
      (rows: readonly object[], total: number) => void
    >();
  });
});

describe("what a screen reader hears of loading", () => {
  it("says when it starts, and how many rows there are when it is done", async () => {
    const { element, asked } = await server();
    expect(texts(element, '[role="status"]').filter(Boolean)).toEqual(["Loading rows"]);
    await answer(element, asked[0]);
    expect(texts(element, '[role="status"]').filter(Boolean)).toEqual(["1,000 rows"]);
    element.state = { sort: { id: -1 } };
    await settle(element);
    expect(texts(element, '[role="status"]').filter(Boolean)).toEqual(["Loading rows"]);
  });
});

describe("rows from a server on pages", () => {
  it("asks for a page at a time", async () => {
    const { element, asked } = await server({ pageSizes: [25, 100], page: 3 });
    expect(asked[0]).toMatchObject({ first: 50, last: 74 });
    await answer(element, asked[0], 240);
    expect(element.page).toBe(3);
    expect(rowAt(element, 50)?.textContent).toContain("Person 50");
    element.page = 10;
    await settle(element);
    expect(asked[1]).toMatchObject({ first: 225, last: 239 });
  });
});

describe("choosing rows from a server", () => {
  it("only chooses all when all are there", async () => {
    const { element, asked } = await server({ choose: "several" });
    await answer(element, asked[0]);
    const box = inside(element, '[role="checkbox"]');
    expect(box.getAttribute("aria-disabled")).toBe("true");
    box.click();
    expect(element.values).toEqual([]);
    element.reload();
    await settle(element);
    await answer(element, asked[1], 40);
    expect(box.getAttribute("aria-disabled")).not.toBe("true");
    box.click();
    expect(element.values).toHaveLength(40);
  });
  it("chooses the rows of a page", async () => {
    const { element, asked } = await server({ choose: "several", pageSizes: [25], values: [900] });
    await answer(element, asked[0]);
    const box = inside(element, '[role="checkbox"]');
    expect(box.getAttribute("aria-label")).toBe("Choose the rows of this page");
    box.click();
    await settle(element);
    expect(element.values).toHaveLength(26);
    expect(box.getAttribute("aria-checked")).toBe("true");
  });
});

describe("the export of rows from a server", () => {
  it("asks the page for what it does not have, and never gives a part", async () => {
    const warn = vi.spyOn(console, "warn").mockReturnValue();
    const blobs = vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:x");
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockReturnValue();
    const { element, asked } = await server({ toolbar: ["export"] });
    await answer(element, asked[0]);
    const told: GridExportDetail[] = [];
    element.addEventListener("cuttle-export", (event) =>
      told.push((event as CustomEvent<GridExportDetail>).detail),
    );
    const menu = await vi.waitFor(() =>
      inside(inside(element, "cuttle-grid-toolbar"), "cuttle-grid-export"),
    );
    await vi.waitFor(() => inside(menu, "form"));
    expect(texts(menu, "cuttle-radio")).toContain("Shown (1,000)");
    inside<HTMLFormElement>(menu, "form").requestSubmit();
    expect(told).toHaveLength(1);
    expect(blobs).not.toHaveBeenCalled();
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("cuttle-export"));
    element.reload();
    await settle(element);
    await answer(element, asked[1], 20);
    inside<HTMLFormElement>(menu, "form").requestSubmit();
    expect(blobs).toHaveBeenCalledOnce();
  });
});

describe("loading and errors", () => {
  it("shows an error with a button that asks again", async () => {
    const { element, asked } = await server();
    element.error = "No connection";
    await settle(element);
    expect(texts(element, '[part="error-text"]')).toEqual(["No connection"]);
    expect(texts(element, '[part="empty"]')).toEqual([]);
    expect(asked[0]?.signal.aborted).toBe(true);
    expect(element.loading).toBe(false);
    await userEvent.click(inside(element, '[part="retry"]'));
    await settle(element);
    expect(element.error).toBe("");
    expect(asked).toHaveLength(2);
    expect(element.shadowRoot?.activeElement).not.toBeNull();
    await answer(element, asked[1]);
    expect(rowAt(element, 0)?.textContent).toContain("Person 0");
  });
  it("reaches the button with Tab from the grid", async () => {
    const { element, asked } = await server();
    await answer(element, asked[0]);
    element.error = "No connection";
    await settle(element);
    element.focus();
    await userEvent.tab();
    expect(element.shadowRoot?.activeElement?.getAttribute("part")).toBe("retry");
  });
  it("shows them without a server too, but the page tries again", async () => {
    const { element, asked } = await server({ server: false, loading: true });
    expect(asked).toEqual([]);
    expect(texts(element, '[part="empty"]')).toEqual(["Loading rows"]);
    expect(element.matches(":state(loading)")).toBe(true);
    Object.assign(element, { loading: false, error: "Broken" });
    await settle(element);
    expect(texts(element, '[part="error-text"]')).toEqual(["Broken"]);
    expect(all(element, '[part="retry"]')).toEqual([]);
  });
});
