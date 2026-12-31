import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";

import type { CuttleCalendar } from "../src/calendar.js";
import type { CuttleDatePicker } from "../src/date-picker.js";
import "../src/date-picker.js";
import type { CuttleFileField } from "../src/file-field.js";
import "../src/file-field.js";
import { isAccepted } from "../src/internal/file-field/file-field.js";
import type { CuttleSlider } from "../src/slider.js";
import "../src/slider.js";
import { setStyleTheme } from "../src/theme.js";
import { material2 } from "../src/themes/material-2.js";
import type { CuttleTimePicker } from "../src/time-picker.js";
import "../src/time-picker.js";
import { entries, inside, mount, rendered } from "./helpers.js";

beforeEach(() => setStyleTheme(material2));
afterEach(() => {
  document.body.innerHTML = "";
});

/** The names of the events of an element, in order. */
const eventsOf = (element: Element): string[] => {
  const events: string[] = [];
  for (const type of ["input", "change"]) element.addEventListener(type, () => events.push(type));
  return events;
};

const drag = (control: HTMLElement, type: string, part: number): void => {
  const { left, top, width } = control.getBoundingClientRect();
  control.dispatchEvent(
    new PointerEvent(type, {
      pointerId: 1,
      button: 0,
      clientX: left + part * width,
      clientY: top + 5,
      bubbles: true,
    }),
  );
};
const mountSlider = async (attributes: string): Promise<CuttleSlider> => {
  const slider = await mount<CuttleSlider>(
    `<form style="width: 300px"><cuttle-slider name="s" aria-label="S" ${attributes}></cuttle-slider></form>`,
    "cuttle-slider",
  );
  // There is no real pointer to follow here.
  inside(slider, '[part="control"]').setPointerCapture = () => undefined;
  return slider;
};
const sent = (slider: CuttleSlider): unknown[] =>
  entries(slider.closest("form") as HTMLFormElement).map(([, value]) => value);

describe("a slider", () => {
  it("has its lowest value at the start, and moves with the keyboard", async () => {
    const slider = await mountSlider('min="10" max="50" step="5"');
    expect(sent(slider)).toEqual(["10"]);
    const events = eventsOf(slider);
    slider.focus();
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    expect(slider.value).toBe(20);
    expect(sent(slider)).toEqual(["20"]);
    expect(events).toContain("input");
    expect(events.at(-1)).toBe("change");
    slider.closest("form")?.reset();
    await rendered(slider);
    expect(sent(slider)).toEqual(["10"]);
  });

  it("moves with the mouse, and says when it is let go", async () => {
    const slider = await mountSlider('value="0" step="10"');
    const events = eventsOf(slider);
    const control = inside(slider, '[part="control"]');
    drag(control, "pointerdown", 0.31);
    drag(control, "pointermove", 0.52);
    drag(control, "pointermove", 0.53);
    drag(control, "pointerup", 0.53);
    expect(slider.value).toBe(50);
    expect(events).toEqual(["input", "input", "change"]);
  });

  it("moves the nearest of two handles, which do not pass each other", async () => {
    const slider = await mountSlider('value="20" end="60"');
    const control = inside(slider, '[part="control"]');
    drag(control, "pointerdown", 0.7);
    drag(control, "pointermove", 0.1);
    drag(control, "pointerup", 0.1);
    await rendered(slider);
    expect(sent(slider)).toEqual(["20", "20"]);
    drag(control, "pointerdown", 0.9);
    drag(control, "pointerup", 0.9);
    expect(sent(slider)).toEqual(["20", "90"]);
  });

  it("does nothing when it is disabled", async () => {
    const slider = await mountSlider('value="20" disabled');
    drag(inside(slider, '[part="control"]'), "pointerdown", 0.7);
    expect(slider.value).toBe(20);
    expect(sent(slider)).toEqual([]);
  });

  it("starts at the other side in a language that does", async () => {
    const slider = await mountSlider('value="20" dir="rtl"');
    drag(inside(slider, '[part="control"]'), "pointerdown", 0.1);
    expect(slider.value).toBe(90);
  });
});

const fileOf = (name: string, type: string): File => new File(["x"], name, { type });
const drop = (field: Element, files: readonly File[]): void => {
  const dataTransfer = new DataTransfer();
  for (const one of files) dataTransfer.items.add(one);
  inside(field, "#input").dispatchEvent(
    new DragEvent("drop", { dataTransfer, bubbles: true, cancelable: true }),
  );
};

describe("a file field", () => {
  it("sends what is chosen, and is empty after a reset", async () => {
    const form = await mount<HTMLFormElement>(
      `<form><cuttle-file-field name="f" label="File" required></cuttle-file-field></form>`,
    );
    const field = form.querySelector("cuttle-file-field") as CuttleFileField;
    expect(field.validity.valueMissing).toBe(true);
    const events = eventsOf(field);
    await userEvent.upload(
      inside<HTMLInputElement>(field, 'input[type="file"]'),
      fileOf("a.txt", "text/plain"),
    );
    await rendered(field);
    expect(events).toEqual(["input", "change"]);
    expect(inside(field, '[part="names"]').textContent).toBe("a.txt");
    expect(entries(form).map(([, value]) => (value as File).name)).toEqual(["a.txt"]);
    expect(field.validity.valid).toBe(true);
    form.reset();
    expect(field.files).toEqual([]);
  });

  it("takes dropped files, but only those that it accepts", async () => {
    const field = await mount<CuttleFileField>(
      '<cuttle-file-field accept="image/*,.pdf" multiple></cuttle-file-field>',
    );
    const names = (): string[] => field.files.map(({ name }) => name);
    drop(field, [fileOf("a.png", "image/png"), fileOf("b.txt", "text/plain"), fileOf("C.PDF", "")]);
    expect(names()).toEqual(["a.png", "C.PDF"]);
    drop(field, [fileOf("b.txt", "text/plain")]);
    expect(names()).toEqual(["a.png", "C.PDF"]);
    expect(isAccepted(fileOf("a", "text/csv"), "text/csv")).toBe(true);
  });
});

const mountDatePicker = async (attributes: string): Promise<CuttleDatePicker> =>
  mount<CuttleDatePicker>(
    `<form><cuttle-date-picker name="d" label="Day" locale="en-GB" ${attributes}></cuttle-date-picker></form>`,
    "cuttle-date-picker",
  );
const inputOf = (picker: Element): HTMLInputElement => inside<HTMLInputElement>(picker, "#input");

describe("a date picker", () => {
  it("reads what is typed when it is complete", async () => {
    const picker = await mountDatePicker('value="2026-12-24"');
    const events = eventsOf(picker);
    expect(inputOf(picker).value).toBe("24/12/2026");
    await userEvent.fill(inputOf(picker), "31/12/26");
    expect(events).toEqual([]);
    await userEvent.tab();
    await rendered(picker);
    expect([picker.value, inputOf(picker).value]).toEqual(["2026-12-31", "31/12/2026"]);
    expect(events).toEqual(["input", "change"]);
  });

  it("keeps what it cannot read, and says how to write it", async () => {
    const picker = await mountDatePicker('value="2026-12-24"');
    await userEvent.fill(inputOf(picker), "31/02/2026");
    await userEvent.tab();
    await rendered(picker);
    await rendered(picker);
    expect([picker.value, inputOf(picker).value]).toEqual(["", "31/02/2026"]);
    expect(picker.validity.badInput).toBe(true);
    await vi.waitFor(() =>
      expect(inside(picker, '[part="help"]').textContent).toContain("DD/MM/YYYY"),
    );
    picker.closest("form")?.reset();
    await rendered(picker);
    await rendered(picker);
    expect([picker.value, inputOf(picker).value]).toEqual(["2026-12-24", "24/12/2026"]);
    picker.value = "";
    await rendered(picker);
    await rendered(picker);
    expect(inputOf(picker).value).toBe("");
  });

  it("knows its limits", async () => {
    const picker = await mountDatePicker('value="2026-12-24" min="2027-01-01" required');
    expect(picker.validity.rangeUnderflow).toBe(true);
    picker.value = "";
    await rendered(picker);
    expect(picker.validity.valueMissing).toBe(true);
    picker.value = "2027-01-01";
    await rendered(picker);
    expect(picker.validity.valid).toBe(true);
  });

  it("opens a calendar, and takes the day that is chosen with the keyboard", async () => {
    const picker = await mountDatePicker('value="2026-12-24"');
    const events = eventsOf(picker);
    const toggle = inside(picker, '[part="toggle"]');
    await userEvent.click(toggle);
    const day = (): string | null | undefined =>
      picker.shadowRoot
        ?.querySelector("cuttle-calendar")
        ?.shadowRoot?.activeElement?.ariaLabel?.replace(",", ""); // Not every browser writes the comma.
    await vi.waitFor(() => expect(day()).toBe("Thursday 24 December 2026"));
    await userEvent.keyboard("{ArrowDown}");
    await vi.waitFor(() => expect(day()).toBe("Thursday 31 December 2026"));
    await userEvent.keyboard("{ArrowRight}");
    await vi.waitFor(() => expect(day()).toBe("Friday 1 January 2027"));
    await userEvent.keyboard("{Enter}");
    await rendered(picker);
    expect(picker.value).toBe("2027-01-01");
    expect(events).toEqual(["input", "change"]);
    expect(picker.shadowRoot?.activeElement).toBe(toggle);
    await vi.waitFor(() =>
      expect(inside(picker, '[part="popup"]').matches(":popover-open")).toBe(false),
    );
  });

  it("closes on Escape, and when the focus leaves", async () => {
    const picker = await mountDatePicker("");
    const isOpen = (): string | null => inside(picker, '[part="toggle"]').ariaExpanded;
    await userEvent.click(inside(picker, '[part="toggle"]'));
    await vi.waitFor(() => expect(isOpen()).toBe("true"));
    await userEvent.keyboard("{Escape}");
    await vi.waitFor(() => expect(isOpen()).toBe("false"));
    await userEvent.click(inside(picker, '[part="toggle"]'));
    await vi.waitFor(() => expect(isOpen()).toBe("true"));
    await userEvent.click(inside(picker, '[part="toggle"]'));
    await vi.waitFor(() => expect(isOpen()).toBe("false"));
  });

  it("sends the form on Enter", async () => {
    const picker = await mountDatePicker("");
    const submitted = vi.fn((event: Event) => event.preventDefault());
    picker.closest("form")?.addEventListener("submit", submitted);
    await userEvent.fill(inputOf(picker), "1/2/2027");
    await userEvent.keyboard("{Enter}");
    await vi.waitFor(() => expect(submitted).toHaveBeenCalledOnce());
    expect(picker.value).toBe("2027-02-01");
  });
});

describe("a calendar", () => {
  it("does not go past its limits, and changes the year", async () => {
    const calendar = await mount<CuttleCalendar>(
      '<cuttle-calendar locale="en-GB" value="2026-12-24" min="2026-12-10" max="2028-01-15"></cuttle-calendar>',
    );
    const title = (): string => inside(calendar, '[part="title"]').textContent.trim();
    expect(inside<HTMLButtonElement>(calendar, '[part~="previous"]').disabled).toBe(true);
    const days = [...(calendar.shadowRoot?.querySelectorAll('[part~="day"]') ?? [])];
    expect(days.filter((day) => (day as HTMLButtonElement).disabled)).toHaveLength(9);
    inside(calendar, '[part="title"]').click();
    await rendered(calendar);
    const years = [...(calendar.shadowRoot?.querySelectorAll<HTMLElement>('[part~="year"]') ?? [])];
    expect(years.map((year) => year.textContent.trim())).toEqual(["2026", "2027", "2028"]);
    years[2]?.click();
    await rendered(calendar);
    // December 2028 is too late, so it goes to the last day.
    expect(title()).toBe("January 2028");
    expect(calendar.value).toBe("2026-12-24");
  });
});

const cellsOf = (picker: Element, column: number): HTMLElement[] => {
  const columns = picker.shadowRoot?.querySelectorAll('[part="column"]') ?? [];
  return [...(columns[column]?.querySelectorAll<HTMLElement>('[part~="cell"]') ?? [])];
};
const usable = (picker: Element, column: number): string[] =>
  cellsOf(picker, column)
    .filter((cell) => cell.ariaDisabled !== "true")
    .map((cell) => cell.textContent.trim());
const openTimes = async (picker: Element): Promise<void> => {
  await userEvent.click(inside(picker, '[part="toggle"]'));
  await vi.waitFor(() => expect(cellsOf(picker, 0).length).toBeGreaterThan(0));
};
const mountTimePicker = async (attributes: string): Promise<CuttleTimePicker> =>
  mount<CuttleTimePicker>(
    `<cuttle-time-picker label="Time" time-view="columns" ${attributes}></cuttle-time-picker>`,
  );

/** The other designs are in `time-views.browser.ts`. */
describe("a time picker with lists", () => {
  it("chooses hours and minutes, and stays open meanwhile", async () => {
    const picker = await mountTimePicker('locale="en-GB" value="14:30"');
    await openTimes(picker);
    cellsOf(picker, 0)[9]?.click();
    await rendered(picker);
    cellsOf(picker, 1)[3]?.click();
    await rendered(picker);
    expect(picker.value).toBe("09:15");
    expect(inside<HTMLInputElement>(picker, "#input").value).toBe("09:15");
    await userEvent.keyboard("{ArrowDown}{Enter}");
    await rendered(picker);
    expect(picker.value).toBe("09:20");
    expect(inside(picker, '[part="toggle"]').ariaExpanded).toBe("false");
  });

  it("has one stop for Tab in each list", async () => {
    const picker = await mountTimePicker('locale="en-GB" value="14:30"');
    const focused = (): string | undefined =>
      picker.shadowRoot?.activeElement?.textContent.trim() ?? undefined;
    await openTimes(picker);
    await vi.waitFor(() => expect(focused()).toBe("14"));
    await userEvent.tab();
    expect(focused()).toBe("30");
    await userEvent.tab({ shift: true });
    expect(focused()).toBe("14");
  });

  it("offers what its limits allow, in both halves of the day", async () => {
    const picker = await mountTimePicker('locale="en-US" min="09:30" max="17:00" minute-step="15"');
    await openTimes(picker);
    expect(usable(picker, 0)).toEqual(["9", "10", "11"]);
    expect(usable(picker, 1)).toEqual(["30", "45"]);
    expect(usable(picker, 2)).toEqual(["AM", "PM"]);
    cellsOf(picker, 2)[1]?.click();
    await rendered(picker);
    expect(picker.value).toBe("17:00");
    expect(usable(picker, 0)).toEqual(["12", "1", "2", "3", "4", "5"]);
    expect(usable(picker, 1)).toEqual(["00"]);
  });

  it("can have limits that go past midnight", async () => {
    const picker = await mountTimePicker('locale="en-GB" min="22:00" max="02:00"');
    await openTimes(picker);
    expect(usable(picker, 0)).toEqual(["00", "01", "02", "22", "23"]);
  });
});
