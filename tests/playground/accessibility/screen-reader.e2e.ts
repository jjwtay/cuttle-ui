/** Checks what the browser tells a screen reader. */

import type { Page } from "playwright";
import { describe, expect, it } from "vitest";

import { useBrowser } from "./browser.ts";
import { EVERYTHING } from "./examples/components.ts";
import { GRID } from "./examples/grids.ts";
import { COMBOBOX, MENU } from "./examples/popups.ts";
import { CHECKED_DATA_TREE, DATA_TREE, MOVING_DATA_TREE } from "./examples/trees.ts";

const show = useBrowser();

interface AxNode {
  readonly nodeId: string;
  readonly parentId?: string;
  readonly ignored: boolean;
  readonly role?: { readonly value: string };
  readonly name?: { readonly value: string };
  readonly properties?: readonly {
    readonly name: string;
    readonly value: { readonly value: unknown };
  }[];
}

/** What the browser tells a screen reader: the items of a list, with their names. */
const itemsOf = async (page: Page, list: string): Promise<readonly string[]> => {
  const session = await page.context().newCDPSession(page);
  const { nodes } = (await session.send("Accessibility.getFullAXTree")) as unknown as {
    nodes: readonly AxNode[];
  };
  const byId = new Map(nodes.map((node) => [node.nodeId, node]));
  const listOf = (node: AxNode): AxNode | undefined => {
    let parent = byId.get(node.parentId ?? "");
    while (parent && (parent.ignored || ["none", "generic"].includes(parent.role?.value ?? "")))
      parent = byId.get(parent.parentId ?? "");
    return parent;
  };
  return nodes
    .filter((node) => !node.ignored && listOf(node)?.role?.value === list)
    .map(({ role, name }) => `${role?.value} ${name?.value}`);
};

describe("what a screen reader gets", () => {
  it.each([
    ["tablist", EVERYTHING, ["tab A", "tab B"]],
    ["group", MENU, ["menuitemcheckbox Grid"]],
    ["menu", MENU, ["group Group", "separator ", "menuitem Delete"]],
    ["group", MENU.replace("checkbox", "radio"), ["menuitemradio Grid"]],
    [
      "listbox",
      `<cuttle-select label="Fruit"><cuttle-option value="a">Apple</cuttle-option></cuttle-select>`,
      ["option Apple"],
    ],
    [
      "list",
      "<cuttle-list><cuttle-list-item>A</cuttle-list-item><cuttle-list-item>B</cuttle-list-item></cuttle-list>",
      ["listitem ", "listitem "],
    ],
    [
      "tree",
      `<cuttle-tree label="A"><cuttle-tree-item open>B<cuttle-tree-item>C</cuttle-tree-item></cuttle-tree-item></cuttle-tree>`,
      ["treeitem B"],
    ],
    [
      "group",
      `<cuttle-tree label="A"><cuttle-tree-item open>B<cuttle-tree-item>C</cuttle-tree-item></cuttle-tree-item></cuttle-tree>`,
      ["treeitem C"],
    ],
    ["tree", DATA_TREE, ["treeitem Places", "treeitem Zone", "treeitem Closed", "treeitem Many"]],
    [
      "row",
      GRID,
      [
        "columnheader Id",
        "columnheader Name",
        "columnheader Age",
        "gridcell 1",
        "rowheader Ada",
        "gridcell 36",
        "gridcell 2",
        "rowheader Bo",
        "gridcell 41",
      ],
    ],
  ])("has the items in the %s", async (list, html, items) => {
    const page = await show(html, { theme: "material-2" });
    if (list === "listbox") await page.getByRole("combobox").click();
    expect(await itemsOf(page, list)).toEqual(items);
    await page.close();
  });
});

it("gives a screen reader the rows and the pager in a data tree, and the fields of a form", async () => {
  const page = await show(DATA_TREE, { theme: "material-2" });
  const items = await itemsOf(page, "group");
  // What is around the fields has no name.
  expect(items.filter((item) => !/^(?:generic|LabelText) $/.test(item)).toSorted()).toEqual([
    "slider Width",
    "textbox Title",
    "treeitem Harbor",
    // Without the rows that are still to come.
    "treeitem Many, page 1 of 3",
    "treeitem One",
    "treeitem Pier",
    "treeitem Two",
  ]);
  await page.close();
});

it("tells a screen reader which rows of a data tree are checked", async () => {
  const page = await show(CHECKED_DATA_TREE, { theme: "material-2" });
  const session = await page.context().newCDPSession(page);
  const { nodes } = (await session.send("Accessibility.getFullAXTree")) as unknown as {
    nodes: readonly AxNode[];
  };
  const stateOf = ({ properties = [] }: AxNode, wanted: string): string =>
    String(properties.find(({ name }) => name === wanted)?.value.value);
  const rows = nodes.filter(({ ignored, role }) => !ignored && role?.value === "treeitem");
  expect(
    rows.map((row) => `${row.name?.value}: ${stateOf(row, "checked")} ${stateOf(row, "disabled")}`),
  ).toEqual([
    "Roads: mixed undefined",
    "Water: true undefined",
    "Off: true true",
    "Far: false undefined",
    "Main roads: true undefined",
    "Paths: false undefined",
  ]);
  // The eye is only for the mouse, because the row says it already.
  expect(nodes.filter(({ ignored, role }) => !ignored && role?.value === "button")).toEqual([]);
  await page.close();
});

it("tells a screen reader that a row of a data tree has a menu, and what is in it", async () => {
  const page = await show(MOVING_DATA_TREE, { theme: "material-2" });
  const session = await page.context().newCDPSession(page);
  const { nodes } = (await session.send("Accessibility.getFullAXTree")) as unknown as {
    nodes: readonly AxNode[];
  };
  const shown = nodes.filter(({ ignored }) => !ignored);
  const pier = shown.find(({ name, role }) => role?.value === "treeitem" && name?.value === "Pier");
  expect(pier?.properties?.find(({ name }) => name === "hasPopup")?.value.value).toBe("menu");
  // The dots are only for the mouse, because the row says it already.
  expect(shown.filter(({ role }) => role?.value === "button")).toEqual([]);
  await page.locator("#moves").evaluate((tree: HTMLElement) => tree.focus());
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Alt+Enter");
  await page.waitForTimeout(400);
  expect(await itemsOf(page, "menu")).toEqual([
    "menuitem Rename",
    "separator ",
    "menuitem Move to top",
    "menuitem Move up",
    "menuitem Move down",
    "menuitem Move to bottom",
    "separator ",
    "menuitem Move to position…",
    "menuitem Move to folder…",
  ]);
  const keys = page.locator("[aria-keyshortcuts]");
  expect(
    await keys.evaluateAll((all) => all.map((one) => one.getAttribute("aria-keyshortcuts"))),
  ).toEqual(["Alt+Home", "Alt+ArrowUp", "Alt+ArrowDown", "Alt+End"]);
  await page.close();
});

it("tells a screen reader which choice of a combobox is current", async () => {
  const page = await show(COMBOBOX, { theme: "shadcn", color: "light" });
  await page.locator("#input").click();
  await page.keyboard.type("ban");
  await page.waitForTimeout(100);
  const session = await page.context().newCDPSession(page);
  const { nodes } = (await session.send("Accessibility.getFullAXTree")) as unknown as {
    nodes: readonly {
      readonly role?: { readonly value: string };
      readonly name?: { readonly value: string };
      readonly description?: { readonly value: string };
      readonly backendDOMNodeId?: number;
      readonly properties?: readonly {
        readonly name: string;
        readonly value: {
          readonly relatedNodes?: readonly { readonly backendDOMNodeId: number }[];
        };
      }[];
    }[];
  };
  const box = nodes.find(({ role }) => role?.value === "combobox");
  expect(box?.name?.value).toBe("Fruit");
  expect(box?.description?.value).toBe("Apple");
  const [current] =
    box?.properties?.find(({ name }) => name === "activedescendant")?.value.relatedNodes ?? [];
  const option = nodes.find(({ backendDOMNodeId: id }) => id === current?.backendDOMNodeId);
  expect([option?.role?.value, option?.name?.value]).toEqual(["option", "Banana"]);
  await page.close();
});
