/** The ribbon: its tabs, its groups and commands, and how it gets smaller. */
import { page, userEvent } from "vitest/browser";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import "../src/checkbox.js";
import "../src/date-range-picker.js";
import "../src/file-field.js";
import "../src/menu.js";
import type { CuttleRibbon, CuttleRibbonGroup, CuttleRibbonItem } from "../src/ribbon.js";
import "../src/ribbon.js";
import type { CuttleSelect } from "../src/select.js";
import "../src/select.js";
import "../src/switch.js";
import "../src/text-field.js";
import { setStyleTheme } from "../src/theme.js";
import { material2 } from "../src/themes/material-2.js";
import { inside, mount } from "./helpers.js";
import { THEMES } from "./themes.js";

const ICON = '<svg slot="start" viewBox="0 0 24 24"><path d="M4 7h16" /></svg>';
const item = (id: string, more = ""): string =>
  `<cuttle-ribbon-item id="${id}" ${more}>${ICON}${id}</cuttle-ribbon-item>`;
const group = (id: string, content: string, more = ""): string =>
  `<cuttle-ribbon-group id="${id}" label="${id}" ${more}>${content}</cuttle-ribbon-group>`;
const CLIPBOARD = group("clipboard", item("paste", "large") + item("cut") + item("copy"));
const DATA = group("data", item("refresh", "large") + item("filter", "active") + item("sort"));
const FIND = group("find", item("search") + item("select"));
const HOME = `<cuttle-ribbon-tab value="home" label="Home">${CLIPBOARD}${DATA}${FIND}</cuttle-ribbon-tab>`;
const INSERT = `<cuttle-ribbon-tab value="insert" label="Insert">${group("charts", item("chart"))}</cuttle-ribbon-tab>`;
const CHART = `<cuttle-ribbon-tab value="chart" label="Chart" context hidden>${group("kind", item("bars"))}</cuttle-ribbon-tab>`;

const find = <T extends HTMLElement = HTMLElement>(selector: string): T => {
  const found = document.body.querySelector<T>(selector);
  if (!found) throw new Error(`There is no ${selector}`);
  return found;
};
/** Two frames: the first one lays it out, and the ribbon fits its groups in it. */
const settled = async (): Promise<void> => {
  for (let count = 0; count < 3; count++)
    await new Promise((done) => {
      requestAnimationFrame(done);
    });
};
const ribbon = async (more = "", content = HOME + INSERT, width = 1000): Promise<CuttleRibbon> => {
  const one = await mount<CuttleRibbon>(
    `<div style="width: ${width}px"><cuttle-ribbon label="Notes" ${more}>${content}</cuttle-ribbon></div><button id="after" style="margin-top: 300px">After</button>`,
    "cuttle-ribbon",
  );
  await settled();
  return one;
};
const widthIs = async (width: number): Promise<void> => {
  const { parentElement: around } = find("cuttle-ribbon");
  if (around) around.style.width = `${width}px`;
  await settled();
};
const levels = (): readonly string[] =>
  [...document.querySelectorAll<CuttleRibbonGroup>("cuttle-ribbon-group")]
    .filter((one) => one.getClientRects().length > 0)
    .map((one) => inside(one, '[part="base"]').dataset["level"] ?? "");
/** Makes the ribbon narrower until its groups have these levels. */
const narrowTo = async (wanted: string): Promise<void> => {
  for (let width = 480; width > 100 && levels().join("") !== wanted; width -= 10)
    await widthIs(width);
  expect(levels().join("")).toBe(wanted);
};
const tabsOf = (one: CuttleRibbon): readonly HTMLElement[] => [
  ...(one.shadowRoot?.querySelectorAll<HTMLElement>("cuttle-tab") ?? []),
];
const namesOf = (one: CuttleRibbon): readonly string[] =>
  tabsOf(one).map(({ textContent }) => textContent.trim());
const buttonOf = (id: string): HTMLButtonElement =>
  inside<HTMLButtonElement>(find(`#${id}`), "button");
/** Whether the text of a command shows. */
const hasText = (id: string): boolean => inside(find(`#${id}`), '[part="label"]').clientWidth > 0;
const press = async (...keys: readonly string[]): Promise<void> => {
  for (const key of keys) await userEvent.keyboard(`{${key}}`);
};
const focused = (): string | undefined => document.activeElement?.id;
/** The button that a small group has become. */
const openerOf = (id: string): HTMLElement => inside(find(`#${id}`), '[part="trigger"]');

/** A ribbon that is so narrow that each group is one button. */
const small = async (): Promise<CuttleRibbonGroup> => {
  await ribbon("", HOME, 200);
  return find<CuttleRibbonGroup>("#find");
};
const topOf = (element: Element): number => element.getBoundingClientRect().top;
/** What the browser knows about an element, such as its role. */
const read = (element: Element): ElementInternals =>
  Reflect.get(element, "internals") as ElementInternals;

beforeEach(() => setStyleTheme(material2));
afterEach(async () => {
  document.body.innerHTML = "";
  document.documentElement.removeAttribute("dir");
  await page.viewport(1280, 720);
});

describe("the tabs", () => {
  it("show their commands, one at a time", async () => {
    const one = await ribbon();
    expect(namesOf(one)).toEqual(["Home", "Insert"]);
    expect(find("#paste").checkVisibility()).toBe(true);
    expect(find("#chart").checkVisibility()).toBe(false);
    const said: unknown[] = [];
    one.addEventListener("cuttle-tab", (event) => said.push((event as CustomEvent).detail));
    tabsOf(one)[1]?.click();
    await settled();
    expect([one.value, said]).toEqual(["insert", [{ value: "insert" }]]);
    expect(find("#paste").checkVisibility()).toBe(false);
    expect(find("#chart").checkVisibility()).toBe(true);
  });
  it("follow the page, without an event", async () => {
    const said = vi.fn();
    const one = await ribbon('value="insert"');
    one.addEventListener("cuttle-tab", said);
    expect(find("#chart").checkVisibility()).toBe(true);
    one.value = "home";
    await settled();
    expect(find("#paste").checkVisibility()).toBe(true);
    expect(said).not.toHaveBeenCalled();
  });
  it("are not mistaken for a field in the ribbon", async () => {
    const select = `<cuttle-select aria-label="Font"><cuttle-option value="a">A</cuttle-option></cuttle-select>`;
    const one = await ribbon(
      "",
      `<cuttle-ribbon-tab label="Home">${group("text", select)}</cuttle-ribbon-tab>`,
    );
    const said = vi.fn();
    one.addEventListener("cuttle-tab", said);
    find("cuttle-select").dispatchEvent(new Event("change", { bubbles: true }));
    expect(said).not.toHaveBeenCalled();
  });
  it("come and go, and the reader stays where they are", async () => {
    const one = await ribbon("", HOME + INSERT + CHART);
    expect(namesOf(one)).toEqual(["Home", "Insert"]);
    find('[value="chart"]').hidden = false;
    await settled();
    expect(namesOf(one)).toEqual(["Home", "Insert", "Chart"]);
    expect(tabsOf(one)[2]?.hasAttribute("data-context")).toBe(true);
    expect(find("#paste").checkVisibility()).toBe(true);
    tabsOf(one)[2]?.click();
    await settled();
    expect(find("#bars").checkVisibility()).toBe(true);
    find('[value="chart"]').hidden = true;
    await settled();
    expect(find("#paste").checkVisibility()).toBe(true);
    // It does not go back by itself.
    find('[value="chart"]').hidden = false;
    await settled();
    expect(find("#paste").checkVisibility()).toBe(true);
  });
  it("can be added, changed and disabled later", async () => {
    const one = await ribbon("", HOME);
    one.insertAdjacentHTML("beforeend", INSERT);
    await settled();
    expect(namesOf(one)).toEqual(["Home", "Insert"]);
    const [, insert] = one.querySelectorAll("cuttle-ribbon-tab");
    if (insert) Object.assign(insert, { label: "Add", disabled: true });
    await settled();
    expect(namesOf(one)).toEqual(["Home", "Add"]);
    tabsOf(one)[1]?.click();
    expect(one.value).toBe("");
  });
});

describe("getting smaller", () => {
  it("takes the texts of small commands first, and then makes one button of a group", async () => {
    await ribbon();
    expect(levels()).toEqual(["0", "0", "0"]);
    expect([hasText("cut"), hasText("paste")]).toEqual([true, true]);
    const seen = new Set<string>();
    for (let width = 480; width >= 160; width -= 20) {
      await widthIs(width);
      seen.add(levels().join(""));
      const tab = inside(find("cuttle-ribbon-tab"), '[part="base"]');
      // What is left only scrolls when nothing can get smaller.
      if (levels().join("") !== "222")
        expect(tab.scrollWidth, `${width}`).toBeLessThanOrEqual(tab.clientWidth + 1);
    }
    expect([...seen].toSorted()).toEqual([...seen]);
    expect([...seen]).toContain("111");
    expect([...seen].at(-1)).toBe("222");
    await widthIs(1000);
    expect(levels()).toEqual(["0", "0", "0"]);
  });
  it("keeps the name of a command without a text, and shows it in a tooltip", async () => {
    await ribbon("", HOME);
    await narrowTo("111");
    expect(hasText("cut")).toBe(false);
    await expect.element(page.getByRole("button", { name: "cut", exact: true })).toBeVisible();
    await userEvent.hover(find("#cut"));
    const tooltip = inside(find("#cut"), "cuttle-tooltip");
    await expect.poll(() => inside(tooltip, '[part="popup"]').matches(":popover-open")).toBe(true);
    expect(inside(tooltip, '[part="popup"]').textContent.trim()).toBe("cut");
  });
  it("has no tooltip that only says the text again", async () => {
    await ribbon();
    await userEvent.hover(find("#cut"));
    await new Promise((done) => setTimeout(done, 400));
    const tooltip = inside(find("#cut"), "cuttle-tooltip");
    expect(inside(tooltip, '[part="popup"]').matches(":popover-open")).toBe(false);
  });
  it("leaves a group that the page keeps for last", async () => {
    await ribbon("", HOME.replace('label="find"', 'label="find" keep'), 260);
    expect(levels()[2]).toBe("0");
  });
  it("follows what the page adds or changes", async () => {
    await ribbon("", HOME, 440);
    const before = levels().join("");
    find("#find").insertAdjacentHTML("beforeend", item("a-very-long-command-that-needs-room"));
    await settled();
    expect(levels().join("") > before).toBe(true);
  });
  it("does not lose the focus", async () => {
    await ribbon();
    find("#select").focus();
    await widthIs(200);
    expect(levels()[2]).toBe("2");
    expect(find("#find").shadowRoot?.activeElement).toBe(openerOf("find"));
    await widthIs(1000);
    expect(focused()).toBe("search");
  });
});

describe("a group that is one button", () => {
  it("opens with its commands, and closes again", async () => {
    const one = await small();
    const said: string[] = [];
    for (const name of ["cuttle-open", "cuttle-close"])
      one.addEventListener(name, () => said.push(name));
    await userEvent.click(openerOf("find"));
    await expect.poll(focused).toBe("search");
    expect(hasText("search")).toBe(true);
    await press("ArrowRight");
    expect(focused()).toBe("select");
    await press("ArrowRight");
    expect(focused()).toBe("search");
    await press("Escape");
    expect(said).toEqual(["cuttle-open", "cuttle-close"]);
    expect(one.shadowRoot?.activeElement).toBe(openerOf("find"));
  });
  it("closes when the focus goes somewhere else", async () => {
    await small();
    await userEvent.click(openerOf("find"));
    await expect.poll(focused).toBe("search");
    find("#after").focus();
    await expect.poll(() => find("#search").checkVisibility()).toBe(false);
  });
});

describe("the keyboard", () => {
  it("goes through all commands with the arrows, and to the next group with ctrl", async () => {
    await ribbon();
    find("#paste").focus();
    await press("ArrowRight");
    expect(focused()).toBe("cut");
    await press("End");
    expect(focused()).toBe("select");
    await press("ArrowRight");
    expect(focused()).toBe("paste");
    await userEvent.keyboard("{Control>}{ArrowRight}{/Control}");
    expect(focused()).toBe("refresh");
    await press("ArrowRight");
    await userEvent.keyboard("{Control>}{ArrowLeft}{/Control}");
    expect(focused()).toBe("paste");
  });
  it("turns around in a language that is written from the right", async () => {
    document.documentElement.dir = "rtl";
    await ribbon();
    find("#paste").focus();
    await press("ArrowLeft");
    expect(focused()).toBe("cut");
  });
  it("goes in once with Tab, and back to where it was", async () => {
    await ribbon();
    find("#cut").focus();
    await userEvent.tab();
    expect(focused()).toBe("after");
    await userEvent.tab({ shift: true });
    expect(focused()).toBe("cut");
  });
  it("goes to the commands from their tab", async () => {
    const one = await ribbon();
    tabsOf(one)[0]?.focus();
    await press("ArrowDown");
    expect(focused()).toBe("paste");
  });
  it("leaves a field its keys, and goes on from it with Tab", async () => {
    const field = '<cuttle-text-field id="field" aria-label="Name" value="ab"></cuttle-text-field>';
    await ribbon(
      "",
      `<cuttle-ribbon-tab label="Home">${group("one", item("a") + item("b") + field + item("c") + item("d"))}</cuttle-ribbon-tab>`,
    );
    find("#field").focus();
    await press("ArrowRight", "ArrowLeft");
    expect(focused()).toBe("field");
    await userEvent.tab();
    expect(focused()).toBe("c");
    find("#field").focus();
    await userEvent.tab({ shift: true });
    expect(focused()).toBe("b");
  });
  it("goes through a checkbox, a switch and a file field too, and stops in a period", async () => {
    const others = `<cuttle-checkbox id="grid">Grid</cuttle-checkbox><cuttle-switch id="snap">Snap</cuttle-switch>
      <cuttle-file-field id="file" aria-label="File"></cuttle-file-field>
      <cuttle-date-range-picker id="period" aria-label="Period"></cuttle-date-range-picker>`;
    await ribbon(
      "",
      `<cuttle-ribbon-tab label="Home">${group("one", item("a") + others + item("b"))}</cuttle-ribbon-tab>`,
      1200,
    );
    find("#a").focus();
    const seen: (string | undefined)[] = [];
    for (let count = 0; count < 5; count++) {
      await press("ArrowRight");
      seen.push(focused());
    }
    // The fields of a period need the arrows for their text.
    expect(seen).toEqual(["grid", "snap", "file", "period", "period"]);
  });
  it("goes on from a select with the arrows, which it does not need", async () => {
    const select = `<cuttle-select id="font" aria-label="Font" value="a"><cuttle-option value="a">A</cuttle-option><cuttle-option value="b">B</cuttle-option></cuttle-select>`;
    await ribbon(
      "",
      `<cuttle-ribbon-tab label="Home">${group("one", item("a") + select + item("b"))}</cuttle-ribbon-tab>`,
    );
    find("#a").focus();
    await press("ArrowRight");
    expect(focused()).toBe("font");
    await press("ArrowDown");
    const field = find<CuttleSelect>("#font");
    await expect.poll(() => field.open).toBe(true);
    await press("ArrowRight");
    expect(field.open).toBe(true);
    await press("Escape", "ArrowRight");
    expect(focused()).toBe("b");
  });
});

describe("the heights", () => {
  it("has one line, where only large commands have a text", async () => {
    const one = await ribbon();
    const full = one.offsetHeight;
    one.layout = "line";
    await settled();
    expect(one.offsetHeight).toBeLessThan(full - 30);
    expect([hasText("paste"), hasText("cut")]).toEqual([true, false]);
    const [first, second] = ["#cut", "#copy"].map((id) => find(id).getBoundingClientRect().top);
    expect(first).toBe(second);
  });
  it("can be only the tabs, and shows the commands over the page when one is pressed", async () => {
    const one = await ribbon('layout="tabs"');
    const height = one.offsetHeight;
    expect(find("#paste").checkVisibility()).toBe(false);
    await userEvent.click(tabsOf(one)[0] ?? one);
    await settled();
    expect(find("#paste").checkVisibility()).toBe(true);
    expect(one.offsetHeight).toBe(height);
    await userEvent.click(find("#after"));
    expect(find("#paste").checkVisibility()).toBe(false);
  });
  it("shows them with the keyboard too, until Escape", async () => {
    const one = await ribbon('layout="tabs"');
    tabsOf(one)[0]?.focus();
    await press("Enter");
    await expect.poll(focused).toBe("paste");
    await press("Escape");
    expect(find("#paste").checkVisibility()).toBe(false);
    expect(one.shadowRoot?.activeElement?.closest("cuttle-tab")).toBe(tabsOf(one)[0]);
  });
  it.each([
    ["the button", async (one: CuttleRibbon) => inside(one, '[part="toggle"]').click()],
    [
      "a tab that is pressed twice",
      async (one: CuttleRibbon) => userEvent.dblClick(tabsOf(one)[0] ?? one),
    ],
    [
      "ctrl and F1",
      async (): Promise<void> => {
        find("#paste").focus();
        await userEvent.keyboard("{Control>}{F1}{/Control}");
      },
    ],
  ])("goes to only the tabs with %s, and the page can save that", async (_, act) => {
    const one = await ribbon('layout="line"');
    const said: unknown[] = [];
    one.addEventListener("cuttle-layout", (event) => said.push((event as CustomEvent).detail));
    await act(one);
    await settled();
    expect([one.layout, said]).toEqual(["tabs", [{ layout: "tabs" }]]);
    inside(one, '[part="toggle"]').click();
    // To the one that it was before.
    expect(one.layout).toBe("line");
  });
});

describe("the title", () => {
  const TITLE = `<span slot="title">Report</span><cuttle-button slot="quick" id="save">S</cuttle-button><cuttle-button slot="end" id="share">Share</cuttle-button>`;

  it("is beside the tabs, or above them", async () => {
    const one = await ribbon("", HOME + TITLE);
    const title = find('[slot="title"]');
    const tabs = inside(one, '[part="tabs"]');
    expect(title.getBoundingClientRect().bottom).toBeGreaterThan(topOf(tabs));
    const height = one.offsetHeight;
    one.titleAbove = true;
    await settled();
    expect(title.getBoundingClientRect().bottom).toBeLessThanOrEqual(topOf(tabs) + 1);
    expect(one.offsetHeight).toBeGreaterThan(height);
  });
  it("goes on a phone, but no command does", async () => {
    await ribbon("", HOME + TITLE, 320);
    expect(find('[slot="title"]').checkVisibility()).toBe(false);
    for (const id of ["#save", "#share"]) {
      const { left, right } = find(id).getBoundingClientRect();
      expect([left >= 0, right <= 330]).toEqual([true, true]);
    }
  });
});

describe("many commands", () => {
  const MANY = `<cuttle-ribbon-tab label="Home">${Array.from({ length: 8 }, (_, place) =>
    group(
      `group${place}`,
      item(`large${place}`, "large") +
        ["a", "b", "c", "d"].map((name) => item(`${name}${place}`)).join(""),
    ),
  ).join("")}</cuttle-ribbon-tab>`;

  it("can all be reached at 320 pixels with the keyboard, and none is lost", async () => {
    await ribbon("", MANY, 320);
    expect(levels()).toEqual(Array.from({ length: 8 }, () => "2"));
    const reached = new Set<string>();
    for (let place = 0; place < 8; place++) {
      openerOf(`group${place}`).focus();
      await press("Enter");
      await expect.poll(focused).toBe(`large${place}`);
      for (let count = 0; count < 5; count++) {
        reached.add(focused() ?? "");
        const box = document.activeElement?.getBoundingClientRect();
        expect(box && box.left >= 0 && box.right <= innerWidth, focused()).toBe(true);
        await press("ArrowRight");
      }
      await press("Escape");
    }
    expect(reached.size).toBe(40);
  });
  it("never show too wide or too high while the window gets smaller", async () => {
    const one = await ribbon("", MANY, 1200);
    const bar = inside(find("cuttle-ribbon-tab"), '[part="base"]');
    const { offsetHeight: height } = one;
    const { parentElement: around } = one;
    if (!around) throw new Error("It is nowhere");
    const wrong: string[] = [];
    for (let width = 1200; width > 320; width -= 20) {
      around.style.width = `${width}px`;
      // What the reader sees: the first picture with this width.
      await new Promise((done) => {
        requestAnimationFrame(() => setTimeout(done));
      });
      const isTooWide = bar.scrollWidth > bar.clientWidth + 1;
      if ((isTooWide && levels().includes("0")) || one.offsetHeight !== height)
        wrong.push(`${width}: ${levels().join("")}, ${one.offsetHeight}`);
    }
    expect(wrong).toEqual([]);
  });
});
describe("a command", () => {
  it("sends a click, unless it is disabled", async () => {
    await ribbon("", HOME.replace('id="copy"', 'id="copy" disabled'));
    const said: string[] = [];
    find("cuttle-ribbon").addEventListener("click", ({ target }) =>
      said.push((target as Element).id),
    );
    await userEvent.click(find("#cut"));
    find<CuttleRibbonItem>("#copy").click();
    expect(said).toEqual(["cut"]);
    expect(buttonOf("copy").disabled).toBe(true);
  });
  it("says whether it is on", async () => {
    await ribbon();
    expect(buttonOf("filter").getAttribute("aria-pressed")).toBe("true");
    expect(buttonOf("cut").hasAttribute("aria-pressed")).toBe(false);
    expect(find("#filter").matches(":state(active)")).toBe(true);
  });
  it("has an arrow when it opens a menu", async () => {
    const menu = `<cuttle-menu>${item("paste-as", 'large slot="trigger"')}<cuttle-menu-item>Text</cuttle-menu-item></cuttle-menu>`;
    await ribbon(
      "",
      `<cuttle-ribbon-tab label="Home">${group("one", menu + item("cut"))}</cuttle-ribbon-tab>`,
    );
    const arrow = inside(find("#paste-as"), '[part="arrow-icon"]');
    expect(arrow.checkVisibility()).toBe(true);
    expect(inside(find("#cut"), "button").querySelector('[part="arrow-icon"]')).toBe(null);
    // A large command is as high as three small ones, also in a menu.
    expect(find("#paste-as").offsetHeight).toBeGreaterThan(2.5 * find("#cut").offsetHeight);
    await userEvent.click(find("#paste-as"));
    expect(document.querySelector("cuttle-menu")?.open).toBe(true);
    expect(buttonOf("paste-as").getAttribute("aria-expanded")).toBe("true");
  });
  it("can say more in its tooltip", async () => {
    await ribbon("", HOME.replace('id="cut"', 'id="cut" description="Ctrl + X"'));
    expect(buttonOf("cut").getAttribute("aria-description")).toBe("Ctrl + X");
    find("#cut").focus();
    await userEvent.hover(find("#cut"));
    const popup = inside(inside(find("#cut"), "cuttle-tooltip"), '[part="popup"]');
    await expect.poll(() => popup.matches(":popover-open")).toBe(true);
    expect(popup.textContent.trim()).toBe("Ctrl + X");
  });
});

describe("the button in the corner of a group", () => {
  it.each([
    ["full", 1000],
    ["line", 1000],
    ["full", 200],
  ])("is there when it has a name, in %s at %i pixels", async (layout, width) => {
    await ribbon(
      `layout="${layout}"`,
      HOME.replace('label="find"', 'label="find" more-label="More to find"'),
      width,
    );
    const one = find<CuttleRibbonGroup>("#find");
    expect(find("#data").shadowRoot?.querySelector('[part="more"]')).toBe(null);
    const said = vi.fn();
    one.addEventListener("cuttle-more", said);
    if (width === 200) await userEvent.click(openerOf("find"));
    const shown = (): HTMLElement | undefined =>
      [...(one.shadowRoot?.querySelectorAll<HTMLElement>('[part="more"]') ?? [])].find((button) =>
        button.checkVisibility({ visibilityProperty: true }),
      );
    await expect.poll(shown).toBeTruthy();
    expect(shown()?.getAttribute("aria-label")).toBe("More to find");
    shown()?.click();
    expect(said).toHaveBeenCalledOnce();
  });
});

describe("what a screen reader gets", () => {
  it("is a list of tabs, a toolbar, and groups with a name", async () => {
    const one = await ribbon();
    const tab = find("cuttle-ribbon-tab");
    expect([read(tab).role, read(tab).ariaLabel]).toEqual(["tabpanel", "Home"]);
    const bar = inside(tab, '[part="base"]');
    expect([bar.getAttribute("role"), bar.getAttribute("aria-label")]).toEqual(["toolbar", "Home"]);
    expect([read(find("#data")).role, read(find("#data")).ariaLabel]).toEqual(["group", "data"]);
    expect(inside(one, "cuttle-tabs").getAttribute("label")).toBe("Notes");
  });
});

describe.each(THEMES)("in $name", (theme) => {
  beforeEach(() => setStyleTheme(theme));

  it("has small commands and fields of 24px, for a mouse", async () => {
    const field = '<cuttle-text-field id="field" aria-label="Name"></cuttle-text-field>';
    const select = `<cuttle-select id="font" aria-label="Font" value="a"><cuttle-option value="a">A</cuttle-option></cuttle-select>`;
    await ribbon(
      "",
      `<cuttle-ribbon-tab label="Home">${group("one", `${item("a")}<div>${select}${field}</div>`)}</cuttle-ribbon-tab>`,
    );
    expect(find("#a").offsetHeight).toBe(24);
    for (const id of ["#field", "#font"])
      expect(inside(find(id), '[part="control"]').offsetHeight, id).toBe(24);
  });
  it("shows no group in half, as long as one can get smaller", async () => {
    const one = await ribbon();
    const bar = inside(find("cuttle-ribbon-tab"), '[part="base"]');
    const cut: string[] = [];
    for (const layout of ["full", "line"] as const) {
      one.layout = layout;
      for (let width = 640; width >= 160; width -= 12) {
        // One after the other, since each width needs the one before to be done.
        await widthIs(width);
        // A part of a pixel is not seen, and the browser rounds it up.
        const isTooWide = bar.scrollWidth > bar.clientWidth + 1;
        if (isTooWide && levels().join("") !== "222") cut.push(`${layout} ${width}`);
      }
    }
    expect(cut).toEqual([]);
  });
  it("fits what opens closely around the commands of a group", async () => {
    await small();
    openerOf("data").click();
    await expect.poll(focused).toBe("refresh");
    const popup = inside(inside(find("#data"), "cuttle-popover"), '[part="popup"]');
    // It can still be growing.
    await Promise.all(popup.getAnimations().map(({ finished }) => finished));
    const [around, first, last] = [popup, find("#refresh"), find("#filter")].map((one) =>
      one.getBoundingClientRect(),
    );
    if (!around || !first || !last) throw new Error("Something does not show");
    const rooms = [
      first.left - around.left,
      around.right - last.right,
      first.top - around.top,
      around.bottom - first.bottom,
    ];
    expect(rooms.filter((room) => room < 6 || room > 16)).toEqual([]);
  });
  it("has a group that is one button in line with the large commands", async () => {
    await ribbon();
    await narrowTo("122");
    const top = topOf(inside(find("#paste"), "button"));
    expect(Math.abs(topOf(inside(openerOf("data"), "button")) - top)).toBeLessThan(1);
  });
  it("stays as high when its groups get smaller, so that the page does not jump", async () => {
    const one = await ribbon();
    for (const layout of ["full", "line"] as const) {
      one.layout = layout;
      await widthIs(1000);
      const height = one.offsetHeight;
      await widthIs(160);
      expect([levels().join(""), one.offsetHeight], layout).toEqual(["222", height]);
    }
  });
  it("is as high as in the plan", async () => {
    const one = await ribbon();
    const heights = [one.offsetHeight];
    for (const layout of ["line", "tabs"] as const) {
      one.layout = layout;
      await settled();
      heights.push(one.offsetHeight);
    }
    const [full = 0, line = 0, tabs = 0] = heights;
    expect([full >= 125, full <= 155]).toEqual([true, true]);
    expect([line >= 70, line <= 95]).toEqual([true, true]);
    expect([tabs >= 33, tabs <= 45]).toEqual([true, true]);
  });
});
