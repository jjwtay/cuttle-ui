/** The menu of a row in a data tree: moving it without dragging, and what an app adds to it. */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";

import { CuttleDataTreeItem } from "../src/data-tree.js";
import type {
  CuttleDataTree,
  DataTreeData,
  DataTreeMoveDetail,
  DataTreeRow,
  DataTreeSelectDetail,
} from "../src/data-tree.js";
import type { CuttleMenuItem } from "../src/menu.js";
import { setStyleTheme } from "../src/theme.js";
import { material2 } from "../src/themes/material-2.js";
import { inside, mount, rendered } from "./helpers.js";

beforeEach(() => setStyleTheme(material2));
afterEach(() => {
  document.body.innerHTML = "";
});

const DATA: DataTreeData = [
  {
    id: "north",
    name: "North",
    children: [
      { id: "harbor", name: "Harbor" },
      { id: "pier", name: "Pier" },
      { id: "inner", name: "Inner", children: [{ id: "deep", name: "Deep" }] },
    ],
  },
  { id: "south", name: "South", children: [] },
  { id: "note", name: "Note" },
];
const deepest = (element: Element): readonly Element[] => [
  element,
  ...[...(element.shadowRoot?.children ?? []), ...element.children].flatMap(deepest),
];
const settled = async (): Promise<void> => {
  for (let turn = 0; turn < 3; turn += 1)
    for (const element of [...document.body.querySelectorAll("*")].flatMap(deepest))
      await rendered(element);
};
interface App {
  readonly element: CuttleDataTree;
  readonly moves: DataTreeMoveDetail[];
}
const app = async (settings: Partial<CuttleDataTree> = {}): Promise<App> => {
  const element = await mount<CuttleDataTree>(
    "<cuttle-data-tree label='Layers' movable></cuttle-data-tree>",
  );
  Object.assign(element, { data: DATA, openRows: ["north"], ...settings });
  const moves: DataTreeMoveDetail[] = [];
  element.addEventListener("cuttle-move", (event) =>
    moves.push((event as CustomEvent<DataTreeMoveDetail>).detail),
  );
  await settled();
  return { element, moves };
};
const item = (id: string): CuttleDataTreeItem => {
  const found = [...document.querySelectorAll("*")]
    .filter((one) => one instanceof CuttleDataTreeItem)
    .find(({ value }) => value === id);
  if (!found) throw new Error(`There is no row ${id}`);
  return found;
};
const menuOf = (element: Element): HTMLElementTagNameMap["cuttle-menu"] | null =>
  element.shadowRoot?.querySelector("cuttle-menu") ?? null;
/** The items of the open menu. Those that cannot be used are in brackets. */
const itemsIn = (element: Element): string[] =>
  [...(menuOf(element)?.querySelectorAll<CuttleMenuItem>("cuttle-menu-item") ?? [])].map(
    ({ disabled, label }) => (disabled ? `(${label})` : label),
  );
/** Whether the focus is in a part of the tree. `:focus-within` does not see it through a slot. */
const hasFocus = (element: Element, part: Element | null): boolean =>
  part?.contains(element.shadowRoot?.activeElement ?? null) === true;
const isOpen = async (element: Element): Promise<void> => {
  await vi.waitFor(() => expect(menuOf(element)?.open).toBe(true));
  await settled();
  await vi.waitFor(() => expect(hasFocus(element, menuOf(element))).toBe(true));
};
const choose = async (element: Element, label: string): Promise<void> => {
  const found = [
    ...(menuOf(element)?.querySelectorAll<CuttleMenuItem>("cuttle-menu-item") ?? []),
  ].find((one) => one.label === label);
  if (!found) throw new Error(`There is no item ${label}`);
  await userEvent.click(inside(found, '[part="base"]'));
  await settled();
};
const openByKey = async (
  element: Element,
  id: string,
  keys = "{Alt>}{Enter}{/Alt}",
): Promise<void> => {
  item(id).focus();
  await userEvent.keyboard(keys);
  await isOpen(element);
};
const focused = (): string | undefined => {
  const { activeElement } = document;
  return activeElement instanceof CuttleDataTreeItem
    ? activeElement.value
    : activeElement?.localName;
};
const dialogOf = (element: Element): HTMLElementTagNameMap["cuttle-dialog"] => {
  const dialog = element.shadowRoot?.querySelector("cuttle-dialog");
  if (!dialog) throw new Error("There is no dialog");
  return dialog;
};
const press = async (element: Element, label: string): Promise<void> => {
  const button = [...dialogOf(element).querySelectorAll("cuttle-button")].find(
    ({ textContent }) => textContent?.trim() === label,
  );
  if (button) await userEvent.click(button);
  await settled();
};
const isGone = (element: Element): Promise<void> =>
  vi.waitFor(() => expect(element.shadowRoot?.querySelector("cuttle-dialog")).toBeNull());

/** Whether the tree opens its own menu for a right click, and not that of the browser. */
const isOurs = (target: Element): boolean =>
  !target.dispatchEvent(
    new MouseEvent("contextmenu", {
      bubbles: true,
      cancelable: true,
      composed: true,
      button: 2,
    }),
  );
const make = (value: string, label: string): HTMLElement =>
  Object.assign(document.createElement("cuttle-menu-item"), { value, textContent: label });

const isActive = (id: string): boolean => item(id).matches(":state(active)");

describe("the menu of a row in a data tree", () => {
  it("opens with a right click at the pointer, and has every way to move", async () => {
    const { element, moves } = await app();
    await userEvent.click(inside(item("pier"), '[part="text"]'), {
      button: "right",
      position: { x: 20, y: 5 },
    });
    await isOpen(element);
    expect(itemsIn(element)).toEqual([
      "Move to top",
      "Move up",
      "Move down",
      "Move to bottom",
      "Move to position…",
      "Move to folder…",
    ]);
    const box = inside(item("pier"), '[part="text"]').getBoundingClientRect();
    const popup = inside(menuOf(element) as Element, '[part="popup"]').getBoundingClientRect();
    expect(Math.abs(popup.left - box.left - 20)).toBeLessThan(2);
    expect(popup.top - box.top - 5).toBeGreaterThanOrEqual(0);
    expect(popup.top - box.top - 5).toBeLessThan(12);
    await choose(element, "Move to bottom");
    expect(moves.map(({ index }) => index)).toEqual([2]);
    expect(focused()).toBe("pier");
  });

  it.each([
    ["Move to top", 0],
    ["Move up", 0],
    ["Move down", 2],
  ])("moves it with %s", async (label, index) => {
    const { element, moves } = await app();
    await openByKey(element, "pier");
    await choose(element, label);
    expect(moves.map((one) => one.index)).toEqual([index]);
  });

  it.each(["{Alt>}{Enter}{/Alt}", "{Shift>}{F10}{/Shift}", "{ContextMenu}"])(
    "opens with %s, and Escape gives the focus back",
    async (keys) => {
      const { element, moves } = await app();
      await openByKey(element, "pier", keys);
      expect(item("pier").matches(":state(active)")).toBe(true);
      await userEvent.keyboard("{Escape}");
      await settled();
      expect([focused(), menuOf(element)?.open]).toEqual(["pier", false]);
      expect(item("pier").matches(":state(active)")).toBe(false);
      expect(moves).toEqual([]);
    },
  );

  it("opens with its button, which does not press the row", async () => {
    const { element } = await app();
    const pressed = vi.fn();
    element.addEventListener("cuttle-click", pressed);
    const more = inside(item("pier"), '[part="more"]');
    expect([more.tabIndex, more.ariaHidden, getComputedStyle(more).opacity]).toEqual([
      -1,
      "true",
      "0",
    ]);
    await userEvent.hover(inside(item("pier"), '[part="row"]'));
    await vi.waitFor(() => expect(getComputedStyle(more).opacity).toBe("1"));
    await userEvent.click(more);
    await isOpen(element);
    expect(pressed).not.toHaveBeenCalled();
    expect(menuOf(element)?.label).toBe("Pier");
  });

  it("tells a screen reader that there is one", async () => {
    const { element } = await app();
    const internals = (): ElementInternals =>
      (item("pier") as unknown as { internals: ElementInternals }).internals;
    expect(internals().ariaHasPopup).toBe("menu");
    element.movable = false;
    await settled();
    expect(internals().ariaHasPopup).toBeNull();
    expect(item("pier").shadowRoot?.querySelector('[part="more"]')).toBeNull();
  });

  it("only has what can be done now", async () => {
    const { element } = await app();
    await openByKey(element, "harbor");
    expect(itemsIn(element).slice(0, 4)).toEqual([
      "(Move to top)",
      "(Move up)",
      "Move down",
      "Move to bottom",
    ]);
    await userEvent.keyboard("{Escape}");
    element.canMove = (_, into) => into?.id === "north";
    element.openRows = ["north", "inner"];
    await settled();
    await openByKey(element, "pier");
    expect(itemsIn(element).at(-1)).toBe("(Move to folder…)");
  });

  it("is that of the browser when there is nothing to do, or in a field of the app", async () => {
    const { element } = await app({
      canMove: (row) => row.id !== "note",
      renderRow: ({ id }) => (id === "pier" ? document.createElement("input") : undefined),
    });
    expect(isOurs(inside(item("note"), '[part="row"]'))).toBe(false);
    const field = item("pier").querySelector("input");
    if (field) expect(isOurs(field)).toBe(false);
    expect(isOurs(inside(item("harbor"), '[part="row"]'))).toBe(true);
    await isOpen(element);
  });

  it("does not take the focus back from what the reader goes to", async () => {
    const { element } = await app();
    const button = document.createElement("button");
    button.textContent = "Elsewhere";
    document.body.append(button);
    await openByKey(element, "pier");
    button.focus();
    await settled();
    expect([document.activeElement, menuOf(element)?.open]).toEqual([button, false]);
  });

  it("can be opened by the app, such as from a toolbar", async () => {
    const { element } = await app();
    expect(await element.showMenu("pier")).toBe(true);
    await isOpen(element);
    expect(menuOf(element)?.label).toBe("Pier");
    expect(await element.showMenu("deep")).toBe(false);
    // Another one takes its place.
    expect(await element.showMenu("note")).toBe(true);
    await vi.waitFor(() => expect(menuOf(element)?.label).toBe("Note"));
    await isOpen(element);
    expect([isActive("pier"), isActive("note")]).toEqual([false, true]);
    await userEvent.keyboard("{Escape}");
    await settled();
    expect([isActive("note"), focused()]).toEqual([false, "note"]);
  });

  it("puts a row in view that the app opens it for", async () => {
    const { element } = await app();
    Object.assign(element.style, { display: "block", height: "70px", overflow: "auto" });
    expect(await element.showMenu("note")).toBe(true);
    await isOpen(element);
    const row = inside(item("note"), '[part="row"]').getBoundingClientRect();
    const box = element.getBoundingClientRect();
    expect(row.top).toBeGreaterThanOrEqual(box.top - 1);
    expect(row.bottom).toBeLessThanOrEqual(box.bottom + 1);
    const popup = inside(menuOf(element) as Element, '[part="popup"]').getBoundingClientRect();
    expect(Math.abs(popup.top - row.bottom)).toBeLessThan(12);
  });
});

const withMenu = (): string[] =>
  [...document.querySelectorAll("*")]
    .filter((one) => one instanceof CuttleDataTreeItem)
    .filter(({ shadowRoot }) => shadowRoot?.querySelector('[part="more"]'))
    .map(({ value }) => value);

describe("which rows have a menu", () => {
  it("are those that can go somewhere", async () => {
    const { element } = await app({ canMove: (row) => row.id !== "note" });
    expect(withMenu()).toEqual(["north", "harbor", "pier", "inner", "south"]);
    const internals = (item("note") as unknown as { internals: ElementInternals }).internals;
    expect(internals.ariaHasPopup).toBeNull();
    element.data = [{ id: "north", name: "North", children: [{ id: "alone", name: "Alone" }] }];
    element.canMove = (_, into) => into !== undefined;
    await settled();
    expect(withMenu()).toEqual([]);
    element.canMove = undefined;
    await settled();
    expect(withMenu()).toEqual(["alone"]);
  });

  it("can depend on the state of a row", async () => {
    const { element } = await app({
      movable: false,
      menuItems: (_, { isOpen: isOpened }) =>
        isOpened ? [document.createElement("cuttle-menu-item")] : [],
    });
    expect(withMenu()).toEqual(["north"]);
    element.openRows = ["north", "inner"];
    await settled();
    expect(withMenu()).toEqual(["north", "inner"]);
  });

  it("are those with items of the app, which only makes them for what is new", async () => {
    const menuItems = vi.fn(({ id }: DataTreeRow) =>
      id === "pier" ? [document.createElement("cuttle-menu-item")] : [],
    );
    const { element } = await app({ menuItems, movable: false });
    expect(withMenu()).toEqual(["pier"]);
    const { length } = menuItems.mock.calls;
    element.guides = true;
    await settled();
    expect(menuItems.mock.calls).toHaveLength(length);
    element.data = element.data.map((row) => (row.id === "note" ? { ...row, name: "New" } : row));
    await settled();
    expect(menuItems.mock.calls).toHaveLength(length + 1);
  });
});

/** Two folders, with these rows in the first one. */
const north = (...names: readonly string[]): DataTreeData => [
  { id: "north", name: "North", children: names.map((id) => ({ id, name: id })) },
  { id: "south", name: "South", children: [] },
];

describe("a menu that is open when other data comes", () => {
  it("has the ways of the new place", async () => {
    const { element, moves } = await app({ data: north("a", "b", "c") });
    await openByKey(element, "b");
    element.data = north("b", "a", "c", "d");
    await settled();
    expect(itemsIn(element).slice(0, 3)).toEqual(["(Move to top)", "(Move up)", "Move down"]);
    await choose(element, "Move down");
    expect(moves.map(({ after, index }) => [index, after?.id])).toEqual([[1, "c"]]);
  });

  it("closes when the row is gone", async () => {
    const { element } = await app({ data: north("a", "b", "c") });
    await openByKey(element, "b");
    element.data = north("a", "c");
    await settled();
    expect([menuOf(element)?.open, focused()]).toEqual([false, "c"]);
  });

  it("closes its question too, and keeps what the reader did in another one", async () => {
    const { element, moves } = await app({ data: north("a", "b", "c") });
    await openByKey(element, "b");
    await choose(element, "Move to folder…");
    await settled();
    const folders = dialogOf(element).querySelector("cuttle-data-tree");
    if (!folders) throw new Error("There are no folders");
    folders.value = "south";
    folders.openRows = [];
    element.data = [...north("a", "b"), { id: "west", name: "West", children: [] }];
    await settled();
    expect(folders.data.map(({ name }) => name)).toEqual(["Top level", "North", "South", "West"]);
    expect([folders.value, folders.openRows]).toEqual(["south", []]);
    element.data = north("a");
    await settled();
    await isGone(element);
    // It was the last one, so the one around it is the closest.
    expect([moves, focused()]).toEqual([[], "north"]);
  });
});

describe("moving a row to a position", () => {
  it("asks for a number", async () => {
    const { element, moves } = await app();
    await openByKey(element, "harbor");
    await choose(element, "Move to position…");
    await vi.waitFor(() => expect(dialogOf(element).open).toBe(true));
    const field = dialogOf(element).querySelector("cuttle-text-field");
    if (!field) throw new Error("There is no field");
    await vi.waitFor(() => expect(hasFocus(element, field)).toBe(true));
    expect([
      dialogOf(element).textContent?.includes("Move Harbor"),
      field.label,
      field.value,
    ]).toEqual([true, "Position, from 1 to 3", "1"]);
    field.value = "4";
    await press(element, "Move");
    expect([field.error, moves]).toEqual(["Fill in a number from 1 to 3", []]);
    expect(dialogOf(element).open).toBe(true);
    field.value = "3";
    await settled();
    field.focus();
    await userEvent.keyboard("{Enter}");
    await isGone(element);
    expect(moves.map(({ index }) => index)).toEqual([2]);
    expect(focused()).toBe("harbor");
  });

  it("does nothing when the reader leaves, and its field is not heard as the tree", async () => {
    const { element, moves } = await app();
    const heard = vi.fn();
    for (const type of ["input", "change"]) element.addEventListener(type, heard);
    await openByKey(element, "harbor");
    await choose(element, "Move to position…");
    await vi.waitFor(() => expect(hasFocus(element, dialogOf(element))).toBe(true));
    await userEvent.keyboard("2");
    await press(element, "Cancel");
    await isGone(element);
    expect([moves, heard.mock.calls, focused()]).toEqual([[], [], "harbor"]);
  });
});

describe("moving a row to a folder", () => {
  it("shows those that it can go into, with pages of their own", async () => {
    const { element, moves } = await app();
    await openByKey(element, "pier");
    await choose(element, "Move to folder…");
    await vi.waitFor(() => expect(dialogOf(element).open).toBe(true));
    await settled();
    const folders = dialogOf(element).querySelector("cuttle-data-tree");
    if (!folders) throw new Error("There are no folders");
    const names = (rows: DataTreeData): unknown[] =>
      rows.map(({ children, name }: DataTreeRow) => (children ? [name, names(children)] : name));
    expect(names(folders.data)).toEqual(["Top level", ["North", ["Inner"]], "South"]);
    expect(folders.value).toBe("north");
    folders.value = "south";
    await press(element, "Move");
    await isGone(element);
    const [detail] = moves;
    expect([detail?.parents.map(({ id }) => id), detail?.index]).toEqual([["south"], 0]);
  });

  it("can go out of all folders", async () => {
    const { element, moves } = await app();
    await openByKey(element, "pier");
    await choose(element, "Move to folder…");
    await settled();
    const folders = dialogOf(element).querySelector("cuttle-data-tree");
    if (folders) folders.value = folders.data[0]?.id ?? "";
    await press(element, "Move");
    await isGone(element);
    expect([moves[0]?.parents, moves[0]?.index]).toEqual([[], 0]);
  });
});

describe("after a move to another folder", () => {
  it("the row is checked as it was, whatever is around it there", async () => {
    const { element, moves } = await app({ multiple: true, checked: ["north"] });
    await openByKey(element, "harbor");
    await choose(element, "Move to folder…");
    await settled();
    const folders = dialogOf(element).querySelector("cuttle-data-tree");
    if (folders) folders.value = "south";
    await press(element, "Move");
    await isGone(element);
    expect([moves[0]?.checked, element.checked]).toEqual([
      ["north", "harbor"],
      ["north", "harbor"],
    ]);
  });

  it("there is no other one when the app only allows that of the row", async () => {
    const inner = {
      id: "inner",
      name: "Inner",
      children: [
        { id: "a", name: "A" },
        { id: "b", name: "B" },
      ],
    };
    const { element } = await app({
      data: [{ id: "north", name: "North", children: [inner] }],
      openRows: ["north", "inner"],
      canMove: (_, into) => into?.id === "inner",
    });
    await openByKey(element, "b");
    // The one around it is in the list, but only to show where the other is.
    expect(itemsIn(element).slice(-2)).toEqual(["Move to position…", "(Move to folder…)"]);
  });

  it("a screen reader hears where the row is, and the reader stays where they were", async () => {
    const { element, moves } = await app({
      labels: { movedInto: "{name}: {place}/{count} i {parent}" },
    });
    const status = (): string | null => inside(element, ".status").textContent;
    const go = async (id: string, folder: string): Promise<void> => {
      await openByKey(element, id);
      await choose(element, "Move to folder…");
      await settled();
      const folders = dialogOf(element).querySelector("cuttle-data-tree");
      if (folders) folders.value = folder || (folders.data[0]?.id ?? "");
      await press(element, "Move");
      await isGone(element);
    };
    const [first, south, note] = DATA;
    await go("harbor", "south");
    expect(moves[0]?.before).toBeUndefined();
    const [harbor, ...others] = first?.children ?? [];
    if (!harbor || !first || !south || !note) throw new Error("There are no rows");
    element.data = [{ ...first, children: others }, { ...south, children: [harbor] }, note];
    await settled();
    expect([status(), focused()]).toEqual(["Harbor: 1/1 i South", "pier"]);
    await go("pier", "");
    const [pier, ...rest] = others;
    if (!pier) throw new Error("There is no pier");
    element.data = [pier, { ...first, children: rest }, south, note];
    await settled();
    // It shows now, and is still the same row, so the focus goes along.
    expect([status(), focused()]).toEqual(["Pier: 1/4 i Top level", "pier"]);
  });
});

describe("what an app adds to the menu", () => {
  it("is for each row by itself, before the ways to move", async () => {
    const { element } = await app({
      menuItems: ({ id, name }, { level }) =>
        id === "note" ? [] : [make("rename", `Rename ${name} ${level}`)],
    });
    const chosen: DataTreeSelectDetail[] = [];
    element.addEventListener("cuttle-select", (event) =>
      chosen.push((event as CustomEvent<DataTreeSelectDetail>).detail),
    );
    await openByKey(element, "pier");
    expect(itemsIn(element).slice(0, 2)).toEqual(["Rename Pier 1", "Move to top"]);
    await choose(element, "Rename Pier 1");
    expect(chosen).toEqual([
      { value: "rename", row: DATA[0]?.children?.[1], parents: [DATA[0]], index: 1 },
    ]);
    expect([focused(), menuOf(element)?.open]).toEqual(["pier", false]);
    await openByKey(element, "note");
    expect(itemsIn(element)[0]).toBe("Move to top");
  });

  it("does not need rows that move, and can keep the menu open", async () => {
    const { element } = await app({
      movable: false,
      menuItems: ({ id }) => (id === "note" ? [] : [make("delete", "Delete")]),
    });
    element.addEventListener("cuttle-select", (event) => event.preventDefault());
    await openByKey(element, "pier");
    expect(itemsIn(element)).toEqual(["Delete"]);
    await choose(element, "Delete");
    expect(menuOf(element)?.open).toBe(true);
    await userEvent.keyboard("{Escape}");
    await settled();
    expect(await element.showMenu("note")).toBe(false);
  });
});
