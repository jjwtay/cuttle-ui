import { afterEach, beforeEach, describe, expect, expectTypeOf, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

import "../src/button.js";
import type { CuttleDialog } from "../src/dialog.js";
import "../src/dialog.js";
import type { CuttleMenu, CuttleMenuItem, SubmenuOn, Submenus } from "../src/menu.js";
import "../src/menu.js";
import type { CuttleSelect } from "../src/select.js";
import "../src/select.js";
import { setStyleTheme } from "../src/theme.js";
import { material2 } from "../src/themes/material-2.js";
import type { CuttleTooltip } from "../src/tooltip.js";
import "../src/tooltip.js";
import { entries, inside, mount, rendered } from "./helpers.js";
import { THEMES } from "./themes.js";

const popupOf = (element: Element): HTMLElement => inside(element, '[part="popup"]');
const isOpen = (element: Element): boolean => popupOf(element).matches(":popover-open");
const opened = (element: Element): Promise<void> =>
  vi.waitFor(() => expect(isOpen(element)).toBe(true));
const closed = (element: Element): Promise<void> =>
  vi.waitFor(() => expect(isOpen(element)).toBe(false));
const focusIsOn = (element: Element | null | undefined): Promise<void> =>
  vi.waitFor(() => expect(document.activeElement).toBe(element));
const item = (id: string): CuttleMenuItem => {
  const found = document.querySelector<CuttleMenuItem>(`#${id}`);
  if (!found) throw new Error(`There is no #${id}`);
  return found;
};

const form = (): HTMLFormElement => document.querySelector("form") as HTMLFormElement;
const shown = (select: CuttleSelect): string => inside(select, "#input").textContent.trim();
const native = (dialog: CuttleDialog): HTMLDialogElement => inside(dialog, "dialog");
const send = (target: Element, type: string): boolean =>
  target.dispatchEvent(new MouseEvent(type, { bubbles: true, composed: true }));

/** An item of which one is chosen. */
const radio = (id: string, checked = ""): string =>
  `<cuttle-menu-item id="${id}" type="radio" value="${id}" ${checked}>${id}</cuttle-menu-item>`;

beforeEach(async () => {
  setStyleTheme(material2);
  await page.viewport(1000, 700);
});
afterEach(() => {
  document.body.innerHTML = "";
});

describe("a select", () => {
  it.each(THEMES.map((theme) => [theme.name, theme] as const))(
    "opens and closes with a click anywhere in its box, in %s",
    async (_, theme) => {
      setStyleTheme(theme);
      const select = await mount<CuttleSelect>(
        `<cuttle-select label="Fruit"><cuttle-option value="a">Apple</cuttle-option></cuttle-select>`,
      );
      const box = inside(select, '[part="control"]');
      const { width, height } = box.getBoundingClientRect();
      const places = [
        { x: 4, y: height / 2 },
        { x: width - 16, y: height / 2 },
        { x: width / 2, y: 3 },
      ];
      for (const position of places) {
        await userEvent.click(box, { position });
        await opened(select);
        expect(select.querySelector(":focus-visible"), "a ring is only for the keyboard").toBe(
          null,
        );
        await userEvent.click(box, { position });
        await closed(select);
      }
    },
  );

  it("only gets the focus from its label, as in a page without us", async () => {
    const select = await mount<CuttleSelect>(
      `<cuttle-select label="Fruit"><cuttle-option value="a">Apple</cuttle-option></cuttle-select>`,
    );
    setStyleTheme(THEMES[2] ?? material2);
    await userEvent.click(inside(select, '[part="label"]'));
    expect(select.shadowRoot?.activeElement?.id).toBe("input");
    expect(isOpen(select)).toBe(false);
  });

  const SELECT = `<form><cuttle-select name="fruit" label="Fruit" required>
    <cuttle-option value="a">Apple</cuttle-option>
    <cuttle-option value="b" disabled>Banana</cuttle-option>
    <cuttle-option value="c">Cherry</cuttle-option>
  </cuttle-select></form>`;

  it("is chosen from with the keyboard, and gives the focus back", async () => {
    const select = await mount<CuttleSelect>(SELECT, "cuttle-select");
    const changed = vi.fn();
    select.addEventListener("change", () => changed(select.value));
    const [apple, , cherry] = select.querySelectorAll("cuttle-option");
    expect(select.validity.valueMissing).toBe(true);
    select.focus();
    await userEvent.keyboard("{ArrowDown}");
    await opened(select);
    await focusIsOn(apple);
    await userEvent.keyboard("{ArrowDown}");
    await focusIsOn(cherry);
    await userEvent.keyboard("{Enter}");
    await closed(select);
    expect(document.activeElement).toBe(select);
    expect(changed.mock.calls).toEqual([["c"]]);
    expect(shown(select)).toBe("Cherry");
    expect(entries(form())).toEqual([["fruit", "c"]]);
    expect(select.checkValidity()).toBe(true);
    form().reset();
    await rendered(select);
    expect(select.value).toBe("");
  });

  it("closes with Escape and a press outside, and changes nothing", async () => {
    const select = await mount<CuttleSelect>(`${SELECT}<p>Outside</p>`, "cuttle-select");
    await userEvent.click(inside(select, "#input"));
    await opened(select);
    await userEvent.keyboard("{Escape}");
    await closed(select);
    await userEvent.click(inside(select, "#input"));
    await opened(select);
    window.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
    await closed(select);
    expect(select.value).toBe("");
  });

  it("chooses several, in the order of the list", async () => {
    const select = await mount<CuttleSelect>(
      SELECT.replace("required", "multiple"),
      "cuttle-select",
    );
    const [apple, , cherry] = select.querySelectorAll("cuttle-option");
    await userEvent.click(inside(select, "#input"));
    await opened(select);
    cherry?.click();
    apple?.click();
    await rendered(select);
    expect(isOpen(select)).toBe(true);
    expect(shown(select)).toBe("Apple, Cherry");
    expect(entries(form())).toEqual([
      ["fruit", "a"],
      ["fruit", "c"],
    ]);
    apple?.click();
    expect(select.values).toEqual(["c"]);
  });

  it("starts with the attribute value, or with the selected ones", async () => {
    const select = await mount<CuttleSelect>(
      SELECT.replace('value="c"', 'value="c" selected'),
      "cuttle-select",
    );
    await vi.waitFor(() => expect(select.value).toBe("c"));
    const other = await mount<CuttleSelect>(
      SELECT.replace("<cuttle-select", '<cuttle-select value="a"'),
      "cuttle-select",
    );
    expect(other.value).toBe("a");
    expect(shown(other)).toBe("Apple");
  });

  it("finds a choice by typing", async () => {
    const select = await mount<CuttleSelect>(SELECT, "cuttle-select");
    select.focus();
    await userEvent.keyboard("c");
    await focusIsOn(select.querySelectorAll("cuttle-option")[2]);
  });
});

/** As on a phone or a tablet: a finger instead of a mouse. */
const useFinger = (): void => {
  const real = window.matchMedia.bind(window);
  vi.spyOn(window, "matchMedia").mockImplementation((query) =>
    real(query.replace(" and (pointer: coarse)", "")),
  );
};
/** Longer than a menu waits before it opens a submenu under the mouse. */
const wait = (): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, 400);
  });

const box = (element: Element): DOMRect => popupOf(element).getBoundingClientRect();
const isCovered = (menu: Element): boolean =>
  getComputedStyle(popupOf(menu)).visibility === "hidden";
const hoverOver = (id: string): Promise<void> => userEvent.hover(inside(item(id), '[part="base"]'));
const press = (id: string): Promise<void> => userEvent.click(inside(item(id), '[part="base"]'));

describe("a menu", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });
  const MENU = `<cuttle-menu id="menu">
    <cuttle-button slot="trigger">File</cuttle-button>
    <cuttle-menu-item id="new" value="new">New</cuttle-menu-item>
    <cuttle-menu-item id="grid" type="checkbox">Grid</cuttle-menu-item>
    <cuttle-menu-divider></cuttle-menu-divider>
    <cuttle-menu-group label="More">
      <cuttle-menu-item id="share">Share
        <cuttle-menu slot="submenu" id="sub">
          <cuttle-menu-item id="mail" value="mail">Mail</cuttle-menu-item>
          <cuttle-menu-item id="other">Other
            <cuttle-menu slot="submenu" id="deep"><cuttle-menu-item id="link">Link</cuttle-menu-item></cuttle-menu>
          </cuttle-menu-item>
        </cuttle-menu>
      </cuttle-menu-item>
    </cuttle-menu-group>
  </cuttle-menu>`;
  const all = async (): Promise<[CuttleMenu, CuttleMenu, CuttleMenu]> => {
    await mount(MENU);
    return [...document.querySelectorAll("cuttle-menu")] as [CuttleMenu, CuttleMenu, CuttleMenu];
  };

  it("has items with the name that is shown, without the comments of a framework", async () => {
    const one = await mount<CuttleMenuItem>(
      '<cuttle-menu-item><!--x-->Save<!----> as<span slot="end">S</span></cuttle-menu-item>',
    );
    expect(one.label).toBe("Save as");
    expect(Reflect.get(one, "internals")).toMatchObject({ ariaLabel: "Save as" });
  });
  it("has items of which one is chosen, in each group", async () => {
    const menu = await mount<CuttleMenu>(`<cuttle-menu>
      <cuttle-button slot="trigger">View</cuttle-button>
      ${radio("a", "checked")}${radio("b")}
      <cuttle-menu-group label="Color">${radio("red", "checked")}${radio("blue")}</cuttle-menu-group>
      <cuttle-menu-item id="grid" type="checkbox" checked>Grid</cuttle-menu-item>
    </cuttle-menu>`);
    const checked = (): string[] =>
      [...menu.querySelectorAll("cuttle-menu-item")]
        .filter((one) => one.checked)
        .map(({ id }) => id);
    const selected = vi.fn();
    menu.addEventListener("cuttle-select", (event) => selected((event as CustomEvent).detail));
    menu.show();
    await rendered(menu);
    expect(Reflect.get(item("a"), "internals")).toMatchObject({
      role: "menuitemradio",
      ariaChecked: "true",
    });
    expect(getComputedStyle(inside(item("a"), '[part="mark"]')).visibility).toBe("visible");
    expect(getComputedStyle(inside(item("b"), '[part="mark"]')).visibility).toBe("hidden");
    item("b").click();
    expect(checked()).toEqual(["b", "red", "grid"]);
    expect(selected).toHaveBeenLastCalledWith({ value: "b", checked: true });
    // One is enough, so that it closes.
    expect(menu.open).toBe(false);
    menu.show();
    item("b").click();
    expect(checked()).toEqual(["b", "red", "grid"]);
  });
  it("opens submenus of any depth with the keyboard, and goes back", async () => {
    const [menu, sub, deep] = await all();
    const selected = vi.fn();
    menu.addEventListener("cuttle-select", (event) => selected((event.target as Element).id));
    menu.querySelector("cuttle-button")?.focus();
    await userEvent.keyboard("{Enter}");
    await focusIsOn(item("new"));
    await userEvent.keyboard("{ArrowUp}");
    await focusIsOn(item("share"));
    await userEvent.keyboard("{ArrowRight}");
    await focusIsOn(item("mail"));
    expect(popupOf(sub).getBoundingClientRect().left).toBeGreaterThan(
      popupOf(menu).getBoundingClientRect().left,
    );
    await userEvent.keyboard("{ArrowDown}{Enter}");
    await focusIsOn(item("link"));
    await userEvent.keyboard("{ArrowLeft}");
    await focusIsOn(item("other"));
    await closed(deep);
    await userEvent.keyboard("{Escape}");
    await focusIsOn(item("share"));
    expect(isOpen(menu)).toBe(true);
    await userEvent.keyboard("{Enter}");
    await focusIsOn(item("mail"));
    await userEvent.keyboard("{Enter}");
    await closed(menu);
    await closed(sub);
    expect(selected.mock.calls).toEqual([["mail"]]);
    expect(document.activeElement).toBe(menu.querySelector("cuttle-button"));
  });

  it("opens a submenu under the mouse, and chooses with a click", async () => {
    const [menu, sub] = await all();
    await userEvent.click(menu.querySelector("cuttle-button") as Element);
    await opened(menu);
    await userEvent.hover(inside(item("share"), '[part="base"]'));
    await opened(sub);
    await userEvent.click(inside(item("mail"), '[part="base"]'));
    await closed(menu);
    await closed(sub);
  });

  it("stays open for a checkable item, and when the page asks for it", async () => {
    const [menu] = await all();
    menu.show();
    await opened(menu);
    item("grid").click();
    expect(item("grid").checked).toBe(true);
    menu.addEventListener("cuttle-select", (event) => event.preventDefault(), { once: true });
    item("new").click();
    expect(menu.open).toBe(true);
    item("new").click();
    await closed(menu);
  });

  it("replaces the menu with the submenu on a phone, with an item to go back", async () => {
    useFinger();
    await page.viewport(400, 700);
    const [menu, sub] = await all();
    menu.show();
    await opened(menu);
    item("share").click();
    await opened(sub);
    await rendered(sub);
    expect(getComputedStyle(popupOf(menu)).visibility).toBe("hidden");
    expect(popupOf(sub).getBoundingClientRect().left).toBe(
      popupOf(menu).getBoundingClientRect().left,
    );
    expect(item("mail").checkVisibility({ visibilityProperty: true })).toBe(true);
    inside(sub, '[part="back"]').click();
    await closed(sub);
    await focusIsOn(item("share"));
    expect(getComputedStyle(popupOf(menu)).visibility).toBe("visible");
  });

  it("opens a submenu beside it in a narrow window with a mouse, at the height of its item", async () => {
    await page.viewport(400, 700);
    const [menu, sub] = await all();
    menu.show();
    await opened(menu);
    await hoverOver("share");
    await opened(sub);
    expect(isCovered(menu)).toBe(false);
    expect(sub.shadowRoot?.querySelector('[part="back"]')).toBeNull();
    expect(box(sub).left).toBeGreaterThan(box(menu).left + 50);
    expect(Math.abs(box(sub).top - item("share").getBoundingClientRect().top)).toBeLessThan(12);
  });

  it("replaces the menu when there is no room on either side, and then only with a click", async () => {
    await page.viewport(200, 700);
    const [menu, sub, deep] = await all();
    menu.show();
    await opened(menu);
    await hoverOver("share");
    await wait();
    expect(isOpen(sub)).toBe(false);
    await press("share");
    await opened(sub);
    await vi.waitFor(() => expect(isCovered(menu)).toBe(true));
    // What is in a submenu that replaces its menu does so too.
    await press("other");
    await opened(deep);
    await vi.waitFor(() => expect(isCovered(sub)).toBe(true));
    inside(deep, '[part="back"]').click();
    await closed(deep);
    expect(isOpen(sub)).toBe(true);
  });

  it("goes back beside its menu when the window gets wider", async () => {
    await page.viewport(200, 700);
    const [menu, sub] = await all();
    menu.show();
    await opened(menu);
    await press("share");
    await vi.waitFor(() => expect(isCovered(menu)).toBe(true));
    await page.viewport(1000, 700);
    await vi.waitFor(() => expect(isCovered(menu)).toBe(false));
    await vi.waitFor(() => expect(box(sub).left).toBeGreaterThan(box(menu).left + 50));
    expect(sub.shadowRoot?.querySelector('[part="back"]')).toBeNull();
  });

  it("always replaces the menu when the page says so, and never under the mouse", async () => {
    const [menu, sub] = await all();
    menu.setAttribute("submenus", "replace");
    menu.show();
    await opened(menu);
    await hoverOver("share");
    await wait();
    expect(isOpen(sub)).toBe(false);
    await press("share");
    await opened(sub);
    await vi.waitFor(() => expect(isCovered(menu)).toBe(true));
    expect(box(sub).left).toBe(box(menu).left);
    inside(sub, '[part="back"]').click();
    await focusIsOn(item("share"));
    await userEvent.keyboard("{ArrowRight}");
    await opened(sub);
  });

  it("only opens and closes a submenu with a click when the page says so", async () => {
    const [menu, sub, deep] = await all();
    menu.setAttribute("submenu-on", "click");
    menu.show();
    await opened(menu);
    await hoverOver("share");
    await wait();
    expect(isOpen(sub)).toBe(false);
    await press("share");
    await opened(sub);
    expect(isCovered(menu)).toBe(false);
    // It counts for all submenus in it.
    await hoverOver("other");
    await wait();
    expect(isOpen(deep)).toBe(false);
    // The mouse does not close what a click opened.
    await hoverOver("new");
    await wait();
    expect(isOpen(sub)).toBe(true);
    await press("share");
    await closed(sub);
    expect(isOpen(menu)).toBe(true);
    item("share").focus();
    await userEvent.keyboard("{Enter}");
    await focusIsOn(item("mail"));
  });

  it("has one submenu open at a time, also with clicks", async () => {
    await mount(`<cuttle-menu id="menu" submenu-on="click"><cuttle-button slot="trigger">A</cuttle-button>
      <cuttle-menu-item id="one">One<cuttle-menu slot="submenu"><cuttle-menu-item>1</cuttle-menu-item></cuttle-menu></cuttle-menu-item>
      <cuttle-menu-item id="two">Two<cuttle-menu slot="submenu"><cuttle-menu-item>2</cuttle-menu-item></cuttle-menu></cuttle-menu-item></cuttle-menu>`);
    const [menu, one, two] = [...document.querySelectorAll("cuttle-menu")];
    if (!menu || !one || !two) throw new Error("There is no menu");
    menu.show();
    await opened(menu);
    await press("one");
    await opened(one);
    await press("two");
    await opened(two);
    await closed(one);
  });

  it("has types for how submenus open", () => {
    expectTypeOf<SubmenuOn>().toEqualTypeOf<"hover" | "click">();
    expectTypeOf<Submenus>().toEqualTypeOf<"beside" | "replace">();
    expectTypeOf<CuttleMenu["submenuOn"]>().toEqualTypeOf<SubmenuOn>();
    expectTypeOf<CuttleMenu["submenus"]>().toEqualTypeOf<Submenus>();
  });

  it("tells a screen reader about the trigger", async () => {
    const [menu] = await all();
    const trigger = inside(menu.querySelector("cuttle-button") as Element, "button");
    expect(trigger.getAttribute("aria-haspopup")).toBe("menu");
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    menu.show();
    await vi.waitFor(() => expect(trigger.getAttribute("aria-expanded")).toBe("true"));
  });
});

describe("a tooltip", () => {
  it("shows for the keyboard and the mouse, and hides with Escape", async () => {
    const tooltip = await mount<CuttleTooltip>(
      '<cuttle-tooltip content="Saves it" delay="0"><cuttle-button>Save</cuttle-button></cuttle-tooltip>',
    );
    const button = tooltip.querySelector("cuttle-button") as HTMLElement;
    expect(inside(button, "button").getAttribute("aria-description")).toBe("Saves it");
    await userEvent.tab();
    await opened(tooltip);
    await userEvent.keyboard("{Escape}");
    await closed(tooltip);
    await userEvent.unhover(button);
    await userEvent.hover(button);
    await opened(tooltip);
    expect(popupOf(tooltip).dataset["side"]).toBe("bottom");
    await userEvent.unhover(button);
    await closed(tooltip);
  });
});

const overflow = (): string => getComputedStyle(document.documentElement).overflowY;

describe("a dialog", () => {
  it("does not seem to open or close when a menu in it does", async () => {
    const dialog = await mount<CuttleDialog>(
      `<cuttle-dialog><cuttle-menu>
        <cuttle-button slot="trigger">Menu</cuttle-button>
        <cuttle-menu-item>Item</cuttle-menu-item>
      </cuttle-menu></cuttle-dialog>`,
    );
    dialog.show();
    await rendered(dialog);
    const heard = vi.fn();
    for (const type of ["cuttle-open", "cuttle-close"]) dialog.addEventListener(type, heard);
    const menu = dialog.querySelector("cuttle-menu") as CuttleMenu;
    const own = vi.fn();
    menu.addEventListener("cuttle-close", own);
    menu.show();
    await rendered(menu);
    menu.close();
    await vi.waitFor(() => expect(own).toHaveBeenCalledOnce());
    expect(heard).not.toHaveBeenCalled();
  });

  it("keeps the page from scrolling until it is gone", async () => {
    const dialog = await mount<CuttleDialog>("<cuttle-dialog>Text</cuttle-dialog>");
    const before = overflow();
    dialog.show();
    await rendered(dialog);
    expect(overflow()).toBe("hidden");
    dialog.close();
    await vi.waitFor(() => expect(overflow()).toBe(before));
  });

  const DIALOG = `<cuttle-button id="before">Open</cuttle-button>
    <cuttle-dialog closable><span slot="title">Title</span>Content
      <cuttle-select id="inner"><cuttle-option value="a">A</cuttle-option></cuttle-select>
      <cuttle-button slot="actions" id="ok">OK</cuttle-button></cuttle-dialog>`;

  it("is modal, asks before it closes, and gives the focus back", async () => {
    const dialog = await mount<CuttleDialog>(DIALOG, "cuttle-dialog");
    const reasons: unknown[] = [];
    dialog.addEventListener("cuttle-close", (event) => {
      reasons.push((event as CustomEvent<{ reason: string }>).detail.reason);
      if (reasons.length === 1) event.preventDefault();
    });
    const before = document.querySelector<HTMLElement>("#before");
    before?.focus();
    dialog.show();
    await vi.waitFor(() => expect(native(dialog).matches(":modal")).toBe(true));
    expect(document.documentElement.style.overflow).toBe("hidden");
    await userEvent.keyboard("{Escape}");
    expect(dialog.open).toBe(true);
    inside(dialog, '[part="close"]').click();
    await vi.waitFor(() => expect(native(dialog).open).toBe(false));
    expect(reasons).toEqual(["escape", "button"]);
    expect(document.activeElement).toBe(before);
    expect(document.documentElement.style.overflow).toBe("");
  });

  it("closes with a press outside, and not when only its end is outside", async () => {
    const dialog = await mount<CuttleDialog>(DIALOG, "cuttle-dialog");
    dialog.show();
    await vi.waitFor(() => expect(native(dialog).open).toBe(true));
    const scrim = inside(dialog, '[part="scrim"]');
    send(inside(dialog, '[part="content"]'), "pointerdown");
    send(scrim, "click");
    expect(dialog.open).toBe(true);
    send(scrim, "pointerdown");
    send(scrim, "click");
    expect(dialog.open).toBe(false);
  });

  it("stays open when Escape closes a popup in it, which is above it", async () => {
    const dialog = await mount<CuttleDialog>(DIALOG, "cuttle-dialog");
    dialog.show();
    await vi.waitFor(() => expect(native(dialog).open).toBe(true));
    const select = document.querySelector("#inner") as CuttleSelect;
    await userEvent.click(inside(select, "#input"));
    await opened(select);
    await userEvent.keyboard("{Escape}");
    await closed(select);
    expect(dialog.open).toBe(true);
  });

  it.each(THEMES)("fits in a small window in $name", async (theme) => {
    setStyleTheme(theme);
    await page.viewport(320, 400);
    const dialog = await mount<CuttleDialog>(
      DIALOG.replace("Content", "Content ".repeat(300)),
      "cuttle-dialog",
    );
    dialog.show();
    await vi.waitFor(() => expect(native(dialog).open).toBe(true));
    const panel = inside(dialog, '[part="panel"]');
    await Promise.all(
      native(dialog)
        .getAnimations({ subtree: true })
        .map(({ finished }) => finished),
    );
    const { left, right } = panel.getBoundingClientRect();
    expect(left).toBeGreaterThanOrEqual(0);
    expect(right).toBeLessThanOrEqual(320);
    document.querySelector("#ok")?.scrollIntoView();
    expect(document.querySelector("#ok")?.getBoundingClientRect().bottom).toBeLessThanOrEqual(400);
  });
});
