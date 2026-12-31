import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";

import type { CuttleDatePicker } from "../src/date-picker.js";
import "../src/date-picker.js";
import "../src/date-range-picker.js";
import type { CuttleDialog } from "../src/dialog.js";
import "../src/dialog.js";
import "../src/drawer.js";
import type { CuttleFileField, FileRejectDetail } from "../src/file-field.js";
import "../src/file-field.js";
import "../src/combobox.js";
import "../src/select.js";
import { setStyleTheme } from "../src/theme.js";
import { material2 } from "../src/themes/material-2.js";
import "../src/time-picker.js";
import "../src/color-picker.js";
import "../src/date-time-picker.js";
import { inside, mount, rendered } from "./helpers.js";

beforeEach(() => setStyleTheme(material2));
afterEach(() => {
  document.body.innerHTML = "";
});

/** The names of the events of an element, in order. */
const eventsOf = (element: Element): string[] => {
  const events: string[] = [];
  for (const type of ["cuttle-open", "cuttle-close", "cuttle-closed", "change"])
    element.addEventListener(type, () => events.push(type));
  return events;
};

const png = (name: string): File => new File(["x"], name, { type: "image/png" });

it.each([
  ["select", "#input", "<cuttle-option>One</cuttle-option>"],
  ["combobox", "#input", "<cuttle-option>One</cuttle-option>"],
  ["date-picker", '[part="toggle"]', ""],
  ["date-range-picker", '[part="toggle"]', ""],
  ["time-picker", '[part="toggle"]', ""],
  ["date-time-picker", '[part="toggle"]', ""],
  ["color-picker", '[part="toggle"]', ""],
])("a %s says when it opens and closes, and only there", async (name, button, content) => {
  const field = await mount(
    `<div><cuttle-${name} label="Field">${content}</cuttle-${name}></div>`,
    `cuttle-${name}`,
  );
  const events = eventsOf(field);
  const around = eventsOf(field.parentElement as Element);
  inside(field, button).click();
  await rendered(field);
  expect(events).toEqual(["cuttle-open"]);
  await userEvent.keyboard("{Escape}");
  expect(events).toEqual(["cuttle-open", "cuttle-close"]);
  expect(around).toEqual([]);
});

it("a select says that it closes before it says what was chosen", async () => {
  const select = await mount(
    '<cuttle-select label="Field"><cuttle-option>One</cuttle-option></cuttle-select>',
  );
  const events = eventsOf(select);
  inside(select, "#input").click();
  await rendered(select);
  select.querySelector("cuttle-option")?.click();
  expect(events).toEqual(["cuttle-open", "cuttle-close", "change"]);
});

it("a disabled date picker does not say that it opens", async () => {
  const picker = await mount<CuttleDatePicker>(
    '<cuttle-date-picker label="Day" disabled></cuttle-date-picker>',
  );
  const events = eventsOf(picker);
  inside(picker, '[part="toggle"]').click();
  await rendered(picker);
  expect(events).toEqual([]);
});

it.each(["dialog", "drawer"])("a %s says when it opens, and when it is gone", async (name) => {
  const dialog = await mount<CuttleDialog>(`<cuttle-${name} label="Name">Text</cuttle-${name}>`);
  const events = eventsOf(dialog);
  dialog.open = true;
  await rendered(dialog);
  expect(events).toEqual(["cuttle-open"]);
  dialog.open = false;
  await vi.waitFor(() => expect(events).toEqual(["cuttle-open", "cuttle-closed"]));
});

it("a file field says which dropped files it did not take", async () => {
  const field = await mount<CuttleFileField>(
    '<cuttle-file-field label="Picture" accept="image/*"></cuttle-file-field>',
  );
  const rejected = vi.fn();
  field.addEventListener("cuttle-reject", (event) => {
    const { files } = (event as CustomEvent<FileRejectDetail>).detail;
    rejected(files.map(({ name }) => name));
  });
  const drop = (...files: readonly File[]): void => {
    const dataTransfer = new DataTransfer();
    for (const file of files) dataTransfer.items.add(file);
    inside(field, "#input").dispatchEvent(new DragEvent("drop", { dataTransfer }));
  };
  drop(png("a.png"));
  expect(rejected).not.toHaveBeenCalled();
  // One of the wrong type, and one too many.
  drop(new File(["x"], "b.txt", { type: "text/plain" }), png("c.png"), png("d.png"));
  expect(rejected.mock.calls).toEqual([[["b.txt", "d.png"]]]);
  expect(field.files.map(({ name }) => name)).toEqual(["c.png"]);
});
