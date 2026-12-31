/** The field for a color: typing, the popup, forms and what is not a color. */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

import type { CuttleColorPanel } from "../src/color-panel.js";
import type { CuttleColorPicker } from "../src/color-picker.js";
import "../src/color-picker.js";
import { setStyleTheme } from "../src/theme.js";
import { fluent } from "../src/themes/fluent.js";
import { entries, inside, mount, rendered } from "./helpers.js";

beforeEach(async () => {
  setStyleTheme(fluent);
  await page.viewport(900, 800);
});
afterEach(() => {
  document.body.innerHTML = "";
});

const show = async (attributes = "", content = ""): Promise<CuttleColorPicker> =>
  mount<CuttleColorPicker>(
    `<form><cuttle-color-picker label="Color" name="color" ${attributes}>${content}</cuttle-color-picker></form>`,
    "cuttle-color-picker",
  );
const eventsOf = (picker: CuttleColorPicker): string[] => {
  const events: string[] = [];
  for (const type of ["input", "change", "cuttle-open", "cuttle-close"])
    picker.addEventListener(type, () => events.push(type));
  return events;
};
const input = (picker: Element): HTMLInputElement => inside(picker, "#input");
const isOpen = (picker: Element): boolean =>
  inside(picker, '[part="toggle"]').ariaExpanded === "true";
const open = async (picker: Element): Promise<CuttleColorPanel> => {
  await userEvent.click(inside(picker, '[part="toggle"]'));
  await rendered(picker);
  const panel = inside<CuttleColorPanel>(picker, "cuttle-color-panel");
  await rendered(panel);
  await Promise.all(
    inside(picker, '[part="popup"]')
      .getAnimations()
      .map((one) => one.finished),
  );
  return panel;
};
const swatch = (panel: Element, name: string): HTMLElement =>
  inside(panel, `[part~="swatch"][aria-label="${name}"]`);
const sent = (picker: CuttleColorPicker): unknown =>
  picker.form && Object.fromEntries(entries(picker.form));

describe("typing", () => {
  it("takes a color in any form, and writes its code", async () => {
    const picker = await show();
    const events = eventsOf(picker);
    await userEvent.fill(input(picker), "RebeccaPurple");
    expect(events).toEqual([]);
    await userEvent.tab();
    await rendered(picker);
    expect([picker.value, input(picker).value]).toEqual(["#663399", "#663399"]);
    expect(events).toEqual(["input", "change"]);
    expect(sent(picker)).toEqual({ color: "#663399" });
  });
  it("keeps what is not a color, and says how to write one", async () => {
    const picker = await show(`value="#ff0000"`);
    await userEvent.fill(input(picker), "nonsense");
    await userEvent.tab();
    await rendered(picker);
    expect([picker.value, input(picker).value]).toEqual(["", "nonsense"]);
    expect(picker.validity.badInput).toBe(true);
    expect(inside(picker, '[part="help"]').textContent).toContain(
      "Write a color like this: #2885fd",
    );
  });
  it("can be emptied, unless a value is required", async () => {
    const picker = await show(`value="#ff0000" required`);
    expect(picker.validity.valid).toBe(true);
    await userEvent.clear(input(picker));
    await userEvent.tab();
    expect(picker.value).toBe("");
    expect(picker.validity.valueMissing).toBe(true);
    expect(picker.validationMessage).not.toBe("");
  });
});

describe("the value", () => {
  it("shows beside the text, and is sent as a code", async () => {
    const picker = await show(`value="Orange"`);
    expect(input(picker).value).toBe("#ffa500");
    expect(getComputedStyle(inside(picker, '[part="sample"]')).backgroundImage).toContain(
      "rgb(255, 165, 0)",
    );
    expect(sent(picker)).toEqual({ color: "#ffa500" });
  });
  it("has an opacity only when it is asked for", async () => {
    const picker = await show(`value="#ff000080"`);
    expect(input(picker).value).toBe("#ff0000");
    picker.alpha = true;
    await rendered(picker);
    expect(input(picker).value).toBe("#ff000080");
    expect(sent(picker)).toEqual({ color: "#ff000080" });
  });
  it.each([null, undefined])(
    "can be %s, as some frameworks say that there is none",
    async (none) => {
      const picker = await show(`value="#ff0000"`);
      const panel = await open(picker);
      for (const one of [picker, panel]) {
        Object.assign(one, { value: none, swatches: none, labels: none });
        await rendered(one);
      }
      expect(input(picker).value).toBe("");
      expect(inside(panel, '[part="base"]').hasAttribute("data-empty")).toBe(true);
      expect(picker.validity.valid).toBe(true);
      picker.value = "#0000ff";
      await rendered(picker);
      expect(input(picker).value).toBe("#0000ff");
    },
  );
  it("of the page can be wrong too", async () => {
    const picker = await show(`value="nonsense"`);
    expect(picker.validity.badInput).toBe(true);
    expect(input(picker).value).toBe("nonsense");
  });
  it("goes back to that of the page with a reset", async () => {
    const picker = await show(`value="#ff0000"`);
    picker.value = "#0000ff";
    await rendered(picker);
    picker.form?.reset();
    await rendered(picker);
    expect([picker.value, input(picker).value]).toEqual(["#ff0000", "#ff0000"]);
  });
});

describe("the popup", () => {
  it("has the design that the page wants, with the focus in it", async () => {
    const picker = await show(`value="#ff0000" color-view="wheel" alpha`);
    const panel = await open(picker);
    expect([panel.colorView, panel.alpha, panel.value]).toEqual(["wheel", true, "#ff0000"]);
    await vi.waitFor(() => expect(picker.shadowRoot?.activeElement).toBe(panel));
  });
  it("opens with a press on the color, and closes with another", async () => {
    const picker = await show(`value="#ff0000"`);
    await userEvent.click(inside(picker, '[part="sample"]'));
    await rendered(picker);
    expect(isOpen(picker)).toBe(true);
    await userEvent.click(inside(picker, '[part="sample"]'));
    await rendered(picker);
    expect(isOpen(picker)).toBe(false);
    picker.disabled = true;
    await rendered(picker);
    inside(picker, '[part="sample"]').click();
    await rendered(picker);
    expect(isOpen(picker)).toBe(false);
  });
  it.each(["swatches", "grid"])("closes after one press on the %s", async (view) => {
    const picker = await show(`color-view="${view}"`);
    const events = eventsOf(picker);
    const panel = await open(picker);
    await userEvent.click(swatch(panel, "Black"));
    await rendered(picker);
    expect([picker.value, input(picker).value]).toEqual(["#000000", "#000000"]);
    expect(events).toEqual(["cuttle-open", "input", "change", "cuttle-close"]);
    expect(isOpen(picker)).toBe(false);
    // The same one again is an answer too.
    const again = await open(picker);
    await userEvent.click(swatch(again, "Black"));
    await rendered(picker);
    expect(isOpen(picker)).toBe(false);
  });
  it("stays open while there is more to choose", async () => {
    const picker = await show(`color-view="swatches" alpha`);
    const panel = await open(picker);
    await userEvent.click(swatch(panel, "Black"));
    await rendered(picker);
    expect(isOpen(picker)).toBe(true);
    picker.alpha = false;
    picker.colorView = "shades";
    await rendered(picker);
    await rendered(panel);
    await userEvent.click(swatch(panel, "Red"));
    await rendered(picker);
    expect(isOpen(picker)).toBe(true);
  });
  it("closes with Enter, after what was typed in it counts", async () => {
    const picker = await show(`value="#000000"`);
    const panel = await open(picker);
    const code = inside<HTMLInputElement>(inside(panel, '[part="code"]'), "input");
    await userEvent.fill(code, "#f80");
    await userEvent.keyboard("{Enter}");
    await vi.waitFor(() => expect(isOpen(picker)).toBe(false));
    expect(picker.value).toBe("#ff8800");
    expect(picker.shadowRoot?.activeElement).toBe(inside(picker, '[part="toggle"]'));
  });
  it("says input while something is dragged, and change once", async () => {
    const picker = await show(`value="#ff0000"`);
    const panel = await open(picker);
    const events = eventsOf(picker);
    const around: string[] = [];
    picker.form?.addEventListener("input", ({ target }) =>
      around.push((target as Element).localName),
    );
    const hue = inside<HTMLInputElement>(panel, 'input[aria-label="Hue"]');
    for (const value of ["10", "20"]) {
      hue.value = value;
      hue.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
    }
    hue.dispatchEvent(new Event("change", { bubbles: true }));
    expect(events).toEqual(["input", "input", "change"]);
    expect(around).toEqual(["cuttle-color-picker", "cuttle-color-picker"]);
  });
  it("passes on the colors, the texts and the slots of the page", async () => {
    const picker = await show(
      `color-view="sliders" swatches="#f00"`,
      `<b slot="red">Rød</b><svg slot="toggle-icon" class="mine" viewBox="0 0 24 24"></svg>`,
    );
    picker.labels = { green: "Grønn" };
    const panel = await open(picker);
    await rendered(picker);
    await rendered(panel);
    for (const name of ["Rød", "Grønn", "Blue"])
      expect(inside(panel, `input[aria-label="${name}"]`)).toBeInstanceOf(HTMLInputElement);
    expect(swatch(panel, "#ff0000")).toBeInstanceOf(HTMLElement);
    expect(document.querySelector("b")?.getBoundingClientRect().width).toBeGreaterThan(8);
  });
  it("lets a page style what is in the panel", async () => {
    const style = document.createElement("style");
    style.textContent = "cuttle-color-picker::part(rail-hue) { height: 31px; }";
    const picker = await show(`value="#ff0000"`);
    document.body.append(style);
    const panel = await open(picker);
    expect(inside(panel, '[part~="rail-hue"]').offsetHeight).toBe(31);
  });
});
