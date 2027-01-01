/** Moving the rows of a data tree with the keyboard, and what the reader sees after it. */
import { afterEach, beforeEach, describe, expect, expectTypeOf, it } from "vitest";
import { userEvent } from "vitest/browser";

import { CuttleDataTreeItem, CuttleDataTreePager } from "../src/data-tree.js";
import type {
  CuttleDataTree,
  DataTreeData,
  DataTreeMoveDetail,
  DataTreeRow,
} from "../src/data-tree.js";
import { setStyleTheme } from "../src/theme.js";
import { material2 } from "../src/themes/material-2.js";
import { inside, mount, rendered } from "./helpers.js";

beforeEach(() => setStyleTheme(material2));
afterEach(() => {
  document.body.innerHTML = "";
});

const many = (id: string, count: number): DataTreeRow[] =>
  Array.from({ length: count }, (_, at) => ({ id: `${id}${at}`, name: `${id} ${at}` }));
const DATA: DataTreeData = [
  { id: "north", name: "North", children: many("n", 5) },
  { id: "south", name: "South", children: [] },
  { id: "note", name: "Note" },
];

/** What an app does with the event. This one has its rows in rows, and never changes them. */
const moveIn = (
  rows: DataTreeData,
  { index, items, parents }: DataTreeMoveDetail,
): DataTreeData => {
  const ids = new Set(items.map(({ row }) => row.id));
  const into = parents.at(-1)?.id;
  const put = (list: DataTreeData): DataTreeData =>
    list.toSpliced(index, 0, ...items.map(({ row }) => row));
  const update = (list: DataTreeData): DataTreeData =>
    list
      .filter(({ id }) => !ids.has(id))
      .map((row) => {
        if (!row.children) return row;
        const children = update(row.children);
        return { ...row, children: row.id === into ? put(children) : children };
      });
  const next = update(rows);
  return into === undefined ? put(next) : next;
};

const settled = async (): Promise<void> => {
  for (let turn = 0; turn < 3; turn += 1)
    for (const element of document.body.querySelectorAll("*")) await rendered(element);
};
interface App {
  readonly element: CuttleDataTree;
  readonly moves: DataTreeMoveDetail[];
}
/** An app that does what the reader wants, unless `answers` is false. */
const app = async (
  settings: Partial<CuttleDataTree> = {},
  { answers = true }: { readonly answers?: boolean } = {},
): Promise<App> => {
  const element = await mount<CuttleDataTree>(
    "<cuttle-data-tree label='Layers' movable></cuttle-data-tree>",
  );
  Object.assign(element, { data: DATA, openRows: ["north", "south"], ...settings });
  const moves: DataTreeMoveDetail[] = [];
  element.addEventListener("cuttle-move", (event) => {
    const { detail } = event as CustomEvent<DataTreeMoveDetail>;
    moves.push(detail);
    if (answers) element.data = moveIn(element.data, detail);
  });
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
const state = (id: string): string | null =>
  (item(id) as unknown as { internals: ElementInternals }).internals.ariaChecked;
/** The rows that show in a parent. */
const shownIn = (parent: Element): string[] =>
  [...parent.children].filter((one) => one instanceof CuttleDataTreeItem).map(({ value }) => value);
const focused = (): string | undefined => {
  const { activeElement } = document;
  if (activeElement instanceof CuttleDataTreePager) return "pager";
  return activeElement instanceof CuttleDataTreeItem
    ? activeElement.value
    : activeElement?.localName;
};
const press = async (id: string, keys: string): Promise<void> => {
  item(id).focus();
  await userEvent.keyboard(keys);
  await settled();
};
const status = (element: Element): string => inside(element, ".status").textContent ?? "";

describe("moving a row of a data tree with the keyboard", () => {
  it("goes up and down with Alt and an arrow, and keeps the focus", async () => {
    const { element, moves } = await app();
    await press("n1", "{Alt>}{ArrowDown}{/Alt}");
    expect(shownIn(item("north"))).toEqual(["n0", "n2", "n1", "n3", "n4"]);
    expect([focused(), status(element)]).toEqual(["n1", "n 1 is now 3 of 5"]);
    await userEvent.keyboard("{Alt>}{ArrowUp}{ArrowUp}{/Alt}");
    await settled();
    expect(shownIn(item("north"))).toEqual(["n1", "n0", "n2", "n3", "n4"]);
    expect(focused()).toBe("n1");
    expect(moves.map(({ index }) => index)).toEqual([2, 1, 0]);
  });

  it("goes to the top and the bottom with Home and End", async () => {
    const { moves } = await app();
    await press("n3", "{Alt>}{Home}{/Alt}");
    expect(shownIn(item("north"))).toEqual(["n3", "n0", "n1", "n2", "n4"]);
    await press("n0", "{Alt>}{End}{/Alt}");
    expect(shownIn(item("north"))).toEqual(["n3", "n1", "n2", "n4", "n0"]);
    expect(focused()).toBe("n0");
    expect(moves).toHaveLength(2);
  });

  it("does nothing at an end, and the browser does not do something else either", async () => {
    const { moves } = await app();
    const stopped: boolean[] = [];
    document.body.addEventListener("keydown", (event) => stopped.push(event.defaultPrevented));
    await press("n0", "{Alt>}{ArrowUp}{Home}{/Alt}");
    await press("note", "{Alt>}{ArrowDown}{End}{/Alt}");
    expect(moves).toEqual([]);
    expect(stopped.filter(Boolean)).toHaveLength(4);
  });

  it("is only there when the app wants it", async () => {
    const { element, moves } = await app({ movable: false });
    await press("n1", "{Alt>}{ArrowDown}{/Alt}");
    expect(moves).toEqual([]);
    element.movable = true;
    await settled();
    await press("n1", "{Alt>}{ArrowDown}{/Alt}");
    expect(moves).toHaveLength(1);
  });

  it("is up to canMove, also in the same parent", async () => {
    const { moves } = await app({ canMove: (_, into) => into?.id !== "north" });
    await press("n1", "{Alt>}{ArrowDown}{/Alt}");
    expect(moves).toEqual([]);
    await press("note", "{Alt>}{ArrowUp}{/Alt}");
    expect(moves).toHaveLength(1);
  });

  it("leaves the keys with Ctrl or a command key to the browser", async () => {
    const { moves } = await app();
    await press("n1", "{Control>}{Alt>}{ArrowDown}{/Alt}{/Control}");
    await press("n1", "{Meta>}{Alt>}{ArrowDown}{/Alt}{/Meta}");
    expect(moves).toEqual([]);
  });
});

describe("what an app hears when a row moves", () => {
  it("is where it was, where it goes, and the rows beside it", async () => {
    const { element, moves } = await app();
    const north = DATA[0];
    await press("n1", "{Alt>}{ArrowDown}{/Alt}");
    const [detail] = moves;
    expect(detail?.items).toEqual([{ row: north?.children?.[1], parents: [north], index: 1 }]);
    expect(detail?.items[0]?.row).toBe(north?.children?.[1]);
    expect([detail?.parents[0], detail?.index]).toEqual([north, 2]);
    expect([detail?.before?.id, detail?.after?.id]).toEqual(["n2", "n3"]);
    expect(element.data).not.toBe(DATA);
  });

  it("can be stopped or ignored, and then nothing moves", async () => {
    const { element } = await app({}, { answers: false });
    await press("n1", "{Alt>}{ArrowDown}{/Alt}");
    expect(shownIn(item("north"))).toEqual(["n0", "n1", "n2", "n3", "n4"]);
    expect([element.data, status(element), focused()]).toEqual([DATA, "", "n1"]);
    const isStopped = new Promise((done) => {
      element.addEventListener("cuttle-move", (event) => {
        event.preventDefault();
        done([event.cancelable, event.bubbles]);
      });
    });
    await press("n1", "{Alt>}{ArrowDown}{/Alt}");
    expect(await isStopped).toEqual([true, false]);
  });

  it("is followed by the answer of the app, also when that takes a while", async () => {
    const { element, moves } = await app({}, { answers: false });
    await press("n1", "{Alt>}{ArrowDown}{/Alt}");
    // Something else comes first.
    element.data = [...DATA, { id: "more", name: "More" }];
    await settled();
    expect(status(element)).toBe("");
    const [detail] = moves;
    if (detail) element.data = moveIn(element.data, detail);
    await settled();
    expect([status(element), focused()]).toEqual(["n 1 is now 3 of 5", "n1"]);
    // Only once.
    element.data = [...element.data];
    await settled();
    expect(item("n1").matches(":state(found)")).toBe(true);
  });

  it("has types for it", () => {
    expectTypeOf<DataTreeMoveDetail["parents"]>().toEqualTypeOf<readonly DataTreeRow[]>();
    expectTypeOf<DataTreeMoveDetail["before"]>().toEqualTypeOf<DataTreeRow | undefined>();
  });
});

describe("a row that moves to another page", () => {
  const paged = { data: [{ id: "north", name: "North", children: many("n", 7) }], pageSize: 3 };

  it("takes the reader along with one step", async () => {
    const { element } = await app(paged);
    const pages: number[] = [];
    element.addEventListener("cuttle-page", (event) =>
      pages.push((event as CustomEvent<{ page: number }>).detail.page),
    );
    await press("n2", "{Alt>}{ArrowDown}{/Alt}");
    expect(shownIn(item("north"))).toEqual(["n2", "n4", "n5"]);
    expect([focused(), pages]).toEqual(["n2", [2]]);
    await press("n2", "{Alt>}{ArrowUp}{/Alt}");
    expect(shownIn(item("north"))).toEqual(["n0", "n1", "n2"]);
    expect([focused(), pages]).toEqual(["n2", [2, 1]]);
  });

  it("leaves the reader where they are when it goes further", async () => {
    const { element } = await app(paged);
    await press("n1", "{Alt>}{End}{/Alt}");
    expect(shownIn(item("north"))).toEqual(["n0", "n2", "n3"]);
    expect([focused(), status(element)]).toEqual(["n2", "n 1 is now 7 of 7"]);
    expect(await element.showRow("n1")).toBe(true);
    expect(shownIn(item("north"))).toEqual(["n1"]);
  });
});

describe("the checkboxes when a row moves", () => {
  it("are as before when the app stops it", async () => {
    const data = [{ id: "north", name: "North", children: many("n", 3) }];
    const settings = { data, multiple: true, checked: ["north"], unchecked: ["n1"] };
    const { element } = await app(settings, { answers: false });
    const lists: unknown[] = [];
    element.addEventListener("cuttle-move", (event) => {
      lists.push([element.checked, element.unchecked]);
      event.preventDefault();
    });
    await press("n1", "{Alt>}{ArrowDown}{/Alt}");
    expect(lists).toEqual([[["north"], ["n1"]]]);
    expect([element.checked, element.unchecked]).toEqual([["north"], ["n1"]]);
    expect(element.checked).toBe(settings.checked);
  });

  it("stay as they were for the row, and follow for what is around it", async () => {
    const data = [
      { id: "north", name: "North", children: many("n", 2) },
      { id: "south", name: "South", children: many("s", 1) },
    ];
    const { element, moves } = await app({ data, multiple: true, checked: ["north"] });
    // Only the event is new here. The menu and dragging use the same.
    element.canMove = () => true;
    await press("north", "{Alt>}{ArrowDown}{/Alt}");
    expect(moves[0]).toMatchObject({ checked: ["north"], unchecked: [], changes: [] });
    expect([state("north"), state("n0"), state("south")]).toEqual(["true", "true", "false"]);
  });
});
