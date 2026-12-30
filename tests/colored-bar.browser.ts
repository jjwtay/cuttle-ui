/** What is in an app bar with a color can be read there, in every theme. */
import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import "../src/app-bar.js";
import "../src/button.js";
import "../src/dialog.js";
import "../src/popover.js";
import "../src/toggle-group.js";
import { INTENTS } from "../src/internal/variables.js";
import { setStyleTheme } from "../src/theme.js";
import { inside, mount } from "./helpers.js";
import { THEMES } from "./themes.js";

const canvas = new OffscreenCanvas(1, 1).getContext("2d", { willReadFrequently: true });

/** The color that these make on top of each other, the lowest first. */
const paint = (colors: readonly string[]): readonly number[] => {
  if (!canvas) throw new Error("There is no canvas");
  canvas.clearRect(0, 0, 1, 1);
  for (const color of colors) {
    canvas.fillStyle = color;
    canvas.fillRect(0, 0, 1, 1);
  }
  return [...canvas.getImageData(0, 0, 1, 1).data].slice(0, 3);
};
const luminance = (color: readonly number[]): number => {
  const [r = 0, g = 0, b = 0] = color.map((value) => {
    const part = value / 255;
    return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
/** What an element is drawn in, through slots and shadow roots. */
const around = (element: Element): Element | null =>
  element.assignedSlot ??
  element.parentElement ??
  (element.getRootNode() instanceof ShadowRoot ? (element.getRootNode() as ShadowRoot).host : null);
/** The contrast of the text of an element with everything behind it. */
const contrast = (element: Element): number => {
  // The chosen toggle of iOS lies on a pill of its own.
  const behind = [getComputedStyle(element, "::before").backgroundColor];
  for (let one: Element | null = element; one; one = around(one))
    behind.unshift(getComputedStyle(one).backgroundColor);
  const text = getComputedStyle(element).color;
  const [low = 0, high = 0] = [paint(behind), paint([...behind, text])]
    .map(luminance)
    .toSorted((a, b) => a - b);
  return (high + 0.05) / (low + 0.05);
};

afterEach(() => {
  document.body.innerHTML = "";
});

const CONTENT = `<cuttle-button class="text" variant="text">A</cuttle-button>
  <cuttle-button class="text-active" variant="text" active>A</cuttle-button>
  <cuttle-button class="outline" variant="outline">A</cuttle-button>
  <cuttle-button class="outline-active" variant="outline" active>A</cuttle-button>
  <cuttle-button class="soft-active" variant="soft" active>A</cuttle-button>
  <cuttle-button class="solid-active" active>A</cuttle-button>
  <div><cuttle-toggle-group aria-label="A" value="a">
    <cuttle-toggle class="toggle-selected" value="a">A</cuttle-toggle>
    <cuttle-toggle class="toggle" value="b">B</cuttle-toggle>
  </cuttle-toggle-group></div>`;
const COLORED = INTENTS.filter((intent) => intent !== "neutral");

/** What a reader sees of a button, when its colors are no longer on their way. */
const baseOf = (one: Element): Element => {
  for (const animation of one.shadowRoot?.getAnimations() ?? []) animation.finish();
  return inside(one, '[part="base"]');
};

/** What each is filled with, on white. */
const fillsOf = (all: readonly Element[]): Readonly<Record<string, string>> =>
  Object.fromEntries(
    all.map((one) => [
      one.className,
      paint(["white", getComputedStyle(baseOf(one)).backgroundColor]).join(),
    ]),
  );

describe.each(THEMES)("a bar with a color in $name", (theme) => {
  const show = async (color: string, content: string): Promise<readonly Element[]> => {
    setStyleTheme(theme);
    await mount(
      `<div data-cuttle-color="${color}" style="background: var(--cuttle-color-surface)">${content}</div>`,
    );
    return [...document.body.querySelectorAll("[class]")];
  };

  it.each(Object.keys(theme.colors))("has readable buttons and toggles in %s", async (color) => {
    const all = await show(
      color,
      COLORED.map(
        (intent) => `<cuttle-app-bar intent="${intent}">${CONTENT}</cuttle-app-bar>`,
      ).join(""),
    );
    const low = all.flatMap((one) => {
      const ratio = contrast(baseOf(one));
      const intent = one.closest("cuttle-app-bar")?.getAttribute("intent");
      return ratio < 4.5 ? [`${one.className} in ${intent}: ${ratio.toFixed(2)}`] : [];
    });
    expect(low).toEqual([]);
  });

  it.each(Object.keys(theme.colors))("stays readable under the mouse in %s", async (color) => {
    // The toggles lie on the color of the page there, and are as everywhere.
    const all = await show(
      color,
      COLORED.map(
        (intent) => `<cuttle-app-bar intent="${intent}">
          <cuttle-button class="text" variant="text">A</cuttle-button>
          <cuttle-button class="outline" variant="outline">A</cuttle-button>
        </cuttle-app-bar>`,
      ).join(""),
    );
    const low: string[] = [];
    for (const one of all) {
      await userEvent.hover(one);
      const ratio = contrast(baseOf(one));
      const intent = one.closest("cuttle-app-bar")?.getAttribute("intent");
      if (ratio < 4.5) low.push(`${one.className} in ${intent}: ${ratio.toFixed(2)}`);
    }
    expect(low).toEqual([]);
  });

  it.each(["cuttle-popover", "cuttle-dialog"])(
    "does not change the buttons and toggles in a %s that opens from it",
    async (tag) => {
      const inner = `<${tag} open>${CONTENT}</${tag}>`;
      const outside = fillsOf(await show("light", inner));
      // The side to push yellow to is white, which would not show on white.
      const own = fillsOf(
        await show("light", `<cuttle-app-bar intent="warning">${inner}</cuttle-app-bar>`),
      );
      expect(own["text-active"]).not.toBe(own["text"]);
      expect([own["toggle"], own["toggle-selected"], own["outline"]]).toEqual([
        outside["toggle"],
        outside["toggle-selected"],
        outside["outline"],
      ]);
    },
  );
});
