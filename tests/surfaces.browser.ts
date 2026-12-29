import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";

import type { CuttleAccordion } from "../src/accordion.js";
import "../src/accordion.js";
import type { CuttleAvatar } from "../src/avatar.js";
import "../src/avatar.js";
import "../src/button-group.js";
import "../src/button.js";
import type { CuttleChip } from "../src/chip.js";
import "../src/chip.js";
import type { CuttleDrawer } from "../src/drawer.js";
import "../src/drawer.js";
import { topDialog } from "../src/internal/dialog/open-dialogs.js";
import "../src/menu.js";
import type { CuttlePopover } from "../src/popover.js";
import "../src/popover.js";
import { setStyleTheme } from "../src/theme.js";
import { material2 } from "../src/themes/material-2.js";
import type { CuttleToggleGroup } from "../src/toggle-group.js";
import "../src/toggle-group.js";
import { entries, inside, mount, rendered } from "./helpers.js";

beforeEach(() => setStyleTheme(material2));
afterEach(() => {
  document.body.innerHTML = "";
});

const accordionOf = (single: string): string => `<cuttle-accordion ${single}>
  <cuttle-accordion-item open><b slot="title">One</b><a href="#1">First</a></cuttle-accordion-item>
  <cuttle-accordion-item><b slot="title">Two</b><a href="#2">Second</a></cuttle-accordion-item>
  <cuttle-accordion-item disabled><b slot="title">Three</b>Third</cuttle-accordion-item>
</cuttle-accordion>`;
const whichAreOpen = (accordion: Element): boolean[] =>
  [...accordion.children].map((item) => item.hasAttribute("open"));

describe("an accordion", () => {
  it("opens and closes its sections, one at a time when it is told to", async () => {
    const many = await mount<CuttleAccordion>(accordionOf(""));
    inside(many.children[1] as Element, "button").click();
    for (const item of many.children) await rendered(item);
    expect(whichAreOpen(many)).toEqual([true, true, false]);

    const single = await mount<CuttleAccordion>(accordionOf("single"));
    const events: string[] = [];
    const second = single.children[1] as HTMLElement;
    second.addEventListener("cuttle-open", () => events.push("open"));
    second.addEventListener("cuttle-close", () => events.push("close"));
    inside(second, "button").click();
    for (const item of single.children) await rendered(item);
    expect(whichAreOpen(single)).toEqual([false, true, false]);
    inside(second, "button").click();
    inside(single.children[2] as Element, "button").click();
    for (const item of single.children) await rendered(item);
    expect(whichAreOpen(single)).toEqual([false, false, false]);
    expect(events).toEqual(["open", "close"]);
  });

  it("keeps what is closed out of reach of the keyboard", async () => {
    const accordion = await mount(accordionOf(""));
    await userEvent.tab();
    await userEvent.tab();
    expect(document.activeElement?.textContent).toBe("First");
    await userEvent.tab();
    expect(document.activeElement).toBe(accordion.children[1]);
    await userEvent.tab();
    expect(document.activeElement?.textContent).not.toBe("Second");
  });

  it("leaves the sections of an accordion in it alone", async () => {
    const outer = await mount(`<cuttle-accordion single>
      <cuttle-accordion-item id="a" open><cuttle-accordion>
        <cuttle-accordion-item id="b"></cuttle-accordion-item>
      </cuttle-accordion></cuttle-accordion-item></cuttle-accordion>`);
    inside(outer.querySelector("#b") as Element, "button").click();
    expect((outer.querySelector("#a") as CuttleDrawer).open).toBe(true);
  });
});

const panelOf = (popover: Element): HTMLElement => inside(popover, '[part="popup"]');

describe("a popover", () => {
  const HTML = `<cuttle-popover><button slot="trigger">More</button><b slot="title">Title</b>
    <input id="in" /></cuttle-popover><button id="out">Out</button>`;

  it("opens with its button, and gives the focus back on Escape", async () => {
    const popover = await mount<CuttlePopover>(HTML);
    const trigger = popover.querySelector("button") as HTMLElement;
    await userEvent.click(trigger);
    await vi.waitFor(() => expect(panelOf(popover).matches(":popover-open")).toBe(true));
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(popover.shadowRoot?.activeElement).toBe(panelOf(popover));
    await userEvent.keyboard("{Escape}");
    await vi.waitFor(() => expect(panelOf(popover).matches(":popover-open")).toBe(false));
    expect(document.activeElement).toBe(trigger);
  });

  it("closes when the focus or the mouse goes elsewhere, and not inside", async () => {
    const popover = await mount<CuttlePopover>(HTML);
    popover.show();
    await rendered(popover);
    await userEvent.click(popover.querySelector("input") as HTMLElement);
    expect(popover.open).toBe(true);
    document.querySelector<HTMLElement>("#out")?.focus();
    expect(popover.open).toBe(false);
    popover.show();
    await vi.waitFor(() => expect(panelOf(popover).matches(":popover-open")).toBe(true));
    await userEvent.click(document.body, { position: { x: 5, y: 300 } }).catch(() => undefined);
    document.body.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, composed: true }));
    await vi.waitFor(() => expect(popover.open).toBe(false));
  });

  it("focuses what has autofocus", async () => {
    const popover = await mount<CuttlePopover>(HTML.replace('id="in"', "autofocus"));
    popover.show();
    await vi.waitFor(() => expect(document.activeElement?.localName).toBe("input"));
  });
});

describe("a drawer", () => {
  it.each([
    ["start", (box: DOMRect) => box.left === 0 && box.height === innerHeight],
    ["end", (box: DOMRect) => box.right === innerWidth && box.height === innerHeight],
    ["top", (box: DOMRect) => box.top === 0 && box.width === innerWidth],
    ["bottom", (box: DOMRect) => box.bottom === innerHeight && box.width === innerWidth],
  ])("lies at the %s of the window, and closes on Escape", async (side, isThere) => {
    const drawer = await mount<CuttleDrawer>(
      `<cuttle-drawer side="${side}" label="Menu"><button>A</button></cuttle-drawer>`,
    );
    drawer.show();
    await rendered(drawer);
    const part = inside(drawer, '[part="panel"]');
    // Until it has slid in, however slow the computer is.
    await Promise.all(part.getAnimations().map((animation) => animation.finished));
    expect(isThere(part.getBoundingClientRect())).toBe(true);
    const closed = new Promise((resolve) => drawer.addEventListener("cuttle-closed", resolve));
    await userEvent.keyboard("{Escape}");
    await closed;
    expect(drawer.open).toBe(false);
  });
});

describe("a drawer that is not modal", () => {
  const MARKUP = `<div><button id="page" style="margin-top: 200px">Page</button>
    <cuttle-drawer non-modal closable><b slot="title">Edit</b><input id="field" /></cuttle-drawer>
  </div>`;

  it("leaves the page beside it usable", async () => {
    const drawer = await mount<CuttleDrawer>(MARKUP, "cuttle-drawer");
    const clicked = vi.fn();
    document.querySelector("#page")?.addEventListener("click", clicked);
    drawer.show();
    await rendered(drawer);
    expect(document.documentElement.style.overflow).not.toBe("hidden");
    expect(inside(drawer, "dialog").matches(":modal")).toBe(false);
    expect(getComputedStyle(inside(drawer, '[part="scrim"]')).display).toBe("none");
    await userEvent.click(document.querySelector("#page") as Element);
    expect(clicked).toHaveBeenCalledOnce();
    expect(drawer.open).toBe(true);
  });

  it("closes on Escape in it, but not on Escape in the page, and can refuse", async () => {
    const drawer = await mount<CuttleDrawer>(MARKUP, "cuttle-drawer");
    drawer.show();
    await rendered(drawer);
    (document.querySelector("#page") as HTMLElement).focus();
    await userEvent.keyboard("{Escape}");
    expect(drawer.open).toBe(true);
    const reasons: string[] = [];
    drawer.addEventListener("cuttle-close", (event) => {
      reasons.push((event as CustomEvent<{ reason: string }>).detail.reason);
      if (reasons.length === 1) event.preventDefault();
    });
    (document.querySelector("#field") as HTMLElement).focus();
    await userEvent.keyboard("{Escape}");
    expect(drawer.open).toBe(true);
    await userEvent.keyboard("{Escape}");
    expect(drawer.open).toBe(false);
    expect(reasons).toEqual(["escape", "escape"]);
  });

  it("does not take the toasts of the page", async () => {
    const drawer = await mount<CuttleDrawer>(MARKUP, "cuttle-drawer");
    drawer.show();
    await rendered(drawer);
    expect(topDialog()).toBeUndefined();
  });
});

describe("a chip", () => {
  it("can be chosen and removed", async () => {
    const chip = await mount<CuttleChip>("<cuttle-chip selectable removable>Fruit</cuttle-chip>");
    const changes = vi.fn();
    chip.addEventListener("change", changes);
    const action = inside(chip, '[part="action"]');
    action.click();
    await rendered(chip);
    expect([chip.selected, action.getAttribute("aria-pressed")]).toEqual([true, "true"]);
    expect(changes).toHaveBeenCalledOnce();
    chip.addEventListener("cuttle-remove", (event) => event.preventDefault(), { once: true });
    inside(chip, '[part="remove"]').click();
    expect(chip.hidden).toBe(false);
    inside(chip, '[part="remove"]').click();
    expect(getComputedStyle(chip).display).toBe("none");
  });

  it("is not a button when it cannot be chosen", async () => {
    const chip = await mount("<cuttle-chip>Fruit</cuttle-chip>");
    expect(chip.shadowRoot?.querySelector("button")).toBeNull();
  });
});

describe("a button group", () => {
  it("joins its buttons, also the one of a menu", async () => {
    const group = await mount(`<cuttle-button-group>
      <cuttle-button>A</cuttle-button><cuttle-button>B</cuttle-button>
      <cuttle-menu><cuttle-button slot="trigger">C</cuttle-button></cuttle-menu>
    </cuttle-button-group>`);
    const places = (): (string | null)[] =>
      [...group.querySelectorAll("cuttle-button")].map((one) => one.getAttribute("data-group"));
    await vi.waitFor(() => expect(places()).toEqual(["start", "middle", "end"]));
    const { borderStartStartRadius, borderStartEndRadius } = getComputedStyle(
      inside(group.children[0] as Element, "button"),
    );
    expect([borderStartStartRadius, borderStartEndRadius]).toEqual(["4px", "0px"]);
    group.querySelector("cuttle-menu")?.remove();
    await vi.waitFor(() => expect(places()).toEqual(["start", "end"]));
  });
});

const togglesOf = (
  attributes: string,
): string => `<form><cuttle-toggle-group name="t" ${attributes}>
  <cuttle-toggle value="a">A</cuttle-toggle><cuttle-toggle value="b" selected>B</cuttle-toggle>
  <cuttle-toggle value="c">C</cuttle-toggle></cuttle-toggle-group></form>`;
const groupIn = (form: HTMLFormElement): CuttleToggleGroup =>
  form.querySelector("cuttle-toggle-group") as CuttleToggleGroup;

describe("a toggle group", () => {
  it("sends one value, or none", async () => {
    const form = await mount<HTMLFormElement>(togglesOf(""));
    const group = groupIn(form);
    await vi.waitFor(() => expect(entries(form)).toEqual([["t", "b"]]));
    await userEvent.click(group.children[2] as Element);
    expect(entries(form)).toEqual([["t", "c"]]);
    await userEvent.click(group.children[2] as Element);
    expect(entries(form)).toEqual([]);
    form.reset();
    expect(entries(form)).toEqual([["t", "b"]]);
  });

  it("keeps one when it is required, and can have several", async () => {
    const one = groupIn(await mount<HTMLFormElement>(togglesOf("required")));
    await vi.waitFor(() => expect(one.value).toBe("b"));
    await userEvent.click(one.children[1] as Element);
    expect(one.value).toBe("b");
    const form = await mount<HTMLFormElement>(togglesOf("multiple"));
    await vi.waitFor(() => expect(groupIn(form).values).toEqual(["b"]));
    await userEvent.click(groupIn(form).children[0] as Element);
    expect(entries(form)).toEqual([
      ["t", "a"],
      ["t", "b"],
    ]);
  });

  it("has one stop for the Tab key, and arrows between its buttons", async () => {
    const group = groupIn(await mount<HTMLFormElement>(togglesOf("")));
    await vi.waitFor(() => expect(group.value).toBe("b"));
    await rendered(group);
    await userEvent.tab();
    expect(document.activeElement).toBe(group.children[1]);
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    expect(document.activeElement).toBe(group.children[0]);
    expect(group.value).toBe("b");
    await userEvent.keyboard(" ");
    expect(group.value).toBe("a");
  });
});

describe("an avatar", () => {
  it("shows the initials when the picture cannot be loaded", async () => {
    const avatar = await mount<CuttleAvatar>(
      '<cuttle-avatar name="Ada Lovelace" src="data:image/png;base64,x"></cuttle-avatar>',
    );
    await vi.waitFor(() => expect(inside(avatar, '[part="letters"]').textContent).toBe("AL"));
    avatar.name = "";
    await rendered(avatar);
    expect(inside<SVGElement>(avatar, '[part="icon"]')).toBeTruthy();
  });
});
