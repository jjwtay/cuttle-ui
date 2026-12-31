/** A menu that comes from the bottom of the window, and one that opens by holding something down. */
import { page, userEvent } from "vitest/browser";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import "../src/button.js";
import "../src/menu.js";
import type { CuttleMenu } from "../src/menu.js";
import { setStyleTheme } from "../src/theme.js";
import { material2 } from "../src/themes/material-2.js";
import { flick, swipe } from "./drags.js";
import { inside, mount, rendered } from "./helpers.js";
import { THEMES } from "./themes.js";

const menu = (more = `from-bottom="always"`): string => `<div>
  <button id="photo" style="display: block; width: 200px; height: 200px">Photo</button>
  <cuttle-menu ${more}><cuttle-button slot="trigger">More</cuttle-button>
    <cuttle-menu-item value="share">Share</cuttle-menu-item>
    <cuttle-menu-item>Move<cuttle-menu slot="submenu"><cuttle-menu-item value="inbox">Inbox</cuttle-menu-item></cuttle-menu></cuttle-menu-item>
    <cuttle-menu-item value="delete" intent="danger">Delete</cuttle-menu-item></cuttle-menu></div>`;
const show = async (more?: string): Promise<CuttleMenu> => {
  await mount(menu(more));
  return document.querySelector("cuttle-menu") as CuttleMenu;
};
const popup = (host: Element): HTMLElement => inside(host, '[part="popup"]');
const settled = async (host: Element): Promise<DOMRect> => {
  await rendered(host);
  await Promise.all(
    popup(host)
      .getAnimations()
      .map((one) => one.finished.catch(() => undefined)),
  );
  return popup(host).getBoundingClientRect();
};
const wait = (time: number): Promise<void> => new Promise((done) => setTimeout(done, time));
const press = (element: Element, type: string, more: PointerEventInit = {}): boolean =>
  element.dispatchEvent(
    new PointerEvent(type, {
      bubbles: true,
      cancelable: true,
      composed: true,
      pointerType: "touch",
      clientX: 50,
      clientY: 50,
      ...more,
    }),
  );
const photo = (): HTMLElement => document.querySelector("#photo") as HTMLElement;

beforeEach(async () => {
  await page.viewport(400, 700);
  await vi.waitFor(() => expect(innerWidth).toBe(400));
  setStyleTheme(material2);
  document.body.style.margin = "0";
});
afterEach(() => document.body.replaceChildren());

describe("from the bottom", () => {
  it.each(THEMES)("is as wide as a phone, at the bottom of it, in $name", async (theme) => {
    setStyleTheme(theme);
    const host = await show();
    host.show();
    const { left, right, bottom } = await settled(host);
    expect([left, right, bottom]).toEqual([0, 400, 700]);
  });

  it("does so too when the page sets open", async () => {
    const host = await show();
    host.open = true;
    expect((await settled(host)).bottom).toBe(700);
    host.open = false;
    await settled(host);
    expect(document.documentElement.style.overflow).toBe("");
  });

  it("stays beside its button without it, and on a computer", async () => {
    const beside = await show("");
    beside.show();
    expect((await settled(beside)).width).toBeLessThan(399);
    // These tests have a mouse.
    const phone = await show(`from-bottom="phone"`);
    phone.show();
    expect((await settled(phone)).width).toBeLessThan(399);
    expect(phone.shadowRoot?.querySelector('[part="cancel"]')).toBeNull();
  });

  it("has a button to leave it, which the keyboard reaches after the items", async () => {
    const host = await show(`from-bottom="always" cancel-label="Leave"`);
    host.show();
    await settled(host);
    await userEvent.keyboard("{End}");
    await expect.element(page.getByRole("menuitem", { name: "Leave" })).toBeVisible();
    expect(host.shadowRoot?.activeElement).toBe(inside(host, '[part="cancel"]'));
    await userEvent.keyboard("{Enter}");
    expect(host.open).toBe(false);
  });

  it("closes with a press beside it, which does nothing else", async () => {
    const host = await show();
    const pressed = vi.fn();
    photo().addEventListener("click", pressed);
    host.show();
    await settled(host);
    await userEvent.click(photo(), { force: true });
    expect(host.open).toBe(false);
    expect(pressed).not.toHaveBeenCalled();
    await wait(50);
    await userEvent.click(photo());
    expect(pressed).toHaveBeenCalledOnce();
  });

  it("closes when a finger drags it down, and comes back when that was only a little", async () => {
    const host = await show();
    host.show();
    const { top } = await settled(host);
    const item = host.querySelector("cuttle-menu-item") as Element;
    await swipe(item, { y: 20 });
    expect(host.open).toBe(true);
    await vi.waitFor(async () => expect((await settled(host)).top).toBe(top));
    await flick(item, { y: 90 });
    expect(host.open).toBe(false);
  });

  it("shows a submenu in the same place, with a way back", async () => {
    const host = await show();
    host.show();
    await settled(host);
    await userEvent.click(host.querySelectorAll("cuttle-menu-item")[1] as Element);
    const inner = host.querySelector("cuttle-menu") as CuttleMenu;
    const { left, right, bottom } = await settled(inner);
    expect([left, right, bottom]).toEqual([0, 400, 700]);
    await userEvent.click(page.getByRole("menuitem", { name: "Back" }));
    expect([inner.open, host.open]).toEqual([false, true]);
  });

  it("keeps the page behind it still", async () => {
    const host = await show();
    host.show();
    await settled(host);
    expect(document.documentElement.style.overflow).toBe("hidden");
    host.close();
    expect(document.documentElement.style.overflow).toBe("");
  });
});

describe("holding something down", () => {
  it("opens the menu, and letting go does not press what is there", async () => {
    const host = await show(`from-bottom="always" hold-for="photo"`);
    const pressed = vi.fn();
    photo().addEventListener("click", pressed);
    press(photo(), "pointerdown");
    await wait(300);
    expect(host.open).toBe(false);
    await vi.waitFor(() => expect(host.open).toBe(true));
    press(photo(), "pointerup");
    photo().click();
    expect(pressed).not.toHaveBeenCalled();
    expect(host.open).toBe(true);
  });

  it("is something else than a press, scrolling, and another button of the mouse", async () => {
    const host = await show(`hold-for="photo"`);
    press(photo(), "pointerdown");
    press(photo(), "pointerup");
    await wait(600);
    press(photo(), "pointerdown");
    press(photo(), "pointermove", { clientY: 80 });
    await wait(600);
    press(photo(), "pointerdown", { pointerType: "mouse", button: 2 });
    await wait(600);
    expect(host.open).toBe(false);
  });

  it("keeps the menu of the browser away while a finger holds it", async () => {
    await show(`hold-for="photo"`);
    const asks = (): boolean =>
      photo().dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true }));
    expect(asks()).toBe(true);
    press(photo(), "pointerdown");
    expect(asks()).toBe(false);
    press(photo(), "pointerup");
    expect(asks()).toBe(true);
  });
});
