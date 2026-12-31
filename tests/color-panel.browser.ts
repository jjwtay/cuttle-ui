/** The six designs to choose a color from: with the pointer, with the keyboard, and in other languages. */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

import type { CuttleColorPanel } from "../src/color-panel.js";
import "../src/color-panel.js";
import { setStyleTheme } from "../src/theme.js";
import { fluent } from "../src/themes/fluent.js";
import { inside, mount, rendered } from "./helpers.js";

const VIEWS = ["area", "swatches", "shades", "grid", "wheel", "sliders"] as const;

beforeEach(async () => {
  setStyleTheme(fluent);
  await page.viewport(800, 700);
});
afterEach(() => {
  document.body.innerHTML = "";
  vi.unstubAllGlobals();
});

const show = async (attributes = "", content = ""): Promise<CuttleColorPanel> => {
  const panel = await mount<CuttleColorPanel>(
    `<cuttle-color-panel ${attributes}>${content}</cuttle-color-panel>`,
  );
  await rendered(panel);
  return panel;
};
/** The events, each with the value at that moment. */
const eventsOf = (panel: CuttleColorPanel): string[] => {
  const events: string[] = [];
  for (const type of ["input", "change"])
    panel.addEventListener(type, () => events.push(`${type} ${panel.value}`));
  return events;
};
const all = (panel: Element, selector: string): HTMLElement[] => [
  ...(panel.shadowRoot?.querySelectorAll<HTMLElement>(selector) ?? []),
];
const swatch = (panel: Element, name: string): HTMLElement =>
  inside(panel, `[part~="swatch"][aria-label="${name}"]`);
const chosenOf = (panel: Element): unknown[] =>
  all(panel, '[part~="swatch-selected"]').map(({ ariaLabel }) => ariaLabel);
const range = (panel: Element, name: string): HTMLInputElement =>
  inside(panel, `input[type="range"][aria-label="${name}"]`);
/** Presses, moves and lets go, as a mouse does. Places are from 0 to 1. */
const drag = (target: HTMLElement, ...places: readonly (readonly [number, number])[]): void => {
  const { left, top, width, height } = target.getBoundingClientRect();
  const send = (type: string, [x, y]: readonly [number, number]): unknown =>
    target.dispatchEvent(
      new PointerEvent(type, {
        clientX: left + x * width,
        clientY: top + y * height,
        pointerId: 1,
        bubbles: true,
        cancelable: true,
      }),
    );
  // Only the pointers of the browser can be captured.
  let isDown = false;
  target.setPointerCapture = () => {
    isDown = true;
  };
  target.hasPointerCapture = () => isDown;
  const [first = [0, 0], ...others] = places;
  send("pointerdown", first);
  for (const place of others) send("pointermove", place);
  send("pointerup", places.at(-1) ?? first);
};

describe("every design", () => {
  it.each(VIEWS)("%s shows a color without changing it", async (view) => {
    const panel = await show(`color-view="${view}" value="#2885FD" alpha`);
    const events = eventsOf(panel);
    expect(inside(panel, '[part="base"]').dataset["view"]).toBe(view);
    expect(panel.value).toBe("#2885FD");
    expect(events).toEqual([]);
  });
  it.each(VIEWS)("%s marks nothing before there is a color", async (view) => {
    const panel = await show(`color-view="${view}"`);
    expect(chosenOf(panel)).toEqual([]);
    for (const knob of all(panel, '[part="knob"]'))
      expect(getComputedStyle(knob).visibility).toBe("hidden");
    expect(panel.value).toBe("");
  });
  it.each(VIEWS)("%s has an opacity only when it is asked for", async (view) => {
    const panel = await show(`color-view="${view}" value="#ff0000"`);
    expect(all(panel, '[part~="rail-opacity"]')).toHaveLength(0);
    panel.alpha = true;
    await rendered(panel);
    const events = eventsOf(panel);
    drag(inside(panel, '[part~="rail-opacity"]'), [0.5, 0.5]);
    expect(panel.value).toBe("#ff000080");
    expect(events).toEqual(["input #ff000080", "change #ff000080"]);
    panel.alpha = false;
    await rendered(panel);
    expect(all(panel, '[part~="rail-opacity"]')).toHaveLength(0);
  });
  it.each(VIEWS)("%s takes the focus where the reader would begin", async (view) => {
    const panel = await show(`color-view="${view}" value="#2885fd"`);
    panel.focus();
    await rendered(panel);
    const focused = panel.shadowRoot?.activeElement;
    expect(focused).toBeInstanceOf(HTMLElement);
    // A field would open the keyboard of a phone.
    expect(focused?.localName).not.toBe("cuttle-text-field");
    if (view === "swatches") expect(focused?.ariaLabel).toBe("Blue");
  });
  it.each(VIEWS)("%s has room for a finger on everything", async (view) => {
    const panel = await show(`color-view="${view}" value="#2885fd" alpha swatches="#f00 #0f0"`);
    for (const one of all(panel, '[role="option"], input, cuttle-text-field, cuttle-button')) {
      const { width, height } = one.getBoundingClientRect();
      expect(Math.min(width, height), one.ariaLabel ?? "").toBeGreaterThanOrEqual(24);
    }
  });
  it("is the area when the page says nothing", async () => {
    expect(inside(await show(), '[part="base"]').dataset["view"]).toBe("area");
  });
});

describe("colors to press", () => {
  it("chooses one with a press, and tells the page once", async () => {
    const panel = await show(`color-view="swatches" value="#000000"`);
    const events = eventsOf(panel);
    await userEvent.click(swatch(panel, "Green"));
    const { value } = panel;
    expect(value).toMatch(/^#[\da-f]{6}$/);
    await userEvent.click(swatch(panel, "Green"));
    await rendered(panel);
    expect(events).toEqual([`input ${value}`, `change ${value}`]);
    expect(chosenOf(panel)).toEqual(["Green"]);
  });
  it("goes through them with the arrow keys, and Tab goes to only one", async () => {
    const panel = await show(`color-view="swatches"`);
    expect(all(panel, '[part~="swatch"][tabindex="0"]')).toHaveLength(1);
    panel.focus();
    await rendered(panel);
    await userEvent.keyboard("{ArrowDown}{ArrowRight}");
    expect(panel.shadowRoot?.activeElement?.ariaLabel).toBe("Orange");
    expect(panel.value).toBe("");
    await userEvent.keyboard("{Enter}");
    expect(panel.value).not.toBe("");
    await userEvent.keyboard("{ArrowLeft} ");
    await rendered(panel);
    expect(chosenOf(panel)).toEqual(["Red"]);
  });
  it("keeps the opacity", async () => {
    const panel = await show(`color-view="swatches" value="#00000080" alpha`);
    await userEvent.click(swatch(panel, "White"));
    expect(panel.value).toBe("#ffffff80");
  });
  it("shows the colors of the page instead, with their names", async () => {
    const panel = await show(`color-view="swatches" swatches="#f00 rebeccapurple nonsense"`);
    const names = (): unknown[] => all(panel, '[part~="swatch"]').map(({ ariaLabel }) => ariaLabel);
    expect(names()).toEqual(["#ff0000", "#663399"]);
    panel.swatches = [{ value: "rgb(0 128 0 / 50%)", label: "Ours" }];
    await rendered(panel);
    expect(names()).toEqual(["Ours"]);
    await userEvent.click(swatch(panel, "Ours"));
    expect(panel.value).toBe("#008000");
    panel.alpha = true;
    await rendered(panel);
    await userEvent.click(swatch(panel, "Ours"));
    expect(panel.value).toBe("#00800080");
  });
  it.each(["area", "wheel", "sliders"])(
    "adds the colors of the page under the %s",
    async (view) => {
      const panel = await show(`color-view="${view}" swatches="#f00 #0f0"`);
      await userEvent.click(swatch(panel, "#00ff00"));
      await rendered(panel);
      expect(panel.value).toBe("#00ff00");
      expect(chosenOf(panel)).toEqual(["#00ff00"]);
    },
  );
  it("shows the shades of a family, and keeps the shade in another one", async () => {
    const panel = await show(`color-view="shades" value="#2f6fde"`);
    const shades = (): unknown[] => all(panel, '[part~="shade"]').map(({ ariaLabel }) => ariaLabel);
    // The nearest family is open, and none of its shades is this color.
    expect(shades()[0]).toBe("Blue 50");
    expect(chosenOf(panel)).toEqual(["Blue"]);
    await userEvent.click(swatch(panel, "Blue 800"));
    await rendered(panel);
    await userEvent.click(swatch(panel, "Red"));
    await rendered(panel);
    expect(chosenOf(panel)).toEqual(["Red", "Red 800"]);
    panel.value = "#ffffff";
    await rendered(panel);
    expect(shades()[0]).toBe("Gray 50");
  });
});

describe("the area", () => {
  it("follows the pointer, and is ready when that is let go", async () => {
    const panel = await show(`value="#ff0000"`);
    const events = eventsOf(panel);
    drag(inside(panel, '[part="area"]'), [0.5, 0], [0, 0], [-1, 2]);
    expect(events).toEqual(["input #ff8080", "input #ffffff", "input #000000", "change #000000"]);
  });
  it("remembers the hue of white and black", async () => {
    const panel = await show(`value="#0000ff"`);
    const area = inside(panel, '[part="area"]');
    drag(area, [0, 0]);
    expect(panel.value).toBe("#ffffff");
    drag(area, [1, 0]);
    expect(panel.value).toBe("#0000ff");
    drag(area, [1, 1]);
    drag(area, [1, 0]);
    expect(panel.value).toBe("#0000ff");
  });
  it("moves in two directions with the keyboard", async () => {
    const panel = await show(`value="#ff0000"`);
    const events = eventsOf(panel);
    range(panel, "Saturation").focus();
    await userEvent.keyboard("{Shift>}{ArrowLeft}{/Shift}");
    expect(panel.value).toBe("#ff1919");
    await userEvent.keyboard("{PageDown}");
    await rendered(panel);
    // What a screen reader reads is what has changed.
    expect(panel.shadowRoot?.activeElement).toBe(range(panel, "Brightness"));
    expect(range(panel, "Brightness").value).toBe("90");
    expect(range(panel, "Brightness").getAttribute("aria-valuetext")).toBe("90%");
    expect(events.filter((event) => event.startsWith("change"))).toHaveLength(2);
    await userEvent.keyboard("{Home}");
    expect(range(panel, "Saturation").value).toBe("0");
  });
  it("has the hue below it, which a screen reader can also set", async () => {
    const panel = await show(`value="#ff0000"`);
    const events = eventsOf(panel);
    const hue = range(panel, "Hue");
    hue.value = "120";
    hue.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
    hue.dispatchEvent(new Event("change", { bubbles: true }));
    await rendered(panel);
    expect(events).toEqual(["input #00ff00", "change #00ff00"]);
    expect(hue.getAttribute("aria-valuetext")).toBe("120°");
  });
  it("can be used before there is a color", async () => {
    const panel = await show();
    drag(inside(panel, '[part~="rail-hue"]'), [0.5, 0.5]);
    await rendered(panel);
    expect(panel.value).toBe("#00ffff");
    expect(getComputedStyle(inside(panel, '[part="knob"]')).visibility).toBe("visible");
  });
  it("is the same in a language from right to left", async () => {
    const panel = await show(`value="#ff0000" dir="rtl"`);
    drag(inside(panel, '[part="area"]'), [0, 0]);
    expect(panel.value).toBe("#ffffff");
    await rendered(panel);
    const knob = inside(panel, '[part="area"] [part="knob"]').getBoundingClientRect();
    const area = inside(panel, '[part="area"]').getBoundingClientRect();
    expect(knob.left + knob.width / 2).toBeCloseTo(area.left, 0);
  });
});

/** Types in the field with the code. */
const write = async (panel: CuttleColorPanel, text: string): Promise<HTMLInputElement> => {
  const field = inside(panel, '[part="code"]');
  const input = inside<HTMLInputElement>(field, "input");
  await userEvent.fill(input, text);
  input.dispatchEvent(new Event("change", { bubbles: true }));
  await rendered(panel);
  await rendered(field);
  return input;
};

describe("the code", () => {
  it.each([
    ["#f80", "#ff8800"],
    ["rebeccapurple", "#663399"],
    ["rgb(1, 2, 3)", "#010203"],
    ["hsl(120 100% 50%)", "#00ff00"],
    ["#ff880080", "#ff8800"],
  ])("can be typed as %s", async (text, value) => {
    const panel = await show(`value="#000000"`);
    const events = eventsOf(panel);
    const input = await write(panel, text);
    expect(events).toEqual([`input ${value}`, `change ${value}`]);
    expect(input.value).toBe(value);
  });
  it.each(["nonsense", "inherit", "currentColor", "var(--a)", ""])(
    "goes back to what it was after %s",
    async (text) => {
      const panel = await show(`value="#ff8800"`);
      const events = eventsOf(panel);
      const input = await write(panel, text);
      expect(events).toEqual([]);
      expect(input.value).toBe("#ff8800");
    },
  );
  it.each([
    ["rgb(40 133 253 / 10%)", "#2885fd1a"],
    ["#2885fd1a", "#2885fd1a"],
    ["oklch(1 0 0)", "#ffffff"],
  ])("keeps an opacity as exact as it was typed: %s", async (text, value) => {
    const panel = await show(`value="#000000" alpha`);
    await write(panel, text);
    expect(panel.value).toBe(value);
  });
  it("has a button for a color on the screen, where the browser can do that", async () => {
    vi.stubGlobal("EyeDropper", undefined);
    expect(all(await show(), '[part="dropper"]')).toHaveLength(0);
    vi.stubGlobal(
      "EyeDropper",
      class {
        readonly open = (): Promise<{ sRGBHex: string }> => Promise.resolve({ sRGBHex: "#AB12CD" });
      },
    );
    const panel = await show(`value="#000000"`);
    const events = eventsOf(panel);
    inside(panel, '[part="dropper"]').click();
    await vi.waitFor(() => expect(events).toEqual(["input #ab12cd", "change #ab12cd"]));
  });
  it("does nothing when the reader stops looking for one", async () => {
    vi.stubGlobal(
      "EyeDropper",
      class {
        readonly open = (): Promise<never> => Promise.reject(new DOMException("", "AbortError"));
      },
    );
    const panel = await show(`value="#000000"`);
    const events = eventsOf(panel);
    inside(panel, '[part="dropper"]').click();
    await new Promise((done) => setTimeout(done, 20));
    expect(events).toEqual([]);
  });
});

describe("the wheel", () => {
  it("has the hues around it, and gray in the middle", async () => {
    const panel = await show(`color-view="wheel" value="#ffffff"`);
    const wheel = inside(panel, '[part="wheel"]');
    drag(wheel, [1, 0.5]);
    expect(panel.value).toBe("#ff0000");
    drag(wheel, [0, 0.5]);
    expect(panel.value).toBe("#00ffff");
    drag(wheel, [0.5, 0.5]);
    expect(panel.value).toBe("#ffffff");
    drag(inside(panel, '[part~="rail-brightness"]'), [0, 0.5]);
    expect(panel.value).toBe("#000000");
  });
  it("goes around with the keyboard", async () => {
    const panel = await show(`color-view="wheel" value="#ff0000"`);
    range(panel, "Hue").focus();
    await userEvent.keyboard("{ArrowLeft}");
    await rendered(panel);
    expect(Number(range(panel, "Hue").value)).toBeGreaterThan(300);
    await userEvent.keyboard("{ArrowRight}");
    await rendered(panel);
    expect(range(panel, "Hue").value).toBe("0");
  });
});

describe("the sliders", () => {
  it("have red, green and blue, with a number to type", async () => {
    const panel = await show(`color-view="sliders" value="#2885fd"`);
    expect(range(panel, "Green").value).toBe("133");
    drag(inside(panel, '[part~="rail-red"]'), [0, 0.5]);
    expect(panel.value).toBe("#0085fd");
    await rendered(panel);
    const [red] = all(panel, '[part="number"]');
    if (!red) throw new Error("There is no number");
    const input = inside<HTMLInputElement>(red, "input");
    for (const [text, value] of [
      ["255", "#ff85fd"],
      ["256", "#ff85fd"],
      ["", "#ff85fd"],
      ["1.5", "#ff85fd"],
    ] as const) {
      await userEvent.fill(input, text);
      input.dispatchEvent(new Event("change", { bubbles: true }));
      await rendered(panel);
      await rendered(red);
      expect([text, panel.value, input.value]).toEqual([text, value, "255"]);
    }
  });
  it("begin at black", async () => {
    const panel = await show(`color-view="sliders"`);
    drag(inside(panel, '[part~="rail-green"]'), [1, 0.5]);
    expect(panel.value).toBe("#00ff00");
  });
});

describe("other languages", () => {
  it("names everything with the texts of the page", async () => {
    const panel = await show(`value="#ff0000"`);
    panel.labels = { hue: "Fargetone", code: "Fargekode" };
    await rendered(panel);
    expect(range(panel, "Fargetone")).toBeInstanceOf(HTMLInputElement);
    expect(range(panel, "Saturation")).toBeInstanceOf(HTMLInputElement);
    expect(inside(panel, '[part="code"]').ariaLabel).toBe("Fargekode");
  });
  it("takes the names above the sliders from slots, also for a screen reader", async () => {
    const panel = await show(`color-view="sliders"`, `<b slot="red">Rød</b>`);
    await rendered(panel);
    expect(range(panel, "Rød")).toBeInstanceOf(HTMLInputElement);
  });
});
