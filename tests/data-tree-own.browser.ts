/** What an app replaces in a data tree, and what the tree still does. */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";

import { CuttleDataTreeItem, CuttleDataTreePager } from "../src/data-tree.js";
import type { CuttleDataTree, DataTreeRow, DataTreeRowInfo } from "../src/data-tree.js";
import { setStyleTheme } from "../src/theme.js";
import { material2 } from "../src/themes/material-2.js";
import { inside, mount, rendered } from "./helpers.js";

beforeEach(() => setStyleTheme(material2));
afterEach(() => {
  document.body.innerHTML = "";
});

const DATA: readonly DataTreeRow[] = [
  {
    id: "places",
    name: "Places",
    kind: "layer",
    children: [
      { id: "harbor", name: "Harbor", kind: "layer" },
      { id: "pier", name: "Pier", kind: "layer", disabled: true },
    ],
  },
  { id: "notes", name: "Notes", kind: "layer" },
];
/** A layer of a map, with an eye instead of a checkbox, and a button that opens it. */
class Layer extends HTMLElement {
  row: DataTreeRow | undefined;
  given = 0;
  #info: DataTreeRowInfo | undefined;
  get info(): DataTreeRowInfo | undefined {
    return this.#info;
  }
  set info(info: DataTreeRowInfo | undefined) {
    this.#info = info;
    this.given += 1;
    if (!this.firstChild) {
      this.innerHTML = "<button class='eye'></button><button class='more'>More</button>";
      this.querySelector(".eye")?.addEventListener("click", () => this.#info?.choose());
      this.querySelector(".more")?.addEventListener("click", () => this.#info?.toggle());
    }
    const eye = this.querySelector(".eye");
    if (eye) eye.textContent = String(info?.checked);
  }
}
customElements.define("my-layer", Layer);
/** A row of ours with something before its text, and another name for a screen reader. */
class StarRow extends CuttleDataTreeItem {
  protected override get spoken(): string {
    return `${super.spoken}, with a star`;
  }
  protected override texts(): unknown {
    const star = document.createElement("b");
    star.part.add("star");
    star.textContent = "★";
    return [star, super.texts()];
  }
}
customElements.define("star-row", StarRow);
class WidePager extends CuttleDataTreePager {}
/** A row that shows something of its data, and its state. */
class DataRow extends CuttleDataTreeItem {
  protected override texts(): unknown {
    return `${String(this.row?.kind)} ${String(this.info?.checked)} ${String(this.isComing)}`;
  }
}
customElements.define("data-row", DataRow);
customElements.define("wide-pager", WidePager);

const settled = async (): Promise<void> => {
  for (let turn = 0; turn < 3; turn += 1)
    for (const element of document.body.querySelectorAll("*")) await rendered(element);
};
const tree = async (settings: Partial<CuttleDataTree> = {}): Promise<CuttleDataTree> => {
  const element = await mount<CuttleDataTree>(
    "<cuttle-data-tree label='Layers' multiple></cuttle-data-tree>",
  );
  Object.assign(element, { data: DATA, openRows: ["places"], ...settings });
  await settled();
  return element;
};
const item = (id: string): CuttleDataTreeItem => {
  const found = [...document.querySelectorAll("*")]
    .filter((one) => one instanceof CuttleDataTreeItem)
    .find(({ value }) => value === id);
  if (!found) throw new Error(`There is no row ${id}`);
  return found;
};
const layer = (id: string): Layer => {
  const found = item(id).querySelector<Layer>(":scope > my-layer");
  if (!found) throw new Error(`There is no layer ${id}`);
  return found;
};
const click = async (id: string, selector: string): Promise<void> => {
  const button = layer(id).querySelector(selector);
  if (button) await userEvent.click(button);
  await settled();
};

describe("a row that the app draws", () => {
  const OWN = { rowWidgets: { layer: "my-layer" } };

  it("gets its state, and again when that changes", async () => {
    const element = await tree({ ...OWN, checked: ["harbor"] });
    expect(layer("places").info).toMatchObject({
      canOpen: true,
      checked: true,
      count: 2,
      index: 0,
      isChosen: false,
      isDisabled: false,
      isOpen: true,
      level: 0,
    });
    expect(layer("pier").info).toMatchObject({
      checked: false,
      index: 1,
      isDisabled: true,
      level: 1,
    });
    Object.assign(element, { checked: [], openRows: [] });
    await settled();
    expect(layer("places").info).toMatchObject({ checked: false, isOpen: false });
  });

  it("only gets it when something in it is new", async () => {
    const element = await tree(OWN);
    const [places, notes] = [layer("places"), layer("notes")];
    const before = notes.given;
    element.checked = ["harbor"];
    await settled();
    element.data = [...DATA];
    await settled();
    expect(notes.given).toBe(before);
    expect(layer("places")).toBe(places);
  });

  it("can check and open the row, as the checkbox and the arrow do", async () => {
    const element = await tree(OWN);
    const events: string[] = [];
    for (const type of ["change", "cuttle-open", "cuttle-close", "cuttle-click"])
      element.addEventListener(type, () => events.push(type));
    await click("harbor", ".eye");
    expect(element.checked).toEqual(["places"]);
    expect(layer("harbor").textContent).toContain("true");
    await click("places", ".more");
    expect(element.openRows).toEqual([]);
    await click("places", ".more");
    expect(events).toEqual(["change", "cuttle-close", "cuttle-open"]);
    // The keyboard does the same, because nobody can find a button in a tree with a screen reader.
    item("harbor").focus();
    await userEvent.keyboard(" ");
    await settled();
    expect(layer("harbor").textContent).toContain("false");
    // What is disabled stays as it is.
    layer("pier").info?.choose();
    await settled();
    expect(layer("pier").info?.checked).toBe(false);
  });

  it("has no state of a checkbox when it has none", async () => {
    const element = await tree({ ...OWN, multiple: false, value: "harbor" });
    expect(layer("harbor").info).toMatchObject({ checked: undefined, isChosen: true });
    Object.assign(element, { multiple: true, endsOnly: true });
    await settled();
    expect(layer("places").info?.checked).toBeUndefined();
    expect(layer("harbor").info).toMatchObject({ checked: false, isChosen: false });
  });

  it("can be a function, which gets the same", async () => {
    const element = await tree({
      renderRow: ({ name }, { checked, level }) => `${name} ${String(checked)} ${level}`,
    });
    expect(item("harbor").textContent).toBe("Harbor false 1");
    element.checked = ["harbor"];
    await settled();
    expect(item("harbor").textContent).toBe("Harbor true 1");
  });
});

describe("elements that extend those of a data tree", () => {
  const OWN = { elements: { row: "star-row", pager: "wide-pager" }, pageSize: 1 };

  it("are what the tree makes, with the look of the theme and with all that it does", async () => {
    const element = await tree(OWN);
    expect(item("harbor").localName).toBe("star-row");
    expect(inside(item("harbor"), '[part="star"]').checkVisibility()).toBe(true);
    const { ariaChecked, ariaLabel } = (
      item("harbor") as unknown as { internals: ElementInternals }
    ).internals;
    expect([ariaLabel, ariaChecked]).toEqual(["Harbor, with a star", "false"]);
    expect(element.querySelectorAll("wide-pager")).toHaveLength(2);
    // The keyboard goes through them, and checks them.
    element.focus();
    await userEvent.keyboard("{ArrowDown} {ArrowDown}");
    await settled();
    expect(document.activeElement?.localName).toBe("wide-pager");
    expect(element.checked).toEqual(["places"]);
    await userEvent.keyboard("{PageDown}");
    await settled();
    expect(item("pier").localName).toBe("star-row");
  });

  it("have the data and the state of the row, also one that is still to come", async () => {
    const data = [{ id: "places", name: "Places", kind: "layer", total: 1 }];
    const element = await tree({ data, total: 2 });
    expect(element.querySelectorAll("cuttle-data-tree-item")).toHaveLength(3);
    element.elements = { row: "data-row" };
    await settled();
    expect(element.querySelectorAll("cuttle-data-tree-item")).toHaveLength(0);
    const shown = (): (string | undefined)[] =>
      [...element.querySelectorAll("data-row")].map((row) =>
        inside(row, '[part="row"]').textContent?.trim(),
      );
    const coming = "undefined undefined true";
    expect(shown()).toEqual(["layer false false", coming, coming]);
    element.checked = ["places"];
    await settled();
    expect(shown()[0]).toBe("layer true false");
  });

  it("can come later, and then take the place of ours", async () => {
    const element = await tree({ elements: { row: "late-row" } });
    expect(item("harbor").localName).toBe("cuttle-data-tree-item");
    item("harbor").focus();
    customElements.define("late-row", class extends CuttleDataTreeItem {});
    await vi.waitFor(() => expect(item("harbor").localName).toBe("late-row"));
    await settled();
    expect(document.activeElement).toBe(item("harbor"));
    expect(item("harbor").textContent).toBe("Harbor");
    element.elements = {};
    await settled();
    expect(item("harbor").localName).toBe("cuttle-data-tree-item");
  });

  it("have to extend ours, or ours stays", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const element = await tree({ elements: { row: "my-layer" } });
    element.checked = ["harbor"];
    await settled();
    expect(item("harbor").localName).toBe("cuttle-data-tree-item");
    expect(warn.mock.calls).toEqual([[expect.stringContaining('"my-layer"')]]);
    warn.mockRestore();
  });
});
