import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  expectTypeOf,
  it,
  onTestFinished,
  vi,
} from "vitest";
import { page as browserPage, userEvent } from "vitest/browser";

import type {
  CellInfo,
  CuttleDataGrid,
  GridReorderDetail,
  FilterInfo,
  GridExportDetail,
  GridSortDetail,
  GridState,
  GridStateDetail,
  HeaderInfo,
  UiSchema,
} from "../src/data-grid.js";
import "../src/data-grid.js";
import { animationsEnded } from "../src/internal/animations.js";
import { setStyleTheme } from "../src/theme.js";
import { bootstrap } from "../src/themes/bootstrap.js";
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

const PEOPLE = [
  { id: 1, name: "Ada", age: 36, home: { city: "Oslo" } },
  { id: 2, name: "Bo", age: 1200, home: null },
];
const many = (count: number) =>
  Array.from({ length: count }, (_, index) => ({ id: index, a: `a${index}`, b: `b${index}` }));
const frame = (): Promise<void> =>
  new Promise((resolve) => {
    requestAnimationFrame(() => setTimeout(resolve));
  });
const settle = async (element: Element): Promise<void> => {
  await rendered(element);
  await frame();
  await rendered(element);
};
const grid = async (
  properties: Partial<CuttleDataGrid>,
  markup = `<cuttle-data-grid label="People" lang="en" style="height: 300px"></cuttle-data-grid>`,
): Promise<CuttleDataGrid> => {
  const element = await mount<CuttleDataGrid>(markup, "cuttle-data-grid");
  Object.assign(element, properties);
  await settle(element);
  return element;
};
const all = (element: Element, selector: string): HTMLElement[] => [
  ...(element.shadowRoot?.querySelectorAll<HTMLElement>(selector) ?? []),
];
const texts = (element: Element, selector: string): string[] =>
  all(element, selector).map(({ textContent }) => textContent.trim());
const scroller = (element: Element): HTMLElement => inside(element, '[part="grid"]');
/** The cell that has the focus: its row, with 1 for the header, and its column. */
const place = (element: Element): string => {
  const cell = element.shadowRoot?.activeElement?.closest(".cell");
  const row = cell?.closest('[role="row"]')?.getAttribute("aria-rowindex");
  return `${row} ${cell?.getAttribute("aria-colindex")}`;
};
const isInView = (element: Element): boolean => {
  const cell = element.shadowRoot?.activeElement?.getBoundingClientRect();
  const around = scroller(element).getBoundingClientRect();
  const head = inside(element, '[part="header-row"]').getBoundingClientRect();
  if (!cell) return false;
  return (
    cell.top >= head.bottom - 1 &&
    cell.bottom <= around.bottom + 1 &&
    cell.left >= around.left - 1 &&
    cell.right <= around.right + 1
  );
};
const start = async (element: CuttleDataGrid): Promise<void> => {
  element.focus();
  await userEvent.keyboard("{ArrowDown}");
};

const names = (element: Element): string[] =>
  all(element, '[part~="row"]').map((row) => row.children[1]?.textContent.trim() ?? "");
const headerAt = (element: Element, index: number): HTMLElement => {
  const found = all(element, '[role="columnheader"]')[index];
  if (!found) throw new Error("There is no such header");
  return found;
};
/** What is in our own header. */
const inHeader = <T extends HTMLElement>(header: Element, selector: string): T | null =>
  header.querySelector("cuttle-grid-header")?.shadowRoot?.querySelector<T>(selector) ?? null;
const boxAt = (element: Element, index: number): HTMLElement => {
  const found = all(element, '[role="checkbox"]')[index];
  if (!found) throw new Error("There is no such checkbox");
  return found;
};
const listen = (element: CuttleDataGrid): string[] => {
  const told: string[] = [];
  for (const type of ["input", "change"])
    element.addEventListener(type, () => told.push(`${type} ${element.values.join()}`));
  return told;
};
const selected = (element: Element): (string | null)[] =>
  all(element, '[part~="row"]').map((row) => row.getAttribute("aria-selected"));

/** A widget with a button in it, that says what it got. */
class NameCell extends HTMLElement {
  #cell: CellInfo | undefined;
  set cell(cell: CellInfo) {
    this.#cell = cell;
    this.innerHTML = `<button>${cell.text}</button><button>More</button>`;
  }
  get cell(): CellInfo | undefined {
    return this.#cell;
  }
}
customElements.define("test-name-cell", NameCell);
class AgeHeader extends HTMLElement {
  set header({ title, key }: HeaderInfo) {
    this.textContent = `${title} (${key})`;
  }
}
customElements.define("test-age-header", AgeHeader);

const widgets = (element: Element): NameCell[] => [
  ...element.querySelectorAll<NameCell>("test-name-cell"),
];

class SortHeader extends HTMLElement {
  set header({ direction, setSort }: HeaderInfo) {
    this.innerHTML = `<button>${direction ?? 0}</button>`;
    this.querySelector("button")?.addEventListener("click", () => setSort(-1));
  }
}
customElements.define("test-sort-header", SortHeader);

describe("showing data", () => {
  it("has a header and a cell for each key", async () => {
    const element = await grid({ rows: PEOPLE });
    expect(texts(element, '[role="columnheader"]')).toEqual(["Id", "Name", "Age"]);
    expect(texts(element, '[role="gridcell"]')).toEqual(["1", "Ada", "36", "2", "Bo", "1,200"]);
  });
  it("follows its settings, and never changes them", async () => {
    const uiSchema: UiSchema = Object.freeze({
      id: { hide: true },
      age: { title: "Years", format: "years" },
      "home.city": { title: "Town", rowHeader: true },
      both: { derived: true, format: "both" },
    });
    const element = await grid({
      rows: Object.freeze([...PEOPLE]),
      uiSchema,
      columnOrder: Object.freeze(["both"]) as readonly string[],
      formatters: {
        years: (value: number) => `${value} years`,
        both: (_, row: { id: number; name: string }) => `${row.id} ${row.name}`,
      },
    });
    expect(texts(element, '[role="columnheader"]')).toEqual(["Both", "Name", "Years", "Town"]);
    expect(texts(element, '[role="gridcell"]').slice(0, 3)).toEqual(["1 Ada", "Ada", "36 years"]);
    expect(texts(element, '[role="rowheader"]')).toEqual(["Oslo", ""]);
    element.uiSchema = {};
    await settle(element);
    expect(texts(element, '[role="columnheader"]')).toEqual(["Id", "Name", "Age"]);
  });
  it("uses a JSON Schema", async () => {
    const schema = {
      properties: { age: { title: "Age now", description: "In whole years", type: "integer" } },
    };
    const element = await grid({ schema });
    const [header] = all(element, '[role="columnheader"]');
    expect(header?.textContent.trim()).toBe("Age now");
    expect(header?.getAttribute("aria-description")).toBe("In whole years");
  });
  it("gives a column its width, and lets the others share the room", async () => {
    const element = await grid({ rows: PEOPLE, uiSchema: { id: { width: 80 } } });
    const [id, name, age] = all(element, '[role="columnheader"]').map((one) => one.offsetWidth);
    expect(id).toBe(80);
    expect(Math.abs((name ?? 0) - (age ?? 0))).toBeLessThanOrEqual(1);
    const cells = all(element, '[role="gridcell"]').slice(0, 3);
    expect(cells.map((one) => one.offsetWidth)).toEqual([id, name, age]);
  });
  it("scrolls sideways when there is not enough room", async () => {
    const wide = Object.fromEntries(Array.from({ length: 30 }, (_, index) => [`k${index}`, 1]));
    const element = await grid({ rows: [wide] });
    expect(scroller(element).scrollWidth).toBeGreaterThan(2000);
  });
  it("says that there are no rows", async () => {
    const element = await grid({ rows: [], uiSchema: { a: {} } });
    expect(inside(element, '[part="empty"]').textContent.trim()).toBe("No rows");
    element.emptyLabel = "Nobody";
    await settle(element);
    expect(inside(element, '[part="empty"]').textContent.trim()).toBe("Nobody");
    element.rows = PEOPLE;
    await settle(element);
    expect(all(element, '[part="empty"]')).toEqual([]);
  });
  it("shows new rows, and only then", async () => {
    const element = await grid({ rows: PEOPLE });
    element.rows = [{ id: 3, name: "Cy" }];
    await settle(element);
    expect(texts(element, '[role="gridcell"]')).toEqual(["3", "Cy"]);
  });
  it("writes everything in one time zone, and says which", async () => {
    const at = Date.UTC(2026, 0, 8, 13, 5);
    const uiSchema: UiSchema = {
      at: { type: "timestamp" },
      up: { type: "timestamp", format: "utc" },
    };
    const element = await grid({ rows: [{ at, up: at }], uiSchema, timeZone: "UTC+3" });
    expect(texts(element, '[role="columnheader"]')).toEqual(["At (UTC+03:00)", "Up"]);
    expect(texts(element, '[role="gridcell"]')[0]).toBe("Jan 8, 2026, 4:05 PM");
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    element.timeZone = "Mars/Base";
    await settle(element);
    expect(texts(element, '[role="columnheader"]')[0]).toBe("At (UTC)");
    expect(warn).toHaveBeenCalledOnce();
    element.timeZone = "";
    await settle(element);
    expect(texts(element, '[role="columnheader"]')[0]).toBe("At");
  });
  it("says once when times seem to be in seconds", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const uiSchema: UiSchema = { at: { type: "timestamp" } };
    const element = await grid({ rows: [{ at: 1_798_564_362 }], uiSchema });
    element.rows = [{ at: 1_798_564_363 }];
    await settle(element);
    expect(warn).toHaveBeenCalledOnce();
    expect(String(warn.mock.calls[0]?.[0])).toContain("seconds");
  });
});

describe("many rows", () => {
  it("draws only those in view, at the right place", async () => {
    const element = await grid({ rows: many(100_000) });
    expect(all(element, '[part~="row"]').length).toBeLessThan(30);
    scroller(element).scrollTop = 2_000_000;
    await frame();
    await frame();
    const rows = all(element, '[part~="row"]');
    expect(rows.length).toBeLessThan(32);
    const shown = rows.map((row) => Number(row.getAttribute("aria-rowindex")));
    expect(shown).toEqual(shown.toSorted((a, b) => a - b));
    const [box, height] = [scroller(element).getBoundingClientRect(), rows[1]?.offsetHeight ?? 1];
    const atTop = Math.floor(2_000_000 / height);
    const top = rows.find((row) => row.getAttribute("aria-rowindex") === String(atTop + 2));
    const head = inside(element, '[part="header-row"]').offsetHeight;
    const offset = (top?.getBoundingClientRect().top ?? 0) - box.top - head;
    expect(Math.abs(offset)).toBeLessThanOrEqual(height);
    expect(top?.textContent).toContain(`a${atTop}`);
  });
  it("tells a screen reader how many there are", async () => {
    const element = await grid({ rows: many(500) });
    const table = scroller(element);
    expect(table.getAttribute("role")).toBe("grid");
    expect(table.getAttribute("aria-label")).toBe("People");
    expect(table.getAttribute("aria-rowcount")).toBe("501");
    expect(table.getAttribute("aria-colcount")).toBe("3");
  });
  it("does not draw everything when the page gives it no height", async () => {
    const markup = `<cuttle-data-grid></cuttle-data-grid>`;
    const element = await grid({ rows: many(5000) }, markup);
    expect(element.offsetHeight).toBe(400);
    vi.spyOn(console, "warn").mockImplementation(() => {});
    element.style.height = "auto";
    await frame();
    await frame();
    expect(all(element, '[part~="row"]').length).toBeLessThanOrEqual(201);
  });
  it("follows another theme and another size", async () => {
    const element = await grid({ rows: many(500) });
    const height = (): number => all(element, '[part~="row"]')[1]?.offsetTop ?? 0;
    const [first] = [height()];
    element.size = "small";
    await settle(element);
    await frame();
    const small = height();
    expect(small).toBeLessThan(first);
    setStyleTheme(bootstrap);
    await settle(element);
    await frame();
    expect(height()).not.toBe(small);
  });
});

describe("the keyboard", () => {
  it("is one stop for Tab", async () => {
    const element = await grid(
      {
        rows: PEOPLE,
        uiSchema: { name: { cell: "name" } },
        cellWidgets: { name: "test-name-cell" },
      },
      `<button id="before">A</button><cuttle-data-grid lang="en"></cuttle-data-grid><button id="after">B</button>`,
    );
    document.querySelector<HTMLElement>("#before")?.focus();
    await userEvent.keyboard("{Tab}");
    expect(place(element)).toBe("1 1");
    await userEvent.keyboard("{Tab}");
    expect(document.activeElement?.id).toBe("after");
    await userEvent.keyboard("{Shift>}{Tab}{/Shift}");
    expect(place(element)).toBe("1 1");
    await userEvent.keyboard("{Shift>}{Tab}{/Shift}");
    expect(document.activeElement?.id).toBe("before");
  });
  it("goes to the cells around, and not further than the edges", async () => {
    const element = await grid({ rows: PEOPLE });
    element.focus();
    const go = async (keys: string): Promise<string> => {
      await userEvent.keyboard(keys);
      return place(element);
    };
    expect(place(element)).toBe("1 1");
    expect(await go("{ArrowUp}{ArrowLeft}")).toBe("1 1");
    expect(await go("{ArrowDown}{ArrowRight}")).toBe("2 2");
    expect(await go("{End}")).toBe("2 3");
    expect(await go("{ArrowRight}{ArrowDown}{ArrowDown}")).toBe("3 3");
    expect(await go("{Home}")).toBe("3 1");
    expect(await go("{Control>}{End}{/Control}")).toBe("3 3");
    expect(await go("{Control>}{Home}{/Control}")).toBe("1 1");
  });
  it("turns around when the page is written from right to left", async () => {
    const element = await grid(
      { rows: PEOPLE },
      `<div dir="rtl"><cuttle-data-grid></cuttle-data-grid></div>`,
    );
    element.focus();
    await userEvent.keyboard("{ArrowLeft}");
    expect(place(element)).toBe("1 2");
  });
  it("jumps through many rows, and shows the whole cell", async () => {
    const wide = many(10_000).map((row) => ({
      ...row,
      ...Object.fromEntries(Array.from({ length: 20 }, (_, index) => [`k${index}`, index])),
    }));
    const element = await grid({ rows: wide });
    await start(element);
    for (const keys of [
      "{PageDown}",
      "{PageDown}",
      "{PageUp}",
      "{End}",
      "{Control>}{End}{/Control}",
      "{ArrowUp}",
      "{Control>}{Home}{/Control}{ArrowDown}",
    ]) {
      await userEvent.keyboard(keys);
      expect(isInView(element), keys).toBe(true);
    }
    expect(place(element)).toBe("2 1");
    await userEvent.keyboard("{PageDown}");
    const [row] = place(element).split(" ").map(Number);
    expect(row).toBeGreaterThan(4);
    expect(row).toBeLessThan(10);
  });
  it("keeps the focus, and the element that has it, while it is scrolled away", async () => {
    const element = await grid({ rows: many(10_000) });
    await start(element);
    const cell = element.shadowRoot?.activeElement;
    for (const top of [4000, 100_000, 2000, 300, 0]) {
      scroller(element).scrollTop = top;
      await frame();
      await frame();
      expect(element.shadowRoot?.activeElement).toBe(cell);
      expect(place(element)).toBe("2 1");
    }
    scroller(element).scrollTop = 100_000;
    await frame();
    await userEvent.keyboard("{ArrowDown}");
    expect(place(element)).toBe("3 1");
    expect(isInView(element)).toBe(true);
  });
  it("keeps the focus in the grid when its row is gone", async () => {
    const element = await grid({ rows: PEOPLE });
    await start(element);
    await userEvent.keyboard("{ArrowDown}");
    element.rows = PEOPLE.slice(0, 1);
    await settle(element);
    expect(place(element)).toBe("2 1");
    element.rows = [];
    await settle(element);
    expect(element.shadowRoot?.activeElement).toBe(scroller(element));
    element.rows = PEOPLE;
    await settle(element);
    expect(place(element)).toBe("1 1");
  });
  it("starts at the cell that was pressed", async () => {
    const element = await grid({ rows: PEOPLE });
    await userEvent.click(all(element, '[role="gridcell"]')[4] as HTMLElement);
    expect(place(element)).toBe("3 2");
  });
});

describe("widgets", () => {
  const cellWidgets = { name: "test-name-cell", late: "test-late-cell", none: "test-never" };
  const show = (rows: readonly object[] = PEOPLE): Promise<CuttleDataGrid> =>
    grid({ rows, uiSchema: { name: { cell: "name" } }, cellWidgets });

  it("gives a cell widget its value, text, row and key", async () => {
    const element = await show();
    const [first] = widgets(element);
    expect(first?.cell).toMatchObject({ value: "Ada", text: "Ada", key: "name" });
    expect(first?.cell?.row).toBe(PEOPLE[0]);
    expect(first?.assignedSlot?.closest('[role="gridcell"]')).toBeTruthy();
    expectTypeOf<CellInfo["row"]>().toEqualTypeOf<object>();
  });
  it("uses cell widgets again while scrolling, and removes what is left", async () => {
    const element = await show(many(5000).map(({ id }) => ({ name: `n${id}` })));
    const before = new Set(widgets(element));
    scroller(element).scrollTop = 50_000;
    await frame();
    await frame();
    const after = widgets(element);
    expect(after.filter((one) => before.has(one)).length).toBeGreaterThan(5);
    expect(after.length).toBe(all(element, '[part~="row"]').length);
    element.uiSchema = {};
    await settle(element);
    expect(widgets(element)).toEqual([]);
  });
  it("shows the text until a widget is loaded", async () => {
    const element = await grid({
      rows: PEOPLE,
      uiSchema: { name: { cell: "late" } },
      cellWidgets,
    });
    expect(texts(element, '[role="gridcell"]')[1]).toBe("Ada");
    class LateCell extends NameCell {}
    customElements.define("test-late-cell", LateCell);
    await frame();
    await settle(element);
    expect(element.querySelector("test-late-cell")?.textContent).toBe("AdaMore");
  });
  it("shows the text and says so when there is no widget with that name", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const element = await grid({
      rows: PEOPLE,
      uiSchema: { name: { cell: "typo", header: "no" } },
    });
    expect(texts(element, '[role="gridcell"]')[1]).toBe("Ada");
    expect(texts(element, '[role="columnheader"]')[1]).toBe("Name");
    expect(warn).toHaveBeenCalledTimes(2);
  });
  it("puts a header widget in the header", async () => {
    const element = await grid({
      rows: PEOPLE,
      uiSchema: { age: { header: "age" } },
      headerWidgets: { age: "test-age-header" },
    });
    expect(element.querySelector("test-age-header")?.textContent).toBe("Age (age)");
    element.uiSchema = {};
    await settle(element);
    expect(element.querySelector("test-age-header")).toBeNull();
  });
  it("goes into a cell with Enter or F2, through it with Tab, and back with Escape", async () => {
    const element = await show();
    await start(element);
    await userEvent.keyboard("{ArrowRight}{Enter}");
    expect(document.activeElement?.textContent).toBe("Ada");
    await userEvent.keyboard("{ArrowDown}");
    expect(document.activeElement?.textContent).toBe("Ada");
    await userEvent.keyboard("{Tab}");
    expect(document.activeElement?.textContent).toBe("More");
    await userEvent.keyboard("{Escape}");
    expect(place(element)).toBe("2 2");
    await userEvent.keyboard("{F2}");
    expect(document.activeElement?.textContent).toBe("Ada");
  });
  it("lets the reader press a button in a cell", async () => {
    const element = await show();
    const button = widgets(element)[1]?.querySelector("button");
    if (!button) throw new Error("There is no button");
    await userEvent.click(button);
    expect(document.activeElement === button || document.activeElement === document.body).toBe(
      true,
    );
    await userEvent.keyboard("{Escape}");
    if (document.activeElement === element) expect(place(element)).toBe("3 2");
  });
});

describe("sorting", () => {
  const ROWS = [
    { id: 1, name: "Bo", age: 5 },
    { id: 2, name: "ada", age: 7 },
    { id: 3, name: "Cy", age: 5 },
  ];

  it("goes up, down and back when a header is pressed", async () => {
    const element = await grid({ rows: ROWS });
    const seen: unknown[] = [];
    for (let turn = 0; turn < 4; turn += 1) {
      seen.push([names(element).join(), headerAt(element, 1).getAttribute("aria-sort")]);
      await userEvent.click(headerAt(element, 1));
      await settle(element);
    }
    expect(seen).toEqual([
      ["Bo,ada,Cy", "none"],
      ["ada,Bo,Cy", "ascending"],
      ["Cy,Bo,ada", "descending"],
      ["Bo,ada,Cy", "none"],
    ]);
    expect(element.rows).toBe(ROWS);
  });
  it("sorts with the keyboard, with shift by one more, and says so", async () => {
    const element = await grid({ rows: ROWS });
    element.focus();
    await userEvent.keyboard("{End}{Enter}");
    await settle(element);
    expect(names(element)).toEqual(["Bo", "Cy", "ada"]);
    expect(place(element)).toBe("1 3");
    expect(inside(element, ".status").textContent.trim()).toBe("Age: ascending");
    await userEvent.keyboard("{ArrowLeft}{Shift>}{Enter}{Enter}{/Shift}");
    await settle(element);
    expect(names(element)).toEqual(["Cy", "Bo", "ada"]);
    expect(element.state).toEqual({ sort: { age: 1, name: -1 } });
    expect(
      all(element, "cuttle-grid-header").flatMap((one) => texts(one, '[part="sort-number"]')),
    ).toEqual(["2", "1"]);
  });
  it("tells the page, which can stop it", async () => {
    const element = await grid({ rows: ROWS });
    const told: unknown[] = [];
    element.addEventListener("cuttle-state", (event) =>
      told.push((event as CustomEvent<GridStateDetail>).detail.state),
    );
    element.addEventListener("cuttle-sort", (event) => {
      const { sort } = (event as CustomEvent<GridSortDetail>).detail;
      told.push(sort);
      if ("age" in sort) event.preventDefault();
    });
    headerAt(element, 2).click();
    expect(told).toEqual([{ age: 1 }]);
    headerAt(element, 1).click();
    expect(told).toEqual([{ age: 1 }, { name: 1 }, { sort: { name: 1 } }]);
    expectTypeOf(element.state).toEqualTypeOf<GridState>();
  });
  it("follows the state of the app, without an event, and keeps the rest of it", async () => {
    const told = vi.fn();
    const element = await grid({ rows: ROWS });
    element.addEventListener("cuttle-state", told);
    const state = JSON.parse('{ "sort": { "name": 1 }, "pageSize": 50 }') as GridState;
    element.state = state;
    await settle(element);
    expect(names(element)).toEqual(["ada", "Bo", "Cy"]);
    expect(element.view.map((row) => (row as { id: number }).id)).toEqual([2, 1, 3]);
    expect(told).not.toHaveBeenCalled();
    headerAt(element, 1).click();
    headerAt(element, 1).click();
    expect(element.state).toEqual({ pageSize: 50 });
    expect(state).toEqual({ sort: { name: 1 }, pageSize: 50 });
  });
  it("lets the app decide for all rows, with what is usual", async () => {
    const element = await grid({
      rows: ROWS,
      state: { sort: { name: 1 } },
      sortRows: (rows, sort, usual) => usual(rows, sort).toReversed(),
    });
    expect(names(element)).toEqual(["Cy", "Bo", "ada"]);
  });
  it("does not sort a column that cannot be sorted", async () => {
    const element = await grid({ rows: ROWS, uiSchema: { name: { sort: false } } });
    expect(headerAt(element, 1).hasAttribute("aria-sort")).toBe(false);
    headerAt(element, 1).click();
    await settle(element);
    expect(names(element)).toEqual(["Bo", "ada", "Cy"]);
  });
  it("keeps the focus on the same row when the order changes", async () => {
    const element = await grid({ rows: ROWS });
    await start(element);
    const cell = element.shadowRoot?.activeElement;
    element.state = { sort: { name: 1 } };
    await settle(element);
    expect(place(element)).toBe("3 1");
    expect(element.shadowRoot?.activeElement).toBe(cell);
    expect(cell?.textContent.trim()).toBe("1");
  });
  it("gives a header widget the order, and lets it sort", async () => {
    const element = await grid({
      rows: ROWS,
      uiSchema: { name: { header: "sort" } },
      headerWidgets: { sort: "test-sort-header" },
    });
    const button = element.querySelector<HTMLElement>("test-sort-header button");
    expect(button?.textContent).toBe("0");
    button?.click();
    await settle(element);
    expect(names(element)).toEqual(["Cy", "Bo", "ada"]);
    expect(element.querySelector("test-sort-header button")?.textContent).toBe("-1");
  });
});

describe("choosing rows", () => {
  it("has no choice by itself", async () => {
    const element = await grid({ rows: PEOPLE });
    await userEvent.click(all(element, '[role="gridcell"]')[1] as HTMLElement);
    expect(element.values).toEqual([]);
    expect(selected(element)).toEqual([null, null]);
  });
  it("chooses one row with a press or with space", async () => {
    const element = await grid({ rows: PEOPLE, choose: "one" });
    const told = listen(element);
    await userEvent.click(all(element, '[role="gridcell"]')[1] as HTMLElement);
    await settle(element);
    expect(selected(element)).toEqual(["true", "false"]);
    await userEvent.keyboard("{ArrowDown} ");
    await settle(element);
    expect(selected(element)).toEqual(["false", "true"]);
    expect(told).toEqual(["input 1", "change 1", "input 2", "change 2"]);
  });
  it("does not choose a row when a button in it is pressed", async () => {
    const element = await grid({
      rows: PEOPLE,
      choose: "one",
      uiSchema: { name: { cell: "name" } },
      cellWidgets: { name: "test-name-cell" },
    });
    widgets(element)[0]?.querySelector("button")?.click();
    expect(element.values).toEqual([]);
  });
  it("chooses several with checkboxes, and a range with shift", async () => {
    const element = await grid({ rows: many(8), choose: "several" });
    const told = listen(element);
    await userEvent.click(boxAt(element, 2));
    await userEvent.click(boxAt(element, 5), { modifiers: ["Shift"] });
    await settle(element);
    expect(element.values).toEqual([1, 2, 3, 4]);
    expect(told).toHaveLength(4);
    await userEvent.click(boxAt(element, 3));
    expect(element.values).toEqual([1, 3, 4]);
    await settle(element);
    expect(boxAt(element, 0).getAttribute("aria-checked")).toBe("mixed");
    expect(boxAt(element, 2).getAttribute("aria-checked")).toBe("true");
    expect(boxAt(element, 3).getAttribute("aria-checked")).toBe("false");
    expect(scroller(element).getAttribute("aria-multiselectable")).toBe("true");
  });
  it("chooses all, also those that are not drawn", async () => {
    const element = await grid({ rows: many(5000), choose: "several" });
    await userEvent.click(boxAt(element, 0));
    await settle(element);
    expect(element.values).toHaveLength(5000);
    expect(boxAt(element, 0).getAttribute("aria-checked")).toBe("true");
    await userEvent.click(boxAt(element, 0));
    expect(element.values).toEqual([]);
  });
  it("does it all with the keyboard", async () => {
    const element = await grid({ rows: many(8), choose: "several" });
    await start(element);
    expect(place(element)).toBe("2 1");
    expect(element.shadowRoot?.activeElement?.getAttribute("role")).toBe("checkbox");
    await userEvent.keyboard(" {ArrowRight}{ArrowDown}{ArrowDown}{Shift>} {/Shift}");
    expect(element.values).toEqual([0, 1, 2]);
    await userEvent.keyboard(" ");
    expect(element.values).toEqual([0, 1]);
    await userEvent.keyboard("{Control>}a{/Control}");
    expect(element.values).toHaveLength(8);
    await userEvent.keyboard("{Control>}{Home}{/Control} ");
    expect(element.values).toEqual([]);
  });
  it("names each checkbox after its row", async () => {
    const element = await grid({
      rows: PEOPLE,
      choose: "several",
      uiSchema: { name: { rowHeader: true } },
    });
    const labels = all(element, '[role="checkbox"]').map((one) => one.getAttribute("aria-label"));
    expect(labels).toEqual(["Choose all rows", "Choose Ada", "Choose Bo"]);
    element.uiSchema = {};
    await settle(element);
    expect(boxAt(element, 1).getAttribute("aria-label")).toBe("Choose 1");
  });
  it("shows what the app has chosen, without an event", async () => {
    const element = await grid({ rows: PEOPLE, choose: "several" });
    const told = listen(element);
    element.values = [2, 77];
    await settle(element);
    expect(selected(element)).toEqual(["false", "true"]);
    await userEvent.click(boxAt(element, 1));
    expect(element.values).toEqual([2, 77, 1]);
    expect(told).toHaveLength(2);
  });
  it("cannot choose a row without a key, and says so", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const element = await grid({ rows: [{ name: "Ada" }], choose: "several" });
    expect(boxAt(element, 1).getAttribute("aria-disabled")).toBe("true");
    boxAt(element, 1).click();
    expect(element.values).toEqual([]);
    expect(String(warn.mock.calls[0]?.[0])).toContain('"id"');
  });
});

const FIVE = ["a", "b", "c", "d", "e"];
const wideRows = Array.from({ length: 40 }, (_, id) => ({
  id,
  ...Object.fromEntries(FIVE.map((key) => [key, `${key}${id}`])),
}));
const fixed = (more: UiSchema = {}): UiSchema => ({
  id: { hide: true },
  ...Object.fromEntries(FIVE.map((key) => [key, { width: 200, ...more[key] }])),
});
const titles = (element: Element): string[] =>
  texts(element, '[role="columnheader"]').map((text) => text.trim());
const widthOf = (element: Element, index: number): number =>
  headerAt(element, index).getBoundingClientRect().width;
const NARROW = `<cuttle-data-grid lang="en" style="width: 600px; height: 300px"></cuttle-data-grid>`;
const pointer = (type: string, target: EventTarget, clientX: number): void => {
  target.dispatchEvent(
    new PointerEvent(type, {
      clientX,
      pointerId: 1,
      bubbles: true,
      composed: true,
      cancelable: true,
    }),
  );
};
const edgeOf = (element: Element, index: number): HTMLElement => {
  const found = headerAt(element, index).querySelector<HTMLElement>('[part="resizer"]');
  if (!found) throw new Error("There is no edge");
  return found;
};

const listenToWidths = (element: CuttleDataGrid): unknown[] => {
  const told: unknown[] = [];
  for (const type of ["cuttle-resize", "cuttle-state"])
    element.addEventListener(type, (event) => told.push((event as CustomEvent<unknown>).detail));
  return told;
};

const sides = (element: Element, index: number): [number, number] => {
  const box = headerAt(element, index).getBoundingClientRect();
  const around = scroller(element).getBoundingClientRect();
  const { clientWidth } = scroller(element);
  return [Math.round(box.left - around.left), Math.round(around.left + clientWidth - box.right)];
};

const COLORS = [
  { id: 1, name: "C++", team: "a", age: 36, seen: Date.parse("2026-01-08T12:00Z"), on: true },
  { id: 2, name: "Ada", team: "b", age: 41, seen: Date.parse("2026-01-09T12:00Z"), on: false },
  { id: 3, name: "ada", team: "a", age: null, seen: Date.parse("2026-01-10T12:00Z"), on: true },
];
const COLORS_SCHEMA = {
  properties: {
    team: {
      oneOf: [
        { const: "a", title: "Design" },
        { const: "b", title: "Sales" },
      ],
    },
    age: { type: "integer", minimum: 18 },
    seen: { type: "integer", format: "timestamp" },
    on: { type: "boolean" },
  },
};
const COLUMNS_OF_COLORS = ["id", "name", "team", "age", "seen", "on"];
const colors = (more: Partial<CuttleDataGrid> = {}): Promise<CuttleDataGrid> =>
  grid(
    {
      rows: COLORS,
      schema: COLORS_SCHEMA,
      uiSchema: { seen: { type: "timestamp" } },
      timeZone: "UTC",
      ...more,
    },
    `<button id="before">A</button><cuttle-data-grid lang="en" style="height: 300px"></cuttle-data-grid><button id="after">B</button>`,
  );
const ids = (element: CuttleDataGrid): unknown[] =>
  element.view.map((row) => (row as { id: number }).id);
const buttonOf = (element: Element, key: string): HTMLButtonElement | null =>
  inHeader(headerAt(element, COLUMNS_OF_COLORS.indexOf(key)), '[part="filter"]');
const popupOf = (element: Element): HTMLElement => inside(element, '[part="popup"]');
const isOpen = (element: Element): boolean => popupOf(element).matches('[data-state="open"]');
/** Opens the filter of a column, and gives the form in it. */
const openFilter = async (element: CuttleDataGrid, key: string): Promise<HTMLElement> => {
  buttonOf(element, key)?.click();
  await vi.waitFor(() => expect(isOpen(element)).toBe(true));
  await settle(element);
  return inside(element, "cuttle-grid-filter");
};
const conditionOf = (form: Element): HTMLElement & { value: string } =>
  inside(form, '[part="condition"]');
const fieldsOf = (form: Element): (HTMLElement & { value: string; checked: boolean })[] =>
  all(form, '[part="field"]') as (HTMLElement & { value: string; checked: boolean })[];
const choose = async (form: Element, operator: string): Promise<void> => {
  conditionOf(form).value = operator;
  conditionOf(form).dispatchEvent(new Event("change", { bubbles: true }));
  await settle(form);
};
const fill = async (form: Element, ...values: string[]): Promise<void> => {
  for (const [index, value] of values.entries()) {
    const field = fieldsOf(form)[index];
    if (!field) throw new Error("There is no field");
    field.value = value;
    field.dispatchEvent(new Event("input", { bubbles: true }));
  }
  await settle(form);
};
const press = async (element: CuttleDataGrid, form: Element, part: string): Promise<void> => {
  inside(form, `[part="${part}"]`).click();
  await settle(element);
};

class PlainHeader extends HTMLElement {
  declare header: HeaderInfo;
}
customElements.define("test-plain-header", PlainHeader);

describe("filters", () => {
  it("show the rows that match, also after sorting, and say how many there are", async () => {
    const element = await colors({ state: { filters: { name: { $regex: "A", $options: "i" } } } });
    expect(ids(element)).toEqual([2, 3]);
    expect(scroller(element).getAttribute("aria-rowcount")).toBe("3");
    element.state = { ...element.state, sort: { id: -1 } };
    await settle(element);
    expect(ids(element)).toEqual([3, 2]);
    element.state = {};
    await settle(element);
    expect(ids(element)).toEqual([1, 2, 3]);
  });
  it("keep what is chosen, and choosing all is about the rows that show", async () => {
    const filters = { team: { $eq: "a" } };
    const element = await colors({ choose: "several", values: [2], state: { filters } });
    all(element, '[role="checkbox"]')[0]?.click();
    expect(element.values).toEqual([2, 1, 3]);
  });
  it("say that no row matches, which is not the same as no rows", async () => {
    const element = await colors({ state: { filters: { id: { $eq: 9 } } } });
    expect(inside(element, '[part="empty"]').textContent.trim()).toBe("No rows match the filters");
    element.rows = [];
    await settle(element);
    expect(inside(element, '[part="empty"]').textContent.trim()).toBe("No rows");
  });
  it("mark the header", async () => {
    const element = await colors({ state: { filters: { name: { $eq: "Ada" } } } });
    const header = headerAt(element, 1);
    expect(header.ariaDescription).toBe("filtered");
    expect(header.matches("[data-filtered]")).toBe(true);
    const id = header.getAttribute("aria-labelledby");
    expect(element.shadowRoot?.getElementById(id ?? "")?.textContent).toBe("Name");
    expect(headerAt(element, 2).ariaDescription).toBeNull();
  });
  it("have a button for each column that can have one", async () => {
    const element = await grid({
      rows: [{ a: 1, b: 2, c: { d: 1 } }],
      uiSchema: {
        b: { filter: false },
        "c.d": {},
        sum: { derived: true },
        text: { derived: true, filter: "string" },
      },
    });
    const has = all(element, '[role="columnheader"]').map((header) => [
      header.textContent.trim(),
      inHeader(header, '[part="filter"]') !== null,
    ]);
    expect(Object.fromEntries(has)).toEqual({
      A: true,
      B: false,
      D: true,
      Sum: false,
      Text: true,
    });
  });
  it("can be decided by the app", async () => {
    const element = await colors({
      createFilter: (filters, usual) => {
        const matches = usual(filters);
        return (row: { id: number }) => row.id === 2 || matches(row);
      },
      state: { filters: { team: { $eq: "a" }, age: { $ne: null } } },
    });
    expect(ids(element)).toEqual([1, 2]);
  });
});

const operators = (form: Element): string[] =>
  [...conditionOf(form).children].map((one) => Reflect.get(one, "value") as string);

describe("the menu of a filter", () => {
  it("opens with the mouse, and filters with Enter", async () => {
    const element = await colors();
    const told: unknown[] = [];
    for (const type of ["cuttle-filter", "cuttle-state", "cuttle-sort"])
      element.addEventListener(type, (event) => told.push((event as CustomEvent<unknown>).detail));
    const form = await openFilter(element, "name");
    expect(popupOf(element).role).toBe("dialog");
    expect(popupOf(element).ariaLabel).toBe("Filter: Name");
    expect(buttonOf(element, "name")?.ariaExpanded).toBe("true");
    expect(conditionOf(form).value).toBe("contains");
    await userEvent.keyboard("c++{Enter}");
    await vi.waitFor(() => expect(isOpen(element)).toBe(false));
    await settle(element);
    const filters = { name: { $regex: "c\\+\\+", $options: "i" } };
    expect(told).toEqual([{ filters }, { state: { filters } }]);
    expect(ids(element)).toEqual([1]);
    expect(inside(element, ".status").textContent.trim()).toBe("1 of 3 rows");
    expect(place(element)).toBe("1 2");
  });
  it("opens with the keyboard, and Escape changes nothing", async () => {
    const element = await colors();
    element.focus();
    await userEvent.keyboard("{ArrowRight}{Alt>}{ArrowDown}{/Alt}");
    await vi.waitFor(() => expect(isOpen(element)).toBe(true));
    await settle(element);
    await userEvent.keyboard("ada{Escape}");
    await settle(element);
    expect(isOpen(element)).toBe(false);
    expect(element.state).toEqual({});
    expect(place(element)).toBe("1 2");
    await userEvent.keyboard("{ArrowRight}");
    expect(place(element)).toBe("1 3");
  });
  it("closes with its button, with a press outside, and when the focus leaves", async () => {
    const element = await colors();
    const header = headerAt(element, 1);
    await userEvent.hover(header);
    const button = buttonOf(element, "name") as HTMLElement;
    await userEvent.click(button);
    await vi.waitFor(() => expect(isOpen(element)).toBe(true));
    await userEvent.click(button);
    await settle(element);
    expect(isOpen(element)).toBe(false);
    await openFilter(element, "name");
    await userEvent.click(document.querySelector("#before") as Element);
    expect(isOpen(element)).toBe(false);
    await openFilter(element, "name");
    document.querySelector<HTMLElement>("#after")?.focus();
    await settle(element);
    expect(isOpen(element)).toBe(false);
    expect(document.activeElement?.id).toBe("after");
    expect(element.state).toEqual({});
  });
  it("shows a filter again, and takes it away", async () => {
    const filters = { name: { $regex: "^a", $options: "i" }, team: { $eq: "b" } } as const;
    const element = await colors({ state: { filters } });
    let form = await openFilter(element, "name");
    expect(conditionOf(form).value).toBe("startsWith");
    expect(fieldsOf(form)[0]?.value).toBe("a");
    await press(element, form, "clear");
    expect(element.state).toEqual({ filters: { team: { $eq: "b" } } });
    form = await openFilter(element, "team");
    expect(fieldsOf(form).map(({ checked }) => checked)).toEqual([false, true]);
    fieldsOf(form)[1]?.click();
    await settle(form);
    await press(element, form, "apply");
    expect(element.state).toEqual({});
    expect(isOpen(element)).toBe(false);
  });
  it("chooses from the values of the schema", async () => {
    const element = await colors();
    const form = await openFilter(element, "team");
    expect(fieldsOf(form).map(({ textContent }) => textContent.trim())).toEqual([
      "Design",
      "Sales",
    ]);
    fieldsOf(form)[0]?.click();
    await settle(form);
    await press(element, form, "apply");
    expect(element.state.filters).toEqual({ team: { $in: ["a"] } });
    expect(ids(element)).toEqual([1, 3]);
  });
  it("compares numbers, with the limits of the schema, and needs both ends", async () => {
    const element = await colors();
    const form = await openFilter(element, "age");
    await choose(form, "between");
    expect(fieldsOf(form).map((field) => Reflect.get(field, "min") as unknown)).toEqual([
      "18",
      "18",
    ]);
    await fill(form, "40");
    await press(element, form, "apply");
    expect(isOpen(element)).toBe(true);
    expect(Reflect.get(fieldsOf(form)[1] ?? {}, "error")).toBeTruthy();
    await fill(form, "50", "40");
    await press(element, form, "apply");
    expect(element.state.filters).toEqual({ age: { $gte: 40, $lte: 50 } });
    expect(ids(element)).toEqual([2]);
  });
  it("counts days in the time zone of the grid", async () => {
    const element = await colors({ timeZone: "Europe/Oslo" });
    const form = await openFilter(element, "seen");
    expect(fieldsOf(form)[0]?.localName).toBe("cuttle-date-picker");
    await fill(form, "2026-01-09");
    await press(element, form, "apply");
    expect(element.state.filters).toEqual({
      seen: { $gte: Date.parse("2026-01-08T23:00Z"), $lt: Date.parse("2026-01-09T23:00Z") },
    });
    expect(ids(element)).toEqual([2]);
  });
  it("asks yes or no", async () => {
    const element = await colors();
    const form = await openFilter(element, "on");
    all(form, "cuttle-radio")[1]?.click();
    await settle(form);
    await press(element, form, "apply");
    expect(element.state.filters).toEqual({ on: { $eq: false } });
  });
  it("only asks for what is empty where something is", async () => {
    const element = await colors();
    expect(operators(await openFilter(element, "on"))).toEqual(["is"]);
    const form = await openFilter(element, "age");
    expect(operators(form)).toContain("empty");
    await choose(form, "empty");
    expect(fieldsOf(form)).toEqual([]);
    await press(element, form, "apply");
    expect(ids(element)).toEqual([3]);
  });
  it("keeps a query that it did not make", async () => {
    const filters = { name: { $regex: "^a|c" } };
    const element = await colors({ state: { filters } });
    const form = await openFilter(element, "name");
    expect(conditionOf(form).textContent).toContain("Custom filter");
    expect(fieldsOf(form)).toEqual([]);
    await press(element, form, "apply");
    expect(element.state).toEqual({ filters });
  });
  it("can be stopped by the page", async () => {
    const element = await colors();
    element.addEventListener("cuttle-filter", (event) => event.preventDefault());
    const form = await openFilter(element, "name");
    await fill(form, "a");
    await press(element, form, "apply");
    expect(element.state).toEqual({});
    expect(ids(element)).toEqual([1, 2, 3]);
  });
  it("has the conditions of the app", async () => {
    const element = await colors({
      filterTypes: {
        code: {
          operators: {
            code: { label: "Has the code", query: ([text]) => ({ $eq: `C${String(text)}` }) },
          },
        },
      },
      uiSchema: { name: { filter: "code" } },
    });
    const form = await openFilter(element, "name");
    expect(conditionOf(form).textContent.trim()).toBe("Has the code");
    await fill(form, "++");
    await press(element, form, "apply");
    expect(ids(element)).toEqual([1]);
  });
});

describe("a menu of the app", () => {
  class NearbyMenu extends HTMLElement {
    filter: FilterInfo | undefined;
    connectedCallback(): void {
      this.innerHTML = `<button>Near</button>`;
      this.firstElementChild?.addEventListener("click", () => {
        this.filter?.setFilters({ lat: { $gte: 1 }, lng: { $lt: 5 } });
        this.filter?.close();
      });
    }
  }
  if (!customElements.get("test-nearby")) customElements.define("test-nearby", NearbyMenu);
  const places = [
    { id: 1, lat: 0, lng: 0 },
    { id: 2, lat: 2, lng: 2 },
    { id: 3, lat: 2, lng: 9 },
  ];

  it("filters by other columns, also from a derived one", async () => {
    const element = await grid({
      rows: places,
      filterMenus: { nearby: "test-nearby" },
      uiSchema: {
        position: { derived: true, filterMenu: "nearby" },
        lat: { hide: true },
        lng: { hide: true },
      },
    });
    element.focus();
    await userEvent.keyboard("{End}{Alt>}{ArrowDown}{/Alt}");
    await vi.waitFor(() => expect(isOpen(element)).toBe(true));
    const menu = element.querySelector<NearbyMenu>("test-nearby");
    expect(menu?.filter).toMatchObject({ key: "position", title: "Position", query: undefined });
    await settle(element);
    expect(document.activeElement).toBe(menu?.querySelector("button"));
    await userEvent.keyboard("{Enter}");
    await settle(element);
    expect(element.state).toEqual({ filters: { lat: { $gte: 1 }, lng: { $lt: 5 } } });
    expect(ids(element)).toEqual([2]);
    expect(place(element)).toBe("1 2");
    await vi.waitFor(() => expect(element.querySelector("test-nearby")).toBeNull());
  });
  it("can filter while it stays open, and keeps the focus", async () => {
    const element = await grid({ rows: places, filterMenus: { number: "test-nearby" } });
    element.focus();
    await userEvent.keyboard("{ArrowRight}{Alt>}{ArrowDown}{/Alt}");
    await vi.waitFor(() => expect(isOpen(element)).toBe(true));
    await settle(element);
    const menu = element.querySelector<NearbyMenu>("test-nearby");
    menu?.filter?.setFilter({ $gte: 1 });
    await settle(element);
    expect(ids(element)).toEqual([2, 3]);
    expect(menu?.filter?.query).toEqual({ $gte: 1 });
    expect(document.activeElement).toBe(menu?.querySelector("button"));
    menu?.filter?.clear();
    expect(element.state).toEqual({});
  });
  it("can also be opened by a widget in a header", async () => {
    const element = await grid({
      rows: PEOPLE,
      headerWidgets: { mine: "test-plain-header" },
      uiSchema: { name: { header: "mine" } },
      state: { filters: { name: { $eq: "Ada" } } },
    });
    const widget = element.querySelector<PlainHeader>("test-plain-header");
    expect(widget?.header.filter).toEqual({ $eq: "Ada" });
    widget?.header.openFilter();
    await vi.waitFor(() => expect(isOpen(element)).toBe(true));
    widget?.header.setFilter(undefined);
    expect(element.state).toEqual({});
  });
});

const toolbarOf = (element: Element): HTMLElement => inside(element, "cuttle-grid-toolbar");
/** Waits until a part that loads later is there. */
const later = async (host: () => Element, selector: string): Promise<HTMLElement> => {
  const found = await vi.waitFor(() => {
    const one = inside(host(), selector);
    expect(one.matches(":defined")).toBe(true);
    expect(one.shadowRoot?.childElementCount ?? 1).toBeGreaterThan(0);
    return one;
  });
  await frame();
  return found;
};
const clickText = (host: Element, selector: string, text: string): void => {
  const found = all(host, selector).find((one) => one.textContent.trim().startsWith(text));
  if (!found) throw new Error(`There is no ${text}`);
  found.click();
};
const chipsOf = (element: Element): string[] => texts(toolbarOf(element), "cuttle-chip");

describe("the toolbar", () => {
  class UnitTool extends HTMLElement {
    declare grid: CuttleDataGrid;
  }
  customElements.define("test-unit-tool", UnitTool);

  it("is not there when nobody asks for it", async () => {
    const element = await colors();
    expect(toolbarOf(element).hidden).toBe(true);
    expect(toolbarOf(element).getBoundingClientRect().height).toBe(0);
  });
  it("shows what the app asks for, in that order", async () => {
    const element = await colors({
      choose: "several",
      values: [2],
      toolbar: ["count", "units", "columns"],
      toolbarWidgets: { units: "test-unit-tool" },
      state: { filters: { team: { $in: ["a"] } } },
    });
    const count = await later(() => toolbarOf(element), '[part="count"]');
    expect(count.textContent.trim()).toBe("2 of 3 rows, 1 chosen");
    const widget = element.querySelector<UnitTool>("test-unit-tool");
    expect(widget?.grid).toBe(element);
    expect(widget?.assignedSlot).not.toBeNull();
    const columns = await later(() => toolbarOf(element), "cuttle-grid-columns");
    const [a, b] = [count, columns].map((one) => one.getBoundingClientRect().left);
    expect(a).toBeLessThan(b ?? 0);
  });
  it("has room for something of the page", async () => {
    const element = await grid(
      { rows: PEOPLE },
      `<cuttle-data-grid style="height: 300px"><h2 slot="toolbar-start">People</h2></cuttle-data-grid>`,
    );
    const title = element.querySelector("h2") as HTMLElement;
    expect(toolbarOf(element).hidden).toBe(false);
    expect(title.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      headerAt(element, 0).getBoundingClientRect().top,
    );
    title.remove();
    await settle(element);
    expect(toolbarOf(element).hidden).toBe(true);
  });
  it("leaves the keyboard of the grid alone", async () => {
    const element = await colors({ toolbar: ["columns"] });
    await later(() => toolbarOf(element), "cuttle-grid-columns");
    document.querySelector<HTMLElement>("#before")?.focus();
    await userEvent.keyboard("{Tab}");
    expect(element.shadowRoot?.activeElement?.localName).toBe("cuttle-grid-toolbar");
    await userEvent.keyboard("{Tab}");
    expect(place(element)).toBe("1 1");
    element.state = { sort: { id: -1 } };
    await settle(element);
    expect(place(element)).toBe("1 1");
  });
});

describe("the chips of the filters", () => {
  const filters = { name: { $regex: "a", $options: "i" }, age: { $gte: 1, $lte: 90 } } as const;
  it("say what each does, and take it away", async () => {
    const element = await colors({ toolbar: ["filters"], state: { filters } });
    await later(() => toolbarOf(element), "cuttle-chip");
    expect(chipsOf(element)).toEqual(["Name: Contains a", "Age: Between 1 – 90"]);
    inside(all(toolbarOf(element), "cuttle-chip")[0] as Element, '[part="remove"]').click();
    await settle(element);
    expect(element.state).toEqual({ filters: { age: filters.age } });
    expect(chipsOf(element)).toEqual(["Age: Between 1 – 90"]);
    expect(toolbarOf(element).shadowRoot?.activeElement?.localName).toBe("cuttle-chip");
    inside(all(toolbarOf(element), "cuttle-chip")[0] as Element, '[part="remove"]').click();
    await settle(element);
    expect(element.state).toEqual({});
    expect(place(element)).toBe("1 1");
  });
  it("can all go at once", async () => {
    const element = await colors({ toolbar: ["filters"], state: { filters } });
    (await later(() => toolbarOf(element), '[part="clear-all"]')).click();
    expect(element.state).toEqual({});
  });
  it("come back when the page stops the change", async () => {
    const element = await colors({ toolbar: ["filters"], state: { filters } });
    element.addEventListener("cuttle-filter", (event) => event.preventDefault());
    const chip = await later(() => toolbarOf(element), "cuttle-chip");
    inside(chip, '[part="remove"]').click();
    await settle(element);
    expect(chip.hidden).toBe(false);
    expect(chipsOf(element)).toHaveLength(2);
  });
  it("show by themselves when a hidden column has a filter", async () => {
    const element = await colors({ state: { filters } });
    expect(toolbarOf(element).hidden).toBe(true);
    element.state = { filters, visible: { age: false } };
    await later(() => toolbarOf(element), "cuttle-chip");
    expect(chipsOf(element)).toHaveLength(2);
    element.filterChips = "never";
    await settle(element);
    expect(toolbarOf(element).hidden).toBe(true);
  });
});

const openColumns = async (element: CuttleDataGrid): Promise<HTMLElement> => {
  const menu = await later(() => toolbarOf(element), "cuttle-grid-columns");
  inside(menu, "cuttle-button").click();
  await settle(menu);
  return menu;
};

const pinOf = (menu: Element, title: string): HTMLElement =>
  inside(menu, `[part="pin"][aria-label^="Pin ${title}:"]`);

const moveOf = (menu: Element, title: string, way: "up" | "down"): HTMLElement =>
  inside(menu, `[part="${way}"][aria-label="Move ${way}: ${title}"]`);

/** The name of the button in the menu that has the focus. */
const focusedIn = (menu: Element): string | null | undefined =>
  menu.shadowRoot?.activeElement?.getAttribute("aria-label");

const boxes = (menu: Element): Record<string, boolean> =>
  Object.fromEntries(
    (all(menu, "cuttle-checkbox") as (HTMLElement & { checked: boolean })[]).map((box) => [
      box.textContent.trim(),
      box.checked,
    ]),
  );

describe("the room in the toolbar", () => {
  it("is between what is in it, and the page can change that", async () => {
    const element = await grid(
      { rows: PEOPLE, toolbar: ["count", "columns"] },
      `<cuttle-data-grid style="width: 700px; height: 300px"><button slot="toolbar-end">Add</button></cuttle-data-grid>`,
    );
    const bar = toolbarOf(element);
    await later(() => bar, "cuttle-grid-columns");
    const around = bar.getBoundingClientRect();
    const [count, add] = [inside(bar, '[part="count"]'), element.querySelector("button")!];
    expect(count.getBoundingClientRect().left - around.left).toBeLessThan(20);
    expect(around.right - add.getBoundingClientRect().right).toBeLessThan(20);
    const style = document.createElement("style");
    style.textContent = "cuttle-data-grid::part(toolbar-content) { justify-content: flex-start; }";
    document.body.append(style);
    expect(around.right - add.getBoundingClientRect().right).toBeGreaterThan(200);
  });
  it("has nothing for a slot that is empty", async () => {
    const element = await grid({ rows: PEOPLE, toolbar: ["count", "columns"] });
    element.style.width = "700px";
    const menu = await later(() => toolbarOf(element), "cuttle-grid-columns");
    const around = toolbarOf(element).getBoundingClientRect();
    expect(around.right - menu.getBoundingClientRect().right).toBeLessThan(20);
  });
});

describe("the menu with the columns", () => {
  it.each(["cuttle-grid-columns", "cuttle-grid-export"])("has an icon in %s", async (tag) => {
    const element = await grid({ rows: PEOPLE, toolbar: ["columns", "export"] });
    const menu = await later(() => toolbarOf(element), tag);
    const icon = inside(menu, "svg");
    expect(icon.getBoundingClientRect().width).toBeGreaterThan(10);
    expect(getComputedStyle(icon).stroke).not.toBe("none");
  });
  it("shows and hides, and leaves the settings of the app alone", async () => {
    const uiSchema = { team: { hide: true } };
    const element = await colors({ toolbar: ["columns"], uiSchema });
    const told: unknown[] = [];
    element.addEventListener("cuttle-state", (event) =>
      told.push((event as CustomEvent<unknown>).detail),
    );
    const menu = await openColumns(element);
    expect(boxes(menu)).toMatchObject({ "All columns": false, Name: true, Team: false });
    clickText(menu, "cuttle-checkbox", "Team");
    clickText(menu, "cuttle-checkbox", "Name");
    await settle(element);
    expect(titles(element)).not.toContain("Name");
    expect(titles(element)).toContain("Team");
    expect(told).toEqual([
      { state: { visible: { team: true } } },
      { state: { visible: { team: true, name: false } } },
    ]);
    expect(uiSchema).toEqual({ team: { hide: true } });
    clickText(menu, "cuttle-button", "Back to default");
    await settle(element);
    expect(element.state).toEqual({});
  });
  it("turns all on or off, and keeps one", async () => {
    const element = await grid({ rows: PEOPLE, toolbar: ["columns"] });
    const menu = await openColumns(element);
    clickText(menu, "cuttle-checkbox", "All columns");
    await settle(element);
    expect(titles(element)).toEqual(["Id"]);
    const last = all(menu, "cuttle-checkbox")[1] as HTMLElement & { disabled: boolean };
    expect(last.disabled).toBe(true);
    clickText(menu, "cuttle-checkbox", "All columns");
    await settle(element);
    expect(element.state).toEqual({});
  });
  it("has a field to search in, also with few columns", async () => {
    const element = await grid({ rows: PEOPLE, toolbar: ["columns"] });
    expect(inside(await openColumns(element), "cuttle-text-field")).not.toBeNull();
  });
  it("can be searched when there are many", async () => {
    const row = Object.fromEntries(Array.from({ length: 12 }, (_, at) => [`key${at}`, at]));
    const element = await grid({ rows: [row], toolbar: ["columns"] });
    const menu = await openColumns(element);
    const search = inside<HTMLInputElement>(menu, "cuttle-text-field");
    search.value = "KEY1";
    search.dispatchEvent(new Event("input", { bubbles: true }));
    await settle(menu);
    expect(Object.keys(boxes(menu))).toEqual(["All columns", "Key1", "Key10", "Key11"]);
    clickText(menu, "cuttle-checkbox", "All columns");
    expect(element.state).toEqual({ visible: { key1: false, key10: false, key11: false } });
  });
  it("pins a column at the start, at the end and not at all, and tells the page", async () => {
    const element = await colors({ toolbar: ["columns"] });
    const told = listenToWidths(element);
    const menu = await openColumns(element);
    const said = [pinOf(menu, "Team").getAttribute("aria-label")];
    const order = [titles(element).indexOf("Team")];
    for (const _ of [1, 2, 3]) {
      await userEvent.click(pinOf(menu, "Team"));
      await settle(element);
      await settle(menu);
      said.push(pinOf(menu, "Team").getAttribute("aria-label"));
      order.push(titles(element).indexOf("Team"));
    }
    expect(said).toEqual([
      "Pin Team: off",
      "Pin Team: at the start",
      "Pin Team: at the end",
      "Pin Team: off",
    ]);
    expect(order).toEqual([2, 0, 5, 2]);
    expect(told).toEqual([
      { state: { pinned: { team: "start" } } },
      { state: { pinned: { team: "end" } } },
      { state: {} },
    ]);
    expect(texts(menu, '[role="status"]')).toEqual(["Pin Team: off"]);
  });
  it("keeps a column in view that the reader has pinned, and undoes it with the rest", async () => {
    const row = Object.fromEntries(["a", "b", "c", "d", "e", "f"].map((key) => [key, key]));
    const element = await grid(
      { rows: [row], toolbar: ["columns"], state: { pinned: { d: "start" } } },
      NARROW,
    );
    scroller(element).scrollLeft = 100;
    await settle(element);
    expect(titles(element)[0]).toBe("D");
    expect(sides(element, 0)[0]).toBe(0);
    clickText(await openColumns(element), "cuttle-button", "Back to default");
    await settle(element);
    expect(titles(element)[0]).toBe("A");
    expect(element.state).toEqual({});
  });
  it("has no button to pin where the app says so, and none that works while it is hidden", async () => {
    const element = await colors({
      toolbar: ["columns"],
      uiSchema: { id: { pinned: "start", pinnable: false }, team: { hide: true } },
    });
    const menu = await openColumns(element);
    expect(all(menu, '[part="pin"]').map((one) => one.getAttribute("aria-label"))).toEqual([
      "Pin Name: off",
      "Pin Team: off",
      "Pin Age: off",
      "Pin Seen: off",
      "Pin On: off",
    ]);
    expect(pinOf(menu, "Team")).toHaveProperty("disabled", true);
    expect(pinOf(menu, "Name")).toHaveProperty("disabled", false);
  });
  it("has the columns in the order of the grid, with a line between those that stay in view and the others", async () => {
    const element = await colors({
      toolbar: ["columns"],
      uiSchema: { seen: { pinned: "start" }, id: { pinned: "end" } },
    });
    const menu = await openColumns(element);
    const listed = (): string[] => Object.keys(boxes(menu)).slice(1);
    expect(listed()).toEqual(["Seen", "Name", "Team", "Age", "On", "Id"]);
    expect(listed()).toEqual(titles(element));
    expect(all(menu, '[part="line"]')).toHaveLength(2);
    pinOf(menu, "Team").click();
    await settle(element);
    await settle(menu);
    expect(listed()).toEqual(titles(element));
    await vi.waitFor(() => expect(focusedIn(menu)).toBe("Pin Team: at the start"));
  });
  it("moves a column up and down, keeps the focus on it, and tells the page", async () => {
    const element = await colors({ toolbar: ["columns"] });
    const told = listenToWidths(element);
    const menu = await openColumns(element);
    const move = async (way: "up" | "down"): Promise<void> => {
      moveOf(menu, "Team", way).click();
      await settle(element);
      await settle(menu);
    };
    await move("up");
    expect(titles(element)).toEqual(["Id", "Team", "Name", "Age", "Seen (UTC)", "On"]);
    expect(told).toEqual([{ state: { columnOrder: ["id", "team", "name", "age", "seen", "on"] } }]);
    await vi.waitFor(() => expect(texts(menu, '[role="status"]')).toEqual(["Team: 2 of 6"]));
    await vi.waitFor(() => expect(focusedIn(menu)).toBe("Move up: Team"));
    await move("up");
    expect(titles(element)[0]).toBe("Team");
    // At the top there is only one way left.
    expect(moveOf(menu, "Team", "up")).toHaveProperty("disabled", true);
    await vi.waitFor(() => expect(focusedIn(menu)).toBe("Move down: Team"));
    await move("down");
    expect(titles(element).slice(0, 2)).toEqual(["Id", "Team"]);
    clickText(menu, "cuttle-button", "Back to default");
    await settle(element);
    expect(titles(element)).toEqual(["Id", "Name", "Team", "Age", "Seen (UTC)", "On"]);
    expect(element.state).toEqual({});
  });
  it("does not move a column while the reader searches, because the others do not show", async () => {
    const element = await colors({ toolbar: ["columns"] });
    const menu = await openColumns(element);
    const search = inside<HTMLInputElement>(menu, "cuttle-text-field");
    search.value = "team";
    search.dispatchEvent(new Event("input", { bubbles: true }));
    await settle(menu);
    expect(moveOf(menu, "Team", "up")).toHaveProperty("disabled", true);
    expect(moveOf(menu, "Team", "down")).toHaveProperty("disabled", true);
  });
  it.each([
    ["much", 900],
    ["little", 400],
  ])("has one scrollbar with %s room, and the field to search in stays", async (_, height) => {
    await browserPage.viewport(500, height);
    onTestFinished(() => browserPage.viewport(414, 896));
    const row = Object.fromEntries(Array.from({ length: 30 }, (__, at) => [`key${at}`, at]));
    const element = await grid({ rows: [row], toolbar: ["columns"] });
    const menu = await openColumns(element);
    const popover = inside(menu, "cuttle-popover");
    const popup = inside(popover, '[part="popup"]');
    const search = inside(menu, '[part="search"]');
    const within = (one: Element): void => {
      const [box, around] = [one, popup].map((each) => each.getBoundingClientRect());
      expect(box?.top).toBeGreaterThanOrEqual(around?.top ?? 0);
      expect(box?.bottom).toBeLessThanOrEqual(around?.bottom ?? 0);
    };
    await vi.waitFor(() => within(search));
    const scrollers = [popup, inside(popover, '[part="content"]'), ...all(menu, "div")].filter(
      (one) =>
        /auto|scroll/.test(getComputedStyle(one).overflowY) && one.scrollHeight > one.clientHeight,
    );
    expect(scrollers).toHaveLength(1);
    const { top } = search.getBoundingClientRect();
    scrollers[0]?.scrollTo(0, 10_000);
    expect(search.getBoundingClientRect().top).toBe(top);
    // The rest scrolls, also the button at the end.
    within(inside(menu, '[part="reset"]'));
    expect(inside(menu, '[part="all"]').getBoundingClientRect().bottom).toBeLessThan(top);
  });
  it("says that a hidden column still filters", async () => {
    const state = { visible: { team: false }, filters: { team: { $in: ["a"] } } } as const;
    const element = await colors({ toolbar: ["columns"], state });
    const menu = await openColumns(element);
    expect(inside(menu, '[part="still"]').textContent).toContain(
      "still filtering: Is one of Design",
    );
    inside(menu, '[part="still"] cuttle-button').click();
    expect(element.state).toEqual({ visible: { team: false } });
  });
});

/** Everything that the grid tells about it, by the name of the event. */
const listenToOrder = (element: CuttleDataGrid): [string, unknown][] => {
  const told: [string, unknown][] = [];
  for (const type of ["cuttle-reorder", "cuttle-state"])
    element.addEventListener(type, (event) =>
      told.push([type, (event as CustomEvent<unknown>).detail]),
    );
  return told;
};
const moveColumn = async (
  element: CuttleDataGrid,
  menu: Element,
  ...[title, way]: ["Team" | "Id" | "Name", "up" | "down"]
): Promise<void> => {
  moveOf(menu, title, way).click();
  await settle(element);
  await settle(menu);
};

describe("the order of the columns, between the reader and the page", () => {
  const USUAL = ["id", "name", "team", "age", "seen", "on"];
  it("is told with all columns, after the grid has it", async () => {
    const element = await colors({ toolbar: ["columns"] });
    const told = listenToOrder(element);
    const menu = await openColumns(element);
    await moveColumn(element, menu, "Team", "up");
    const columnOrder = ["id", "team", "name", "age", "seen", "on"];
    expect(told).toEqual([
      ["cuttle-reorder", { columnOrder }],
      ["cuttle-state", { state: { columnOrder } }],
    ]);
    expectTypeOf<GridReorderDetail>().toEqualTypeOf<{ readonly columnOrder: readonly string[] }>();
  });
  it("is the one of the page when that sets it later, and the reader goes on from there", async () => {
    const element = await colors({ toolbar: ["columns"], columnOrder: USUAL });
    const menu = await openColumns(element);
    await moveColumn(element, menu, "Team", "up");
    const told = listenToOrder(element);
    element.columnOrder = ["seen", "id"];
    expect(element.state).toEqual({});
    await settle(element);
    await settle(menu);
    expect(titles(element)).toEqual(["Seen (UTC)", "Id", "Name", "Team", "Age", "On"]);
    expect(told).toEqual([]);
    await moveColumn(element, menu, "Id", "up");
    expect(titles(element).slice(0, 3)).toEqual(["Id", "Seen (UTC)", "Name"]);
  });
  it("can be undone by the page at once, also with the same list as before", async () => {
    const element = await colors({ toolbar: ["columns"], columnOrder: USUAL });
    element.addEventListener("cuttle-reorder", () => {
      element.columnOrder = USUAL;
    });
    const told = listenToOrder(element);
    const before = titles(element);
    const menu = await openColumns(element);
    await moveColumn(element, menu, "Team", "up");
    expect(titles(element)).toEqual(before);
    // What there is to save is what the page has made of it.
    expect(told.at(-1)).toEqual(["cuttle-state", { state: {} }]);
    await vi.waitFor(() => expect(texts(menu, '[role="status"]')).toEqual(["Team: 3 of 6"]));
  });
  it("leaves the rest of what the reader has changed alone", async () => {
    const state = { widths: { id: 90 }, columnOrder: ["team"] };
    const element = await colors({ state, columnOrder: USUAL });
    expect(titles(element)[0]).toBe("Team");
    element.columnOrder = ["age"];
    await settle(element);
    expect(titles(element)[0]).toBe("Age");
    expect(element.state).toEqual({ widths: { id: 90 } });
    element.state = state;
    await settle(element);
    expect(titles(element)[0]).toBe("Team");
  });
  it("is also told when the reader goes back to default, but not when only something else changes", async () => {
    const element = await colors({ toolbar: ["columns"], columnOrder: ["name"] });
    const menu = await openColumns(element);
    const told = listenToOrder(element);
    pinOf(menu, "Team").click();
    await settle(element);
    await settle(menu);
    clickText(menu, "cuttle-button", "Back to default");
    await settle(element);
    await settle(menu);
    expect(told.map(([type]) => type)).toEqual(["cuttle-state", "cuttle-state"]);
    await moveColumn(element, menu, "Id", "up");
    told.length = 0;
    clickText(menu, "cuttle-button", "Back to default");
    expect(told).toEqual([
      ["cuttle-reorder", { columnOrder: ["name", "id", "team", "age", "seen", "on"] }],
      ["cuttle-state", { state: {} }],
    ]);
  });
});

const openExport = async (element: CuttleDataGrid): Promise<HTMLElement> => {
  const menu = await later(() => toolbarOf(element), "cuttle-grid-export");
  inside(menu, "cuttle-button").click();
  await settle(menu);
  return menu;
};

describe("the export of the toolbar", () => {
  it("asks four things, tells the page, and makes a file", async () => {
    const element = await colors({ toolbar: ["export"], state: { filters: { id: { $lt: 3 } } } });
    const told: GridExportDetail[] = [];
    element.addEventListener("cuttle-export", (event) =>
      told.push((event as CustomEvent<GridExportDetail>).detail),
    );
    const files: [string, Promise<string>][] = [];
    const blobs = vi.spyOn(URL, "createObjectURL");
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function click(
      this: HTMLAnchorElement,
    ) {
      files.push([this.download, new Response(blobs.mock.lastCall?.[0] as Blob).text()]);
    });
    const menu = await openExport(element);
    expect(texts(menu, "cuttle-radio")).toEqual(
      expect.arrayContaining(["CSV with headers", "Shown (2)", "All (3)", "As shown"]),
    );
    expect(texts(menu, "cuttle-radio").some((text) => text.startsWith("Chosen"))).toBe(false);
    clickText(menu, "cuttle-radio", "JSON");
    await settle(menu);
    clickText(menu, '[part="save"]', "Export");
    await settle(menu);
    const detail = {
      format: "json",
      headers: true,
      rows: "shown",
      columns: "shown",
      values: "raw",
    };
    expect(told).toEqual([detail]);
    expect(files[0]?.[0]).toBe("data.json");
    expect(JSON.parse((await files[0]?.[1]) ?? "")).toEqual([COLORS[0], COLORS[1]]);
  });
  it("can be done by the page", async () => {
    const element = await colors({ toolbar: ["export"], choose: "several", values: [1] });
    element.addEventListener("cuttle-export", (event) => event.preventDefault());
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click");
    const menu = await openExport(element);
    expect(texts(menu, "cuttle-radio")).toContain("Chosen (1)");
    clickText(menu, '[part="save"]', "Export");
    expect(click).not.toHaveBeenCalled();
  });
});

const barOf = (element: CuttleDataGrid): Promise<HTMLElement> =>
  later(() => element, "cuttle-grid-pages");

const firstId = (element: Element): string | undefined => texts(element, '[role="gridcell"]')[0];

const goTo = async (element: CuttleDataGrid, page: number): Promise<void> => {
  const pagination = inside<HTMLElement & { page: number }>(
    await barOf(element),
    "cuttle-pagination",
  );
  pagination.page = page;
  pagination.dispatchEvent(new Event("change", { bubbles: true }));
  await settle(element);
};

describe("pages", () => {
  const rows = many(60);

  it("show some rows at once, and the count is about all", async () => {
    const element = await grid({ rows, pageSizes: [25, 50] });
    const told: unknown[] = [];
    element.addEventListener("cuttle-page", (event) =>
      told.push((event as CustomEvent<unknown>).detail),
    );
    expect(scroller(element).getAttribute("aria-rowcount")).toBe("61");
    expect(texts(await barOf(element), '[part="range"]')).toEqual(["1–25 of 60"]);
    await goTo(element, 3);
    expect(element.page).toBe(3);
    expect(told).toEqual([{ page: 3, pageSize: 25 }]);
    expect(firstId(element)).toBe("50");
    expect(inside(element, ".body").offsetHeight).toBe(
      10 * (all(element, '[part~="row"]')[0]?.offsetHeight ?? 0),
    );
    expect(all(element, '[part~="row"]')[0]?.ariaRowIndex).toBe("52");
    expect(texts(await barOf(element), '[part="range"]')).toEqual(["51–60 of 60"]);
    expect(element.view).toHaveLength(60);
    expect(element.state).toEqual({});
  });
  it("are spread over the whole width, and in the middle when there is no room", async () => {
    const element = await grid({ rows, pageSizes: [25, 50] });
    element.style.width = "760px";
    const bar = await barOf(element);
    await settle(element);
    const edges = (selector: string): DOMRect => inside(bar, selector).getBoundingClientRect();
    const around = inside(element, '[part="pages"]').getBoundingClientRect();
    expect(edges(".size").left - around.left).toBeLessThan(20);
    expect(around.right - edges("cuttle-pagination").right).toBeLessThan(20);
    element.style.width = "300px";
    await settle(element);
    const { left, right } = inside(element, '[part="pages"]').getBoundingClientRect();
    // What is on one line is in the middle together.
    const lines = new Map<number, DOMRect[]>();
    for (const one of [".size", '[part="range"]', "cuttle-pagination"].map(edges)) {
      const middle = Math.round((one.top + one.bottom) / 2 / 8);
      lines.set(middle, [...(lines.get(middle) ?? []), one]);
    }
    expect(lines.size).toBeGreaterThan(1);
    for (const line of lines.values()) {
      const from = Math.min(...line.map((one) => one.left));
      const to = Math.max(...line.map((one) => one.right));
      expect(Math.abs((from + to) / 2 - (left + right) / 2)).toBeLessThan(3);
    }
  });
  it("are on one line when there is room", async () => {
    const element = await grid({ rows, pageSizes: [25, 50] });
    element.style.width = "760px";
    const bar = await barOf(element);
    await settle(element);
    const middle = (selector: string): number => {
      const { top, height } = inside(bar, selector).getBoundingClientRect();
      return top + height / 2;
    };
    expect(Math.abs(middle('[part="range"]') - middle("cuttle-pagination"))).toBeLessThan(2);
    expect(Math.abs(middle('[part="range"]') - middle("cuttle-select"))).toBeLessThan(2);
  });
  it("start again after another filter or order, but not when the page sets it", async () => {
    const element = await grid({ rows, pageSizes: [25], page: 2, state: { sort: { id: -1 } } });
    expect(element.page).toBe(2);
    expect(firstId(element)).toBe("34");
    element.state = { sort: { id: 1 } };
    await settle(element);
    expect(element.page).toBe(1);
    element.page = 9;
    await settle(element);
    expect(element.page).toBe(3);
  });
  it("change their size, and keep the first row in view", async () => {
    const element = await grid({ rows, pageSizes: [10, 20], page: 4 });
    const select = inside<HTMLElement & { value: string }>(await barOf(element), "cuttle-select");
    select.value = "20";
    select.dispatchEvent(new Event("change", { bubbles: true }));
    await settle(element);
    expect(element.state).toEqual({ pageSize: 20 });
    expect(element.page).toBe(2);
    expect(firstId(element)).toBe("20");
    element.state = { pageSize: 7 };
    await settle(element);
    expect(texts(await barOf(element), '[part="range"]')).toEqual(["11–20 of 60"]);
  });
  it("work with the keyboard and with choosing", async () => {
    const element = await grid({ rows, pageSizes: [25], page: 2, choose: "several" });
    element.focus();
    await userEvent.keyboard("{ArrowDown} ");
    expect(element.values).toEqual([25]);
    await userEvent.keyboard("{ArrowDown}{ArrowDown}{Shift>} {/Shift}");
    expect(element.values).toEqual([25, 26, 27]);
    await userEvent.keyboard("{Control>}{End}{/Control}");
    expect(place(element)).toBe("51 4");
    await userEvent.keyboard("{Control>}a{/Control}");
    expect(element.values).toHaveLength(60);
  });
});

/** The column whose edge is there, so far beside the line. */
const edgeAt = (element: Element, index: number, beside: number): string | null | undefined => {
  const { right, top, height } = headerAt(element, index).getBoundingClientRect();
  const found = element.shadowRoot?.elementFromPoint(right + beside, top + height / 2);
  return found?.matches('[part="resizer"]')
    ? found.parentElement?.getAttribute("aria-colindex")
    : null;
};

describe("the edge of a column", () => {
  it("can be taken on both sides of its line, also beside a column that stays", async () => {
    const element = await grid({
      rows: PEOPLE,
      uiSchema: { id: { pinned: "start" }, home: { hide: true } },
    });
    for (const beside of [-6, -2, 2, 6]) {
      expect(edgeAt(element, 0, beside)).toBe("1");
      expect(edgeAt(element, 1, beside)).toBe("2");
    }
    expect(edgeAt(element, 1, 12)).toBeNull();
  });
  it("does not make the last column wider than the grid", async () => {
    const element = await grid({ rows: PEOPLE });
    expect(scroller(element).scrollWidth).toBe(scroller(element).clientWidth);
    expect(edgeAt(element, 2, -4)).toBe("3");
  });
});

describe("the width of a column", () => {
  const rows = PEOPLE;
  const uiSchema: UiSchema = { name: { width: 200 } };

  it("follows the pointer, and is told when it is let go", async () => {
    const element = await grid({ rows, uiSchema }, NARROW);
    const told = listenToWidths(element);
    pointer("pointerdown", edgeOf(element, 1), 300);
    pointer("pointermove", document, 350);
    expect(widthOf(element, 1)).toBe(250);
    const cells = all(element, '[role="gridcell"]');
    expect(cells[1]?.getBoundingClientRect().width).toBe(250);
    expect(told).toEqual([]);
    pointer("pointerup", document, 350);
    expect(told).toEqual([{ key: "name", width: 250 }, { state: { widths: { name: 250 } } }]);
    pointer("pointermove", document, 390);
    await settle(element);
    expect(widthOf(element, 1)).toBe(250);
    expect(uiSchema).toEqual({ name: { width: 200 } });
  });
  it("can be changed without dragging: press, move, and press again", async () => {
    const element = await grid({ rows, uiSchema }, NARROW);
    pointer("pointerdown", edgeOf(element, 1), 300);
    pointer("pointerup", document, 300);
    pointer("pointerdown", document.body, 260);
    pointer("pointerup", document.body, 260);
    expect(element.state).toEqual({ widths: { name: 160 } });
  });
  it("goes back with Escape, or when the page stops it", async () => {
    const element = await grid({ rows, uiSchema }, NARROW);
    pointer("pointerdown", edgeOf(element, 1), 300);
    pointer("pointermove", document, 350);
    await userEvent.keyboard("{Escape}");
    expect(widthOf(element, 1)).toBe(200);
    pointer("pointerup", document, 350);
    element.addEventListener("cuttle-resize", (event) => event.preventDefault());
    pointer("pointerdown", edgeOf(element, 1), 300);
    pointer("pointermove", document, 350);
    pointer("pointerup", document, 350);
    expect(widthOf(element, 1)).toBe(200);
    expect(element.state).toEqual({});
  });
  it("does not sort when the edge is dragged with a real mouse", async () => {
    const element = await grid({ rows, uiSchema }, NARROW);
    await userEvent.dragAndDrop(edgeOf(element, 1), headerAt(element, 1), {
      targetPosition: { x: 100, y: 10 },
    });
    await settle(element);
    expect(element.state.sort).toBeUndefined();
    expect(element.state.widths?.["name"]).toBeLessThan(150);
  });
  it("changes with the keyboard, and has a least width", async () => {
    const element = await grid({ rows, uiSchema }, NARROW);
    element.focus();
    await userEvent.keyboard("{ArrowRight}{Alt>}{ArrowRight}{ArrowRight}{ArrowLeft}{/Alt}");
    expect(element.state).toEqual({ widths: { name: 210 } });
    await settle(element);
    expect(inside(element, ".status").textContent.trim()).toBe("Name: 210 px");
    pointer("pointerdown", edgeOf(element, 1), 300);
    pointer("pointermove", document, -500);
    pointer("pointerup", document, -500);
    expect(element.state).toEqual({ widths: { name: 50 } });
  });
  it("turns around from right to left", async () => {
    const element = await grid(
      { rows, uiSchema },
      `<div dir="rtl"><cuttle-data-grid style="width: 600px"></cuttle-data-grid></div>`,
    );
    pointer("pointerdown", edgeOf(element, 1), 300);
    pointer("pointermove", document, 250);
    pointer("pointerup", document, 250);
    expect(element.state).toEqual({ widths: { name: 250 } });
  });
  it("comes from the state of the app", async () => {
    const element = await grid(
      { rows, uiSchema, state: { widths: { name: 140, gone: 5 } } },
      NARROW,
    );
    expect(widthOf(element, 1)).toBe(140);
  });
});

describe("what the reader sees of the columns", () => {
  it("follows the order and the choice in the state", async () => {
    const element = await grid({
      rows: PEOPLE,
      columnOrder: ["name"],
      state: { visible: { id: false }, columnOrder: ["age"] },
    });
    expect(titles(element)).toEqual(["Age", "Name"]);
    element.state = {};
    await settle(element);
    expect(titles(element)).toEqual(["Name", "Id", "Age"]);
  });
  it("keeps the focus in its column", async () => {
    const element = await grid({ rows: PEOPLE });
    await start(element);
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    expect(place(element)).toBe("2 3");
    element.state = { visible: { id: false } };
    await settle(element);
    expect(place(element)).toBe("2 2");
    expect(element.shadowRoot?.activeElement?.textContent.trim()).toBe("36");
  });
});

/** Where each header starts, and where each cell of the first row does. */
const starts = (element: Element): readonly (readonly number[])[] =>
  ['[part="header-row"]', '[part~="row"]'].map((row) =>
    Array.from(inside(element, row).children, (one) =>
      Math.round(one.getBoundingClientRect().left - scroller(element).getBoundingClientRect().left),
    ),
  );

describe("columns that stay in view", () => {
  const PINNED = { d: { pinned: "start" }, a: { pinned: "end" } } as const;

  it("are at their edge, also while the others scroll", async () => {
    const uiSchema = fixed({ d: { ...PINNED.d, width: 120 }, a: { ...PINNED.a, width: 120 } });
    const element = await grid({ rows: wideRows, uiSchema }, NARROW);
    expect(titles(element)).toEqual(["D", "B", "C", "E", "A"]);
    for (const left of [0, 150, 1000]) {
      scroller(element).scrollLeft = left;
      await frame();
      expect([sides(element, 0)[0], sides(element, 4)[1]]).toEqual([0, 0]);
      const cells = all(element, '[part~="row"]')[0]?.children;
      const cell = cells?.[0]?.getBoundingClientRect().left;
      expect(cell).toBe(headerAt(element, 0).getBoundingClientRect().left);
    }
  });
  it("lie beside each other, after the checkboxes, also without a width", async () => {
    const uiSchema = fixed({ d: PINNED.d, b: PINNED.d });
    const { width: _, ...automatic } = uiSchema["d"] ?? {};
    const element = await grid(
      { rows: wideRows, choose: "several", uiSchema: { ...uiSchema, d: automatic } },
      `<cuttle-data-grid style="width: 800px"></cuttle-data-grid>`,
    );
    scroller(element).scrollLeft = 1000;
    await frame();
    expect(sides(element, 0)[0]).toBe(0);
    expect(sides(element, 1)[0]).toBe(48);
    expect(sides(element, 2)[0]).toBe(48 + Math.round(widthOf(element, 1)));
  });
  it("do not cover the cell with the focus", async () => {
    const uiSchema = fixed({ d: { ...PINNED.d, width: 120 }, a: { ...PINNED.a, width: 120 } });
    for (const direction of ["ltr", "rtl"]) {
      const element = await grid(
        { rows: wideRows, uiSchema },
        `<div dir="${direction}"><cuttle-data-grid style="width: 600px"></cuttle-data-grid></div>`,
      );
      await start(element);
      const [to, back] =
        direction === "ltr" ? ["ArrowRight", "ArrowLeft"] : ["ArrowLeft", "ArrowRight"];
      for (const key of [to, to, to, back, back, to]) {
        await userEvent.keyboard(`{${key}}`);
        const cell = element.shadowRoot?.activeElement?.getBoundingClientRect();
        const around = scroller(element).getBoundingClientRect();
        expect(cell?.left).toBeGreaterThanOrEqual(around.left + 119);
        expect(cell?.right).toBeLessThanOrEqual(around.left + scroller(element).offsetWidth - 119);
      }
    }
  });
  /** As wide as an example in the playground. */
  const SMALL = `<cuttle-data-grid lang="en" style="width: 345px; height: 300px"></cuttle-data-grid>`;
  it("leave no gap when there is no room for them to stay", async () => {
    const uiSchema = fixed({ d: { ...PINNED.d, width: 130 }, a: { ...PINNED.a, width: 90 } });
    const element = await grid({ rows: wideRows, uiSchema, choose: "several" }, SMALL);
    const lefts = starts(element);
    const widths = Array.from(inside(element, '[part="header-row"]').children, (one) =>
      Math.round(one.getBoundingClientRect().width),
    );
    const [first = 0, second = 0, third = 0] = widths;
    for (const row of lefts) expect(row.slice(0, 3)).toEqual([0, first, first + second]);
    expect(third).toBeGreaterThan(0);
    // There is room for the first two, and not for the last one too.
    scroller(element).scrollLeft = 100;
    await frame();
    for (const row of starts(element)) expect(row.slice(0, 2)).toEqual([0, first]);
  });
  it("always leave room for the others", async () => {
    const uiSchema = fixed({ d: { ...PINNED.d, width: 130 }, b: { ...PINNED.d, width: 130 } });
    const element = await grid({ rows: wideRows, uiSchema }, SMALL);
    scroller(element).scrollLeft = 1000;
    await frame();
    const lefts = starts(element);
    expect(lefts[0]?.filter((left) => left >= 0 && left < 130)).toHaveLength(1);
    expect(lefts[0]).toEqual(lefts[1]);
  });
  it.each([
    ["start", 0],
    ["end", 4],
  ] as const)(
    "stay at the %s when the reader pins them, before those of the app",
    async (side, at) => {
      const uiSchema = fixed({ d: { ...PINNED.d, width: 130 }, a: { ...PINNED.a, width: 90 } });
      const element = await grid({ rows: wideRows, uiSchema, toolbar: ["columns"] }, SMALL);
      const menu = await openColumns(element);
      await userEvent.click(pinOf(menu, "C"));
      if (side === "end") {
        await settle(menu);
        await userEvent.click(pinOf(menu, "C"));
      }
      await userEvent.keyboard("{Escape}");
      await settle(element);
      // The columns slide to their new places.
      await animationsEnded(scroller(element));
      const now = titles(element).indexOf("C");
      expect(Math.abs(now - at)).toBeLessThan(2);
      const row = inside(element, '[part~="row"]');
      for (const left of [0, 150, 1000]) {
        scroller(element).scrollLeft = left;
        await frame();
        const { left: from, right: to } = headerAt(element, now).getBoundingClientRect();
        const around = scroller(element).getBoundingClientRect();
        expect(from).toBeGreaterThanOrEqual(around.left - 1);
        expect(to).toBeLessThanOrEqual(around.left + scroller(element).clientWidth + 1);
        expect(row.children[now]?.getBoundingClientRect().left).toBeCloseTo(from, 0);
      }
    },
  );
  it.each(THEMES.map((theme) => [theme.name, theme] as const))(
    "keep their headers above the rows, however the reader scrolls, in %s",
    async (_, theme) => {
      setStyleTheme(theme);
      const rows = Array.from({ length: 60 }, (__, at) => ({ ...wideRows[0], id: at }));
      const uiSchema = fixed({ d: { ...PINNED.d, width: 90 }, a: { ...PINNED.a, width: 90 } });
      const element = await grid({ rows, uiSchema, choose: "several" }, NARROW);
      for (const [left, top] of [
        [0, 0],
        [0, 430],
        [150, 430],
        [1000, 1010],
      ] as const) {
        scroller(element).scrollTo(left, top);
        await settle(element);
        const head = inside(element, '[part="header-row"]').getBoundingClientRect();
        const around = scroller(element).getBoundingClientRect();
        // Over the whole width: what is on top there is always in a header.
        for (let x = around.left + 6; x < around.left + scroller(element).clientWidth; x += 20)
          for (const y of [head.top + 3, head.top + head.height / 2, head.bottom - 4]) {
            const found = element.shadowRoot?.elementFromPoint(x, y);
            expect(
              found?.closest('[part="header-row"]'),
              `${left} ${top}: ${x} ${y}`,
            ).not.toBeNull();
          }
      }
    },
  );
  it("have one line, beside those that scroll", async () => {
    const uiSchema = fixed({ d: { ...PINNED.d, width: 60 }, b: { ...PINNED.d, width: 60 } });
    const element = await grid({ rows: wideRows, uiSchema, borders: "rows" }, NARROW);
    const lines = Array.from(
      inside(element, '[part~="row"]').children,
      (one) => getComputedStyle(one).borderInlineEndWidth,
    );
    expect(lines.slice(0, 3)).toEqual(["0px", "1px", "0px"]);
  });
  it.each(THEMES.map((theme) => [theme.name, theme] as const))(
    "hide what scrolls under them in %s",
    async (_, theme) => {
      setStyleTheme(theme);
      const uiSchema = fixed({ d: { ...PINNED.d, width: 120 } });
      const element = await grid(
        { rows: wideRows, uiSchema, striped: true, choose: "one", values: [1] },
        NARROW,
      );
      for (const row of all(element, '[part~="row"]').slice(0, 3)) {
        const color = getComputedStyle(row.children[0] as Element).backgroundColor;
        expect(color).not.toMatch(/^(?:transparent|rgba\(.*, 0(?:\.\d+)?\)|.*\/ 0(?:\.\d+)?\))$/);
      }
    },
  );
});

describe("every theme", () => {
  it.each(THEMES.map((theme) => [theme.name, theme] as const))(
    "has rows, headers and lines in %s",
    async (_, theme) => {
      setStyleTheme(theme);
      const element = await grid({ rows: PEOPLE });
      const [row] = all(element, '[part~="row"]');
      expect(row?.offsetHeight).toBeGreaterThanOrEqual(32);
      const [cell] = all(element, '[role="gridcell"]');
      if (!cell) throw new Error("There is no cell");
      expect(Number.parseFloat(getComputedStyle(cell).paddingInlineStart)).toBeGreaterThan(4);
      const { backgroundColor } = getComputedStyle(inside(element, '[part="header-row"]'));
      expect(backgroundColor).not.toMatch(/^(?:transparent|rgba\(.*, 0(?:\.\d+)?\))$/);
      element.size = "small";
      await settle(element);
      const small = row?.offsetHeight ?? 0;
      element.size = "large";
      await settle(element);
      expect(all(element, '[part~="row"]')[0]?.offsetHeight).toBeGreaterThan(small);
    },
  );
});
