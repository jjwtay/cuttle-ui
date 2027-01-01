/** Which rows of a data tree are checked, also when the app has not handed in all of them. */
import { describe, expect, it } from "vitest";

import { checksOf, listsOf, pressed } from "../src/internal/data-tree/checks.js";
import type { CheckLists } from "../src/internal/data-tree/checks.js";
import type { DataTreeRow } from "../src/internal/data-tree/data.js";
import type { CheckRules } from "../src/internal/tree/checked.js";

const row = (
  id: string,
  children?: readonly DataTreeRow[],
  more: Partial<DataTreeRow> = {},
): DataTreeRow => ({ id, name: id, ...(children && { children }), ...more });
const LINKED: CheckRules = { independent: false, endsOnly: false };
const FILES = [
  row("images", [row("logo"), row("holiday", [row("beach"), row("hotel")])]),
  row("readme"),
];
/** Two of five places have come. */
const PARTLY = [row("places", [row("harbor"), row("pier")], { total: 5 })];

/** What is checked before the dash, and what in that is not after it. */
const lists = (text: string): CheckLists => {
  const [checked = [], unchecked = []] = text
    .split("-")
    .map((ids) => ids.split(" ").filter(Boolean));
  return { checked, unchecked };
};
const write = ({ checked, unchecked }: CheckLists): string =>
  [checked.join(" "), ...(unchecked.length > 0 ? [`- ${unchecked.join(" ")}`] : [])]
    .join(" ")
    .trim();
/** `x` for checked, `-` for half checked. */
const shown = (data: readonly DataTreeRow[], text: string, rules = LINKED): string =>
  [...checksOf(data, lists(text), rules)]
    .filter(([, { state }]) => state !== false)
    .map(([id, { state }]) => `${id} ${state === "mixed" ? "-" : "x"}`)
    .join(", ");
const press = (data: readonly DataTreeRow[], text: string, id: string, rules = LINKED): string =>
  write(pressed(data, lists(text), id, rules));

describe("rows that follow each other", () => {
  it("are all checked in a checked parent, and the list only has that", () => {
    expect(press(FILES, "", "images")).toBe("images");
    expect(shown(FILES, "images")).toBe("images x, logo x, holiday x, beach x, hotel x");
  });

  it("leave a parent half checked when only some are", () => {
    expect(shown(FILES, "beach")).toBe("images -, holiday -, beach x");
    expect(press(FILES, "beach", "holiday")).toBe("holiday");
  });

  it("check a parent when all of them are, in the shortest way", () => {
    expect(press(FILES, "beach", "hotel")).toBe("holiday");
    expect(press(FILES, "holiday", "logo")).toBe("images");
  });

  it("are all but one when that is unchecked", () => {
    const all = press(FILES, "images", "beach");
    expect(all).toBe("images - beach");
    expect(shown(FILES, all)).toBe("images -, logo x, holiday -, hotel x");
    // Without the last one there is nothing left to say about the parent.
    expect(press(FILES, all, "hotel")).toBe("images - holiday");
    expect(press(FILES, "images - holiday", "logo")).toBe("");
  });

  it("are unchecked with their parent, and forget what was different in it", () => {
    expect(press(FILES, "images", "images")).toBe("");
    expect(press(FILES, "images - beach", "images")).toBe("images");
  });

  it("do not change a disabled one or what is in it, which does not count either", () => {
    const files = [
      row("images", [
        row("logo"),
        row("locked", [row("secret")], { disabled: true }),
        row("old", [], { disabled: true }),
      ]),
    ];
    expect(press(files, "old", "images")).toBe("images - locked");
    expect(shown(files, "images old - locked")).toBe("images x, logo x, old x");
    // The same again, with the lists that came out of it.
    expect(press(files, "images - locked", "images")).toBe("old");
    expect(press(files, "", "locked")).toBe("");
    expect(shown(files, press(files, "", "secret"))).toBe("locked x, secret x");
  });

  it("only count once when two have the same id, as in the tree", () => {
    const files = [row("images", [row("logo")]), row("other", [row("logo"), row("beach")])];
    expect(shown(files, "other")).toBe("other x, beach x");
    expect(press(files, "other", "logo")).toBe("images other");
  });

  it("follow a checked parent when they come later", () => {
    expect(shown([row("images", [row("new")])], "images")).toBe("images x, new x");
  });
});

describe("rows that are still to come", () => {
  it("count for a parent: all of those that are there are not all", () => {
    expect(press(PARTLY, "harbor", "pier")).toBe("harbor pier");
    expect(shown(PARTLY, "harbor pier")).toBe("places -, harbor x, pier x");
  });

  it("are checked with their parent, and stay so when one that is there is unchecked", () => {
    expect(press(PARTLY, "", "places")).toBe("places");
    const rest = press(PARTLY, press(PARTLY, "places", "harbor"), "pier");
    expect(rest).toBe("places - harbor pier");
    expect(shown(PARTLY, rest)).toBe("places -");
    // That is what the next row gets.
    expect(checksOf(PARTLY, lists(rest), LINKED).get("places")?.rest).toBe(true);
  });

  it("make a parent checked when the last one has come", () => {
    const [places] = PARTLY;
    const all = [{ ...places, total: 2 } as DataTreeRow];
    expect(shown(all, "harbor pier")).toBe("places x, harbor x, pier x");
  });

  it("stay in the lists when the app knows them already", () => {
    expect(press(FILES, "later - other", "readme")).toBe("readme later - other");
    expect(write(listsOf(FILES, lists("later"), LINKED))).toBe("later");
  });
});

it("checks rows apart from each other when they are independent", () => {
  const rules = { independent: true, endsOnly: false };
  expect(shown(FILES, "images beach", rules)).toBe("images x, beach x");
  expect(press(FILES, "beach", "images", rules)).toBe("images beach");
  expect(press(FILES, "images beach", "images", rules)).toBe("beach");
  expect(press(PARTLY, "harbor", "pier", rules)).toBe("harbor pier");
});

it("does not check a parent when only ends can be checked", () => {
  const rules = { independent: false, endsOnly: true };
  expect(shown(FILES, "images logo beach hotel", rules)).toBe("logo x, beach x, hotel x");
  expect(press(FILES, "", "images", rules)).toBe("");
  expect(press(FILES, "logo", "beach", rules)).toBe("logo beach");
  // Also one of which no row has come yet.
  expect(press([row("places", [], { total: 5 })], "", "places", rules)).toBe("");
});
