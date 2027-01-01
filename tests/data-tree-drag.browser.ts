/** Dragging the rows of a data tree, with a mouse and with a finger. */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";

import { CuttleDataTreeItem, CuttleDataTreePager } from "../src/data-tree.js";
import type {
  CuttleDataTree,
  DataTreeData,
  DataTreeMoveDetail,
  DataTreePageDetail,
  DataTreeRow,
} from "../src/data-tree.js";
import { setStyleTheme } from "../src/theme.js";
import { material2 } from "../src/themes/material-2.js";
import { inside, mount, rendered } from "./helpers.js";

beforeEach(() => setStyleTheme(material2));
afterEach(() => {
  send("pointercancel", { x: 0, y: 0 });
  document.body.innerHTML = "";
});

const many = (id: string, count: number): DataTreeRow[] =>
  Array.from({ length: count }, (_, at) => ({ id: `${id}${at}`, name: `${id} ${at}` }));
const DATA: DataTreeData = [
  { id: "north", name: "North", children: many("n", 4) },
  { id: "south", name: "South", children: many("s", 2) },
  { id: "empty", name: "Empty", children: [] },
  { id: "note", name: "Note" },
];
const LONG: DataTreeData = [
  { id: "north", name: "North", children: many("n", 60) },
  { id: "south", name: "South", children: many("s", 12) },
];
const settled = async (): Promise<void> => {
  for (let turn = 0; turn < 3; turn += 1)
    for (const element of document.body.querySelectorAll("*")) await rendered(element);
};
const prevent = (event: Event): void => event.preventDefault();
const pause = (time: number): Promise<void> => new Promise((done) => setTimeout(done, time));

interface App {
  readonly element: CuttleDataTree;
  /** Such as `n1 > south 0`, with the place afterwards. */
  readonly moves: string[];
}
const app = async (settings: Partial<CuttleDataTree> = {}, style = ""): Promise<App> => {
  const element = await mount<CuttleDataTree>(
    `<cuttle-data-tree label="Layers" movable style="${style}"></cuttle-data-tree>`,
  );
  Object.assign(element, { data: DATA, openRows: ["north"], ...settings });
  const moves: string[] = [];
  element.addEventListener("cuttle-move", (event) => {
    const { index, items, parents } = (event as CustomEvent<DataTreeMoveDetail>).detail;
    moves.push(`${items[0]?.row.id} > ${parents.at(-1)?.id ?? "top"} ${index}`);
  });
  await settled();
  return { element, moves };
};
const item = (id: string): CuttleDataTreeItem => {
  const found = [...document.querySelectorAll("*")]
    .filter((one) => one instanceof CuttleDataTreeItem)
    .find(({ hidden, value }) => value === id && !hidden);
  if (!found) throw new Error(`There is no row ${id}`);
  return found;
};
/** The rows that show in a parent. */
const shownIn = (parent: Element): string =>
  [...parent.children]
    .filter((one) => one instanceof CuttleDataTreeItem)
    .filter(({ hidden }) => !hidden)
    .map(({ value }) => value)
    .join(" ");

interface Point {
  readonly x: number;
  readonly y: number;
}
type Pointer = "mouse" | "touch";
/** In the row, this far down it. */
const on = (id: string, part = 0.5): Point => {
  const { height, left, top } = inside(item(id), '[part="row"]').getBoundingClientRect();
  return { x: left + 90, y: top + height * part };
};
const send = (type: string, { x, y }: Point, pointer: Pointer = "mouse", at?: Element): boolean =>
  (at ?? document.elementFromPoint(x, y) ?? document.body).dispatchEvent(
    new PointerEvent(type, {
      clientX: x,
      clientY: y,
      pointerType: pointer,
      pointerId: 7,
      button: 0,
      bubbles: true,
      cancelable: true,
      composed: true,
    }),
  );
const down = (id: string, pointer: Pointer = "mouse"): void =>
  void send("pointerdown", on(id), pointer, inside(item(id), '[part="text"]'));
const to = async (point: Point, pointer: Pointer = "mouse"): Promise<void> => {
  // The first step says that it is a drag.
  send("pointermove", { x: point.x + 6, y: point.y }, pointer);
  send("pointermove", point, pointer);
  await settled();
};
const up = async (point: Point, pointer: Pointer = "mouse"): Promise<void> => {
  send("pointerup", point, pointer);
  await pause(0);
  await settled();
};
const drag = async (id: string, point: Point): Promise<void> => {
  down(id);
  await to(point);
  await up(point);
};
const partOf = (element: Element, part: string): HTMLElement =>
  inside(element, `[part~="${part}"]`);
const pagerIn = (parent: Element): CuttleDataTreePager => {
  const pager = [...parent.children].find((one) => one instanceof CuttleDataTreePager);
  if (!pager) throw new Error("There is no pager");
  return pager;
};
const onButton = (parent: Element, part: string): Point => {
  const box = inside(pagerIn(parent), `[part="${part}"]`).getBoundingClientRect();
  return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
};

describe("dragging a row of a data tree with a mouse", () => {
  it("puts it above or below another one, or in one", async () => {
    const { moves } = await app();
    await drag("n0", on("n2", 0.9));
    await drag("n3", on("n1", 0.1));
    await drag("n1", on("empty", 0.5));
    await drag("n1", on("note", 0.9));
    await drag("note", on("north", 0.9));
    expect(moves).toEqual([
      "n0 > north 2",
      "n3 > north 1",
      "n1 > empty 0",
      "n1 > top 4",
      "note > north 0",
    ]);
  });

  it("works with a real mouse too, and does not press the row", async () => {
    const { element, moves } = await app();
    const pressed = vi.fn();
    element.addEventListener("cuttle-click", pressed);
    await userEvent.dragAndDrop(
      inside(item("n0"), '[part="text"]'),
      inside(item("empty"), '[part="text"]'),
    );
    await settled();
    expect(moves).toEqual(["n0 > empty 0"]);
    expect(pressed).not.toHaveBeenCalled();
    await userEvent.click(inside(item("n1"), '[part="text"]'));
    expect(pressed).toHaveBeenCalledOnce();
  });

  it("does not select text, also when the press is beside the name", async () => {
    const { moves } = await app();
    const row = inside(item("n0"), '[part="row"]');
    await userEvent.dragAndDrop(row, inside(item("empty"), '[part="text"]'), {
      sourcePosition: { x: row.clientWidth - 80, y: 8 },
    });
    await settled();
    expect(moves).toEqual(["n0 > empty 0"]);
    expect(String(getSelection())).toBe("");
  });

  it("shows what moves, and where it would go", async () => {
    const { element } = await app();
    const line = partOf(element, "drop-line");
    const name = partOf(element, "moving-name");
    expect([line.hidden, name.matches(":popover-open")]).toEqual([true, false]);
    down("n0");
    await to(on("n2", 0.9));
    expect([name.textContent, name.matches(":popover-open")]).toEqual(["n 0", true]);
    expect(item("n0").matches(":state(moving)")).toBe(true);
    const row = inside(item("n2"), '[part="row"]').getBoundingClientRect();
    const box = line.getBoundingClientRect();
    expect(line.hidden).toBe(false);
    expect(Math.abs(box.top + box.height / 2 - row.bottom)).toBeLessThan(1.5);
    expect(box.left).toBeGreaterThan(row.left + 20);
    expect(Math.abs(box.right - row.right)).toBeLessThan(1);

    await to(on("empty", 0.5));
    expect([line.hidden, item("empty").matches(":state(receiving)")]).toEqual([true, true]);
    await to(on("n0", 0.5));
    expect([line.hidden, item("empty").matches(":state(receiving)")]).toEqual([true, false]);
    await up(on("n0", 0.5));
    expect(name.matches(":popover-open")).toBe(false);
    expect(item("n0").matches(":state(moving)")).toBe(false);
  });

  it("shows where it cannot go, and does nothing there", async () => {
    const { element, moves } = await app({ canMove: (_, into) => into?.id !== "north" });
    const name = partOf(element, "moving-name");
    down("note");
    await to(on("n1", 0.5));
    expect([partOf(element, "drop-line").hidden, name.part.contains("moving-refused")]).toEqual([
      true,
      true,
    ]);
    await to(on("empty", 0.5));
    expect(name.part.contains("moving-refused")).toBe(false);
    await to({ x: 2, y: innerHeight - 2 });
    expect(name.part.contains("moving-refused")).toBe(true);
    await up({ x: 2, y: innerHeight - 2 });
    expect(moves).toEqual([]);
  });

  it("stops with Escape, and when the row is gone", async () => {
    const { element, moves } = await app();
    down("n0");
    await to(on("empty", 0.5));
    await userEvent.keyboard("{Escape}");
    await settled();
    expect(item("empty").matches(":state(receiving)")).toBe(false);
    await up(on("empty", 0.5));
    down("note");
    await to(on("empty", 0.5));
    element.data = DATA.slice(0, 3);
    await settled();
    expect(partOf(element, "moving-name").matches(":popover-open")).toBe(false);
    await up(on("empty", 0.5));
    expect(moves).toEqual([]);
  });

  it("is only for rows that can go somewhere, and not for the arrow, the dots or a field", async () => {
    const field = document.createElement("input");
    const { element, moves } = await app({
      canMove: (row) => row.id !== "note",
      renderRow: ({ id }) => (id === "n3" ? field : undefined),
    });
    await drag("note", on("empty", 0.5));
    down("note");
    await to(on("empty", 0.5));
    expect(partOf(element, "moving-name").matches(":popover-open")).toBe(false);
    await up(on("empty", 0.5));
    for (const [id, part] of [
      ["north", "arrow"],
      ["n0", "more"],
    ] as const) {
      send("pointerdown", on(id), "mouse", inside(item(id), `[part="${part}"]`));
      await to(on("empty", 0.5));
      await up(on("empty", 0.5));
    }
    send("pointerdown", on("n3"), "mouse", field);
    await to(on("empty", 0.5));
    await up(on("empty", 0.5));
    // The app has something of its own there.
    item("n0").addEventListener("pointerdown", prevent);
    await drag("n0", on("empty", 0.5));
    item("n0").removeEventListener("pointerdown", prevent);
    element.movable = false;
    await settled();
    await drag("n0", on("empty", 0.5));
    expect(moves).toEqual([]);
  });
});

customElements.define(
  "test-drag-form",
  class extends HTMLElement {
    connectedCallback(): void {
      this.style.height = "60px";
    }
  },
);
/** A form that is open under the two rows at the end. */
const withForms = (): Promise<App> =>
  app({
    data: DATA.map((row) => (row.children?.length ? row : { ...row, kind: "form" })),
    editWidgets: { form: "test-drag-form" },
    openRows: ["empty", "note"],
  });
const highOf = (element: Element): number => element.getBoundingClientRect().bottom;

describe("dragging a row past a form", () => {
  it("goes below the form, and not in a row that has nothing but a form", async () => {
    const { element, moves } = await withForms();
    down("north");
    await to(on("empty", 0.9));
    const line = partOf(element, "drop-line").getBoundingClientRect();
    expect(highOf(item("empty"))).toBeGreaterThan(
      highOf(inside(item("empty"), '[part="row"]')) + 4,
    );
    expect(Math.abs(line.top + line.height / 2 - highOf(item("empty")))).toBeLessThan(1.5);
    await up(on("empty", 0.9));
    expect(moves).toEqual(["north > top 2"]);
  });

  it("does not go in the form itself", async () => {
    const { element, moves } = await withForms();
    const { left, top, height } = inside(item("note"), '[part="form"]').getBoundingClientRect();
    const point = { x: left + 90, y: top + height / 2 };
    down("north");
    await to(point);
    expect(partOf(element, "moving-name").part.contains("moving-refused")).toBe(true);
    await up(point);
    expect(moves).toEqual([]);
  });
});

const scrolling = async (pageSize = 20): Promise<{ element: CuttleDataTree; pages: number[] }> => {
  const { element } = await app(
    { data: LONG, openRows: ["north", "south"], pageSize },
    "height: 200px; overflow: auto",
  );
  const pages: number[] = [];
  element.addEventListener("cuttle-page", (event) =>
    pages.push((event as CustomEvent<DataTreePageDetail>).detail.page),
  );
  return { element, pages };
};

describe("holding a dragged row somewhere", () => {
  it("opens a closed row also when the hand is not still", async () => {
    const { element } = await app();
    down("n0");
    await to(on("south", 0.5));
    for (let turn = 0; turn < 10; turn += 1) {
      await pause(100);
      const { x, y } = on("south", 0.5);
      send("pointermove", { x: x + (turn % 2) * 3, y });
    }
    expect(element.openRows).toEqual(["north", "south"]);
  });

  it("turns the page from right to left too, and shows the line at the other side", async () => {
    const { element } = await app({ data: LONG, pageSize: 3 });
    document.documentElement.dir = "rtl";
    try {
      await settled();
      const row = inside(item("n0"), '[part="row"]').getBoundingClientRect();
      down("n0");
      await to({ x: row.right - 90, y: on("n2", 0.9).y });
      const line = partOf(element, "drop-line").getBoundingClientRect();
      expect(Math.abs(line.left - row.left)).toBeLessThan(1);
      expect(line.right).toBeLessThan(row.right - 20);
      await to(onButton(item("north"), "previous"));
      const pager = pagerIn(item("north"));
      // There is nothing before the first page.
      expect(partOf(pager, "previous").part.contains("previous-over")).toBe(false);
      await to(onButton(item("north"), "next"));
      expect(partOf(pager, "next").part.contains("next-over")).toBe(true);
      await vi.waitFor(() => expect(shownIn(item("north"))).toBe("n3 n4 n5"), 2000);
    } finally {
      document.documentElement.dir = "";
    }
  });

  it("takes the focus along to another page", async () => {
    await app({ data: LONG, pageSize: 3 }).then(({ element }) =>
      element.addEventListener("cuttle-move", () => {
        // As the app would: to the second page.
        const [north, ...rest] = LONG;
        const [first, ...others] = north?.children ?? [];
        if (north && first)
          element.data = [{ ...north, children: others.toSpliced(3, 0, first) }, ...rest];
      }),
    );
    item("n0").focus();
    const held = item("n0");
    down("n0");
    await to(onButton(item("north"), "next"));
    await vi.waitFor(() => expect(shownIn(item("north"))).toBe("n3 n4 n5"), 2000);
    // Not on what does not show, and the browser takes a moment to see that.
    await pause(100);
    expect(document.activeElement).toBeInstanceOf(CuttleDataTreeItem);
    expect(document.activeElement).not.toBe(held);
    await to(on("n4", 0.1));
    await up(on("n4", 0.1));
    expect(shownIn(item("north"))).toBe("n0 n4 n5");
    expect(document.activeElement).toBe(item("n0"));
  });

  it("stops when the tree leaves the page", async () => {
    const { element, moves } = await app();
    down("n0");
    await to(on("empty", 0.5));
    element.remove();
    document.body.append(element);
    await settled();
    expect(item("n0").matches(":state(moving)")).toBe(false);
    await up(on("empty", 0.5));
    expect(moves).toEqual([]);
  });

  it("opens a closed row", async () => {
    const { element, moves } = await app();
    const opened = vi.fn();
    element.addEventListener("cuttle-open", opened);
    down("n0");
    await to(on("south", 0.5));
    expect(element.openRows).toEqual(["north"]);
    await vi.waitFor(() => expect(element.openRows).toEqual(["north", "south"]), 2000);
    expect(opened).toHaveBeenCalledOnce();
    await settled();
    await to(on("s1", 0.9));
    await up(on("s1", 0.9));
    expect(moves).toEqual(["n0 > south 2"]);
  });

  it("turns the page, one after the other, and keeps what is dragged", async () => {
    const { element, moves } = await app({
      data: [
        { id: "north", name: "North", children: many("n", 9) },
        { id: "south", name: "South", children: [] },
      ],
      pageSize: 3,
    });
    down("n1");
    await to(onButton(item("north"), "next"));
    expect(partOf(pagerIn(item("north")), "next").part.contains("next-over")).toBe(true);
    await vi.waitFor(() => expect(shownIn(item("north"))).toBe("n3 n4 n5"), 2000);
    await vi.waitFor(() => expect(shownIn(item("north"))).toBe("n6 n7 n8"), 2000);
    await settled();
    // There are no more, and the other one goes back.
    await to(onButton(item("north"), "previous"));
    await vi.waitFor(() => expect(shownIn(item("north"))).toBe("n3 n4 n5"), 2000);
    await settled();
    await to(on("n4", 0.1));
    expect(partOf(pagerIn(item("north")), "next").part.contains("next-over")).toBe(false);
    await up(on("n4", 0.1));
    expect(moves).toEqual(["n1 > north 3"]);
    // Nothing is left of the row that was held.
    expect(element.querySelectorAll("cuttle-data-tree-item[hidden]")).toHaveLength(0);
  });

  describe("in a tree that scrolls by itself", () => {
    it("turns the page with the pager that stays at the bottom, and does not scroll", async () => {
      const { element, pages } = await scrolling();
      down("n1");
      await to(onButton(item("north"), "next"));
      await vi.waitFor(() => expect(pages).toEqual([2]), 2000);
      expect(element.scrollTop).toBe(0);
    });

    it("does not scroll on the way to the pager, which would run away", async () => {
      const { element, pages } = await scrolling();
      const next = onButton(item("north"), "next");
      down("n1");
      await to({ x: next.x, y: next.y - 24 });
      await pause(150);
      await to(next);
      await vi.waitFor(() => expect(pages).toEqual([2]), 2000);
      expect(element.scrollTop).toBe(0);
    });

    it("turns the page with a pager at its own place near the edge, and does not scroll", async () => {
      const { element, pages } = await scrolling(4);
      const pager = pagerIn(item("north")).getBoundingClientRect();
      const { bottom } = element.getBoundingClientRect();
      // In view, and less than 40 pixels from the edge.
      expect(pager.bottom).toBeLessThan(bottom);
      expect(pager.top + pager.height / 2).toBeGreaterThan(bottom - 40);
      down("n1");
      await to(onButton(item("north"), "next"));
      await vi.waitFor(() => expect(pages).toEqual([2]), 2000);
      expect(element.scrollTop).toBe(0);
    });

    it("scrolls just above that pager, and goes on when the pager passes the pointer", async () => {
      const { element, pages } = await scrolling();
      down("n1");
      const { y } = onButton(item("north"), "next");
      await to({ x: on("n1").x, y: y - 24 });
      const end = element.scrollHeight - element.clientHeight;
      await vi.waitFor(() => expect(element.scrollTop).toBeGreaterThan(end - 2), 8000);
      expect(pages).toEqual([]);
    });

    it("follows when the reader scrolls with the wheel, and does not move the pointer", async () => {
      const { element } = await scrolling();
      const where = (): string => partOf(element, "drop-line").style.top;
      down("n1");
      await to(on("n2", 0.9));
      const before = where();
      element.scrollTop = 64;
      await vi.waitFor(() => expect(where()).not.toBe(before), 2000);
      expect(partOf(element, "drop-line").hidden).toBe(false);
    });

    it("scrolls up at the top, and not before the pointer has moved", async () => {
      const { element } = await scrolling();
      element.scrollTop = 300;
      await settled();
      const shown = [...element.querySelectorAll("cuttle-data-tree-item")].find(
        (one) => one.getBoundingClientRect().top >= element.getBoundingClientRect().top,
      ) as CuttleDataTreeItem;
      down(shown.value, "touch");
      await pause(500);
      expect(element.scrollTop).toBe(300);
      await to({ x: on(shown.value).x, y: element.getBoundingClientRect().top + 4 }, "touch");
      await vi.waitFor(() => expect(element.scrollTop).toBe(0), 4000);
    });
  });
});

const hold = async (id: string): Promise<Point> => {
  down(id, "touch");
  await pause(450);
  await settled();
  return on(id);
};

describe("dragging a row of a data tree with a finger", () => {
  it("scrolls when it moves at once", async () => {
    const { moves } = await app();
    down("n0", "touch");
    await to(on("empty", 0.5), "touch");
    await up(on("empty", 0.5), "touch");
    expect(moves).toEqual([]);
  });

  it("moves the row after holding still for a moment, without scrolling", async () => {
    const { element, moves } = await app();
    const touch = (): boolean =>
      element.dispatchEvent(new Event("touchmove", { bubbles: true, cancelable: true }));
    expect(touch()).toBe(true);
    await hold("n0");
    expect(item("n0").matches(":state(moving)")).toBe(true);
    expect(touch()).toBe(false);
    await to(on("empty", 0.5), "touch");
    await up(on("empty", 0.5), "touch");
    expect(moves).toEqual(["n0 > empty 0"]);
    expect(touch()).toBe(true);
  });

  it("opens the menu when it is let go without moving, and keeps it open", async () => {
    const { element, moves } = await app();
    const point = await hold("n0");
    await up(point, "touch");
    const menu = await vi.waitFor(() => inside(element, "cuttle-menu"));
    await vi.waitFor(() => expect((menu as HTMLElement & { open: boolean }).open).toBe(true));
    // Otherwise a browser sends a press of a mouse after it, which takes the focus.
    const ended = new Event("touchend", { bubbles: true, cancelable: true });
    expect(element.dispatchEvent(ended)).toBe(false);
    expect(element.dispatchEvent(new Event("touchend", { bubbles: true, cancelable: true }))).toBe(
      true,
    );
    expect([moves, item("n0").matches(":state(active)")]).toEqual([[], true]);
  });

  it("opens the menu of a row that only has items of the app", async () => {
    const { element, moves } = await app({
      movable: false,
      menuItems: () => [document.createElement("cuttle-menu-item")],
    });
    const point = await hold("n0");
    expect(partOf(element, "moving-name").matches(":popover-open")).toBe(false);
    await up(point, "touch");
    await vi.waitFor(() =>
      expect((inside(element, "cuttle-menu") as HTMLElement & { open: boolean }).open).toBe(true),
    );
    expect(moves).toEqual([]);
  });

  it("keeps the element under the finger, because a browser ends the drag without it", async () => {
    const { moves } = await app({
      data: [{ id: "north", name: "North", children: many("n", 9) }, ...many("t", 5)],
      pageSize: 3,
    });
    const held = item("n1");
    await hold("n1");
    const top = document.querySelector("cuttle-data-tree");
    if (!top) throw new Error("There is no tree");
    // The page of the top, so that the row around it goes away as well.
    await to(onButton(top, "next"), "touch");
    await vi.waitFor(() => expect(shownIn(top)).toBe("t2 t3 t4"), 2000);
    await settled();
    expect([held.isConnected, held.checkVisibility()]).toEqual([true, false]);
    await to(on("t3", 0.1), "touch");
    await up(on("t3", 0.1), "touch");
    expect([moves, held.isConnected]).toEqual([["n1 > top 4"], false]);
  });
});
