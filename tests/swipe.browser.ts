/** A row that a finger swipes to the side, for the buttons behind it. */
import { page, userEvent } from "vitest/browser";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import "../src/list.js";
import "../src/swipe.js";
import type { CuttleSwipe, CuttleSwipeAction, SwipeSelectDetail } from "../src/swipe.js";
import { setStyleTheme } from "../src/theme.js";
import { material2 } from "../src/themes/material-2.js";
import { dragMouse, letGo, swipe } from "./drags.js";
import { inside, mount, rendered } from "./helpers.js";
import { THEMES } from "./themes.js";

const ICON = `<svg slot="start" viewBox="0 0 24 24"><path d="M4 4h16v16H4z" /></svg>`;
const ACTIONS = `
  <cuttle-swipe-action slot="start" value="read" intent="primary" full-swipe>Read</cuttle-swipe-action>
  <cuttle-swipe-action slot="end" value="archive">${ICON}Archive</cuttle-swipe-action>
  <cuttle-swipe-action slot="end" value="delete" intent="danger" full-swipe removes>${ICON}Delete</cuttle-swipe-action>`;
const row = (more = "", actions = ACTIONS): string =>
  `<cuttle-swipe ${more} style="width: 400px"><p style="height: 60px; margin: 0">Message</p>${actions}</cuttle-swipe>`;

const text = (host: Element): HTMLElement => host.querySelector("p") as HTMLElement;
const base = (host: Element): HTMLElement => inside(host, '[part="base"]');
const sideOf = (host: Element): string | undefined => base(host).dataset["side"];
const more = (host: Element): HTMLElement => inside(host, '[part="more"]');
/** The items of its menu. */
const items = (host: Element): readonly HTMLElement[] => [
  ...(host.shadowRoot?.querySelectorAll<HTMLElement>("cuttle-menu-item") ?? []),
];
const openMenu = async (host: Element): Promise<void> => {
  await userEvent.click(more(host));
  await vi.waitFor(() => expect(items(host)[0]?.checkVisibility()).toBe(true));
};
/** How far the row has moved, when it stands still. */
const placeOf = async (host: Element): Promise<number> => {
  const { left } = host.getBoundingClientRect();
  const now = (): number => inside(host, '[part="row"]').getBoundingClientRect().left - left;
  await Promise.all(
    base(host)
      .getAnimations({ subtree: true })
      .map((one) => one.finished.catch(() => undefined)),
  );
  return Math.round(now());
};
const actionOf = (host: Element, value: string): CuttleSwipeAction =>
  host.querySelector(`[value="${value}"]`) as CuttleSwipeAction;
const widthOf = (host: Element, ...values: readonly string[]): number =>
  Math.round(
    values.reduce((sum, value) => sum + actionOf(host, value).getBoundingClientRect().width, 0),
  );
const selected = (host: Element): string[] => {
  const values: string[] = [];
  host.addEventListener("cuttle-select", (event) =>
    values.push((event as CustomEvent<SwipeSelectDetail>).detail.value),
  );
  return values;
};

beforeEach(() => {
  setStyleTheme(material2);
  document.body.style.margin = "0";
});
afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute("dir");
});

describe("swiping", () => {
  it("shows the buttons of one side, as wide as they are", async () => {
    const host = await mount<CuttleSwipe>(row());
    expect(sideOf(host)).toBeUndefined();
    expect(await swipe(text(host), { x: -100 })).toEqual({ scrolls: false });
    expect(sideOf(host)).toBe("end");
    const width = widthOf(host, "archive", "delete");
    expect(width).toBeGreaterThan(100);
    expect(await placeOf(host)).toBe(-width);
    await swipe(text(host), { x: width + 60 });
    expect(await placeOf(host)).toBe(0);
    await swipe(text(host), { x: 60 });
    expect(sideOf(host)).toBe("start");
    expect(await placeOf(host)).toBe(widthOf(host, "read"));
  });

  it("goes back when it was only a little", async () => {
    const host = await mount<CuttleSwipe>(row());
    await swipe(text(host), { x: -20 });
    expect(await placeOf(host)).toBe(0);
    expect(sideOf(host)).toBeUndefined();
  });

  it("leaves it to the browser to scroll", async () => {
    const host = await mount<CuttleSwipe>(row());
    expect(await swipe(text(host), { x: 20, y: 90 })).toEqual({ scrolls: true });
    expect(await placeOf(host)).toBe(0);
  });

  it("does nothing to a side without buttons, or when it is disabled", async () => {
    const host = await mount<CuttleSwipe>(
      row("", `<cuttle-swipe-action slot="end" value="a">A</cuttle-swipe-action>`),
    );
    expect(await swipe(text(host), { x: 90 })).toEqual({ scrolls: true });
    expect(await placeOf(host)).toBe(0);
    host.disabled = true;
    await rendered(host);
    expect(await swipe(text(host), { x: -90 })).toEqual({ scrolls: true });
  });

  it("is mirrored where a language starts at the right", async () => {
    document.documentElement.dir = "rtl";
    const host = await mount<CuttleSwipe>(row());
    await swipe(text(host), { x: 100 });
    expect(sideOf(host)).toBe("end");
    await swipe(text(host), { x: -500 });
    expect(await placeOf(host)).toBe(0);
  });

  it("is for a mouse only when the page wants it", async () => {
    const host = await mount<CuttleSwipe>(row());
    await dragMouse(text(host), { x: -100 });
    expect(sideOf(host)).toBeUndefined();
    host.mouse = true;
    await dragMouse(text(host), { x: -100 });
    expect(sideOf(host)).toBe("end");
  });

  it("shows the buttons of one row at a time", async () => {
    await mount(row() + row());
    const [first, second] = document.querySelectorAll("cuttle-swipe");
    if (!first || !second) throw new Error("There are no rows");
    await swipe(text(first), { x: -100 });
    await swipe(text(second), { x: -100 });
    expect([sideOf(first), sideOf(second)]).toEqual([undefined, "end"]);
  });

  it("closes with a press on the row or beside it, and with Escape", async () => {
    const host = await mount<CuttleSwipe>(`${row()}<button>Elsewhere</button>`);
    const pressed = vi.fn();
    text(host).addEventListener("click", pressed);
    host.show("end");
    text(host).click();
    expect(sideOf(host)).toBeUndefined();
    expect(pressed).not.toHaveBeenCalled();
    text(host).click();
    expect(pressed).toHaveBeenCalledOnce();
    host.show("end");
    await userEvent.click(page.getByRole("button", { name: "Elsewhere" }));
    expect(sideOf(host)).toBeUndefined();
    host.show("start");
    actionOf(host, "read").focus();
    await userEvent.keyboard("{Escape}");
    expect(sideOf(host)).toBeUndefined();
  });
});

describe("a button behind the row", () => {
  it("tells the page which one was chosen, and closes the row", async () => {
    const host = await mount<CuttleSwipe>(row());
    const values = selected(document.body);
    host.show("end");
    actionOf(host, "archive").click();
    expect(values).toEqual(["archive"]);
    await vi.waitFor(() => expect(sideOf(host)).toBeUndefined());
  });

  it("can only be reached while it shows", async () => {
    const host = await mount<CuttleSwipe>(row());
    const isInert = (part: string): boolean => inside(host, `[part~="${part}"]`).inert;
    expect([isInert("actions-start"), isInert("actions-end")]).toEqual([true, true]);
    host.show("end");
    expect([isInert("actions-start"), isInert("actions-end")]).toEqual([true, false]);
    await expect.element(page.getByRole("button", { name: "Delete" })).toBeVisible();
  });

  it("happens at once when the row is swiped all the way", async () => {
    const host = await mount<CuttleSwipe>(row());
    const values = selected(host);
    await swipe(text(host), { x: 300, letGo: false });
    expect(base(host).hasAttribute("data-far")).toBe(true);
    expect(values).toEqual([]);
    letGo(text(host));
    expect(values).toEqual(["read"]);
    await vi.waitFor(() => expect(sideOf(host)).toBeUndefined());
  });

  it("does not happen at once without full-swipe, and the row gets heavier", async () => {
    const host = await mount<CuttleSwipe>(
      row("", `<cuttle-swipe-action slot="end" value="a">A</cuttle-swipe-action>`),
    );
    const values = selected(host);
    await swipe(text(host), { x: -380 });
    expect(values).toEqual([]);
    expect(await placeOf(host)).toBe(-widthOf(host, "a"));
  });

  it("can take the row away, which the page can put back", async () => {
    const host = await mount<CuttleSwipe>(row());
    const gone = vi.fn();
    host.addEventListener("cuttle-closed", gone);
    host.show("end");
    actionOf(host, "delete").click();
    await vi.waitFor(() => expect(host.hidden).toBe(true));
    expect(gone).toHaveBeenCalledOnce();
    host.hidden = false;
    expect(await placeOf(host)).toBe(0);
    expect(text(host).getBoundingClientRect().height).toBe(60);
  });

  it("does nothing when the page stops it", async () => {
    const host = await mount<CuttleSwipe>(row());
    host.addEventListener("cuttle-select", (event) => event.preventDefault());
    host.show("end");
    actionOf(host, "delete").click();
    await new Promise((done) => setTimeout(done, 50));
    expect([host.hidden, sideOf(host)]).toEqual([false, "end"]);
  });

  it("does nothing while it is disabled", async () => {
    const host = await mount<CuttleSwipe>(row());
    const values = selected(host);
    actionOf(host, "archive").disabled = true;
    await rendered(actionOf(host, "archive"));
    host.show("end");
    inside(actionOf(host, "archive"), "button").click();
    expect(values).toEqual([]);
  });
});

describe("the menu for everybody who does not swipe", () => {
  it("has the same buttons, with their icons", async () => {
    const host = await mount<CuttleSwipe>(row(`more-label="More for Ida"`));
    const values = selected(host);
    await expect.element(page.getByRole("button", { name: "More for Ida" })).toBeVisible();
    await openMenu(host);
    expect(items(host).map((one) => one.textContent.trim())).toEqual(["Read", "Archive", "Delete"]);
    expect(items(host).map((one) => one.querySelector("svg") !== null)).toEqual([
      false,
      true,
      true,
    ]);
    await userEvent.click(items(host)[1] as HTMLElement);
    expect(values).toEqual(["archive"]);
  });

  it("is large enough for a finger", async () => {
    const host = await mount<CuttleSwipe>(row());
    const { width, height } = more(host).getBoundingClientRect();
    expect(Math.min(width, height)).toBeGreaterThanOrEqual(24);
  });

  it("works with the keyboard, and gives the focus to the next row", async () => {
    await mount(row() + row());
    const [first, second] = document.querySelectorAll("cuttle-swipe");
    if (!first || !second) throw new Error("There are no rows");
    const values = selected(document.body);
    more(first).focus();
    await userEvent.keyboard("{ArrowUp}");
    await vi.waitFor(() => expect(items(first)[2]?.matches(":focus")).toBe(true));
    await userEvent.keyboard("{Enter}");
    expect(values).toEqual(["delete"]);
    await vi.waitFor(() => expect(first.hidden).toBe(true));
    expect(document.activeElement).toBe(second);
  });

  it("goes away when the page has one of its own", async () => {
    const host = await mount<CuttleSwipe>(row("own-menu"));
    expect(host.shadowRoot?.querySelector('[part="more"]')).toBeNull();
  });

  it("follows the text of a button", async () => {
    const host = await mount<CuttleSwipe>(row());
    actionOf(host, "read").textContent = "Unread";
    await openMenu(host);
    expect(items(host)[0]?.textContent.trim()).toBe("Unread");
  });
});

describe("in a list", () => {
  it("is the row for a screen reader, and not the item in it", async () => {
    await mount(`<cuttle-list label="Messages">
      <cuttle-swipe><cuttle-list-item>Ida</cuttle-list-item>${ACTIONS}</cuttle-swipe>
      <cuttle-list-item>Jonas</cuttle-list-item></cuttle-list>`);
    const roles = [...document.querySelectorAll("cuttle-swipe, cuttle-list-item")].map(
      (one) => (Reflect.get(one, "internals") as ElementInternals).role,
    );
    expect(roles).toEqual(["listitem", null, "listitem"]);
  });

  it.each(THEMES)("draws the line between the rows as the list does in $name", async (theme) => {
    setStyleTheme(theme);
    await mount(`<div>
      <cuttle-list>${`<cuttle-list-item>A</cuttle-list-item>`.repeat(3)}</cuttle-list>
      <cuttle-list>${`<cuttle-swipe><cuttle-list-item>A</cuttle-list-item></cuttle-swipe>`.repeat(3)}</cuttle-list></div>`);
    const [plain, swiped] = [...document.querySelectorAll("cuttle-list")].map(
      (list) => list.getBoundingClientRect().height,
    );
    expect(swiped).toBe(plain);
  });
});
