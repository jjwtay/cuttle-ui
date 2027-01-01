/// <reference types="vite/client" />
/** Every part, slot and state is documented, and a page can change what it wants with them. */
import { page } from "vitest/browser";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { STATES } from "../src/internal/element.js";
import { COMPONENT_NAMES } from "../src/internal/theme-registry.js";
import type { CuttlePlayer } from "../src/player.js";
import { setStyleTheme } from "../src/theme.js";
import { inside, mount, rendered } from "./helpers.js";
import { THEMES } from "./themes.js";

await Promise.all(Object.values(import.meta.glob("../src/*.ts")).map((load) => load()));

type Texts = Readonly<Record<string, string>>;
interface Entry {
  readonly attributes?: Readonly<Record<string, readonly [string, string]>>;
  readonly slots?: Texts;
  readonly parts: Texts;
  readonly states?: Texts;
}
let reference: Readonly<Record<string, Entry>> = {};
beforeAll(async () => {
  const path: string = "/demo/playground/reference.js";
  reference = (
    (await import(/* @vite-ignore */ path)) as { REFERENCE: Readonly<Record<string, Entry>> }
  ).REFERENCE;
});

const TIME_VIEWS = ["tiles", "wheels", "clock", "list", "arrows", "columns"];
const COLOR_VIEWS = ["area", "swatches", "shades", "grid", "wheel", "sliders"];
// Not every browser has it, and all of them get the same list.
Reflect.set(globalThis, "EyeDropper", Object);
/** Markup that shows what attributes alone do not. */
const MORE: Readonly<Record<string, readonly string[]>> = {
  avatar: [
    `<cuttle-avatar src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" name="A"></cuttle-avatar>`,
    `<cuttle-avatar name="Ada"></cuttle-avatar>`,
  ],
  "breadcrumb-item": [
    `<cuttle-breadcrumb><cuttle-breadcrumb-item>A</cuttle-breadcrumb-item></cuttle-breadcrumb>`,
  ],
  calendar: [`<cuttle-calendar value="${new Date().toLocaleDateString("sv")}"></cuttle-calendar>`],
  combobox: [
    `<cuttle-combobox multiple clearable loading value="a" label="A"><cuttle-option value="a">A</cuttle-option></cuttle-combobox>`,
  ],
  "color-panel": COLOR_VIEWS.map(
    (view) =>
      `<cuttle-color-panel color-view="${view}" value="#000" alpha swatches="#000"></cuttle-color-panel>`,
  ),
  "color-picker": COLOR_VIEWS.map(
    (view) =>
      `<cuttle-color-picker color-view="${view}" value="#000" alpha swatches="#000"></cuttle-color-picker>`,
  ),
  "date-range-picker": [
    `<cuttle-date-range-picker value="2026-12-24" end="2026-12-26"><cuttle-date-shortcut value="0" end="0">A</cuttle-date-shortcut></cuttle-date-range-picker>`,
  ],
  carousel: [
    `<cuttle-carousel><cuttle-carousel-item>A</cuttle-carousel-item><cuttle-carousel-item>B</cuttle-carousel-item></cuttle-carousel>`,
  ],
  menu: [
    `<cuttle-menu from-bottom="always"><cuttle-button slot="trigger">A</cuttle-button><cuttle-menu-item>B<cuttle-menu slot="submenu"><cuttle-menu-item>C</cuttle-menu-item></cuttle-menu></cuttle-menu-item></cuttle-menu>`,
    `<cuttle-menu submenus="replace"><cuttle-button slot="trigger">A</cuttle-button><cuttle-menu-item>B<cuttle-menu slot="submenu"><cuttle-menu-item>C</cuttle-menu-item></cuttle-menu></cuttle-menu-item></cuttle-menu>`,
  ],
  "menu-item": [
    `<cuttle-menu-item type="checkbox" checked>A</cuttle-menu-item>`,
    `<cuttle-menu open><cuttle-button slot="trigger">A</cuttle-button><cuttle-menu-item>B<cuttle-menu slot="submenu"><cuttle-menu-item>C</cuttle-menu-item></cuttle-menu></cuttle-menu-item></cuttle-menu>`,
  ],
  pagination: [`<cuttle-pagination page="10" pages="20"></cuttle-pagination>`],
  progress: [`<cuttle-progress shape="circle" value="4"></cuttle-progress>`],
  radio: [
    `<cuttle-radio-group value="a"><cuttle-radio value="a">A</cuttle-radio></cuttle-radio-group>`,
  ],
  ribbon: [
    `<cuttle-ribbon layout="tabs"><cuttle-ribbon-tab label="A"></cuttle-ribbon-tab><cuttle-ribbon-tab label="B" context></cuttle-ribbon-tab></cuttle-ribbon>`,
  ],
  "ribbon-group": [`<cuttle-ribbon-group label="A" more-label="B">C</cuttle-ribbon-group>`],
  "ribbon-item": [`<cuttle-ribbon-item aria-haspopup="menu">A</cuttle-ribbon-item>`],
  slider: [`<cuttle-slider value="1" end="4"></cuttle-slider>`],
  sparkline: [
    `<cuttle-sparkline shape="area" values="1 2"></cuttle-sparkline>`,
    `<cuttle-sparkline shape="bars" values="1 2"></cuttle-sparkline>`,
  ],
  tab: [`<cuttle-tabs><cuttle-tab value="a">A</cuttle-tab></cuttle-tabs>`],
  toggle: [
    `<cuttle-toggle-group value="a"><cuttle-toggle value="a">A</cuttle-toggle></cuttle-toggle-group>`,
  ],
  toast: [`<cuttle-toast intent="danger" duration="0">A</cuttle-toast>`],
  "tree-item": [
    `<cuttle-tree value="a"><cuttle-tree-item value="a" open>A<cuttle-tree-item>B</cuttle-tree-item></cuttle-tree-item></cuttle-tree>`,
    `<cuttle-tree><cuttle-tree-item lazy open>A</cuttle-tree-item></cuttle-tree>`,
    `<cuttle-tree><cuttle-tree-item lazy open error="No">A</cuttle-tree-item></cuttle-tree>`,
    `<cuttle-tree multiple value="a"><cuttle-tree-item value="a">A</cuttle-tree-item></cuttle-tree>`,
    `<cuttle-tree multiple value="b"><cuttle-tree-item>A<cuttle-tree-item value="b">B</cuttle-tree-item><cuttle-tree-item>C</cuttle-tree-item></cuttle-tree-item></cuttle-tree>`,
  ],
  "time-picker": TIME_VIEWS.map(
    (view) =>
      `<cuttle-time-picker value="12:30" min="12:00" max="13:00" locale="en-US" time-view="${view}"></cuttle-time-picker>`,
  ),
  "date-time-picker": [
    ...TIME_VIEWS.map(
      (view) =>
        `<cuttle-date-time-picker value="2026-12-30T12:30" min="2026-12-30T12:00" max="2099-12-30T13:00" locale="en-US" seconds time-view="${view}"></cuttle-date-time-picker>`,
    ),
    `<cuttle-date-time-picker></cuttle-date-time-picker>`,
  ],
};
const markupOf = (name: string): readonly string[] => {
  const { attributes = {} } = reference[`cuttle-${name}`] ?? {};
  const flags = Object.keys(attributes).filter((key) => attributes[key]?.[0] === "yes or no");
  const given = ["value", "error"].filter((key) => key in attributes);
  const withAttributes = (list: string): string => `<cuttle-${name} ${list}>A</cuttle-${name}>`;
  return [
    withAttributes(""),
    withAttributes(flags.join(" ")),
    // What is disabled cannot be opened.
    withAttributes(flags.filter((flag) => flag !== "disabled").join(" ")),
    withAttributes(given.map((key) => `${key}="1"`).join(" ")),
    ...(MORE[name] ?? []),
  ];
};
const collect = async (name: string): Promise<Record<"parts" | "slots" | "states", string[]>> => {
  const [parts, slots, states] = [new Set<string>(), new Set<string>(), new Set<string>()];
  const look = (element: HTMLElement): void => {
    for (const one of element.shadowRoot?.querySelectorAll("[part]") ?? [])
      // The parts of the columns have the key of the column.
      for (const part of one.part) parts.add(part.replace(/^column-(?:id|a)$/, "column-KEY"));
    for (const slot of element.shadowRoot?.querySelectorAll("slot") ?? [])
      slots.add(slot.name || "default");
    for (const state of [...STATES, "loading", "open"])
      if (element.matches(`:state(${state})`)) states.add(state);
  };
  for (const html of markupOf(name)) {
    const element = await mount(html, `cuttle-${name}`);
    look(element);
    if (name === "carousel" && element.children.length > 1) {
      // It has dots when it knows how wide everything is.
      await vi.waitFor(() => inside(element, '[part~="dot"]'));
      look(element);
    }
    if (name === "player") {
      // Lists are not attributes.
      Object.assign(element, {
        min: 1,
        max: 9e7,
        time: 2,
        open: true,
        waiting: false,
        spans: [0, 1],
        bars: [1],
        marks: [{ time: 3, label: "A" }],
      });
      await vi.waitFor(() => inside(element, '[part="timeline"]'));
      await rendered(element);
      look(element);
      (element as CuttlePlayer).play();
      await rendered(element);
      look(element);
      element.remove();
    }
    if (name === "chart") {
      // Rows are not an attribute. This looks at everything that a chart can draw.
      const rows = [
        { at: 1, a: 1, b: 2, c: 3 },
        { at: 2, a: 2, b: 3, c: 1 },
      ];
      const series = ["a", "b"].map((key) => ({ key }));
      const settings = [
        { rows, table: false, targets: [{ value: 2, label: "A" }], x: "at" },
        { series, shape: "line", names: "lines" },
        { shape: "area", names: "legend" },
        { shape: "dots" },
        { shape: "bars" },
        { shape: "line", time: 1.5 },
        { table: true },
      ];
      for (const one of settings) {
        Object.assign(element, one);
        await rendered(element);
        if (!Reflect.get(element, "table"))
          await vi.waitFor(() => inside(element, '[part="plot"]'));
        element.focus();
        element.shadowRoot
          ?.querySelector('[part="plot"]')
          ?.dispatchEvent(new KeyboardEvent("keydown", { key: "End", cancelable: true }));
        await rendered(element);
        look(element);
      }
    }
    if (name === "donut") {
      Object.assign(element, { segments: [{ label: "A", value: 1 }], label: "A" });
      await rendered(element);
      element.focus();
      element.shadowRoot
        ?.querySelector('[part="plot"]')
        ?.dispatchEvent(new KeyboardEvent("keydown", { key: "End", cancelable: true }));
      await rendered(element);
      look(element);
      Reflect.set(element, "active", undefined);
      await rendered(element);
      look(element);
    }
    if (name === "meter") {
      Object.assign(element, { value: 80, limits: [{ from: 50, label: "A" }] });
      await rendered(element);
      look(element);
      Object.assign(element, { segments: [{ label: "A", value: 80 }] });
      await rendered(element);
      look(element);
    }
    if (name === "grid-header") {
      // The grid gives it this.
      Reflect.set(element, "header", {
        title: "A",
        isSortable: true,
        direction: 1,
        sortPlace: 1,
        canFilter: true,
      });
      await rendered(element);
      look(element);
    }
    if (name === "data-grid") {
      // Rows are not an attribute.
      Object.assign(element, {
        rows: [
          { id: 1, a: 2 },
          { id: 2, a: 3 },
        ],
        values: [1],
        pageSizes: [2, 4],
        choose: "several",
        toolbar: ["count", "columns", "export", "filters"],
        state: { sort: { id: 1, a: 1 } },
      });
      await rendered(element);
      look(element);
      // The reader drags a column.
      const dragged = element.shadowRoot?.querySelector('[part~="header"][part~="column-a"]');
      const send = (type: string, clientX: number): unknown =>
        dragged?.dispatchEvent(
          new PointerEvent(type, { clientX, pointerId: 1, bubbles: true, composed: true }),
        );
      send("pointerdown", 0);
      send("pointermove", 20);
      await rendered(element);
      look(element);
      dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", cancelable: true }));
      // A server gives an error, and rows that are still to come.
      Object.assign(element, { server: true, total: 3, pageSizes: [3], error: "No" });
      await rendered(element);
      look(element);
      Object.assign(element, { error: "" });
      await rendered(element);
      look(element);
      Object.assign(element, { rows: [], uiSchema: { id: { hide: true }, a: { hide: true } } });
      await rendered(element);
      look(element);
      Object.assign(element, { rows: [{ id: 1, a: 2 }], uiSchema: {}, server: false });
      await rendered(element);
      const header = element.shadowRoot?.querySelector("cuttle-grid-header");
      header?.shadowRoot?.querySelector<HTMLElement>('[part="filter"]')?.click();
      await vi.waitFor(() => inside(element, "cuttle-grid-filter"));
      look(element);
    }
    if (name === "data-tree") {
      const tree = element as HTMLElementTagNameMap["cuttle-data-tree"];
      const rows = [
        { id: "a", name: "A", children: [] },
        { id: "b", name: "B" },
      ];
      Object.assign(tree, { data: rows, movable: true });
      for (const question of ["move-position", "move-folder"]) {
        await tree.showMenu("b");
        const item = await vi.waitFor(() => inside(tree, `[part~="${question}"]`));
        await vi.waitFor(() => expect(tree.shadowRoot?.activeElement).not.toBeNull());
        look(tree);
        item.click();
        await vi.waitFor(() => inside(tree, "cuttle-dialog"));
        look(tree);
        inside(tree, "cuttle-button").click();
        await vi.waitFor(() => expect(tree.shadowRoot?.querySelector("cuttle-dialog")).toBeNull());
      }
      // Held where it cannot go.
      const [, row] = tree.querySelectorAll("cuttle-data-tree-item");
      if (!row) throw new Error("There is no row");
      const pointer = (type: string, x: number): unknown =>
        inside(row, '[part="text"]').dispatchEvent(
          new PointerEvent(type, {
            clientX: x,
            bubbles: true,
            composed: true,
            pointerType: "mouse",
          }),
        );
      pointer("pointerdown", 0);
      pointer("pointermove", 50);
      look(tree);
      pointer("pointercancel", 50);
    }
    if (name === "data-tree-item") {
      // The data tree makes it.
      const tree = await mount<HTMLElementTagNameMap["cuttle-data-tree"]>(
        "<cuttle-data-tree></cuttle-data-tree>",
      );
      Object.assign(tree, {
        data: [{ id: "a", name: "A", kind: "a", total: 3, children: [{ id: "b", name: "B" }] }],
        pageSize: 2,
        openRows: ["a"],
        editWidgets: { a: "cuttle-divider" },
        value: "a",
      });
      await rendered(tree);
      const coming = tree.querySelector<HTMLElement>("cuttle-data-tree-item[aria-hidden]");
      const item = tree.querySelector<HTMLElement>("cuttle-data-tree-item");
      if (!item || !coming) throw new Error("There is no row");
      await rendered(item);
      look(item);
      await rendered(coming);
      look(coming);
      Object.assign(tree, { movable: true });
      await rendered(tree);
      expect(await tree.showMenu("b")).toBe(true);
      const [, second] = tree.querySelectorAll<HTMLElement>("cuttle-data-tree-item");
      if (second) await rendered(second);
      if (second) look(second);
      // With checkboxes, of which the last one is half checked.
      for (const settings of [
        { multiple: true, checked: ["a"] },
        {
          checked: ["b"],
          data: [
            { id: "a", name: "A", disabled: true, total: 3, children: [{ id: "b", name: "B" }] },
          ],
        },
      ]) {
        Object.assign(tree, settings);
        await rendered(tree);
        await rendered(item);
        look(item);
      }
      await tree.showRow("b");
      look(item);
      const row = tree.querySelector<HTMLElement>("cuttle-data-tree-item cuttle-data-tree-item");
      if (row) await rendered(row);
      if (row) look(row);
      // As during a drag.
      Object.assign(item, { isMoving: true, isReceiving: true });
      await rendered(item);
      look(item);
    }
    if (name === "data-tree-pager") {
      element.shadowRoot?.querySelector<HTMLElement>('[part="number"]')?.click();
      await rendered(element);
      look(element);
      for (const over of ["previous", "next"]) {
        Reflect.set(element, "over", over);
        await rendered(element);
        look(element);
      }
    }
    element.focus();
    await rendered(element);
    look(element);
    const press = async (part: string): Promise<void> => {
      element.shadowRoot?.querySelector<HTMLElement>(`[part~="${part}"]:not(:disabled)`)?.click();
      await rendered(element);
      look(element);
    };
    if (name === "ribbon") await press("tab");
    if (name === "calendar") await press("title");
    if (name.endsWith("picker")) await press("toggle");
    if (name === "date-shortcut") {
      // Only a date range picker does this.
      Reflect.set(element, "selected", true);
      await rendered(element);
      look(element);
    }
    if (name === "option") {
      // Only a combobox does this.
      Reflect.set(element, "current", true);
      await rendered(element);
      look(element);
    }
    if (name === "select" || name === "combobox") await press("input");
    if (name.startsWith("menu") && element.querySelector("cuttle-menu-item")) {
      const outer = document.querySelector<HTMLElement & { show: () => void }>("cuttle-menu");
      outer?.show();
      document.querySelector<HTMLElement>("cuttle-menu-item")?.click();
      await rendered(element);
      look(element);
      const inner = document.querySelector<HTMLElement>("cuttle-menu cuttle-menu");
      if (inner) {
        await rendered(inner);
        if (name === "menu") look(inner);
      }
      look(element);
    }
  }
  return {
    parts: [...parts].toSorted(),
    slots: [...slots].toSorted(),
    states: [...states].toSorted(),
  };
};
describe("the reference in the playground", () => {
  it.each(COMPONENT_NAMES)(
    "describes every part, slot and state of the %s, and no others",
    async (name) => {
      const { parts, slots = {}, states = {} } = reference[`cuttle-${name}`] ?? { parts: {} };
      expect(await collect(name)).toEqual({
        parts: Object.keys(parts).toSorted(),
        slots: Object.keys(slots).toSorted(),
        states: Object.keys(states).toSorted(),
      });
      const texts = [parts, slots, states].flatMap((one) => Object.values(one));
      for (const text of texts) expect(text).toBeTruthy();
    },
  );
});

const ICON = (slot: string): string =>
  `<svg slot="${slot}" class="mine" viewBox="0 0 24 24"><title>Mine</title><path d="M4 4h16v16H4z" /></svg>`;

describe("an icon of the page", () => {
  it.each([
    ["close-icon", `<cuttle-alert closable>Text${ICON("close-icon")}</cuttle-alert>`, "Close"],
    [
      "remove-icon",
      `<cuttle-chip removable>Fruit${ICON("remove-icon")}</cuttle-chip>`,
      "Remove Fruit",
    ],
    [
      "toggle-icon",
      `<cuttle-date-picker label="Day">${ICON("toggle-icon")}</cuttle-date-picker>`,
      "Choose a date",
    ],
    [
      "next-icon",
      `<cuttle-pagination page="1" pages="3">${ICON("next-icon")}</cuttle-pagination>`,
      "Next page",
    ],
    [
      "arrow",
      `<cuttle-accordion-item><span slot="title">More</span>${ICON("arrow")}</cuttle-accordion-item>`,
      "More",
    ],
  ])(
    "in the slot %s has the size of ours, and does not change the name",
    async (slot, html, name) => {
      const host = await mount(html);
      const ours = inside(host, `[part="${slot}"]`).getBoundingClientRect();
      const mine = document.querySelector(".mine")?.getBoundingClientRect();
      expect([mine?.width, mine?.height]).toEqual([ours.width, ours.height]);
      expect(mine?.width).toBeGreaterThan(8);
      await expect.element(page.getByRole("button", { name, exact: true })).toBeVisible();
    },
  );

  it("reaches the calendar in a date picker", async () => {
    const picker = await mount(
      `<cuttle-date-picker label="Day">${ICON("next-icon")}</cuttle-date-picker>`,
    );
    inside(picker, "[part=toggle]").click();
    await rendered(picker);
    await rendered(inside(picker, "cuttle-calendar"));
    const mine = document.querySelector(".mine")?.getBoundingClientRect();
    expect(mine?.width).toBeGreaterThan(8);
    const theirs = inside(picker, 'slot[name="previous-icon"] svg').getBoundingClientRect();
    expect([theirs.width, theirs.height]).toEqual([mine?.width, mine?.height]);
  });
});

describe("a label and a help text with markup", () => {
  const LABEL = `<span slot="label">Accept <a href="#terms">the terms</a></span>`;
  const HELP = `<span slot="help">Read <a href="#more">more</a></span>`;
  it.each([
    ["text-field", "textbox"],
    ["textarea", "textbox"],
    ["select", "combobox"],
    ["combobox", "combobox"],
    ["date-picker", "textbox"],
    ["color-picker", "textbox"],
    ["slider", "slider"],
    ["radio-group", "radiogroup"],
    ["toggle-group", "group"],
  ])("name and explain a %s", async (name, role) => {
    const host = await mount(`<cuttle-${name}>${LABEL}${HELP}</cuttle-${name}>`);
    await rendered(host);
    // The browser gives the name of a group to a screen reader, but these tests cannot see it.
    if (role.endsWith("group"))
      expect(Reflect.get(host, "internals")).toMatchObject({
        ariaLabel: "Accept the terms",
        ariaDescription: "Read more",
      });
    else
      await expect
        .element(page.getByRole(role as "textbox", { name: "Accept the terms", exact: true }))
        .toBeInTheDocument();
    for (const link of ["the terms", "more"])
      await expect.element(page.getByRole("link", { name: link })).toBeVisible();
    // An error is more important than an explanation.
    host.setAttribute("error", "Wrong");
    await rendered(host);
    expect(inside(host, "[part=help]").textContent.trim()).toBe("Wrong");
  });

  it("let a link in the label work, and follow a text that changes", async () => {
    const host = await mount(`<cuttle-text-field>${LABEL}</cuttle-text-field>`);
    await page.getByRole("link", { name: "the terms" }).click();
    expect(location.hash).toBe("#terms");
    location.hash = "";
    const link = host.querySelector("a") as HTMLElement;
    link.textContent = "all";
    await expect.poll(() => inside(host, "legend").textContent).toBe("Accept all");
  });

  it("is a heading for a menu group and a navigation group", async () => {
    await mount(`<cuttle-nav-group>A<b slot="label">Settings</b></cuttle-nav-group>`);
    await expect.element(page.getByRole("list", { name: "Settings" })).toBeInTheDocument();
    const group = await mount(`<cuttle-menu-group>A<b slot="label">View</b></cuttle-menu-group>`);
    await rendered(group);
    expect(inside(group, "[part=label]").checkVisibility()).toBe(true);
  });
});

/** Adds CSS as a page has it. */
const withCss = async (css: string, html: string): Promise<HTMLElement> => {
  const host = await mount(html);
  document.body.append(Object.assign(document.createElement("style"), { textContent: css }));
  return host;
};
const colorOf = (host: HTMLElement, selector: string): string =>
  getComputedStyle(inside(host, selector)).color;

describe("a page that changes the look", () => {
  const RED = "rgb(255, 0, 0)";

  it.each(THEMES)("wins from $name everywhere", async (theme) => {
    setStyleTheme(theme);
    const cases: readonly (readonly [html: string, part: string, property: string])[] = [
      [
        `<cuttle-toggle-group value="a"><cuttle-toggle value="a">A</cuttle-toggle></cuttle-toggle-group>`,
        "cuttle-toggle/base",
        "background-color",
      ],
      [
        `<cuttle-pagination page="1" pages="2"></cuttle-pagination>`,
        "cuttle-pagination/page-current",
        "background-color",
      ],
      [`<cuttle-checkbox disabled>A</cuttle-checkbox>`, "cuttle-checkbox/box", "border-top-color"],
      [
        `<cuttle-text-field label="A" error="B"></cuttle-text-field>`,
        "cuttle-text-field/outline",
        "border-top-color",
      ],
      [
        `<cuttle-calendar value="2026-12-24"></cuttle-calendar>`,
        "cuttle-calendar/day-selected",
        "background-color",
      ],
      [`<cuttle-option selected>A</cuttle-option>`, "cuttle-option/base", "background-color"],
    ];
    for (const [html, target, property] of cases) {
      const [tag = "", part = ""] = target.split("/");
      await withCss(`${tag}::part(${part}) { transition: none; ${property}: ${RED}; }`, html);
      const host = document.querySelector(tag) as HTMLElement;
      await rendered(host);
      const shown = getComputedStyle(inside(host, `[part~="${part}"]`));
      expect(shown.getPropertyValue(property), target).toBe(RED);
    }
  });

  it("can use a state, and the days of a date picker", async () => {
    const box = await withCss(
      `cuttle-checkbox:state(checked)::part(label) { color: ${RED}; }`,
      `<cuttle-checkbox>A</cuttle-checkbox>`,
    );
    expect(colorOf(box, "[part=label]")).not.toBe(RED);
    box.click();
    await rendered(box);
    expect(colorOf(box, "[part=label]")).toBe(RED);

    const picker = await withCss(
      `cuttle-date-picker::part(calendar-day-selected) { color: ${RED}; }`,
      `<cuttle-date-picker value="2026-12-24"></cuttle-date-picker>`,
    );
    inside(picker, "[part=toggle]").click();
    await rendered(picker);
    const calendar = inside(picker, "cuttle-calendar");
    await rendered(calendar);
    expect(colorOf(calendar, '[part~="day-selected"]')).toBe(RED);
  });
});
