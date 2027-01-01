/**
 * The code in the guide of the data tree works, for each way that an app can keep its data. It is
 * taken from the guide, and runs with a real tree.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";

import { CuttleDataTreeItem } from "../src/data-tree.js";
import type { CuttleDataTree, DataTreeData, DataTreeRow } from "../src/data-tree.js";
import { setStyleTheme } from "../src/theme.js";
import { material2 } from "../src/themes/material-2.js";
import { inside, mount, rendered } from "./helpers.js";

const path: string = "../docs/data-tree.md?raw";
const { default: guide } = (await import(/* @vite-ignore */ path)) as { readonly default: string };

/** All code for JavaScript under this title, until the next one. */
const codeUnder = (title: string): string => {
  const [, after] = guide.split(new RegExp(`^#+ ${title}\\n`, "m"));
  if (after === undefined) throw new Error(`The guide has nothing about ${title}`);
  const [text = ""] = after.split(/^#+ /m);
  return [...text.matchAll(/^```js\n(.*?)^```/gms)].map(([, code]) => code).join("\n");
};
const HELPER = codeUnder("Changing the rows in a folder");

beforeEach(() => setStyleTheme(material2));
afterEach(() => {
  vi.unstubAllGlobals();
  document.body.innerHTML = "";
});

const settled = async (): Promise<void> => {
  for (let turn = 0; turn < 3; turn += 1)
    for (const element of document.body.querySelectorAll("*")) await rendered(element);
};
/** Runs it as the script of a page with one tree in it. */
const run = async (attributes: string, ...code: readonly string[]): Promise<CuttleDataTree> => {
  const tree = await mount<CuttleDataTree>(
    `<cuttle-data-tree label="Layers" ${attributes}></cuttle-data-tree>`,
  );
  const script = ['const tree = document.querySelector("cuttle-data-tree");', ...code].join("\n");
  const address = URL.createObjectURL(new Blob([script], { type: "text/javascript" }));
  await import(/* @vite-ignore */ address);
  URL.revokeObjectURL(address);
  tree.openRows = ["north", "south"];
  await settled();
  return tree;
};
/** Such as `north(pier beach) south()`. */
const outline = (data: DataTreeData): string =>
  data
    .map(({ children, id }) =>
      children ? `${id}(${children.map((one) => one.id).join(" ")})` : id,
    )
    .join(" ");

const item = (id: string): CuttleDataTreeItem => {
  const found = [...document.querySelectorAll("*")]
    .filter((one) => one instanceof CuttleDataTreeItem)
    .find(({ value }) => value === id);
  if (!found) throw new Error(`There is no row ${id}`);
  return found;
};
const press = async (id: string, keys: string): Promise<void> => {
  item(id).focus();
  await userEvent.keyboard(keys);
  await settled();
};
/** Drags a row to this part of the height of another one. */
const drag = async (id: string, over: string, part: number): Promise<void> => {
  const row = inside(item(id), '[part="text"]');
  const { height, left, top } = inside(item(over), '[part="row"]').getBoundingClientRect();
  const point = { clientX: left + 90, clientY: top + height * part };
  const send = (type: string, at: Element, far = 0): boolean =>
    at.dispatchEvent(
      new PointerEvent(type, {
        ...point,
        clientX: point.clientX + far,
        pointerId: 7,
        pointerType: "mouse",
        bubbles: true,
        cancelable: true,
        composed: true,
      }),
    );
  send("pointerdown", row, 40);
  send("pointermove", row, 20);
  send("pointermove", row);
  await settled();
  send("pointerup", row);
  await settled();
};

describe("the code in the guide for another order", () => {
  it.each(["Rows in rows", "A flat list", "A number for the order"])(
    "moves in: %s",
    async (way) => {
      const tree = await run("movable", HELPER, codeUnder(way));
      expect(outline(tree.data)).toBe("north(pier beach tower) south(mill)");
      await press("pier", "{Alt>}{End}{/Alt}");
      expect(outline(tree.data)).toBe("north(beach tower pier) south(mill)");
      await press("pier", "{Alt>}{ArrowUp}{/Alt}");
      expect(outline(tree.data)).toBe("north(beach pier tower) south(mill)");
      // Above a row in another folder, and into an empty one.
      await drag("mill", "pier", 0.1);
      expect(outline(tree.data)).toBe("north(beach mill pier tower) south()");
      await drag("beach", "south", 0.5);
      expect(outline(tree.data)).toBe("north(mill pier tower) south(beach)");
      // A folder takes along what is in it.
      await press("south", "{Alt>}{Home}{/Alt}");
      expect(outline(tree.data)).toBe("south(beach) north(mill pier tower)");
      await press("mill", "{Alt>}{ArrowDown}{/Alt}");
      expect(outline(tree.data)).toBe("south(beach) north(pier mill tower)");
    },
  );
});

const FOLDERS = `tree.data = [
  { id: "north", name: "North", visible: false, children: [
    { id: "pier", name: "Pier", visible: false }, { id: "beach", name: "Beach", visible: true }] },
  { id: "south", name: "South", visible: false, children: [] },
];`;
const flagsIn = (data: DataTreeData): string =>
  data
    .flatMap((row) => [row, ...(row.children ?? [])])
    .filter((row) => Reflect.get(row, "visible") === true)
    .map(({ id }) => id)
    .join(" ");

describe("the code in the guide for what is checked", () => {
  it("sets a flag in each row", async () => {
    const tree = await run("multiple", FOLDERS, HELPER, codeUnder("A flag in each row"));
    await press("pier", " ");
    expect(flagsIn(tree.data)).toBe("north pier beach");
    await press("north", " ");
    expect(flagsIn(tree.data)).toBe("");
    await press("beach", " ");
    // Half checked counts as visible here, or the folder would hide what is in it.
    expect(flagsIn(tree.data)).toBe("north beach");
  });

  it("keeps the two lists", async () => {
    localStorage.removeItem("layers");
    const code = [FOLDERS, codeUnder("Two lists")];
    const first = await run("multiple", ...code);
    await press("north", " ");
    await press("beach", " ");
    expect([first.checked, first.unchecked]).toEqual([["north"], ["beach"]]);
    const second = await run("multiple", ...code);
    expect([second.checked, second.unchecked]).toEqual([["north"], ["beach"]]);
    localStorage.removeItem("layers");
  });
});

/** How many places of the server show. */
const shown = (): number =>
  [...document.querySelectorAll("*")].filter(
    (one) => one instanceof CuttleDataTreeItem && one.value.startsWith("place-"),
  ).length;

describe("the code in the guide for a server", () => {
  const ALL = Array.from({ length: 60 }, (_, at): DataTreeRow => ({
    id: `place-${at}`,
    name: `Place ${at}`,
  }));
  interface Asked {
    readonly address: string;
    readonly body: unknown;
  }
  /** A server with 60 rows in the first folder. */
  const server = (): readonly Asked[] => {
    const asked: Asked[] = [];
    vi.stubGlobal("fetch", async (address: string, { body }: RequestInit = {}) => {
      const isMove = typeof body === "string";
      asked.push({ address, body: isMove ? JSON.parse(body) : undefined });
      // It answers a move with the folders that are not the same any more.
      if (isMove) return { ok: true, json: async () => [{ id: "north", total: 60 }] };
      const { searchParams } = new URL(address, location.href);
      const [first, last] = [Number(searchParams.get("first")), Number(searchParams.get("last"))];
      return { ok: true, json: async () => ALL.slice(first, last + 1) };
    });
    return asked;
  };

  it("loads what is missing, and puts each row at its place", async () => {
    const asked = server();
    const tree = await run("", HELPER, codeUnder("Rows from a server"));
    await vi.waitFor(() => expect(shown()).toBe(25));
    expect(asked.map(({ address }) => address)).toEqual(["/layers/north?first=0&last=24"]);
    await press("place-3", "{PageDown}");
    await vi.waitFor(() => expect(shown()).toBe(25));
    expect(tree.data[0]?.children?.[30]?.id).toBe("place-30");
    expect(asked).toHaveLength(2);
  });

  it("tells it about a move, and asks for the rows again", async () => {
    const asked = server();
    const tree = await run(
      "movable",
      HELPER,
      codeUnder("Rows from a server"),
      codeUnder("A server"),
    );
    await vi.waitFor(() => expect(shown()).toBe(25));
    await press("place-3", "{Alt>}{End}{/Alt}");
    await vi.waitFor(() => expect(asked).toHaveLength(3));
    expect(asked[1]).toEqual({
      address: "/layers/place-3",
      body: { parent: "north", index: 59 },
    });
    expect(asked[2]?.address).toBe("/layers/north?first=0&last=24");
    await vi.waitFor(() => expect(shown()).toBe(25));
    expect(tree.data[0]?.total).toBe(60);
  });
});
