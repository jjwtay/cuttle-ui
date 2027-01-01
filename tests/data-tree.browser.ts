/** The data tree: rows from data, that the app draws, with a form under those that have one. */
import { afterEach, beforeEach, describe, expect, expectTypeOf, it, vi } from "vitest";
import { userEvent } from "vitest/browser";

import "../src/color-picker.js";
import type {
  CuttleDataTree,
  CuttleDataTreeItem,
  DataTreeClickDetail,
  DataTreeData,
  DataTreeRow,
  DataTreeRowDetail,
  DataTreeToggleDetail,
} from "../src/data-tree.js";
import "../src/data-tree.js";
import { setStyleTheme } from "../src/theme.js";
import { material2 } from "../src/themes/material-2.js";
import "../src/tree.js";
import { inside, mount, rendered } from "./helpers.js";
import { THEMES } from "./themes.js";

/** What a component of the app gets. */
class Widget extends HTMLElement {
  #row: DataTreeRow | undefined;
  given = 0;
  get row(): DataTreeRow | undefined {
    return this.#row;
  }
  set row(row: DataTreeRow | undefined) {
    this.#row = row;
    this.given += 1;
    this.show(row);
  }
  show(row: DataTreeRow | undefined): void {
    this.textContent = `★ ${row?.name}`;
  }
}
customElements.define("my-pin", class extends Widget {});
customElements.define(
  "my-button-row",
  class extends Widget {
    override show(): void {
      if (!this.firstChild) this.innerHTML = "<button>Press</button> <i>text</i>";
    }
  },
);
customElements.define(
  "my-form",
  class extends Widget {
    override show(): void {
      if (this.firstChild) return;
      this.innerHTML = `<input aria-label="Width" /><cuttle-color-picker label="Color"></cuttle-color-picker>`;
      this.firstElementChild?.addEventListener("change", () =>
        this.dispatchEvent(new CustomEvent("my-edit", { bubbles: true })),
      );
    }
  },
);

/** Where an event says that a row is: the rows around it, its place, and the row. */
const where = ({ index, parents, row }: DataTreeRowDetail): string =>
  [...parents.map(({ id }) => id), `${index}:${row.id}`].join(" > ");

const DATA: DataTreeData = [
  {
    id: "places",
    name: "Places",
    kind: "folder",
    children: [
      { id: "harbor", name: "Harbor", kind: "pin" },
      {
        id: "old",
        name: "Old",
        kind: "folder",
        children: [{ id: "pier", name: "Pier", kind: "pin" }],
      },
    ],
  },
  { id: "circle", name: "Circle", kind: "area" },
  { id: "readme", name: "Notes" },
];

beforeEach(() => setStyleTheme(material2));
afterEach(() => {
  document.body.innerHTML = "";
});

const items = (): readonly CuttleDataTreeItem[] => [
  ...document.querySelectorAll<CuttleDataTreeItem>("cuttle-data-tree-item"),
];
const item = (id: string): CuttleDataTreeItem => {
  const found = items().find(({ value }) => value === id);
  if (!found) throw new Error(`There is no row ${id}`);
  return found;
};
const shown = (): string =>
  items()
    .map(({ value }) => value)
    .join(" ");
const settled = async (): Promise<void> => {
  for (let turn = 0; turn < 3; turn += 1)
    for (const element of document.body.querySelectorAll("*")) await rendered(element);
};
const tree = async (settings: Partial<CuttleDataTree> = {}): Promise<CuttleDataTree> => {
  const element = await mount<CuttleDataTree>(
    `<cuttle-data-tree label="Layers"></cuttle-data-tree>`,
  );
  Object.assign(element, { data: DATA, ...settings });
  await settled();
  return element;
};
const press = async (keys: string): Promise<void> => {
  await userEvent.keyboard(keys);
  await settled();
};
const clickOn = async (id: string, part = "row"): Promise<void> => {
  inside(item(id), `[part="${part}"]`).click();
  await settled();
};
/** The row with the focus, or what else has it. */
const focused = (): string | undefined => {
  const { activeElement } = document;
  const row = items().find((one) => one === activeElement);
  return row?.value ?? activeElement?.localName;
};
const told = (element: Element): ElementInternals =>
  (element as unknown as { internals: ElementInternals }).internals;
/** What the tree says, in order. */
const eventsOf = (element: Element): string[] => {
  const events: string[] = [];
  for (const type of ["input", "change"]) element.addEventListener(type, () => events.push(type));
  for (const type of ["cuttle-open", "cuttle-close", "cuttle-click"])
    element.addEventListener(type, (event) => {
      const { detail } = event as CustomEvent<DataTreeToggleDetail>;
      events.push(`${type} ${detail.row.id}`);
    });
  return events;
};
/** Whether the arrow of a row shows. */
const arrow = (id: string): string =>
  getComputedStyle(inside(item(id), '[part="arrow"]')).visibility;
/** What a theme decides. */
const look = (row: Element): unknown => {
  const { height, backgroundColor, color, borderRadius, paddingInlineStart, font } =
    getComputedStyle(inside(row, '[part="row"]'));
  return { height, backgroundColor, color, borderRadius, paddingInlineStart, font };
};
/** The rows that Tab goes to. */
const stops = (): string[] =>
  items()
    .filter(({ tabIndex }) => tabIndex === 0)
    .map(({ value }) => value);
/** What a screen reader gets. */
const tell = (id: string): unknown => {
  const { role, ariaLabel, ariaExpanded, ariaSelected, ariaPosInSet, ariaSetSize } = told(item(id));
  return [role, ariaLabel, ariaExpanded, ariaSelected, `${ariaPosInSet}/${ariaSetSize}`];
};
const formOf = (id: string): Widget => {
  const form = item(id).querySelector<Widget>(":scope > my-form");
  if (!form) throw new Error(`There is no form in ${id}`);
  return form;
};

describe("the rows of a data tree", () => {
  it("are in the order of the data, whatever that was before", async () => {
    const order = async (ids: string): Promise<string> => {
      element.data = [...ids].map((id) => ({ id, name: id }));
      await settled();
      return [...element.querySelectorAll<CuttleDataTreeItem>("cuttle-data-tree-item")]
        .map(({ value }) => value)
        .join("");
    };
    const element = await tree({ openRows: [] });
    // One that goes down, up, to an end, several at once, and with others gone or new.
    for (const ids of "abcde acbde adcbe dcbea adcbe ecadb bxdy ybd dby abcde eabcd abcde bcdea".split(
      " ",
    ))
      expect(await order(ids)).toBe(ids);
  });

  it("only move on the page when they have another place", async () => {
    const element = await tree({ openRows: [] });
    element.data = [..."abcde"].map((id) => ({ id, name: id }));
    await settled();
    const moved: string[] = [];
    const observer = new MutationObserver((records) => {
      for (const node of records.flatMap(({ addedNodes }) => [...addedNodes]))
        moved.push((node as CuttleDataTreeItem).value);
    });
    observer.observe(element, { childList: true });
    for (const ids of ["bcdea", "abcde", "acbde"]) {
      element.data = [...ids].map((id) => ({ id, name: id }));
      await settled();
    }
    observer.disconnect();
    expect(moved).toEqual(["a", "a", "b"]);
  });

  it("come from the data, and only those that show are in the page", async () => {
    await tree();
    expect(shown()).toBe("places circle readme");
    expect(item("readme").textContent).toBe("Notes");
    await clickOn("places", "arrow");
    expect(shown()).toBe("places harbor old circle readme");
    expect(item("harbor").parentElement).toBe(item("places"));
    expect(item("harbor").checkVisibility()).toBe(true);
  });

  it("open and close with the arrow, and the tree says so", async () => {
    const element = await tree();
    const events = eventsOf(element);
    const around = eventsOf(document.body);
    await clickOn("places", "arrow");
    await clickOn("old", "arrow");
    expect(element.openRows).toEqual(["places", "old"]);
    await clickOn("places", "arrow");
    expect(events).toEqual(["cuttle-open places", "cuttle-open old", "cuttle-close places"]);
    expect(around).toEqual([]);
    // What was open in it still is.
    expect(element.openRows).toEqual(["old"]);
    await clickOn("places", "arrow");
    expect(shown()).toBe("places harbor old pier circle readme");
  });

  it("open when the page says so, which is no news for it", async () => {
    const element = await tree();
    const events = eventsOf(element);
    element.openRows = ["places", "later"];
    await settled();
    expect(shown()).toBe("places harbor old circle readme");
    expect(events).toEqual([]);
  });

  it("only have an arrow when there is something in them", async () => {
    await tree({ data: [...DATA, { id: "empty", name: "Empty", children: [] }] });
    expect(["places", "readme", "empty"].map(arrow)).toEqual(["visible", "hidden", "hidden"]);
  });

  it("stay the same elements when the data changes", async () => {
    const element = await tree({ openRows: ["places"] });
    const before = item("harbor");
    const [places, circle, readme] = DATA;
    if (!places || !circle || !readme) throw new Error("There is no data");
    const harbor = { id: "harbor", name: "New Harbor" };
    element.data = [{ ...readme, children: [harbor] }, circle, { ...places, children: [] }];
    element.openRows = ["readme"];
    await settled();
    expect(shown()).toBe("readme harbor circle places");
    expect(item("harbor")).toBe(before);
    expect(before.textContent).toBe("New Harbor");
    element.data = [harbor, readme];
    await settled();
    // At the top, and no longer in the place for the rows of another one.
    expect(shown()).toBe("harbor readme");
    expect(item("harbor")).toBe(before);
    expect(before.slot).toBe("");
  });

  it("only leave their place when they have to", async () => {
    const element = await tree();
    const [places, circle, readme] = DATA;
    if (!places || !circle || !readme) throw new Error("There is no data");
    const moved: string[] = [];
    const watch = new MutationObserver((records) => {
      for (const { addedNodes } of records)
        for (const node of addedNodes) moved.push((node as CuttleDataTreeItem).value);
    });
    watch.observe(element, { childList: true });
    element.data = [circle, readme];
    await settled();
    element.data = [circle, places, readme];
    await settled();
    watch.disconnect();
    expect(moved).toEqual(["places"]);
  });

  it("are shown once when two have the same id, with a warning", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    await tree({ data: [...DATA, { id: "circle", name: "Again" }] });
    expect(shown()).toBe("places circle readme");
    expect(item("circle").textContent).toBe("Circle");
    expect(warn.mock.calls).toEqual([[expect.stringContaining('"circle"')]]);
    warn.mockRestore();
  });
});

describe("how a row of a data tree looks", () => {
  it("is up to a component of the app, which gets the data", async () => {
    const element = await tree({ rowWidgets: { pin: "my-pin" }, openRows: ["places"] });
    const widget = item("harbor").querySelector<Widget>("my-pin");
    expect(widget?.textContent).toBe("★ Harbor");
    expect(widget?.row).toBe((DATA[0]?.children ?? [])[0]);
    expect(item("places").firstChild?.textContent).toBe("Places");
    // It gets what is new, and nothing when it is the same.
    const [places, ...others] = DATA;
    if (!places) throw new Error("There is no data");
    element.data = [
      { ...places, children: [{ id: "harbor", name: "New Harbor", kind: "pin" }] },
      ...others,
    ];
    await settled();
    element.size = "small";
    await settled();
    expect(item("harbor").querySelector("my-pin")).toBe(widget);
    expect(widget?.textContent).toBe("★ New Harbor");
    expect(widget?.given).toBe(2);
  });

  it("is the name until its component is there", async () => {
    await tree({ rowWidgets: { area: "my-late-row" } });
    expect(item("circle").textContent).toBe("Circle");
    customElements.define("my-late-row", class extends Widget {});
    await vi.waitFor(() => expect(item("circle").textContent).toBe("★ Circle"));
  });

  it("can come from a function, with an element or a text", async () => {
    const element = await tree({
      rowWidgets: { folder: "my-pin", area: "my-pin" },
      renderRow: ({ id, name }) => {
        if (id === "readme") return `<b>${name}</b>`;
        if (id === "circle") return Object.assign(document.createElement("i"), { title: name });
        return undefined;
      },
    });
    expect(item("readme").textContent).toBe("<b>Notes</b>");
    expect(item("circle").querySelector("i")?.title).toBe("Circle");
    // Without an answer it is the component.
    expect(item("places").textContent).toBe("★ Places");
    element.renderRow = undefined;
    await settled();
    expect(item("circle").textContent).toBe("★ Circle");
    expect(item("readme").textContent).toBe("Notes");
  });

  it.each(THEMES)("is that of the regular tree in $name", async (theme) => {
    setStyleTheme(theme);
    await tree({ value: "circle" });
    const other = document.createElement("div");
    other.innerHTML = `<cuttle-tree value="b"><cuttle-tree-item value="a">Places<cuttle-tree-item>C</cuttle-tree-item></cuttle-tree-item><cuttle-tree-item value="b">Circle</cuttle-tree-item></cuttle-tree>`;
    document.body.append(other);
    await settled();
    const [first, , second] = other.querySelectorAll("cuttle-tree-item");
    if (!first || !second) throw new Error("There are no rows");
    expect(look(item("places"))).toEqual(look(first));
    expect(look(item("circle"))).toEqual(look(second));
  });
});

describe("pressing a row of a data tree", () => {
  it("chooses it, and says it once", async () => {
    const element = await tree();
    const events = eventsOf(element);
    await clickOn("circle");
    await clickOn("circle");
    expect(element.value).toBe("circle");
    expect(item("circle").matches(":state(selected)")).toBe(true);
    expect(events).toEqual(["cuttle-click circle", "input", "change", "cuttle-click circle"]);
  });

  it("does nothing else when the app stops it", async () => {
    const element = await tree();
    element.addEventListener("cuttle-click", (event) => event.preventDefault());
    const events = eventsOf(element);
    await clickOn("circle");
    expect(element.value).toBe("");
    expect(events).toEqual(["cuttle-click circle"]);
  });

  it("is not what a button in it does", async () => {
    const element = await tree({ rowWidgets: { area: "my-button-row" } });
    const events = eventsOf(element);
    item("circle").querySelector("button")?.click();
    expect(events).toEqual([]);
    item("circle").querySelector("i")?.click();
    item("readme").click();
    expect(events.filter((one) => one.startsWith("cuttle"))).toEqual([
      "cuttle-click circle",
      "cuttle-click readme",
    ]);
  });

  it("is not needed when the page chooses, also a row that comes later", async () => {
    const element = await tree({ value: "new" });
    const events = eventsOf(element);
    element.data = [...DATA, { id: "new", name: "New" }];
    await settled();
    expect(item("new").selected).toBe(true);
    expect(item("new").tabIndex).toBe(0);
    expect(events).toEqual([]);
  });
});

describe("a form under a row of a data tree", () => {
  const forms = { editWidgets: { area: "my-form" } };

  it("opens as rows do, and gets the data", async () => {
    const element = await tree(forms);
    const events = eventsOf(element);
    await clickOn("circle", "arrow");
    expect(events).toEqual(["cuttle-open circle"]);
    expect(formOf("circle").row?.name).toBe("Circle");
    expect(formOf("circle").checkVisibility()).toBe(true);
    // In line with the text of the row, and not at the edge.
    const text = inside(item("circle"), '[part="text"]').getBoundingClientRect().left;
    expect(formOf("circle").getBoundingClientRect().left).toBeGreaterThanOrEqual(text);
    await clickOn("circle", "arrow");
    expect(item("circle").querySelector("my-form")).toBeNull();
  });

  it("stays the same while the data changes, so that the reader can go on", async () => {
    const element = await tree({ ...forms, openRows: ["circle"] });
    const form = formOf("circle");
    form.querySelector("input")?.focus();
    element.data = [{ id: "circle", name: "Ring", kind: "area" }, ...DATA.slice(2)];
    await settled();
    expect(formOf("circle")).toBe(form);
    expect(form.row?.name).toBe("Ring");
    expect(document.activeElement).toBe(form.querySelector("input"));
    // It only gets what is new.
    const { given } = form;
    element.size = "small";
    await settled();
    expect(form.given).toBe(given);
  });

  it("keeps the focus when its row goes to another place", async () => {
    const element = await tree({ ...forms, openRows: ["circle"] });
    const field = formOf("circle").querySelector("input");
    field?.focus();
    const [places, circle, readme] = DATA;
    if (!places || !circle || !readme) throw new Error("There is no data");
    element.data = [circle, places, readme];
    await settled();
    element.data = [places, readme, circle];
    await settled();
    expect(document.activeElement).toBe(field);
  });

  it("keeps the changes of its fields to itself, which are not those of the tree", async () => {
    const element = await tree({ ...forms, openRows: ["circle"] });
    const events = eventsOf(element);
    const own = vi.fn();
    element.addEventListener("my-edit", own);
    const field = formOf("circle").querySelector("input");
    for (const type of ["input", "change"])
      field?.dispatchEvent(new Event(type, { bubbles: true, composed: true }));
    expect(events).toEqual([]);
    expect(own).toHaveBeenCalledOnce();
  });

  it("has the mouse and the keys for itself", async () => {
    const element = await tree({ ...forms, openRows: ["circle"] });
    const events = eventsOf(element);
    const field = formOf("circle").querySelector("input");
    if (!field) throw new Error("There is no field");
    field.click();
    formOf("circle").click();
    field.focus();
    await press("n{ArrowLeft} *{Home}{Enter}");
    expect(document.activeElement).toBe(field);
    expect(field.value).toBe(" *n");
    expect(events.filter((one) => one.startsWith("cuttle"))).toEqual([]);
  });

  it("is where arrow right goes, and Escape goes back", async () => {
    await tree({ ...forms, openRows: ["circle"] });
    item("circle").focus();
    await press("{ArrowRight}");
    expect(document.activeElement).toBe(formOf("circle").querySelector("input"));
    await press("{Escape}");
    expect(focused()).toBe("circle");
    // Arrow down goes past it.
    await press("{ArrowDown}");
    expect(focused()).toBe("readme");
  });

  it("closes a popup with the first Escape", async () => {
    await tree({ ...forms, openRows: ["circle"] });
    const picker = formOf("circle").querySelector("cuttle-color-picker");
    if (!picker) throw new Error("There is no field");
    inside(picker, '[part="toggle"]').click();
    await vi.waitFor(() => expect(picker.matches(":state(open)")).toBe(true));
    await press("{Escape}");
    expect(picker.matches(":state(open)")).toBe(false);
    expect(document.activeElement).toBe(picker);
    await press("{Escape}");
    expect(focused()).toBe("circle");
  });

  it("keeps an Escape that a field uses itself", async () => {
    await tree({ ...forms, openRows: ["circle"] });
    const field = formOf("circle").querySelector("input");
    field?.addEventListener("keydown", (event) => event.preventDefault(), { once: true });
    field?.focus();
    await press("{Escape}");
    expect(document.activeElement).toBe(field);
    await press("{Escape}");
    expect(focused()).toBe("circle");
  });

  it("gives the focus to its row when it closes", async () => {
    const element = await tree({ ...forms, openRows: ["circle"] });
    formOf("circle").querySelector("input")?.focus();
    element.openRows = [];
    await settled();
    expect(focused()).toBe("circle");
  });
});

describe("the keyboard in a data tree", () => {
  it("has one stop, at the chosen row or the first one", async () => {
    const element = await tree();
    expect(stops()).toEqual(["places"]);
    element.value = "harbor";
    await settled();
    expect(stops()).toEqual(["places"]);
    element.openRows = ["places"];
    await settled();
    expect(stops()).toEqual(["harbor"]);
    element.focus();
    await press("{ArrowDown}");
    expect(stops()).toEqual(["old"]);
  });

  it("goes through the rows that show, and in and out of them", async () => {
    const element = await tree();
    const events = eventsOf(element);
    element.focus();
    const at: (string | undefined)[] = [];
    for (const key of [
      "Right",
      "Right",
      "Down",
      "Right",
      "Right",
      "Down",
      "Left",
      "Left",
      "Left",
    ]) {
      await press(`{Arrow${key}}`);
      at.push(focused());
    }
    expect(at.join(" ")).toBe("places harbor old old pier circle circle circle circle");
    expect(events).toEqual(["cuttle-open places", "cuttle-open old"]);
    await press("{ArrowUp}{ArrowLeft}");
    expect(focused()).toBe("old");
    await press("{ArrowLeft}{ArrowLeft}{ArrowLeft}");
    expect(element.openRows).toEqual([]);
    await press("{End}");
    expect(focused()).toBe("readme");
    await press("{Home}");
    expect(focused()).toBe("places");
  });

  it("goes the other way in a language from right to left", async () => {
    const element = await tree();
    element.dir = "rtl";
    element.focus();
    await press("{ArrowLeft}{ArrowLeft}");
    expect(focused()).toBe("harbor");
  });

  it("goes to the name that is typed, whatever draws the row", async () => {
    const element = await tree({ renderRow: () => "?" });
    element.focus();
    await press("no");
    expect(focused()).toBe("readme");
  });

  it("presses with Enter and space", async () => {
    const element = await tree();
    const events = eventsOf(element);
    item("circle").focus();
    await press("{Enter}");
    item("readme").focus();
    await press(" ");
    expect(element.value).toBe("readme");
    expect(events.filter((one) => one.startsWith("cuttle"))).toEqual([
      "cuttle-click circle",
      "cuttle-click readme",
    ]);
  });

  it("opens all rows beside it with a star, but no forms", async () => {
    const element = await tree({ editWidgets: { area: "my-form" } });
    element.focus();
    await press("*");
    expect(element.openRows).toEqual(["places"]);
  });
});

describe("the focus in a data tree", () => {
  it("stays at a row that the app puts in one that is new", async () => {
    const element = await tree();
    item("readme").focus();
    const rows = [{ id: "readme", name: "Readme" }];
    element.data = [...DATA.slice(0, 1), { id: "new", name: "New", children: rows }];
    element.openRows = ["new"];
    await settled();
    expect(item("readme").parentElement).toBe(item("new"));
    expect(focused()).toBe("readme");
    expect(item("readme").tabIndex).toBe(0);
  });

  it("stays on a row that goes to another place", async () => {
    const element = await tree();
    item("readme").focus();
    element.data = [...DATA].toReversed();
    await settled();
    expect(focused()).toBe("readme");
  });

  it("is not taken back from what got it while that new row was drawn", async () => {
    const element = await tree();
    const button = document.createElement("button");
    document.body.append(button);
    item("readme").focus();
    const rows = [{ id: "readme", name: "Readme" }];
    element.data = [{ id: "new", name: "New", children: rows }];
    element.openRows = ["new"];
    await element.updateComplete;
    button.focus();
    await settled();
    expect(document.activeElement).toBe(button);
  });

  it("goes to the next row, or to the parent, when its row is gone", async () => {
    const element = await tree({ openRows: ["places", "old"] });
    item("harbor").focus();
    const [places, ...others] = DATA;
    const [, old] = places?.children ?? [];
    if (!places || !old) throw new Error("There is no data");
    element.data = [{ ...places, children: [old] }, ...others];
    await settled();
    expect(focused()).toBe("old");
    item("pier").focus();
    element.data = [{ ...places, children: [{ ...old, children: [] }] }, ...others];
    await settled();
    expect(focused()).toBe("old");
    element.openRows = [];
    await settled();
    expect(focused()).toBe("places");
  });

  it("is not taken when it is somewhere else", async () => {
    const element = await tree();
    item("circle").focus();
    item("circle").blur();
    element.data = DATA.slice(2);
    await settled();
    expect(document.activeElement).toBe(document.body);
    expect(item("readme").tabIndex).toBe(0);
  });
});

describe("a data tree for a screen reader", () => {
  it("has the roles, names, places and states", async () => {
    const element = await tree({
      openRows: ["places"],
      value: "harbor",
      rowWidgets: { pin: "my-pin" },
    });
    const base = inside(element, '[part="base"]');
    expect([base.role, base.ariaLabel]).toEqual(["tree", "Layers"]);
    // The name, and not what draws the row.
    expect(tell("harbor")).toEqual(["treeitem", "Harbor", null, "true", "1/2"]);
    expect(tell("old")).toEqual(["treeitem", "Old", "false", "false", "2/2"]);
    expect(tell("places")).toEqual(["treeitem", "Places", "true", "false", "1/3"]);
  });
});

it("has types for what its events say", () => {
  expectTypeOf<DataTreeToggleDetail["row"]>().toEqualTypeOf<DataTreeRow>();
  expectTypeOf<DataTreeClickDetail["event"]>().toEqualTypeOf<MouseEvent | KeyboardEvent>();
  expectTypeOf<CuttleDataTree["openRows"]>().toEqualTypeOf<readonly string[]>();
});

describe("what the events of a data tree say", () => {
  it("is where the row is, for an app that changes rows in rows", async () => {
    const element = await tree({ openRows: ["places"] });
    const said: string[] = [];
    for (const type of ["cuttle-click", "cuttle-open", "cuttle-close", "change"])
      element.addEventListener(type, (event) =>
        said.push(`${type} ${where((event as CustomEvent<DataTreeRowDetail>).detail)}`),
      );
    item("old").focus();
    await press("{ArrowRight}{ArrowLeft}{Enter}");
    item("readme").click();
    expect(said).toEqual([
      "cuttle-open places > 1:old",
      "cuttle-close places > 1:old",
      "cuttle-click places > 1:old",
      "change places > 1:old",
      "cuttle-click 2:readme",
      "change 2:readme",
    ]);
  });

  it("has the objects of the app, and no copies", async () => {
    const element = await tree({ openRows: ["places"] });
    let detail: DataTreeRowDetail | undefined;
    element.addEventListener("cuttle-click", (event) => {
      detail = (event as CustomEvent<DataTreeClickDetail>).detail;
    });
    item("harbor").click();
    expect(detail?.parents[0]).toBe(element.data[0]);
    expect(detail?.row).toBe(element.data[0]?.children?.[0]);
  });
});
