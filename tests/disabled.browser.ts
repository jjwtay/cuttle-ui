import { afterEach, beforeEach, expect, it } from "vitest";

import "../src/button.js";
import "../src/checkbox.js";
import "../src/date-picker.js";
import "../src/date-range-picker.js";
import "../src/file-field.js";
import "../src/radio-group.js";
import "../src/combobox.js";
import "../src/select.js";
import "../src/slider.js";
import "../src/switch.js";
import "../src/text-field.js";
import "../src/textarea.js";
import { setStyleTheme } from "../src/theme.js";
import { material2 } from "../src/themes/material-2.js";
import "../src/time-picker.js";
import "../src/color-picker.js";
import "../src/date-time-picker.js";
import "../src/toggle-group.js";
import { mount, rendered } from "./helpers.js";

beforeEach(() => setStyleTheme(material2));
afterEach(() => {
  document.body.innerHTML = "";
});

const TAGS = [
  ["button", ""],
  ["checkbox", ""],
  ["date-picker", ""],
  ["date-range-picker", ""],
  ["file-field", ""],
  ["radio-group", '<cuttle-radio value="a">A</cuttle-radio>'],
  ["select", ""],
  ["combobox", ""],
  ["slider", ""],
  ["switch", ""],
  ["text-field", ""],
  ["textarea", ""],
  ["time-picker", ""],
  ["date-time-picker", ""],
  ["color-picker", ""],
  ["toggle-group", '<cuttle-toggle value="a">A</cuttle-toggle>'],
] as const;

it.each(TAGS)("a %s can be disabled and enabled again from code", async (name, content) => {
  const control = await mount<HTMLElement & { disabled: boolean }>(
    `<cuttle-${name} aria-label="Name">${content}</cuttle-${name}>`,
  );
  const settled = async (): Promise<void> => {
    for (let turn = 0; turn < 3; turn += 1) await rendered(control);
    for (const child of control.children) await rendered(child);
  };
  /** What shows that it cannot be used, inside it or inside its parts. */
  const marks = (): number =>
    [control, ...control.children].flatMap((one) => [
      ...(one.shadowRoot?.querySelectorAll("[data-disabled], :disabled") ?? []),
    ]).length;
  await settled();
  expect(marks()).toBe(0);
  control.disabled = true;
  await settled();
  expect(marks()).toBeGreaterThan(0);
  control.disabled = false;
  await settled();
  expect(control.matches(":state(disabled)")).toBe(false);
  expect(marks()).toBe(0);
});

it("stays disabled in a disabled fieldset, whatever its own property says", async () => {
  const button = await mount<HTMLElement & { disabled: boolean }>(
    "<fieldset disabled><cuttle-button disabled>Save</cuttle-button></fieldset>",
    "cuttle-button",
  );
  const isDisabled = async (): Promise<boolean> => {
    for (let turn = 0; turn < 3; turn += 1) await rendered(button);
    return button.shadowRoot?.querySelector("button")?.disabled === true;
  };
  button.disabled = false;
  expect(await isDisabled()).toBe(true);
  (button.parentElement as HTMLFieldSetElement).disabled = false;
  expect(await isDisabled()).toBe(false);
});
