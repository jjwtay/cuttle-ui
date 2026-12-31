/** What makes an app take less room: extra small buttons and toggles, and a skinny app bar. */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { CuttleAppBar } from "../src/app-bar.js";
import "../src/app-bar.js";
import type { CuttleButton } from "../src/button.js";
import "../src/button.js";
import "../src/button-group.js";
import "../src/combobox.js";
import "../src/date-picker.js";
import "../src/date-range-picker.js";
import "../src/color-picker.js";
import "../src/date-time-picker.js";
import "../src/file-field.js";
import "../src/menu.js";
import "../src/popover.js";
import "../src/select.js";
import "../src/text-field.js";
import "../src/textarea.js";
import { setStyleTheme } from "../src/theme.js";
import { material2 } from "../src/themes/material-2.js";
import type { CuttleToggleGroup } from "../src/toggle-group.js";
import "../src/toggle-group.js";
import "../src/time-picker.js";
import { inside, mount, rendered } from "./helpers.js";
import { THEMES } from "./themes.js";

const ICON = '<svg viewBox="0 0 24 24"><path d="M4 7h16" /></svg>';
const START = ICON.replace("<svg", '<svg slot="start"');
const VARIANTS = ["solid", "soft", "outline", "text"];
/** The fields of one line, each with something filled in. */
const FIELDS: Readonly<Record<string, string>> = {
  "text-field": 'value="Text"',
  select: 'value="a"',
  combobox: 'value="a" clearable',
  "date-picker": 'value="2026-12-30"',
  "date-range-picker": 'value="2026-12-30" end="2026-12-31"',
  "time-picker": 'value="12:30"',
  "date-time-picker": 'value="2026-12-30T12:30"',
  "color-picker": 'value="#2885fd"',
};
const fieldsWith = (more: string): string =>
  Object.entries(FIELDS)
    .map(
      ([name, filled]) =>
        `<cuttle-${name} aria-label="A" ${filled} ${more}><cuttle-option value="a">Apple</cuttle-option></cuttle-${name}>`,
    )
    .join("");

const find = <T extends HTMLElement = HTMLElement>(selector: string): T => {
  const found = document.body.querySelector<T>(selector);
  if (!found) throw new Error(`There is no ${selector}`);
  return found;
};
/** How large a button looks, which can differ from its attribute. */
const shownSize = (selector: string): string | undefined =>
  inside(find(selector), '[part="base"]').dataset["size"];
const fieldSizes = (): readonly unknown[] =>
  Object.keys(FIELDS).map((name) => shownSize(`cuttle-${name}`));
const boxOf = (element: Element): readonly [number, number] => {
  const { width, height } = element.getBoundingClientRect();
  return [Math.round(width * 100) / 100, Math.round(height * 100) / 100];
};

beforeEach(() => setStyleTheme(material2));
afterEach(() => {
  document.body.innerHTML = "";
});

describe.each(THEMES)("in $name", (theme) => {
  beforeEach(() => setStyleTheme(theme));

  it("an extra small button is 24px high, in every variant", async () => {
    await mount(
      VARIANTS.map(
        (variant) => `<cuttle-button size="extra-small" variant="${variant}">Save</cuttle-button>
          <cuttle-button size="extra-small" variant="${variant}">${START}Save</cuttle-button>`,
      ).join(""),
    );
    for (const button of document.querySelectorAll("cuttle-button"))
      expect(boxOf(button)[1], button.outerHTML).toBe(24);
  });

  it("an extra small button with only an icon is a square of 24px", async () => {
    await mount(
      VARIANTS.map(
        (variant) =>
          `<cuttle-button size="extra-small" variant="${variant}" icon-only aria-label="Menu">${ICON}</cuttle-button>`,
      ).join(""),
    );
    for (const button of document.querySelectorAll("cuttle-button"))
      expect(boxOf(button), button.outerHTML).toEqual([24, 24]);
  });

  it("an extra small button is smaller than a small one, and can still be read", async () => {
    await mount(`<cuttle-button id="less" size="extra-small">Save</cuttle-button>
      <cuttle-button id="more" size="small">Save</cuttle-button>`);
    expect(boxOf(find("#less"))[0]).toBeLessThan(boxOf(find("#more"))[0]);
    const { fontSize } = getComputedStyle(inside(find("#less"), '[part="base"]'));
    expect(Number.parseFloat(fontSize)).toBeGreaterThanOrEqual(12);
  });

  it("has the letters of the small ones", async () => {
    const weights: Record<string, string> = {};
    for (const size of ["extra-small", "small"]) {
      await mount(`<cuttle-button size="${size}">Save</cuttle-button>
        <cuttle-toggle-group size="${size}" aria-label="Text"><cuttle-toggle value="a">A</cuttle-toggle></cuttle-toggle-group>`);
      await rendered(find("cuttle-toggle"));
      weights[size] = ["cuttle-button", "cuttle-toggle"]
        .map((tag) => getComputedStyle(inside(find(tag), '[part="base"]')).fontWeight)
        .join();
    }
    expect(weights["extra-small"]).toBe(weights["small"]);
  });

  it("an extra small toggle is 24px high, and at least as wide", async () => {
    await mount(`<cuttle-toggle-group size="extra-small" aria-label="Text">
      <cuttle-toggle value="a">A</cuttle-toggle>
      <cuttle-toggle value="b" aria-label="Left">${ICON}</cuttle-toggle>
    </cuttle-toggle-group>`);
    for (const toggle of document.querySelectorAll("cuttle-toggle")) {
      await rendered(toggle);
      const [width, height] = boxOf(toggle);
      expect(height).toBe(24);
      expect(width).toBeGreaterThanOrEqual(24);
    }
  });

  it("an extra small field of one line is 24px high, and its text is not cut off", async () => {
    await mount(fieldsWith('size="extra-small"'));
    for (const name of Object.keys(FIELDS)) {
      const field = find(`cuttle-${name}`);
      const input = inside(field, '[part~="input"]');
      expect(boxOf(inside(field, '[part="control"]'))[1], name).toBe(24);
      expect(input.clientHeight, name).toBeGreaterThanOrEqual(15);
      expect(input.scrollHeight - input.clientHeight, name).toBeLessThanOrEqual(1);
    }
  });

  it("an extra small textarea and file field are not higher than small ones", async () => {
    for (const name of ["textarea", "file-field"]) {
      await mount(`<cuttle-${name} aria-label="A" size="small"></cuttle-${name}>
        <cuttle-${name} aria-label="B" size="extra-small"></cuttle-${name}>`);
      const [small = 0, extraSmall = 0] = [...document.querySelectorAll(`cuttle-${name}`)].map(
        (one) => boxOf(one)[1],
      );
      expect(extraSmall, name).toBeLessThanOrEqual(small);
    }
  });

  it("a skinny app bar is 32px high, with its buttons in it", async () => {
    const bar = await mount<CuttleAppBar>(`<cuttle-app-bar size="small">
      <cuttle-button slot="start" variant="text" icon-only aria-label="Menu">${ICON}</cuttle-button>
      <span slot="title">Notes</span>
      <cuttle-button variant="text">File</cuttle-button>
      <cuttle-button slot="end">Share</cuttle-button>
    </cuttle-app-bar>`);
    await vi.waitFor(() => expect(boxOf(bar)[1]).toBe(32));
    for (const button of bar.querySelectorAll("cuttle-button")) expect(boxOf(button)[1]).toBe(24);
  });
});

it("gets higher with larger text, and cuts nothing off", async () => {
  document.documentElement.style.fontSize = "200%";
  try {
    const bar = await mount<CuttleAppBar>(
      '<cuttle-app-bar size="small"><cuttle-button id="one">File</cuttle-button></cuttle-app-bar>',
    );
    const button = inside(find("#one"), '[part="base"]');
    expect(boxOf(button)[1]).toBeGreaterThanOrEqual(32);
    const [outer, text] = [button, inside(find("#one"), '[part="label"]')].map((one) =>
      one.getBoundingClientRect(),
    );
    expect(text?.top).toBeGreaterThanOrEqual(outer?.top ?? Infinity);
    expect(text?.bottom).toBeLessThanOrEqual(outer?.bottom ?? 0);
    expect(boxOf(bar)[1]).toBeGreaterThanOrEqual(boxOf(button)[1]);
  } finally {
    document.documentElement.style.fontSize = "";
  }
});

describe("a skinny app bar", () => {
  it("is not skinny by itself", async () => {
    const bar = await mount<CuttleAppBar>(
      '<cuttle-app-bar><cuttle-button id="one">File</cuttle-button></cuttle-app-bar>',
    );
    expect(bar.size).toBe("medium");
    expect(shownSize("#one")).toBe("medium");
  });

  it("makes the buttons in it extra small, also around a menu and in a group", async () => {
    await mount(`<cuttle-app-bar size="small">
      <cuttle-button id="direct">File</cuttle-button>
      <div><cuttle-button id="wrapped">Edit</cuttle-button></div>
      <cuttle-menu><cuttle-button id="trigger" slot="trigger">More</cuttle-button></cuttle-menu>
      <cuttle-button-group><cuttle-button id="grouped">Left</cuttle-button></cuttle-button-group>
      <cuttle-toggle-group id="toggles" aria-label="Text">
        <cuttle-toggle id="toggle" value="a">A</cuttle-toggle>
      </cuttle-toggle-group>
    </cuttle-app-bar>`);
    await rendered(find("#toggle"));
    for (const id of ["direct", "wrapped", "trigger", "grouped", "toggles", "toggle"])
      expect(shownSize(`#${id}`), id).toBe("extra-small");
  });

  it("does not change what a button says about itself", async () => {
    await mount(
      '<cuttle-app-bar size="small"><cuttle-button id="one">File</cuttle-button></cuttle-app-bar>',
    );
    const button = find<CuttleButton>("#one");
    expect(button.size).toBe("medium");
    expect(button.hasAttribute("size")).toBe(false);
  });

  it("leaves a button alone that has another size, or is in something that opens", async () => {
    await mount(`<cuttle-app-bar size="small">
      <cuttle-button id="own" size="small">File</cuttle-button>
      <cuttle-popover>
        <cuttle-button id="trigger" slot="trigger">Account</cuttle-button>
        <cuttle-button id="content">Log out</cuttle-button>
      </cuttle-popover>
    </cuttle-app-bar>`);
    expect(shownSize("#own")).toBe("small");
    expect(shownSize("#trigger")).toBe("extra-small");
    expect(shownSize("#content")).toBe("medium");
  });

  it("makes the fields in it extra small, and follows when its size changes", async () => {
    const bar = await mount<CuttleAppBar>(
      `<cuttle-app-bar size="small">${fieldsWith("")}</cuttle-app-bar>`,
    );
    expect(new Set(fieldSizes())).toEqual(new Set(["extra-small"]));
    bar.size = "medium";
    await vi.waitFor(() => expect(new Set(fieldSizes())).toEqual(new Set(["medium"])));
  });
  it("changes its buttons when its own size changes", async () => {
    const bar = await mount<CuttleAppBar>(`<cuttle-app-bar>
      <cuttle-button id="one">File</cuttle-button>
      <cuttle-toggle-group id="two" aria-label="Text"></cuttle-toggle-group>
    </cuttle-app-bar>`);
    for (const [size, expected] of [
      ["small", "extra-small"],
      ["medium", "medium"],
    ] as const) {
      bar.size = size;
      await vi.waitFor(() => {
        expect(shownSize("#one")).toBe(expected);
        expect(shownSize("#two")).toBe(expected);
      });
    }
  });

  it("knows a button that comes later, and forgets one that leaves", async () => {
    const bar = await mount<CuttleAppBar>(
      '<cuttle-app-bar size="small"><div id="inner"></div></cuttle-app-bar>',
    );
    const button = document.createElement("cuttle-button");
    button.id = "one";
    find("#inner").append(button);
    await rendered(button);
    expect(shownSize("#one")).toBe("extra-small");
    bar.after(button);
    await rendered(button);
    expect(shownSize("#one")).toBe("medium");
    const group: CuttleToggleGroup = document.createElement("cuttle-toggle-group");
    group.id = "two";
    find("#inner").append(group);
    await rendered(group);
    expect(shownSize("#two")).toBe("extra-small");
    bar.after(group);
    await rendered(group);
    expect(shownSize("#two")).toBe("medium");
  });
});
