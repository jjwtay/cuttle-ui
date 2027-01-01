/** The checkboxes of a data tree, and what an app hears of them. */
import { afterEach, beforeEach, describe, expect, expectTypeOf, it, vi } from "vitest";
import { userEvent } from "vitest/browser";

import type {
  CuttleDataTree,
  CuttleDataTreeItem,
  DataTreeChangeDetail,
  DataTreeRow,
} from "../src/data-tree.js";
import "../src/data-tree.js";
import { setStyleTheme } from "../src/theme.js";
import { material2 } from "../src/themes/material-2.js";
import { inside, mount, rendered } from "./helpers.js";

beforeEach(() => setStyleTheme(material2));
afterEach(() => {
  document.body.innerHTML = "";
});

const many = (id: string, count: number): DataTreeRow[] =>
  Array.from({ length: count }, (_, at) => ({ id: `${id}${at}`, name: `${id} ${at}` }));
/** A folder in which only the first rows have come. */
const some = (count: number, total = 60): DataTreeRow[] => [
  { id: "places", name: "Places", total, children: many("p", count) },
];
const DATA: readonly DataTreeRow[] = [
  {
    id: "places",
    name: "Places",
    children: [
      { id: "harbor", name: "Harbor" },
      { id: "old", name: "Old", children: [{ id: "pier", name: "Pier" }] },
      { id: "locked", name: "Locked", disabled: true },
    ],
  },
  { id: "notes", name: "Notes" },
];

const settled = async (): Promise<void> => {
  for (let turn = 0; turn < 3; turn += 1)
    for (const element of document.body.querySelectorAll("*")) await rendered(element);
};
const tree = async (settings: Partial<CuttleDataTree> = {}): Promise<CuttleDataTree> => {
  const element = await mount<CuttleDataTree>(
    "<cuttle-data-tree label='Layers' multiple></cuttle-data-tree>",
  );
  Object.assign(element, { data: DATA, openRows: ["places", "old"], ...settings });
  await settled();
  return element;
};
const item = (id: string): CuttleDataTreeItem => {
  const found = [...document.querySelectorAll<CuttleDataTreeItem>("cuttle-data-tree-item")].find(
    ({ value }) => value === id,
  );
  if (!found) throw new Error(`There is no row ${id}`);
  return found;
};
const told = (element: Element): ElementInternals =>
  (element as unknown as { internals: ElementInternals }).internals;
const checks = (...ids: readonly string[]): (string | null)[] =>
  ids.map((id) => told(item(id)).ariaChecked);
const click = async (id: string, part: string): Promise<void> => {
  await userEvent.click(inside(item(id), `[part="${part}"]`));
  await settled();
};
const press = async (id: string, keys: string): Promise<void> => {
  item(id).focus();
  await userEvent.keyboard(keys);
  await settled();
};
/** A click of a mouse at this place, from the left of the page. */
const clickAt = async (target: Element, clientX: number): Promise<void> => {
  target.dispatchEvent(new MouseEvent("click", { clientX, bubbles: true, composed: true }));
  await settled();
};
/** What comes with each `change`. */
const changesOf = (element: Element): DataTreeChangeDetail[] => {
  const details: DataTreeChangeDetail[] = [];
  element.addEventListener("change", (event) =>
    details.push((event as CustomEvent<DataTreeChangeDetail>).detail),
  );
  return details;
};

describe("checking rows of a data tree", () => {
  it("checks everything in a row, and half checks what is around it", async () => {
    const element = await tree();
    expect(checks("places", "harbor", "old")).toEqual(["false", "false", "false"]);
    await click("old", "text");
    expect(checks("places", "harbor", "old", "pier")).toEqual(["mixed", "false", "true", "true"]);
    expect([element.checked, element.unchecked]).toEqual([["old"], []]);
    await click("places", "checkbox");
    await click("pier", "checkbox");
    expect([element.checked, element.unchecked]).toEqual([["places"], ["old", "locked"]]);
    expect(checks("places", "harbor", "old", "pier")).toEqual(["mixed", "true", "false", "false"]);
  });

  it("shows what the app says, without an event", async () => {
    const element = await tree({ checked: ["places"], unchecked: ["pier"] });
    const details = changesOf(element);
    expect(checks("places", "harbor", "old", "locked")).toEqual(["mixed", "true", "false", "true"]);
    Object.assign(element, { checked: [], unchecked: [] });
    await settled();
    expect(checks("places", "harbor")).toEqual(["false", "false"]);
    expect(details).toEqual([]);
  });

  it("has Space and the checkbox for that, and a press for what the app wants", async () => {
    const element = await tree();
    const pressed: string[] = [];
    element.addEventListener("cuttle-click", (event) => {
      pressed.push((event as CustomEvent<DataTreeChangeDetail>).detail.row.id);
      event.preventDefault();
    });
    await click("harbor", "text");
    await press("harbor", "{Enter}");
    expect(pressed).toEqual(["harbor", "harbor"]);
    expect(checks("harbor")).toEqual(["false"]);
    await press("harbor", " ");
    expect(checks("harbor")).toEqual(["true"]);
    await click("harbor", "checkbox");
    expect(checks("harbor")).toEqual(["false"]);
    expect(pressed).toHaveLength(2);
  });

  it("also has what is right beside the checkbox, but not the form under it", async () => {
    customElements.define("my-note", class extends HTMLElement {});
    const data = [{ id: "a", name: "A", kind: "note" }];
    const element = await tree({ data, openRows: ["a"], editWidgets: { note: "my-note" } });
    const pressed = vi.fn();
    element.addEventListener("cuttle-click", pressed);
    const box = inside(item("a"), '[part="checkbox"]').getBoundingClientRect();
    const row = inside(item("a"), '[part="row"]');
    await clickAt(row, box.right + 5);
    expect([checks("a"), pressed.mock.calls.length]).toEqual([["true"], 0]);
    await clickAt(row, box.right + 9);
    expect([checks("a"), pressed.mock.calls.length]).toEqual([["false"], 1]);
    const form = element.querySelector("my-note");
    if (form) await clickAt(form, box.left + 2);
    expect([checks("a"), pressed.mock.calls.length]).toEqual([["false"], 1]);
  });

  it("leaves a disabled row alone, which can still be opened", async () => {
    const data = [{ id: "a", name: "A", disabled: true, children: many("in", 2) }];
    const element = await tree({ data, openRows: [] });
    const details = changesOf(element);
    const pressed = vi.fn();
    element.addEventListener("cuttle-click", pressed);
    await press("a", " {Enter}");
    await click("a", "checkbox");
    await click("a", "text");
    expect([checks("a"), details, pressed.mock.calls]).toEqual([["false"], [], []]);
    expect(told(item("a")).ariaDisabled).toBe("true");
    await press("a", "{ArrowRight}");
    expect(element.openRows).toEqual(["a"]);
  });

  it("tells a screen reader that several can be checked, and not that one is selected", async () => {
    const element = await tree({ value: "harbor" });
    expect(inside(element, '[part="base"]').ariaMultiSelectable).toBe("true");
    expect(told(item("harbor")).ariaSelected).toBeNull();
    element.multiple = false;
    await settled();
    expect(inside(element, '[part="base"]').ariaMultiSelectable).not.toBe("true");
    expect([told(item("harbor")).ariaSelected, ...checks("harbor")]).toEqual(["true", null]);
  });

  it("checks rows apart from each other when they are independent", async () => {
    const element = await tree({ independent: true });
    await press("places", " ");
    expect([element.checked, element.unchecked]).toEqual([["places"], []]);
    expect(checks("places", "harbor")).toEqual(["true", "false"]);
  });

  it("only has checkboxes for ends, when only those can be chosen, and opens the others", async () => {
    const element = await tree({ endsOnly: true });
    expect(item("places").shadowRoot?.querySelector('[part="checkbox"]')).toBeNull();
    expect(checks("places", "harbor")).toEqual([null, "false"]);
    await click("old", "text");
    expect(element.openRows).toEqual(["places"]);
    await press("old", " ");
    expect(element.openRows).toEqual(["places", "old"]);
    await press("pier", " ");
    expect(element.checked).toEqual(["pier"]);
    // The same without checkboxes.
    Object.assign(element, { multiple: false, value: "" });
    await settled();
    await click("places", "text");
    expect([element.openRows, element.value]).toEqual([["old"], ""]);
  });

  it("has Tab at the first row that is checked", async () => {
    await tree({ checked: ["harbor", "notes"] });
    expect(item("harbor").tabIndex).toBe(0);
  });
});

describe("checked rows that have not come yet", () => {
  it("count for what is around them", async () => {
    const element = await tree({ data: some(2, 3), openRows: ["places"] });
    await press("p0", " ");
    await press("p1", " ");
    expect(checks("places")).toEqual(["mixed"]);
    expect(element.checked).toEqual(["p0", "p1"]);
    element.data = some(3, 3);
    await settled();
    await press("p2", " ");
    expect([checks("places"), element.checked]).toEqual([["true"], ["places"]]);
  });

  it("are checked when they come, and already look like it", async () => {
    const element = await tree({ data: some(0), openRows: ["places"] });
    await press("places", " ");
    const [coming] = item("places").items;
    expect(coming && inside(coming, '[part="base"]').matches("[data-checked]")).toBe(true);
    element.data = some(25);
    await settled();
    await press("p1", " ");
    expect(checks("p0", "p1", "places")).toEqual(["true", "false", "mixed"]);
    expect([element.checked, element.unchecked]).toEqual([["places"], ["p1"]]);
  });
});

describe("what an app can do with a change of a data tree", () => {
  it("gets what the reader did, what follows from it, and the result", async () => {
    const element = await tree();
    const details = changesOf(element);
    await press("old", " ");
    const [detail] = details;
    expect([detail?.row.id, detail?.parents.map(({ id }) => id), detail?.index]).toEqual([
      "old",
      ["places"],
      1,
    ]);
    expect(detail?.state).toBe(true);
    expect(detail?.changes.map(({ row, state }) => [row.id, state])).toEqual([
      ["places", "mixed"],
      ["old", true],
      ["pier", true],
    ]);
    expect([detail?.checked, detail?.unchecked]).toEqual([["old"], []]);
    // They are the objects of the app.
    expect(detail?.row).toBe(DATA[0]?.children?.[1]);
  });

  it("hears input outside of a shadow root, and change only in it, as in a browser", async () => {
    const element = await tree();
    const events: string[] = [];
    for (const type of ["input", "change"])
      element.addEventListener(type, ({ bubbles, composed }) =>
        events.push(`${type} ${String(bubbles)} ${String(composed)}`),
      );
    await press("harbor", " ");
    expect(events).toEqual(["input true true", "change true false"]);
  });

  it("can set a flag on each row in its data, and hand that in", async () => {
    const element = await tree();
    element.addEventListener("change", (event) => {
      const { changes } = (event as CustomEvent<DataTreeChangeDetail>).detail;
      const states = new Map(changes.map(({ row, state }) => [row.id, state]));
      const update = (row: DataTreeRow): DataTreeRow => ({
        ...row,
        ...(states.has(row.id) && { visible: states.get(row.id) !== false }),
        ...(row.children && { children: row.children.map(update) }),
      });
      element.data = element.data.map(update);
    });
    await press("old", " ");
    expect(element.data[0]).toMatchObject({
      visible: true,
      children: [{ id: "harbor" }, { id: "old", visible: true }, { id: "locked" }],
    });
    expect(element.data[0]?.children?.[0]).not.toHaveProperty("visible");
    expect(checks("places", "old", "pier")).toEqual(["mixed", "true", "true"]);
  });

  it("can keep the lists, and decide about them itself", async () => {
    const element = await tree();
    // This app allows one at a time.
    element.addEventListener("change", (event) => {
      const { row, state } = (event as CustomEvent<DataTreeChangeDetail>).detail;
      Object.assign(element, { checked: state ? [row.id] : [], unchecked: [] });
    });
    await press("harbor", " ");
    await press("notes", " ");
    expect(element.checked).toEqual(["notes"]);
    expect(checks("harbor", "notes")).toEqual(["false", "true"]);
  });

  it("can send one command for thousands of rows, of which it has a few", async () => {
    const data = [{ id: "places", name: "Places", total: 3200, children: many("p", 25) }];
    const element = await tree({ data, openRows: ["places"] });
    const commands: unknown[] = [];
    element.addEventListener("change", (event) => {
      const { checked, row, state, unchecked } = (event as CustomEvent<DataTreeChangeDetail>)
        .detail;
      commands.push([row.id, state, checked, unchecked]);
    });
    await press("places", " ");
    await press("p7", " ");
    expect(commands).toEqual([
      ["places", true, ["places"], []],
      ["p7", false, ["places"], ["p7"]],
    ]);
  });

  it("gets the same for one choice: the row before, and the new one", async () => {
    const element = await tree({ multiple: false, value: "harbor" });
    const details = changesOf(element);
    await click("notes", "text");
    expect(details[0]?.changes.map(({ row, state }) => [row.id, state])).toEqual([
      ["harbor", false],
      ["notes", true],
    ]);
    // Without checkboxes, the lists stay as the app has them.
    expect([details[0]?.checked, details[0]?.unchecked]).toEqual([[], []]);
  });

  it("has types for it", () => {
    expectTypeOf<DataTreeChangeDetail["state"]>().toEqualTypeOf<boolean>();
    expectTypeOf<DataTreeChangeDetail["checked"]>().toEqualTypeOf<readonly string[]>();
    expectTypeOf<DataTreeChangeDetail["changes"][number]["state"]>().toEqualTypeOf<
      boolean | "mixed"
    >();
  });
});
