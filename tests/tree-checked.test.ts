/** Which rows of a tree are checked, when parents and children follow each other. */
import { describe, expect, it } from "vitest";

import { checkedRows, toggled, valuesOf } from "../src/internal/tree/checked.js";
import type { CheckRow, CheckRules } from "../src/internal/tree/checked.js";

const row = (key: string, items: readonly CheckRow[] = [], disabled = false): CheckRow => ({
  key,
  items,
  disabled,
});
const LINKED: CheckRules = { independent: false, endsOnly: false };
const FILES = [
  row("images", [row("logo"), row("holiday", [row("beach"), row("hotel")])]),
  row("readme"),
];
/** `x` for checked, `-` for half checked. */
const shown = (rows: readonly CheckRow[], values: readonly string[], rules = LINKED): string =>
  [...checkedRows(rows, values, rules)]
    .filter(([, state]) => state !== false)
    .map(([{ key }, state]) => `${key} ${state === "mixed" ? "-" : "x"}`)
    .join(", ");
const press = (
  rows: readonly CheckRow[],
  values: readonly string[],
  key: string,
  rules = LINKED,
): readonly string[] => toggled(rows, values, key, rules);

describe("rows that follow each other", () => {
  it("checks everything in a parent", () => {
    expect(shown(FILES, ["holiday"])).toBe("images -, holiday x, beach x, hotel x");
    expect(valuesOf(FILES, ["holiday"], LINKED)).toEqual(["holiday", "beach", "hotel"]);
  });

  it("checks a parent when everything in it is, and half checks it when some is", () => {
    expect(shown(FILES, ["beach"])).toBe("images -, holiday -, beach x");
    expect(shown(FILES, ["beach", "hotel", "logo"])).toBe(
      "images x, logo x, holiday x, beach x, hotel x",
    );
  });

  it("unchecks the parents of a row, and everything in it", () => {
    const all = press(FILES, [], "images");
    expect(all).toEqual(["images", "logo", "holiday", "beach", "hotel"]);
    expect(press(FILES, all, "beach")).toEqual(["logo", "hotel"]);
    expect(press(FILES, all, "holiday")).toEqual(["logo"]);
    expect(press(FILES, all, "images")).toEqual([]);
  });

  it("checks the rest of a row that is half checked", () => {
    expect(press(FILES, ["beach"], "holiday")).toEqual(["holiday", "beach", "hotel"]);
  });

  it("leaves a disabled row and what is in it alone, and does not count it", () => {
    const files = [
      row("images", [row("logo"), row("locked", [row("secret")], true), row("old", [], true)]),
    ];
    const all = press(files, ["old"], "images");
    expect(all).toEqual(["images", "logo", "old"]);
    expect(press(files, all, "images")).toEqual(["old"]);
    expect(shown(files, ["old"])).toBe("old x");
    // Its own children can still be checked.
    expect(press(files, [], "secret")).toEqual(["locked", "secret"]);
    expect(press(files, [], "locked")).toEqual([]);
  });

  it("treats a parent with only disabled rows as a row of its own", () => {
    const files = [row("images", [row("old", [], true)])];
    expect(press(files, [], "images")).toEqual(["images"]);
    expect(press(files, ["images"], "images")).toEqual([]);
  });

  it("checks a row that comes later when its parent was checked", () => {
    expect(shown([row("archive")], ["archive"])).toBe("archive x");
    expect(shown([row("archive", [row("new")])], ["archive"])).toBe("archive x, new x");
  });

  it("keeps values without a row, because that can come later", () => {
    expect(valuesOf(FILES, ["later", "logo"], LINKED)).toEqual(["logo", "later"]);
    expect(press(FILES, ["later"], "readme")).toEqual(["readme", "later"]);
  });
});

it("checks rows apart from each other when they are independent", () => {
  const rules = { independent: true, endsOnly: false };
  expect(shown(FILES, ["images", "beach"], rules)).toBe("images x, beach x");
  expect(press(FILES, ["beach"], "images", rules)).toEqual(["images", "beach"]);
  expect(press(FILES, ["images", "beach"], "images", rules)).toEqual(["beach"]);
});

it("does not check a parent when only ends can be chosen", () => {
  const rules = { independent: false, endsOnly: true };
  expect(shown(FILES, ["images", "logo", "beach", "hotel"], rules)).toBe(
    "logo x, beach x, hotel x",
  );
  expect(press(FILES, [], "images", rules)).toEqual([]);
  expect(shown([{ ...row("archive"), lazy: true }], ["archive"], rules)).toBe("");
  expect(press(FILES, ["logo"], "beach", rules)).toEqual(["logo", "beach"]);
});
