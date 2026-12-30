/** The bar with tabs: links and buttons, its place on the screen, and what it does in every theme. */
import { page, userEvent } from "vitest/browser";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import "../src/badge.js";
import "../src/tab-bar.js";
import type { CuttleTabBar, CuttleTabBarItem } from "../src/tab-bar.js";
import { setStyleTheme } from "../src/theme.js";
import { toast } from "../src/toast.js";
import { ios } from "../src/themes/ios.js";
import { material2 } from "../src/themes/material-2.js";
import { inside, mount, rendered } from "./helpers.js";
import { THEMES } from "./themes.js";

const PHONE = [390, 700] as const;
/** About the line at the bottom of an iPhone. */
const EDGE = 34;
const ICON = `<svg slot="start" viewBox="0 0 24 24"><path d="M4 4h16v16H4z" /></svg>`;
const NAMES = ["Home", "Search", "Messages", "Settings", "Me"];
const tabs = (count: number, more = ""): string =>
  NAMES.slice(0, count)
    .map(
      (name, at) =>
        `<cuttle-tab-bar-item href="#${name}" ${at === 0 ? "current" : ""}>${ICON}${name}${at === 2 ? more : ""}</cuttle-tab-bar-item>`,
    )
    .join("");
const bar = (count = 3, more = ""): string =>
  `<cuttle-tab-bar label="My app">${tabs(count, more)}</cuttle-tab-bar>`;
const BADGE = `<cuttle-badge slot="end" intent="danger">2</cuttle-badge>`;

const boxOf = (element: Element): DOMRect => element.getBoundingClientRect();
const items = (): readonly CuttleTabBarItem[] => [
  ...document.querySelectorAll("cuttle-tab-bar-item"),
];
const itemAt = (index: number): CuttleTabBarItem => {
  const item = items()[index];
  if (!item) throw new Error(`There is no tab ${index}`);
  return item;
};
const { documentElement: root } = document;
/** Where the bar starts, from the bottom of the window. */
const roomOf = (host: Element): number => innerHeight - boxOf(inside(host, '[part="base"]')).top;
/** What it tells the page. */
const told = (): string => getComputedStyle(root).getPropertyValue("--cuttle-bar-bottom");
const colorOf = (index: number): string =>
  getComputedStyle(inside(itemAt(index), '[part="text"]')).color;
const shapeOf = (host: Element): HTMLElement => inside(host, '[part="indicator"]');
const isBehind = (host: Element, index: number): void => {
  const [one, tab] = [boxOf(shapeOf(host)), boxOf(itemAt(index))];
  expect([one.left, one.width]).toEqual([
    expect.closeTo(tab.left, 0) as number,
    expect.closeTo(tab.width, 0) as number,
  ]);
};
/** The first glass can take more than a second in a browser without a graphics card. */
const soon = (check: () => void, options = { timeout: 5000 }): Promise<void> =>
  vi.waitFor(check, options);
/** WebKit says that it is done before the window has its size. */
const resize = async (width: number, height: number): Promise<void> => {
  await page.viewport(width, height);
  await soon(() => expect([innerWidth, innerHeight]).toEqual([width, height]));
};

beforeAll(() => {
  document.body.style.margin = "0";
});
beforeEach(async () => {
  await resize(...PHONE);
  setStyleTheme(material2);
});
afterEach(() => {
  document.body.replaceChildren();
  root.removeAttribute("style");
  root.removeAttribute("dir");
  scrollTo(0, 0);
});

describe("a tab", () => {
  it("is a link, or a button without an address", async () => {
    await mount(`<cuttle-tab-bar label="My app">
      <cuttle-tab-bar-item href="#a" current>A</cuttle-tab-bar-item>
      <cuttle-tab-bar-item>B</cuttle-tab-bar-item>
      <cuttle-tab-bar-item href="#c" disabled>C</cuttle-tab-bar-item></cuttle-tab-bar>`);
    const actions = items().map((item) => inside(item, '[part="action"]'));
    expect(actions.map(({ localName }) => localName)).toEqual(["a", "button", "button"]);
    expect(actions.map((one) => one.getAttribute("aria-current"))).toEqual(["page", null, null]);
    expect((actions[2] as HTMLButtonElement).disabled).toBe(true);
  });

  it("is in a list with a name, and each can be reached with the Tab key", async () => {
    await mount(bar());
    await expect.element(page.getByRole("navigation", { name: "My app" })).toBeVisible();
    await expect.element(page.getByRole("list")).toBeVisible();
    itemAt(0).focus();
    expect(document.activeElement).toBe(itemAt(0));
    inside(itemAt(1), '[part="action"]').focus();
    expect(document.activeElement).toBe(itemAt(1));
    expect(inside(itemAt(1), '[part="action"]').tabIndex).toBe(0);
  });

  it("lets the page listen to it, and stop it", async () => {
    await mount(`<cuttle-tab-bar label="My app">
      <cuttle-tab-bar-item href="#gone">A</cuttle-tab-bar-item>
      <cuttle-tab-bar-item>B</cuttle-tab-bar-item></cuttle-tab-bar>`);
    const clicked = vi.fn((event: Event) => event.preventDefault());
    for (const item of items()) item.addEventListener("click", clicked);
    await userEvent.click(inside(itemAt(0), '[part="action"]'));
    itemAt(1).focus();
    await userEvent.keyboard("{Enter}");
    expect(clicked).toHaveBeenCalledTimes(2);
    expect(location.hash).not.toBe("#gone");
  });

  it("can have another icon while it is current", async () => {
    await mount(`<cuttle-tab-bar label="My app">
      <cuttle-tab-bar-item href="#a">${ICON}<svg slot="current" viewBox="0 0 24 24"></svg>A</cuttle-tab-bar-item>
      <cuttle-tab-bar-item href="#b">${ICON}B</cuttle-tab-bar-item></cuttle-tab-bar>`);
    const shown = (index: number): (string | null)[] =>
      [...itemAt(index).children]
        .filter((icon) => boxOf(icon).width > 0)
        .map((icon) => icon.getAttribute("slot"));
    expect([shown(0), shown(1)]).toEqual([["start"], ["start"]]);
    for (const item of items()) {
      item.current = true;
      await rendered(item);
    }
    // Without another one, the same icon stays.
    expect([shown(0), shown(1)]).toEqual([["current"], ["start"]]);
    itemAt(0).current = false;
    await rendered(itemAt(0));
    expect(shown(0)).toEqual(["start"]);
  });

  it("has the number after the word for a screen reader", async () => {
    await mount(bar(3, BADGE));
    await expect.element(page.getByRole("link", { name: "Messages 2" })).toBeVisible();
  });
});

describe.each(THEMES.map((theme) => [theme.name, theme] as const))("in %s", (_, theme) => {
  beforeEach(() => setStyleTheme(theme));

  it("the bar is at the bottom of the window, also when the page is short", async () => {
    const host = await mount<CuttleTabBar>(`${bar()}`);
    await soon(() => expect(boxOf(inside(host, '[part="base"]')).bottom).toBe(innerHeight));
    const { left, right } = boxOf(inside(host, '[part="base"]'));
    expect([left, right]).toEqual([0, innerWidth]);
  });

  it("the end of a long page is above it", async () => {
    await mount(`<p style="height: 3000px; margin: 0">Text</p>${bar()}`);
    const [text, host] = [...document.body.children] as [HTMLElement, HTMLElement];
    await soon(() => expect(boxOf(host).height).toBeGreaterThan(40));
    scrollTo(0, 9999);
    await soon(() => expect(boxOf(text).bottom).toBeLessThanOrEqual(innerHeight - 44));
    expect(boxOf(text).bottom).toBeLessThanOrEqual(innerHeight - roomOf(host) + 0.5);
  });

  it("its tabs keep away from the line at the bottom of a phone", async () => {
    const host = await mount(bar());
    const before = roomOf(host);
    root.style.setProperty("--cuttle-safe-bottom", `${EDGE}px`);
    await soon(() => expect(boxOf(host).height).toBeGreaterThanOrEqual(before));
    for (const item of items()) {
      const text = boxOf(inside(item, '[part="text"]'));
      expect(innerHeight - text.bottom).toBeGreaterThanOrEqual(EDGE - 12);
    }
    await soon(() => expect(boxOf(host).height).toBeCloseTo(roomOf(host), 0));
  });

  it("five tabs fit on a small phone, and each is large enough to press", async () => {
    await resize(320, 640);
    await mount(bar(5, BADGE));
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320);
    const boxes = items().map((item) => boxOf(inside(item, '[part="action"]')));
    for (const [index, { left, right, width, height }] of boxes.entries()) {
      expect(width).toBeGreaterThanOrEqual(44);
      expect(height).toBeGreaterThanOrEqual(44);
      expect(left).toBeGreaterThanOrEqual((boxes[index - 1]?.right ?? 0) - 0.5);
      expect(right).toBeLessThanOrEqual(320);
    }
    for (const item of items()) {
      const [text, action] = ["text", "action"].map((part) =>
        boxOf(inside(item, `[part="${part}"]`)),
      );
      expect(text?.width).toBeLessThanOrEqual((action?.width ?? 0) + 0.5);
      expect(text?.top).toBeGreaterThanOrEqual(boxOf(item.children[0] as Element).bottom - 1);
    }
  });

  it("gets higher with large text, and a long word ends in dots", async () => {
    const host = await mount(bar(5));
    const before = roomOf(host);
    root.style.fontSize = "40px";
    await soon(() => expect(roomOf(host)).toBeGreaterThan(before));
    await soon(() => expect(boxOf(host).height).toBeCloseTo(roomOf(host), 0));
    for (const item of items()) {
      const [text, action] = ["text", "action"].map((part) => inside(item, `[part="${part}"]`));
      if (!text || !action) throw new Error("It has no text");
      expect(boxOf(text).bottom).toBeLessThanOrEqual(boxOf(action).bottom + 0.5);
      expect(boxOf(text).width).toBeLessThanOrEqual(boxOf(action).width + 0.5);
      expect(getComputedStyle(text).textOverflow).toBe("ellipsis");
    }
  });

  it("on a wide window the tabs are in the middle, with the text beside the icon", async () => {
    const host = await mount(bar(3, BADGE));
    // Both ways while it is there: in these tests WebKit can keep an old answer to a media query.
    await resize(1000, 700);
    await soon(() => expect(boxOf(itemAt(0)).left).toBeGreaterThan(200));
    const boxes = items().map((item) => boxOf(item));
    const [left, right] = [boxes[0]?.left ?? 0, boxes.at(-1)?.right ?? 0];
    expect(left).toBeGreaterThan(200);
    expect(Math.abs(left - (innerWidth - right))).toBeLessThan(1);
    for (const item of items()) {
      const [icon, text] = [item.children[0] as Element, inside(item, '[part="text"]')].map(boxOf);
      expect(icon?.right).toBeLessThanOrEqual(text?.left ?? 0);
      expect(
        Math.abs(
          (icon?.top ?? 0) + (icon?.height ?? 0) / 2 - (text?.top ?? 0) - (text?.height ?? 0) / 2,
        ),
      ).toBeLessThan(3);
    }
    expect(boxOf(host).width).toBe(1000);
    // The number covers nothing.
    const [badge, text] = [itemAt(2).children[1] as Element, inside(itemAt(2), '[part="text"]')];
    expect(boxOf(badge).left).toBeGreaterThanOrEqual(boxOf(text).right);
    expect(boxOf(badge).right).toBeLessThanOrEqual(boxOf(itemAt(2)).right);
    await resize(...PHONE);
    await soon(() => expect(boxOf(itemAt(0)).left).toBeLessThan(100));
  });

  it.each(["ltr", "rtl"])("a number is on the corner of the icon, in %s", async (direction) => {
    root.dir = direction;
    await mount(bar(3, BADGE));
    const item = itemAt(2);
    const [icon, badge] = [...item.children].map(boxOf);
    if (!icon || !badge) throw new Error("It has no icon or number");
    const [start, middle] = [badge.left + badge.width / 2, icon.left + icon.width / 2];
    expect(direction === "rtl" ? middle - start : start - middle).toBeGreaterThan(4);
    expect(badge.top).toBeLessThan(icon.top + 1);
    expect(badge.bottom).toBeGreaterThan(icon.top + 4);
    expect(direction === "rtl" ? badge.right > icon.left : badge.left < icon.right).toBe(true);
    expect(badge.top).toBeGreaterThanOrEqual(boxOf(item).top - 1);
  });

  it("an empty badge is a dot", async () => {
    await mount(
      bar(3, `<cuttle-badge slot="end" intent="danger" aria-label="New"></cuttle-badge>`),
    );
    const { width, height } = boxOf(inside(itemAt(2).children[1] as Element, '[part="base"]'));
    expect(width).toBe(height);
    expect(width).toBeGreaterThanOrEqual(6);
    expect(width).toBeLessThanOrEqual(12);
  });

  it("the current tab looks different", async () => {
    await mount(bar());
    expect(colorOf(0)).not.toBe(colorOf(1));
  });
});

describe("the room that it takes", () => {
  it("follows the line at the bottom of a phone", async () => {
    const host = await mount(bar());
    await soon(() => expect(parseFloat(told())).toBeCloseTo(roomOf(host), 0));
    const before = parseFloat(told());
    for (let frame = 0; frame < 3; frame++) await new Promise(requestAnimationFrame);
    root.style.setProperty("--cuttle-safe-bottom", `${EDGE}px`);
    await soon(() => expect(parseFloat(told())).toBeCloseTo(before + EDGE, 0));
  });

  it("ends when it is hidden or removed", async () => {
    const host = await mount(bar());
    await soon(() => expect(parseFloat(told())).toBeCloseTo(roomOf(host), 0));
    host.style.display = "none";
    await soon(() => expect(told()).toBe(""));
    host.style.display = "";
    await soon(() => expect(told()).not.toBe(""));
    host.remove();
    expect(told()).toBe("");
    document.body.append(host);
    await soon(() => expect(told()).not.toBe(""));
  });

  it("keeps toasts above it", async () => {
    const host = await mount(bar());
    await soon(() => expect(boxOf(host).height).toBeGreaterThan(40));
    const shown = toast("Saved", { duration: 0 });
    await rendered(shown);
    await soon(() => expect(boxOf(shown).height).toBeGreaterThan(0));
    expect(boxOf(shown).bottom).toBeLessThanOrEqual(innerHeight - roomOf(host) - 8);
  });

  it("does not hide what the reader goes to with the keyboard", async () => {
    const host = await mount(
      `<div>${`<p style="height: 97px; margin: 0"><button>A</button></p>`.repeat(20)}</div>${bar()}`,
      "cuttle-tab-bar",
    );
    await soon(() => expect(boxOf(host).height).toBeGreaterThan(40));
    for (const button of document.querySelectorAll<HTMLElement>("p button")) {
      button.focus();
      await new Promise(requestAnimationFrame);
      expect(boxOf(button).bottom).toBeLessThanOrEqual(innerHeight - roomOf(host) + 1);
    }
  });
});

describe("the shape behind the current tab in iOS", () => {
  beforeEach(() => setStyleTheme(ios));
  it.each(["ltr", "rtl"])("goes along when another tab becomes current, in %s", async (dir) => {
    root.dir = dir;
    const host = await mount(bar());
    await soon(() => isBehind(host, 0));
    expect(shapeOf(host).getAnimations()).toEqual([]);
    itemAt(0).current = false;
    itemAt(2).current = true;
    await soon(() => expect(shapeOf(host).getAnimations()).not.toEqual([]));
    await soon(() => isBehind(host, 2));
  });

  it("does not come from the side at the start, and is not there without a current tab", async () => {
    const host = await mount(bar());
    await soon(() => expect(boxOf(shapeOf(host)).width).toBeGreaterThan(0));
    isBehind(host, 0);
    itemAt(0).current = false;
    await soon(() => expect(boxOf(shapeOf(host)).width).toBe(0));
  });

  it("follows a window that changes", async () => {
    const host = await mount(bar());
    itemAt(0).current = false;
    itemAt(2).current = true;
    await soon(() => isBehind(host, 2));
    await soon(() => expect(shapeOf(host).getAnimations()).toEqual([]));
    await resize(330, 640);
    await soon(() => isBehind(host, 2));
  });
});
