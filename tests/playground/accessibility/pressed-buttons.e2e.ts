/** Measures how a pressed button looks, in every theme and color theme. */

import { describe, expect, it } from "vitest";

import { useBrowser } from "./browser.ts";
import { colorsOf, contrast, distance } from "./colors.ts";
import { INTENTS, LOOKS } from "./looks.ts";

const show = useBrowser();

describe.concurrent.each(LOOKS)("a pressed button in %s, %s", (theme, color) => {
  it("looks different at once, and can still be read", async ({ expect: check }) => {
    const variants = ["solid", "soft", "outline", "text"];
    const kinds = INTENTS.flatMap((intent) => variants.map((variant) => `${intent} ${variant}`));
    const html = kinds.map((kind) => {
      const [intent, variant] = kind.split(" ");
      return `<cuttle-button intent="${intent}" variant="${variant}">Save</cuttle-button>`;
    });
    const page = await show(html.join(" "), { theme, color });
    // With motion, because a press must not wait for it.
    await page.emulateMedia({ reducedMotion: "no-preference" });
    const found: string[] = [];
    for (const [index, kind] of kinds.entries()) {
      const button = page.locator("cuttle-button button").nth(index);
      const [rest] = await colorsOf(button);
      await button.hover();
      await button.evaluate((one) =>
        Promise.all(one.getAnimations().map((animation) => animation.finished)),
      );
      const [hover] = await colorsOf(button);
      await page.mouse.down();
      const [fill, text] = await colorsOf(button);
      await page.mouse.up();
      const change = [distance(fill, rest), distance(fill, hover)].map(Math.round);
      if ((change[0] ?? 0) < 20 || (change[1] ?? 0) < 8)
        found.push(`${kind}: ${change[0]} from rest, ${change[1]} from hover`);
      if (contrast(fill, text) < 4.5)
        found.push(`${kind}: contrast ${contrast(fill, text).toFixed(2)}`);
    }
    await page.close();
    check(found).toEqual([]);
  });
});

it.concurrent.each(LOOKS)(
  "an active button in %s, %s looks like a pressed one",
  async (theme, color) => {
    const kinds = INTENTS.flatMap((intent) =>
      ["solid", "soft", "outline", "text"].map(
        (variant) => `intent="${intent}" variant="${variant}"`,
      ),
    );
    const html = kinds.map(
      (kind) =>
        `<cuttle-button ${kind}>Save</cuttle-button><cuttle-button ${kind} active>Save</cuttle-button>`,
    );
    const page = await show(html.join(" "), { theme, color });
    const found: string[] = [];
    for (const [index, kind] of kinds.entries()) {
      const button = page.locator("cuttle-button button").nth(index * 2);
      const active = page.locator("cuttle-button button").nth(index * 2 + 1);
      const [rest] = await colorsOf(button);
      const [fill, text] = await colorsOf(active);
      await button.hover();
      await page.mouse.down();
      const [pressed] = await colorsOf(button);
      await page.mouse.up();
      if (distance(fill, pressed) > 1) found.push(`${kind}: not like a pressed one`);
      if (distance(fill, rest) < 20) found.push(`${kind}: ${distance(fill, rest)} from rest`);
      if (contrast(fill, text) < 4.5) found.push(`${kind}: contrast ${contrast(fill, text)}`);
    }
    await page.close();
    expect(found).toEqual([]);
  },
);
