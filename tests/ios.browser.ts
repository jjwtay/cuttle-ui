/** What only the theme for iOS does, such as its glass, its green switch, and a title in the middle. */
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import "../src/app-bar.js";
import "../src/button.js";
import "../src/card.js";
import "../src/dialog.js";
import "../src/drawer.js";
import "../src/file-field.js";
import "../src/menu.js";
import "../src/switch.js";
import "../src/tab-bar.js";
import "../src/table.js";
import { setStyleTheme } from "../src/theme.js";
import { ios } from "../src/themes/ios.js";
import { INTENTS } from "../src/internal/variables.js";
import { inside, rendered } from "./helpers.js";

const canvas = new OffscreenCanvas(1, 1).getContext("2d", { willReadFrequently: true });
/** What these colors look like on top of each other. */
const layers = (...colors: readonly string[]): readonly number[] => {
  if (!canvas) throw new Error("There is no canvas");
  for (const color of colors) {
    canvas.fillStyle = color;
    canvas.fillRect(0, 0, 1, 1);
  }
  return Array.from(canvas.getImageData(0, 0, 1, 1).data).slice(0, 3);
};
const luminance = (color: readonly number[]): number => {
  const [r = 0, g = 0, b = 0] = color.map((value) => {
    const part = value / 255;
    return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (one: readonly number[], other: readonly number[]): number => {
  const [low = 0, high = 0] = [luminance(one), luminance(other)].toSorted((a, b) => a - b);
  return (high + 0.05) / (low + 0.05);
};
const add = async (markup: string): Promise<HTMLElement> => {
  document.body.innerHTML = markup;
  const element = document.body.firstElementChild as HTMLElement;
  await rendered(element);
  return element;
};
const trackOf = async (markup: string): Promise<string> =>
  getComputedStyle(inside(await add(markup), '[part="track"]')).backgroundColor;
const textOf = (tab: Element): string => getComputedStyle(inside(tab, '[part="text"]')).color;
const fillOf = (element: Element): string =>
  layers(getComputedStyle(element).backgroundColor).join();
const button = (slot: string): string => `<cuttle-button slot="${slot}">A button</cuttle-button>`;

beforeEach(() => setStyleTheme(ios));
afterEach(() => {
  document.body.innerHTML = "";
  document.documentElement.removeAttribute("data-cuttle-color");
  document.documentElement.removeAttribute("style");
});

describe.each(["light", "dark"])("glass in %s", (color) => {
  beforeEach(() => {
    document.documentElement.dataset["cuttleColor"] = color;
  });
  const GLASS = [
    [
      "menu",
      `<cuttle-menu><cuttle-button slot="trigger">Open</cuttle-button></cuttle-menu>`,
      "popup",
    ],
    ["dialog", `<cuttle-dialog open><span slot="title">Title</span></cuttle-dialog>`, "panel"],
  ] as const;

  it.each(GLASS)("keeps the text of a %s readable on top of anything", async (_, markup, part) => {
    const { backgroundColor, color: text } = getComputedStyle(
      inside(await add(markup), `[part="${part}"]`),
    );
    for (const under of ["black", "white"])
      expect(contrast(layers(text), layers(under, backgroundColor))).toBeGreaterThan(4.5);
  });

  it.each(GLASS)("lets a page make a %s solid", async (_, markup, part) => {
    document.documentElement.style.setProperty("--cuttle-glass", "100%");
    const { backgroundColor } = getComputedStyle(inside(await add(markup), `[part="${part}"]`));
    expect(layers("black", backgroundColor)).toEqual(layers("white", backgroundColor));
  });
});

describe.each(["light", "dark", "vibrant"])("the tab bar in %s", (color) => {
  beforeEach(() => {
    document.documentElement.dataset["cuttleColor"] = color;
  });

  it("keeps its text readable on top of anything", async () => {
    const bar = await add(`<cuttle-tab-bar label="My app">
      <cuttle-tab-bar-item current>Home</cuttle-tab-bar-item>
      <cuttle-tab-bar-item>Mail</cuttle-tab-bar-item></cuttle-tab-bar>`);
    const [current, other] = [...bar.children] as [HTMLElement, HTMLElement];
    await Promise.all([rendered(current), rendered(other)]);
    const glass = getComputedStyle(inside(bar, '[part="list"]')).backgroundColor;
    const shape = getComputedStyle(inside(bar, '[part="indicator"]')).backgroundColor;
    for (const under of ["black", "white"]) {
      expect(contrast(layers(textOf(other)), layers(under, glass))).toBeGreaterThan(4.5);
      expect(contrast(layers(textOf(current)), layers(under, glass, shape))).toBeGreaterThan(4.5);
    }
  });
});

describe("the switch", () => {
  it("is green, as on an iPhone", async () => {
    expect(await trackOf(`<cuttle-switch checked></cuttle-switch>`)).toBe("rgb(52, 199, 89)");
  });
  it("has the color that the page asks for", async () => {
    expect(await trackOf(`<cuttle-switch checked intent="danger"></cuttle-switch>`)).toBe(
      "rgb(233, 21, 45)",
    );
  });
});

describe("the buttons in an app bar", () => {
  it.each(INTENTS)("can be read when it is %s", async (intent) => {
    const bar = await add(
      `<cuttle-app-bar intent="${intent}"><cuttle-button slot="end" variant="text">Log in</cuttle-button></cuttle-app-bar>`,
    );
    const login = bar.querySelector("cuttle-button") as HTMLElement;
    await rendered(login);
    const { color, backgroundColor } = getComputedStyle(inside(login, '[part="base"]'));
    const page = getComputedStyle(document.documentElement).getPropertyValue(
      "--cuttle-color-surface",
    );
    const own = getComputedStyle(inside(bar, '[part="base"]')).backgroundColor;
    expect(contrast(layers(color), layers(page, own, backgroundColor))).toBeGreaterThan(4.5);
  });
});

describe("the title of an app bar", () => {
  it.each([
    ["without buttons", ""],
    ["with one at the start", button("start")],
    ["with one at the end", button("end")],
    ["with more at one side", button("start") + button("end") + button("end")],
  ])("is in the middle %s", async (_, buttons) => {
    const bar = await add(
      `<cuttle-app-bar style="width: 600px"><span slot="title">Trip</span>${buttons}</cuttle-app-bar>`,
    );
    const [around, title] = [bar, inside(bar, '[part="title"]')].map((one) =>
      one.getBoundingClientRect(),
    );
    if (!around || !title) throw new Error("There is no title");
    expect(title.x + title.width / 2).toBeCloseTo(around.x + around.width / 2, 0);
  });
});

it("has no blue text in a file field that is disabled", async () => {
  const field = await add(`<cuttle-file-field label="Picture" disabled></cuttle-file-field>`);
  const colorOf = (part: string): string => getComputedStyle(inside(field, part)).color;
  expect(colorOf('[part="browse"]')).toBe(colorOf('[part="control"]'));
});

describe("a table with lines around its cells", () => {
  const markup = `<cuttle-table borders="all"><table><tr><td>Oslo</td><td>Norway</td></tr></table></cuttle-table>`;

  it("has a line that follows its round corners, and no second one", async () => {
    const table = await add(markup);
    const box = table.getBoundingClientRect();
    // With the lines of its outer cells, which have to lie under the line around it.
    const inner = (table.querySelector("table") ?? table).getBoundingClientRect();
    expect(getComputedStyle(table).borderTopWidth).toBe("1px");
    expect(inner.left).toBeLessThanOrEqual(box.left + 0.5);
    expect(inner.top).toBeLessThanOrEqual(box.top + 0.5);
    expect(inner.right).toBeGreaterThanOrEqual(box.right - 0.5);
    expect(inner.bottom).toBeGreaterThanOrEqual(box.bottom - 0.5);
  });
  it("does not scroll when it fits", async () => {
    const base = inside(await add(markup), '[part="base"]');
    expect(base.scrollWidth).toBe(base.clientWidth);
  });
});

describe("a drawer", () => {
  const markup = `<cuttle-drawer open closable><cuttle-card>A card</cuttle-card></cuttle-drawer>`;

  it.each(["light", "dark"])(
    "has other colors than the page or than its groups in %s",
    async (color) => {
      document.documentElement.dataset["cuttleColor"] = color;
      const drawer = await add(markup);
      const card = drawer.firstElementChild as HTMLElement;
      const page = document.createElement("div");
      page.style.backgroundColor = "var(--cuttle-color-surface)";
      document.body.append(page);
      const panel = fillOf(inside(drawer, '[part="panel"]'));
      expect(fillOf(inside(card, '[part="base"]'))).not.toBe(panel);
      // In the light, its shade on the page around it is enough.
      if (color === "dark") expect(fillOf(page)).not.toBe(panel);
    },
  );
  it("has nothing under its cross without a title", async () => {
    const drawer = await add(markup);
    const cross = inside(drawer, '[part="close"]').getBoundingClientRect();
    const card = drawer.firstElementChild as HTMLElement;
    expect(card.getBoundingClientRect().top).toBeGreaterThanOrEqual(cross.bottom);
  });
});
