import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";

import "../src/button.js";
import type { CuttleCheckbox } from "../src/checkbox.js";
import "../src/checkbox.js";
import type { CuttleRadioGroup } from "../src/radio-group.js";
import "../src/radio-group.js";
import type { CuttleSwitch } from "../src/switch.js";
import "../src/switch.js";
import type { CuttleTextField } from "../src/text-field.js";
import "../src/text-field.js";
import type { CuttleTextarea } from "../src/textarea.js";
import "../src/textarea.js";
import { setStyleTheme } from "../src/theme.js";
import { material2 } from "../src/themes/material-2.js";
import { shadcn } from "../src/themes/shadcn.js";
import { entries, inside, mount, rendered } from "./helpers.js";

const form = (): HTMLFormElement => {
  const found = document.querySelector("form");
  if (!found) throw new Error("There is no form");
  return found;
};
const help = (element: Element): string => inside(element, '[part="help"]').textContent.trim();

beforeEach(() => setStyleTheme(material2));
afterEach(() => {
  document.body.innerHTML = "";
});

describe("a text field", () => {
  it("gets the focus from a click next to its text, but not from a button in it", async () => {
    const field = await mount<CuttleTextField>(
      `<cuttle-text-field label="Weight"><span slot="end">kg</span></cuttle-text-field>`,
    );
    await userEvent.click(inside(field, '[part="control"]'), { position: { x: 4, y: 10 } });
    expect(field.shadowRoot?.activeElement?.id).toBe("input");
    (document.activeElement as HTMLElement).blur();
    await userEvent.click(field.querySelector("span") as HTMLElement);
    expect(field.shadowRoot?.activeElement?.id).toBe("input");

    const other = await mount<CuttleTextField>(
      `<cuttle-text-field label="Name"><cuttle-button slot="end">Clear</cuttle-button></cuttle-text-field>`,
    );
    await userEvent.click(other.querySelector("cuttle-button") as HTMLElement);
    expect(other.shadowRoot?.activeElement ?? null).toBe(null);
  });

  it("has a value that follows typing, and tells the page", async () => {
    const field = await mount<CuttleTextField>(
      '<cuttle-text-field label="Name" value="A"></cuttle-text-field>',
    );
    const heard = vi.fn();
    for (const type of ["input", "change"])
      field.addEventListener(type, () => heard(type, field.value));
    const input = inside<HTMLInputElement>(field, "input");
    await userEvent.click(input);
    await userEvent.keyboard("{End}b");
    expect(field.value).toBe("Ab");
    await userEvent.tab();
    expect(heard.mock.calls).toEqual([
      ["input", "Ab"],
      ["change", "Ab"],
    ]);
  });

  it("sends its value at once, also when a script has just changed it", async () => {
    const field = await mount<CuttleTextField>(
      '<form><cuttle-text-field name="a" value="1"></cuttle-text-field></form>',
      "cuttle-text-field",
    );
    expect(entries(form())).toEqual([["a", "1"]]);
    field.value = "2";
    expect(entries(form())).toEqual([["a", "2"]]);
    form().reset();
    expect(field.value).toBe("1");
    field.disabled = true;
    await rendered(field);
    expect(entries(form())).toEqual([]);
  });

  it("knows what is wrong, as the browser does", async () => {
    const field = await mount<CuttleTextField>(
      '<cuttle-text-field type="email" required></cuttle-text-field>',
    );
    expect(field.validity.valueMissing).toBe(true);
    field.value = "no";
    expect(field.validity.typeMismatch).toBe(true);
    expect(field.validationMessage).not.toBe("");
    field.value = "a@example.com";
    expect(field.checkValidity()).toBe(true);
    field.setCustomValidity("Taken");
    expect(field.validity.customError).toBe(true);
  });

  it("shows a problem only after the reader tried, and focuses the first one", async () => {
    await mount(`<form>
      <cuttle-text-field label="A" help="Help" required></cuttle-text-field>
      <cuttle-text-field label="B" required></cuttle-text-field>
      <cuttle-button type="submit">Go</cuttle-button></form>`);
    const [first, second] = document.querySelectorAll("cuttle-text-field");
    if (!first || !second) throw new Error("Missing");
    expect(help(first)).toBe("Help");
    const submitted = vi.fn((event: Event) => event.preventDefault());
    form().addEventListener("submit", submitted);
    form().requestSubmit();
    await rendered(first);
    await rendered(second);
    expect(submitted).not.toHaveBeenCalled();
    expect(help(first)).not.toBe("Help");
    expect(help(second)).not.toBe("");
    expect(document.activeElement).toBe(first);
    expect(inside(first, "input").getAttribute("aria-invalid")).toBe("true");
    first.value = "x";
    await rendered(first);
    expect(help(first)).toBe("Help");
  });

  it("submits the form with Enter, through its submit button", async () => {
    const field = await mount<CuttleTextField>(
      `<form><cuttle-text-field name="a"></cuttle-text-field>
      <cuttle-button type="submit" name="b" value="1">Go</cuttle-button></form>`,
      "cuttle-text-field",
    );
    const sent: unknown[] = [];
    form().addEventListener("submit", (event) => {
      event.preventDefault();
      sent.push(entries(form()));
    });
    await userEvent.click(inside(field, "input"));
    await userEvent.keyboard("x{Enter}");
    await vi.waitFor(() =>
      expect(sent).toEqual([
        [
          ["a", "x"],
          ["b", "1"],
        ],
      ]),
    );
  });

  it("has an accessible name and help", async () => {
    const field = await mount('<cuttle-text-field label="City" help="Where"></cuttle-text-field>');
    const input = inside<HTMLInputElement>(field, "input");
    expect(input.labels?.[0]?.textContent).toContain("City");
    expect(input.getAttribute("aria-describedby")).toBe("help");
    const other = await mount('<cuttle-text-field aria-label="Search"></cuttle-text-field>');
    expect(inside(other, "input").getAttribute("aria-label")).toBe("Search");
  });

  it("moves its label away from a value that is set or reset, and from an icon", async () => {
    const field = await mount<CuttleTextField>(
      '<form><cuttle-text-field label="Name"></cuttle-text-field></form>',
      "cuttle-text-field",
    );
    const inBox = (): boolean =>
      inside(field, '[part="label"]').getBoundingClientRect().top >
      inside(field, '[part="control"]').getBoundingClientRect().top + 5;
    const follows = (expected: boolean): Promise<void> =>
      vi.waitFor(() => expect(inBox()).toBe(expected));
    await follows(true);
    field.value = "Ada";
    await follows(false);
    form().reset();
    await follows(true);
    field.insertAdjacentHTML("beforeend", '<svg slot="start"></svg>');
    await follows(false);
  });

  it("floats its label in Material 2, and has it above in shadcn/ui", async () => {
    const field = await mount<CuttleTextField>(
      '<cuttle-text-field label="City"></cuttle-text-field>',
    );
    const top = (part: string): number =>
      inside(field, `[part="${part}"]`).getBoundingClientRect().top;
    const label = inside(field, '[part="label"]');
    const settled = (): Promise<unknown> =>
      Promise.all(label.getAnimations().map(({ finished }) => finished.catch(() => {})));
    expect(top("label")).toBeGreaterThan(top("control"));
    expect(inside(field, '[part="control"]').getBoundingClientRect().height).toBe(56);
    field.value = "Oslo";
    await rendered(field);
    await settled();
    expect(top("label")).toBeLessThan(top("control"));
    setStyleTheme(shadcn);
    await settled();
    expect(inside(field, '[part="control"]').getBoundingClientRect().height).toBe(36);
    expect(label.getBoundingClientRect().bottom).toBeLessThan(top("control"));
  });
});

describe("a textarea", () => {
  it("holds several lines, and does not submit with Enter", async () => {
    const area = await mount<CuttleTextarea>(
      '<form><cuttle-textarea name="a" required></cuttle-textarea></form>',
      "cuttle-textarea",
    );
    const submitted = vi.fn((event: Event) => event.preventDefault());
    form().addEventListener("submit", submitted);
    expect(area.validity.valueMissing).toBe(true);
    await userEvent.click(inside(area, "textarea"));
    await userEvent.keyboard("a{Enter}b");
    expect(area.value).toBe("a\nb");
    expect(area.checkValidity()).toBe(true);
    expect(submitted).not.toHaveBeenCalled();
  });
});

describe.each(["cuttle-checkbox", "cuttle-switch"] as const)("%s", (tag) => {
  it("is on or off, and sends its value only when it is on", async () => {
    const toggle = await mount<CuttleCheckbox | CuttleSwitch>(
      `<form><${tag} name="a" value="yes" required>Agree</${tag}></form>`,
      tag,
    );
    const changed = vi.fn();
    toggle.addEventListener("change", () => changed(toggle.checked));
    expect(entries(form())).toEqual([]);
    expect(toggle.validity.valueMissing).toBe(true);
    await userEvent.click(inside(toggle, '[part="label"]'));
    expect(entries(form())).toEqual([["a", "yes"]]);
    expect(toggle.checkValidity()).toBe(true);
    toggle.focus();
    await userEvent.keyboard(" ");
    expect(changed.mock.calls).toEqual([[true], [false]]);
    toggle.checked = true;
    form().reset();
    expect(toggle.checked).toBe(false);
  });

  it("does nothing when it is disabled", async () => {
    const toggle = await mount<CuttleCheckbox | CuttleSwitch>(`<${tag} disabled>Agree</${tag}>`);
    toggle.click();
    expect(toggle.checked).toBe(false);
  });
});

it("ends the indeterminate state of a checkbox with a click", async () => {
  const box = await mount<CuttleCheckbox>("<cuttle-checkbox indeterminate>All</cuttle-checkbox>");
  expect(inside<HTMLInputElement>(box, "input").indeterminate).toBe(true);
  box.click();
  await rendered(box);
  expect([box.indeterminate, box.checked]).toEqual([false, true]);
  expect(inside<HTMLInputElement>(box, "input").indeterminate).toBe(false);
});

describe("a radio group", () => {
  const GROUP = `<form><cuttle-radio-group name="size" label="Size" required>
    <cuttle-radio value="s">Small</cuttle-radio>
    <cuttle-radio value="m" disabled>Medium</cuttle-radio>
    <cuttle-radio value="l">Large</cuttle-radio>
  </cuttle-radio-group></form>`;

  it("has one choice, by mouse or with the arrow keys", async () => {
    const group = await mount<CuttleRadioGroup>(GROUP, "cuttle-radio-group");
    const changed = vi.fn();
    group.addEventListener("change", () => changed(group.value));
    const radios = [...group.querySelectorAll("cuttle-radio")];
    expect(group.validity.valueMissing).toBe(true);
    expect(radios.map((radio) => radio.tabIndex)).toEqual([0, -1, -1]);
    await userEvent.click(radios[0] as Element);
    await userEvent.keyboard("{ArrowDown}");
    expect(group.value).toBe("l");
    expect(document.activeElement).toBe(radios[2]);
    await userEvent.keyboard("{ArrowDown}");
    expect(changed.mock.calls).toEqual([["s"], ["l"], ["s"]]);
    expect(entries(form())).toEqual([["size", "s"]]);
    form().reset();
    expect(group.value).toBe("");
  });

  it("does not choose a disabled one", async () => {
    const group = await mount<CuttleRadioGroup>(GROUP, "cuttle-radio-group");
    group.querySelectorAll("cuttle-radio")[1]?.click();
    expect(group.value).toBe("");
  });
});
