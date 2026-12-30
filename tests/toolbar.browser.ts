/** The toolbar at a side of the page. */
import { userEvent } from "vitest/browser";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import "../src/button.js";
import "../src/divider.js";
import type { CuttleMenu } from "../src/menu.js";
import "../src/menu.js";
import type { CuttlePopover } from "../src/popover.js";
import "../src/popover.js";
import { setStyleTheme } from "../src/theme.js";
import { material2 } from "../src/themes/material-2.js";
import "../src/toggle-group.js";
import type { CuttleToolbar } from "../src/toolbar.js";
import "../src/toolbar.js";
import type { CuttleTooltip } from "../src/tooltip.js";
import "../src/tooltip.js";
import { inside, mount, rendered } from "./helpers.js";
import { THEMES } from "./themes.js";

const SIDES = ["start", "end", "top", "bottom"] as const;
const ICON = '<svg viewBox="0 0 24 24"><path d="M4 7h16" /></svg>';
const tool = (id: string, more = ""): string =>
  `<cuttle-button id="${id}" variant="text" icon-only aria-label="${id}" ${more}>${ICON}</cuttle-button>`;
const THREE = tool("a") + tool("b") + tool("c");

const find = <T extends HTMLElement = HTMLElement>(selector: string): T => {
  const found = document.body.querySelector<T>(selector);
  if (!found) throw new Error(`There is no ${selector}`);
  return found;
};
const base = (host: Element): HTMLElement => inside(host, '[part="base"]');
const boxOf = (element: Element): DOMRect => element.getBoundingClientRect();
/** What Tab reads: of our button that is the real one inside, because the one around it has no role. */
const tabIndexOf = (id: string): string | null => base(find(id)).getAttribute("tabindex");
/** What has the focus in the page. */
const focused = (): string | undefined => document.activeElement?.id;
const press = async (...keys: readonly string[]): Promise<void> => {
  for (const key of keys) await userEvent.keyboard(`{${key}}`);
};
/** Presses Tab, and says where that goes. */
const tab = async (options?: { readonly shift: boolean }): Promise<string | undefined> => {
  await userEvent.tab(options);
  return focused();
};
const between = (html: string): string =>
  `<button id="before">A</button>${html}<button id="after">B</button>`;

beforeEach(() => setStyleTheme(material2));
afterEach(() => {
  document.body.innerHTML = "";
  document.documentElement.removeAttribute("dir");
});

describe("what a screen reader gets", () => {
  it.each(SIDES)("is a toolbar with a name and a direction, at the %s", async (side) => {
    const bar = await mount<CuttleToolbar>(
      `<cuttle-toolbar side="${side}" label="Tools">${THREE}</cuttle-toolbar>`,
    );
    expect(base(bar).getAttribute("role")).toBe("toolbar");
    expect(base(bar).getAttribute("aria-label")).toBe("Tools");
    expect(base(bar).getAttribute("aria-orientation")).toBe(
      side === "start" || side === "end" ? "vertical" : "horizontal",
    );
  });
  it("is nothing around our buttons, which have no role themselves", async () => {
    await mount(`<cuttle-toolbar>${THREE}</cuttle-toolbar>`);
    await expect.poll(() => tabIndexOf("#b")).toBe("-1");
    expect(document.querySelector("cuttle-button[tabindex]")).toBeNull();
  });
  it("is at the start and of the standard size without attributes", async () => {
    const bar = await mount<CuttleToolbar>("<cuttle-toolbar></cuttle-toolbar>");
    expect([bar.side, bar.size, bar.label]).toEqual(["start", "medium", ""]);
    expect(base(bar).hasAttribute("aria-label")).toBe(false);
  });
});

describe("the keyboard", () => {
  it("goes in once with Tab, and back to what had the focus", async () => {
    await mount(between(`<cuttle-toolbar>${THREE}</cuttle-toolbar>`));
    find("#before").focus();
    expect(await tab()).toBe("a");
    await press("ArrowDown");
    expect(focused()).toBe("b");
    expect(await tab()).toBe("after");
    expect(await tab({ shift: true })).toBe("b");
    expect(await tab({ shift: true })).toBe("before");
  });
  it("goes back to a button that was clicked", async () => {
    await mount(between(`<cuttle-toolbar>${THREE}</cuttle-toolbar>`));
    // Safari does not focus a button that is clicked, so this says it.
    find("#c").focus();
    find("#before").focus();
    expect(await tab()).toBe("c");
  });
  it.each([
    ["start", "ArrowDown", "ArrowUp", "ArrowRight"],
    ["end", "ArrowDown", "ArrowUp", "ArrowLeft"],
    ["top", "ArrowRight", "ArrowLeft", "ArrowDown"],
    ["bottom", "ArrowRight", "ArrowLeft", "ArrowUp"],
  ])("goes through it with arrows at the %s", async (side, next, previous, other) => {
    await mount(`<cuttle-toolbar side="${side}">${THREE}</cuttle-toolbar>`);
    find("#a").focus();
    await press(next);
    expect(focused()).toBe("b");
    await press(other);
    expect(focused()).toBe("b");
    await press(next, next);
    expect(focused()).toBe("a");
    await press(previous);
    expect(focused()).toBe("c");
    await press("Home");
    expect(focused()).toBe("a");
    await press("End");
    expect(focused()).toBe("c");
  });
  it("follows the direction of the language at the top", async () => {
    document.documentElement.dir = "rtl";
    await mount(`<cuttle-toolbar side="top">${THREE}</cuttle-toolbar>`);
    find("#a").focus();
    await press("ArrowLeft");
    expect(focused()).toBe("b");
  });
  it("passes what is disabled or hidden, also when that changes later", async () => {
    await mount(
      between(
        `<cuttle-toolbar>${tool("a", "disabled")}${tool("b")}${tool("c", "hidden")}${tool("d")}</cuttle-toolbar>`,
      ),
    );
    find("#before").focus();
    expect(await tab()).toBe("b");
    await press("ArrowDown");
    expect(focused()).toBe("d");
    find("#a").removeAttribute("disabled");
    await press("ArrowDown");
    expect(focused()).toBe("a");
  });
  it("can be reached when what had the focus is gone", async () => {
    await mount(between(`<cuttle-toolbar>${THREE}</cuttle-toolbar>`));
    find("#b").focus();
    find("#b").remove();
    find("#before").focus();
    await expect.poll(() => tabIndexOf("#a")).not.toBe("-1");
    expect(await tab()).toBe("a");
  });
  it("can be reached when the bar was hidden at first", async () => {
    await mount(
      between(
        `<cuttle-toolbar style="display: none">${tool("a", "hidden")}${tool("b")}</cuttle-toolbar>`,
      ),
    );
    find("cuttle-toolbar").style.display = "";
    // It sees that with the next frame, which WebKit can take long for in a test.
    await expect.poll(() => tabIndexOf("#b"), { timeout: 5000 }).not.toBe("-1");
    find("#before").focus();
    expect(await tab()).toBe("b");
  });
  it("goes through toggles without choosing one", async () => {
    await mount(
      between(`<cuttle-toolbar>${tool("a")}
        <cuttle-toggle-group aria-label="Mode" value="two">
          <cuttle-toggle id="one" value="one">1</cuttle-toggle>
          <cuttle-toggle id="two" value="two">2</cuttle-toggle>
        </cuttle-toggle-group>${tool("b")}</cuttle-toolbar>`),
    );
    find("#before").focus();
    expect(await tab()).toBe("a");
    await press("ArrowDown", "ArrowDown", "ArrowDown");
    expect(focused()).toBe("b");
    expect(find<HTMLInputElement>("cuttle-toggle-group").value).toBe("two");
    await press("ArrowUp", "ArrowUp", "Enter");
    expect(find<HTMLInputElement>("cuttle-toggle-group").value).toBe("one");
    expect(await tab()).toBe("after");
    expect(await tab({ shift: true })).toBe("one");
    expect(await tab({ shift: true })).toBe("before");
  });
  it("passes a button with a menu, which opens with Enter", async () => {
    await mount(`<cuttle-toolbar>${tool("a")}
      <cuttle-menu>${tool("b", 'slot="trigger"')}
        <cuttle-menu-item id="one">One</cuttle-menu-item><cuttle-menu-item id="two">Two</cuttle-menu-item>
      </cuttle-menu>${tool("c")}</cuttle-toolbar>`);
    find("#a").focus();
    await press("ArrowDown");
    expect(focused()).toBe("b");
    await press("ArrowDown");
    expect(focused()).toBe("c");
    expect(find<CuttleMenu>("cuttle-menu").open).toBe(false);
    await press("ArrowUp", "Enter");
    await expect.poll(focused).toBe("one");
    await press("ArrowDown");
    expect(focused()).toBe("two");
    await press("Escape");
    expect(focused()).toBe("b");
  });
  it("leaves alone what is in a popover, and a field in the bar", async () => {
    await mount(`<cuttle-toolbar side="top">${tool("a")}<input id="field" value="ab">
      <cuttle-popover>${tool("b", 'slot="trigger"')}${tool("in-it")}</cuttle-popover></cuttle-toolbar>`);
    expect(tabIndexOf("#in-it")).toBeNull();
    expect(find("#field").hasAttribute("tabindex")).toBe(false);
    find("#field").focus();
    await press("ArrowRight");
    expect(focused()).toBe("field");
    find("#a").focus();
    await press("ArrowRight");
    expect(focused()).toBe("b");
  });
  it("gives a button back that leaves the bar", async () => {
    await mount(`<cuttle-toolbar>${THREE}</cuttle-toolbar><div id="out"></div>`);
    expect(tabIndexOf("#b")).toBe("-1");
    find("#out").append(find("#b"));
    await expect.poll(() => tabIndexOf("#b")).toBeNull();
  });
});

/** Where the middle of what opened is, seen from its button. */
const sideOf = (popup: Element, trigger: Element): string => {
  const [one, other] = [boxOf(popup), boxOf(trigger)];
  if (one.left >= other.right) return "right";
  if (one.right <= other.left) return "left";
  return one.top >= other.bottom ? "bottom" : "top";
};

/** Opens a menu, a popover and a tooltip in a bar, and says where each went. */
const openAll = async (side: string, more = ""): Promise<readonly string[]> => {
  await mount(`<div style="display: grid; place-content: center; height: 400px">
    <cuttle-toolbar side="${side}">
      <cuttle-menu>${tool("a", 'slot="trigger"')}<cuttle-menu-item>One</cuttle-menu-item></cuttle-menu>
      <cuttle-popover ${more}>${tool("b", 'slot="trigger"')}Text</cuttle-popover>
      <cuttle-tooltip content="Text">${tool("c")}</cuttle-tooltip>
    </cuttle-toolbar></div>`);
  const seen: string[] = [];
  const [menu, popover, tooltip] = [
    find<CuttleMenu>("cuttle-menu"),
    find<CuttlePopover>("cuttle-popover"),
    find<CuttleTooltip>("cuttle-tooltip"),
  ];
  for (const [host, id] of [
    [menu, "#a"],
    [popover, "#b"],
    [tooltip, "#c"],
  ] as const) {
    host.show();
    await rendered(host);
    const popup = inside(host, '[part="popup"]');
    await expect.poll(() => popup.matches(":popover-open")).toBe(true);
    for (const animation of popup.getAnimations()) animation.finish();
    seen.push(sideOf(popup, find(id)));
    if (host === tooltip) tooltip.hide();
    else (host as CuttleMenu | CuttlePopover).close();
  }
  return seen;
};

/** What Tab can go to. */
const reachable = (): readonly string[] =>
  [...document.querySelectorAll("cuttle-button, cuttle-toggle")]
    .filter(
      (one) =>
        one.getAttribute("tabindex") !== "-1" &&
        !inside(one, "[part=base]").matches("[tabindex='-1']"),
    )
    .map(({ id }) => id);

describe("toggles that come and go", () => {
  const TOGGLES = `<cuttle-toggle-group aria-label="Mode" value="two">
    <cuttle-toggle id="one" value="one">1</cuttle-toggle>
    <cuttle-toggle id="two" value="two">2</cuttle-toggle></cuttle-toggle-group>`;

  it("can be reached by themselves after they leave the bar", async () => {
    await mount(`<cuttle-toolbar>${tool("a")}${TOGGLES}</cuttle-toolbar><div id="out"></div>`);
    await expect.poll(reachable).toEqual(["a"]);
    find("#out").append(find("cuttle-toggle-group"));
    await rendered(find("cuttle-toggle-group"));
    await expect.poll(reachable).toEqual(["a", "two"]);
    find("cuttle-toolbar").append(find("cuttle-toggle-group"));
    await expect.poll(reachable).toEqual(["a"]);
  });
  it("focus the one that had it, also when several are chosen", async () => {
    await mount(
      TOGGLES.replace('value="two"', "multiple").replaceAll(
        "<cuttle-toggle id",
        "<cuttle-toggle selected id",
      ),
    );
    find("#two").focus();
    find("#one").tabIndex = -1;
    find("#two").tabIndex = 0;
    find("#two").blur();
    find("cuttle-toggle-group").focus();
    expect(focused()).toBe("two");
  });
});

describe("what opens from it", () => {
  it.each([
    ["start", "ltr", "right"],
    ["end", "ltr", "left"],
    ["start", "rtl", "left"],
    ["end", "rtl", "right"],
    ["top", "ltr", "bottom"],
    ["bottom", "ltr", "top"],
  ])("goes to the inside of the page, at the %s in %s", async (side, dir, expected) => {
    document.documentElement.dir = dir;
    expect(await openAll(side)).toEqual([expected, expected, expected]);
  });
  it("goes where the page says", async () => {
    expect((await openAll("start", 'side="top"'))[1]).toBe("top");
  });
});

describe("what is in it", () => {
  it("stacks toggles at a side, and not at the top", async () => {
    const bar = await mount<CuttleToolbar>(`<cuttle-toolbar><cuttle-toggle-group aria-label="Mode">
      <cuttle-toggle id="one" value="a">A</cuttle-toggle><cuttle-toggle id="two" value="b">B</cuttle-toggle>
    </cuttle-toggle-group></cuttle-toolbar>`);
    await rendered(find("#two"));
    expect(boxOf(find("#two")).top).toBeGreaterThanOrEqual(boxOf(find("#one")).bottom - 1);
    expect(boxOf(find("#two")).left).toBe(boxOf(find("#one")).left);
    const round = getComputedStyle(base(find("#one")));
    expect(round.borderTopRightRadius).not.toBe("0px");
    expect(round.borderBottomLeftRadius).toBe("0px");
    bar.side = "top";
    await expect.poll(() => boxOf(find("#two")).top - boxOf(find("#one")).top).toBe(0);
    expect(boxOf(find("#two")).left).toBeGreaterThanOrEqual(boxOf(find("#one")).right - 1);
  });
  it("turns dividers across it", async () => {
    const bar = await mount<CuttleToolbar>(
      `<cuttle-toolbar>${tool("a")}<cuttle-divider></cuttle-divider>${tool("b")}</cuttle-toolbar>`,
    );
    const divider = find("cuttle-divider");
    expect(boxOf(divider).width).toBeGreaterThan(boxOf(divider).height);
    bar.side = "bottom";
    await expect
      .poll(() => boxOf(divider).height > boxOf(divider).width && boxOf(divider).height)
      .toBeGreaterThan(10);
  });
  it("puts the slot end at the other end", async () => {
    await mount(
      `<div style="display: flex; height: 400px"><cuttle-toolbar>${tool("a")}${tool("b", 'slot="end"')}</cuttle-toolbar></div>`,
    );
    expect(boxOf(find("#b")).bottom).toBeGreaterThan(380);
    find<CuttleToolbar>("cuttle-toolbar").side = "top";
    find("cuttle-toolbar").style.flex = "1";
    await expect.poll(() => boxOf(find("#b")).right).toBeGreaterThan(innerWidth - 40);
  });
  it("scrolls when it is too long, to what has the focus", async () => {
    await mount(
      `<div style="display: flex; height: 120px"><cuttle-toolbar>${THREE}${tool("d")}${tool("e")}</cuttle-toolbar></div>`,
    );
    expect(boxOf(find("cuttle-toolbar")).height).toBe(120);
    expect(boxOf(find("#a")).height).toBe(40);
    find("#a").focus();
    await press("End");
    expect(boxOf(find("#e")).bottom).toBeLessThanOrEqual(boxOf(find("cuttle-toolbar")).bottom);
  });
});

describe.each(THEMES)("in $name", (theme) => {
  beforeEach(() => setStyleTheme(theme));

  it.each(SIDES)("a skinny one is 32px at the %s, with extra small buttons", async (side) => {
    const bar = await mount<CuttleToolbar>(
      `<cuttle-toolbar side="${side}" size="small">${THREE}</cuttle-toolbar>`,
    );
    const { width, height } = boxOf(base(bar));
    expect(side === "start" || side === "end" ? width : height).toBe(32);
    expect(base(find("#a")).dataset["size"]).toBe("extra-small");
    bar.size = "medium";
    await expect.poll(() => base(find("#a")).dataset["size"]).toBe("medium");
  });
  it("buttons with text are as wide as the bar, also one with a menu", async () => {
    await mount(`<cuttle-toolbar>
      <cuttle-button id="a" variant="text">Measure a line</cuttle-button>
      <cuttle-button id="b" variant="text">Text</cuttle-button>
      <cuttle-menu><cuttle-button id="c" slot="trigger" variant="text">More</cuttle-button></cuttle-menu>
      ${tool("d")}
    </cuttle-toolbar>`);
    const [a, b, c, d] = ["#a", "#b", "#c", "#d"].map((id) => boxOf(base(find(id))));
    expect(b?.width).toBeCloseTo(a?.width ?? 0, 1);
    expect(c?.width).toBeCloseTo(a?.width ?? 0, 1);
    expect(d?.width).toBeCloseTo(d?.height ?? 0, 1);
    const [first, second] = ["#a", "#b"].map((id) => boxOf(inside(find(id), '[part="label"]')));
    expect(second?.left).toBeCloseTo(first?.left ?? 0, 1);
  });
  it.each(["small", "medium"])(
    "an icon is in the middle of its button, in a %s one",
    async (size) => {
      await mount(`<cuttle-toolbar size="${size}">${THREE}</cuttle-toolbar>`);
      const [button, picture] = [boxOf(base(find("#b"))), boxOf(find("#b svg"))];
      expect(picture.left - button.left).toBeCloseTo(button.right - picture.right, 1);
    },
  );
  it("shows the whole focus ring", async () => {
    const bar = await mount<CuttleToolbar>(
      `<cuttle-toolbar size="small">${THREE}</cuttle-toolbar>`,
    );
    find("#a").focus();
    await press("ArrowDown");
    const { outlineWidth, outlineOffset } = getComputedStyle(base(find("#b")));
    const ring = Number.parseFloat(outlineWidth) + Number.parseFloat(outlineOffset);
    expect(ring).toBeGreaterThan(0);
    const [outer, button] = [boxOf(base(bar)), boxOf(base(find("#b")))];
    expect(button.left - ring).toBeGreaterThanOrEqual(outer.left);
    expect(button.right + ring).toBeLessThanOrEqual(outer.right);
  });
});
