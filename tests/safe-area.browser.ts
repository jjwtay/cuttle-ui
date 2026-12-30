/** Keeping away from the edges that a phone needs for itself, such as the clock, in every theme. */
import { afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";

import "../src/app-bar.js";
import "../src/dialog.js";
import type { CuttleDialog } from "../src/dialog.js";
import "../src/drawer.js";
import type { CuttleDrawer } from "../src/drawer.js";
import { animationsEnded } from "../src/internal/animations.js";
import "../src/select.js";
import type { CuttleSelect } from "../src/select.js";
import { setStyleTheme } from "../src/theme.js";
import "../src/toast.js";
import "../src/toolbar.js";
import { inside, mount, rendered } from "./helpers.js";
import { THEMES } from "./themes.js";

/** About what an iPhone has. */
const SAFE = { top: 59, bottom: 34, inline: 20 };
const { style } = document.documentElement;
const setEdges = (edges: Partial<typeof SAFE>): void => {
  for (const [name, size] of Object.entries(edges))
    style.setProperty(`--cuttle-safe-${name}`, `${size}px`);
};
const boxOf = (element: Element): DOMRect => element.getBoundingClientRect();
const shown = async (element: CuttleDialog | CuttleDrawer): Promise<void> => {
  element.show();
  await rendered(element);
  // Waiting for the theme can take long on a busy computer.
  const moving = inside(element, "dialog").getAnimations({ subtree: true });
  for (const animation of moving) animation.finish();
};

beforeAll(() => {
  document.body.style.margin = "0";
});
beforeEach(() => setEdges(SAFE));
afterEach(() => {
  document.body.replaceChildren();
  for (const name of Object.keys(SAFE)) style.removeProperty(`--cuttle-safe-${name}`);
});

describe.each(THEMES.map((theme) => [theme.name, theme] as const))("in %s", (_, theme) => {
  beforeEach(() => setStyleTheme(theme));

  it("an app bar is behind the clock, and what is in it is not", async () => {
    const bar = await mount(
      `<cuttle-app-bar><b slot="title">App</b><span>Page</span><button slot="end">A</button></cuttle-app-bar>`,
    );
    const base = inside(bar, '[part="base"]');
    const strip = getComputedStyle(base, "::before");
    expect(boxOf(bar).top).toBe(0);
    expect(boxOf(base).top).toBe(SAFE.top);
    expect(parseFloat(strip.height)).toBe(SAFE.top);
    expect(strip.backgroundColor).toBe(getComputedStyle(base).backgroundColor);
    const [title, end] = [...bar.children].flatMap((one, at) => (at === 1 ? [] : [boxOf(one)]));
    expect(title?.left).toBeGreaterThanOrEqual(SAFE.inline + 4);
    expect(end?.right).toBeLessThanOrEqual(innerWidth - SAFE.inline - 4);
    // On everything else, nothing changes.
    const { height } = boxOf(base);
    setEdges({ top: 0, inline: 0 });
    expect(boxOf(bar).height).toBe(height);
  });

  it.each(["start", "end", "bottom"] as const)(
    "a toolbar at the %s goes up to the edge, and what is in it does not",
    async (side) => {
      const bar = await mount(
        `<cuttle-toolbar side="${side}" style="position: fixed; inset: ${side === "bottom" ? "auto 0 0" : side === "end" ? "0 0 0 auto" : "0 auto 0 0"}"><button>A</button></cuttle-toolbar>`,
      );
      const [outer, button] = [boxOf(bar), boxOf(bar.children[0] as Element)];
      if (side === "start") expect(outer.left).toBeCloseTo(0, 1);
      if (side === "start") expect(button.left).toBeGreaterThanOrEqual(SAFE.inline);
      if (side === "end") expect(outer.right).toBeCloseTo(innerWidth, 1);
      if (side === "end") expect(button.right).toBeLessThanOrEqual(innerWidth - SAFE.inline);
      if (side === "bottom") expect(outer.bottom).toBeCloseTo(innerHeight, 1);
      if (side === "bottom") expect(button.bottom).toBeLessThanOrEqual(innerHeight - SAFE.bottom);
      // One that floats does not get wider for it, and moves.
      const base = inside(bar, '[part="base"]');
      if (!["material-3", "ios"].includes(theme.name)) return;
      const thickness = (): number => (side === "bottom" ? boxOf(base).height : boxOf(base).width);
      const before = thickness();
      setEdges({ top: 0, bottom: 0, inline: 0 });
      expect(thickness()).toBe(before);
    },
  );

  it.each(["start", "end", "top", "bottom"] as const)(
    "a drawer at the %s goes up to the edges, and what is in it does not",
    async (side) => {
      const drawer = await mount<CuttleDrawer>(
        `<cuttle-drawer side="${side}" closable><b slot="title">Menu</b><p>Text</p><button slot="actions">A</button></cuttle-drawer>`,
      );
      await shown(drawer);
      const panel = boxOf(inside(drawer, '[part="panel"]'));
      if (side !== "bottom") expect(panel.top).toBe(0);
      if (side !== "top") expect(panel.bottom).toBe(innerHeight);
      const pieces = [...drawer.children, inside(drawer, '[part="close"]')].map(boxOf);
      for (const { left, right, top, bottom } of pieces) {
        expect(top).toBeGreaterThanOrEqual(side === "bottom" ? 0 : SAFE.top);
        expect(bottom).toBeLessThanOrEqual(innerHeight - (side === "top" ? 0 : SAFE.bottom));
        if (side !== "end") expect(left).toBeGreaterThanOrEqual(SAFE.inline);
        if (side !== "start") expect(right).toBeLessThanOrEqual(innerWidth - SAFE.inline);
      }
    },
  );

  it("a high dialog fits between the edges, and what is behind it is dark up to them", async () => {
    const dialog = await mount<CuttleDialog>(
      `<cuttle-dialog><b slot="title">A</b><p style="height: 3000px">Text</p></cuttle-dialog>`,
    );
    await shown(dialog);
    const panel = boxOf(inside(dialog, '[part="panel"]'));
    expect(panel.top).toBeGreaterThanOrEqual(SAFE.top);
    expect(panel.left).toBeGreaterThanOrEqual(SAFE.inline);
    // In some themes the panel is as high as its text, and the dialog scrolls.
    expect(boxOf(inside(dialog, "dialog")).bottom).toBe(innerHeight - SAFE.bottom);
    const { top, height } = boxOf(inside(dialog, '[part="scrim"]'));
    expect([top, height]).toEqual([0, innerHeight]);
  });
});

it.each(["top", "bottom", "top-start", "bottom-end"] as const)(
  "a toast at the %s is between the edges",
  async (placement) => {
    const toast = await mount(
      `<cuttle-toaster placement="${placement}"><cuttle-toast duration="0">Saved</cuttle-toast></cuttle-toaster>`,
      "cuttle-toast",
    );
    await animationsEnded(toast);
    const { top, bottom, left, right } = boxOf(toast);
    expect(top).toBeGreaterThanOrEqual(SAFE.top + 8);
    expect(bottom).toBeLessThanOrEqual(innerHeight - SAFE.bottom - 8);
    expect(left).toBeGreaterThanOrEqual(SAFE.inline);
    expect(right).toBeLessThanOrEqual(innerWidth - SAFE.inline);
  },
);

it("a list that opens stays between the edges too", async () => {
  const options = Array.from({ length: 60 }, (_, at) => `<cuttle-option>${at}</cuttle-option>`);
  const select = await mount<CuttleSelect>(
    `<cuttle-select label="A" style="margin-top: 300px">${options.join("")}</cuttle-select>`,
  );
  inside(select, '[part~="input"]').click();
  await rendered(select);
  const { top, bottom } = boxOf(inside(select, '[part="popup"]'));
  expect(top).toBeGreaterThanOrEqual(SAFE.top);
  expect(bottom).toBeLessThanOrEqual(innerHeight - SAFE.bottom);
});
