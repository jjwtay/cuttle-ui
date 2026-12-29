/** The date range picker: typing, choosing, limits, shortcuts and forms. */
import { page, userEvent } from "vitest/browser";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { CuttleDateRangePicker } from "../src/date-range-picker.js";
import "../src/date-range-picker.js";
import { addDays, today } from "../src/internal/calendar/dates.js";
import { setStyleTheme } from "../src/theme.js";
import { shadcn } from "../src/themes/shadcn.js";
import { entries, inside, mount, rendered } from "./helpers.js";
import { THEMES } from "./themes.js";

const PERIOD = 'value="2026-12-24" end="2026-12-28"';
const mountPicker = (attributes = "", inner = ""): Promise<CuttleDateRangePicker> =>
  mount(
    `<form><cuttle-date-range-picker name="p" label="Holiday" locale="en-GB" ${attributes}>${inner}</cuttle-date-range-picker></form><button>After</button>`,
    "cuttle-date-range-picker",
  );
const texts = (picker: Element): string[] =>
  ["#input", "#input-end"].map((id) => inside<HTMLInputElement>(picker, id).value);
const days = (picker: CuttleDateRangePicker): string[] => [picker.value, picker.end];
const calendarOf = (picker: Element): HTMLElement => inside(picker, "cuttle-range-calendar");
const all = (picker: Element, selector: string): HTMLElement[] => [
  ...(calendarOf(picker).shadowRoot?.querySelectorAll<HTMLElement>(selector) ?? []),
];
const dayOf = (picker: Element, name: string): HTMLElement => {
  // Not every browser writes the comma.
  const found = all(picker, '[part~="day"]').find((day) =>
    day.ariaLabel?.replace(",", "").endsWith(name),
  );
  if (!found) throw new Error(`${name} is not shown`);
  return found;
};
const settled = async (picker: Element): Promise<void> => {
  await rendered(picker);
  await rendered(calendarOf(picker));
};
const open = async (picker: Element): Promise<void> => {
  await userEvent.click(inside(picker, '[part="toggle"]'));
  await vi.waitFor(() => expect(all(picker, '[part~="day"]').length).toBeGreaterThan(20));
  await settled(picker);
};
const isOpen = (picker: Element): boolean =>
  inside(picker, '[part="toggle"]').ariaExpanded === "true";
const between = (picker: Element): string[] =>
  all(picker, '[part~="day-between"]').map((day) => day.textContent.trim());
const heard = (picker: Element): string[] => {
  const events: string[] = [];
  for (const type of ["input", "change"]) picker.addEventListener(type, () => events.push(type));
  return events;
};
const helpOf = (picker: Element): string => inside(picker, '[part="help"]').textContent.trim();
const form = (): HTMLFormElement => document.querySelector("form") as HTMLFormElement;

beforeEach(async () => {
  setStyleTheme(shadcn);
  await page.viewport(1000, 700);
});
afterEach(() => {
  document.body.innerHTML = "";
});

describe("typing a period", () => {
  it("tells the page when both days are there", async () => {
    const picker = await mountPicker();
    const events = heard(picker);
    await userEvent.fill(page.getByRole("textbox", { name: "Holiday, From" }), "24/12/26");
    await userEvent.tab();
    await rendered(picker);
    expect(texts(picker)).toEqual(["24/12/2026", ""]);
    expect(events).toEqual([]);
    expect(helpOf(picker)).toBe("");
    expect(picker.validity.valueMissing).toBe(true);
    expect(entries(form())).toEqual([]);
    await userEvent.fill(page.getByRole("textbox", { name: "Holiday, To" }), "3/1/2027");
    await userEvent.tab();
    expect(days(picker)).toEqual(["2026-12-24", "2027-01-03"]);
    expect(events).toEqual(["input", "change"]);
    expect(picker.validity.valid).toBe(true);
    expect(entries(form())).toEqual([
      ["p", "2026-12-24"],
      ["p", "2027-01-03"],
    ]);
  });

  it("says what is wrong", async () => {
    const picker = await mountPicker(`${PERIOD} min-days="2" max-days="7" end-name="q"`);
    expect(entries(form())).toEqual([
      ["p", "2026-12-24"],
      ["q", "2026-12-28"],
    ]);
    const type = async (text: string): Promise<string> => {
      await userEvent.fill(inside(picker, "#input-end"), text);
      await userEvent.tab();
      await rendered(picker);
      await rendered(picker);
      return helpOf(picker);
    };
    expect(await type("20/12/2026")).toBe("The last day is before the first");
    expect(await type("24/12/2026")).toBe("Not this number of days. Allowed: 2–7");
    expect(await type("31/12/2026")).toContain("Allowed: 2–7");
    expect(await type("30/12/2026")).toBe("");
    expect(await type("31/02/2027")).toBe("Write a date like this: DD/MM/YYYY");
    expect(texts(picker)).toEqual(["24/12/2026", "31/02/2027"]);
    form().reset();
    await rendered(picker);
    expect(texts(picker)).toEqual(["24/12/2026", "28/12/2026"]);
    expect(helpOf(picker)).toBe("");
  });

  it("shows that a day is missing when the reader leaves, and may be empty", async () => {
    const picker = await mountPicker();
    expect(picker.validity.valid).toBe(true);
    await userEvent.fill(inside(picker, "#input"), "24/12/2026");
    await userEvent.click(page.getByRole("button", { name: "After" }));
    await vi.waitFor(() => expect(helpOf(picker)).not.toBe(""));
    picker.value = "";
    await rendered(picker);
    expect(texts(picker)).toEqual(["", ""]);
    expect(picker.validity.valid).toBe(true);
    picker.required = true;
    await rendered(picker);
    expect(picker.validity.valueMissing).toBe(true);
  });
});

describe("choosing a period", () => {
  it.each(THEMES)("takes two days in any order with the mouse in $name", async (theme) => {
    setStyleTheme(theme);
    const picker = await mountPicker(PERIOD);
    const events = heard(picker);
    await open(picker);
    expect(between(picker)).toEqual(["25", "26", "27"]);
    expect(all(picker, "table")).toHaveLength(2);
    await userEvent.click(dayOf(picker, "4 January 2027"));
    await settled(picker);
    expect(between(picker)).toEqual([]);
    expect(events).toEqual([]);
    await userEvent.hover(dayOf(picker, "30 December 2026"));
    await settled(picker);
    expect(between(picker)).toEqual(["31", "1", "2", "3"]);
    await userEvent.click(dayOf(picker, "30 December 2026"));
    expect(days(picker)).toEqual(["2026-12-30", "2027-01-04"]);
    expect(events).toEqual(["input", "change"]);
    await vi.waitFor(() => expect(isOpen(picker)).toBe(false));
    expect(picker.shadowRoot?.activeElement).toBe(inside(picker, '[part="toggle"]'));
  });

  it("works with the keyboard, and stays on the months until it leaves them", async () => {
    const picker = await mountPicker(PERIOD);
    await open(picker);
    const focused = (): string =>
      calendarOf(picker).shadowRoot?.activeElement?.ariaLabel?.replace(",", "") ?? "";
    const names = (): string[] =>
      all(picker, '[part="month-name"]').map((name) => name.textContent.trim());
    await vi.waitFor(() => expect(focused()).toBe("From: Thursday 24 December 2026"));
    await userEvent.keyboard("{Enter}");
    await settled(picker);
    expect(inside(calendarOf(picker), "[role=status]").textContent).toBe("Choose the last day");
    await userEvent.keyboard("{ArrowDown}");
    await vi.waitFor(() => expect(focused()).toBe("Thursday 31 December 2026"));
    expect(between(picker)).toHaveLength(6);
    await userEvent.keyboard("{ArrowDown}");
    await vi.waitFor(() => expect(focused()).toBe("Thursday 7 January 2027"));
    expect(names()).toEqual(["December", "January"]);
    await userEvent.keyboard("{PageDown}");
    await vi.waitFor(() => expect(focused()).toBe("Sunday 7 February 2027"));
    expect(names()).toEqual(["January", "February"]);
    await userEvent.keyboard("{Enter}");
    expect(days(picker)).toEqual(["2026-12-24", "2027-02-07"]);
  });

  it("puts back the last period when it closes after one day", async () => {
    const picker = await mountPicker(PERIOD);
    await open(picker);
    await userEvent.click(dayOf(picker, "10 December 2026"));
    await userEvent.keyboard("{Escape}");
    await vi.waitFor(() => expect(isOpen(picker)).toBe(false));
    expect(days(picker)).toEqual(["2026-12-24", "2026-12-28"]);
    await open(picker);
    expect(between(picker)).toEqual(["25", "26", "27"]);
  });

  it("begins again at a day that is too far away", async () => {
    const picker = await mountPicker(`${PERIOD} max-days="3"`);
    await open(picker);
    await userEvent.click(dayOf(picker, "1 December 2026"));
    await userEvent.click(dayOf(picker, "10 December 2026"));
    expect(isOpen(picker)).toBe(true);
    await userEvent.click(dayOf(picker, "12 December 2026"));
    expect(days(picker)).toEqual(["2026-12-10", "2026-12-12"]);
  });

  it("turns two months at a time to other ones, within its limits, and to another year", async () => {
    const picker = await mountPicker(`${PERIOD} min="2026-11-05" max="2028-03-10"`);
    await open(picker);
    const names = (): string[] =>
      all(picker, '[part="month-name"]').map((name) => name.textContent.trim());
    const button = (part: string): HTMLButtonElement =>
      inside<HTMLButtonElement>(calendarOf(picker), `[part~="${part}"]`);
    expect(button("title").textContent.trim()).toBe("2026 – 2027");
    button("previous").click();
    await settled(picker);
    expect(names()).toEqual(["November", "December"]);
    expect(button("previous").disabled).toBe(true);
    button("title").click();
    await settled(picker);
    all(picker, '[part~="year"]').at(-1)?.click();
    await settled(picker);
    expect(names()).toContain("March");
    expect(button("next").disabled).toBe(true);
  });

  it("follows the window while it is open", async () => {
    const picker = await mountPicker(PERIOD);
    await open(picker);
    expect(all(picker, "table")).toHaveLength(2);
    await page.viewport(400, 640);
    await vi.waitFor(() => expect(all(picker, "table")).toHaveLength(1));
    await page.viewport(1000, 700);
    await vi.waitFor(() => expect(all(picker, "table")).toHaveLength(2));
  });

  it("shows one month on a phone, and fits there", async () => {
    await page.viewport(320, 640);
    for (const theme of THEMES) {
      setStyleTheme(theme);
      const picker = await mountPicker(
        PERIOD,
        `<cuttle-date-shortcut value="-6" end="0">Last 7 days</cuttle-date-shortcut>
        <cuttle-date-shortcut value="-29" end="0">Last 30 days</cuttle-date-shortcut>`,
      );
      await open(picker);
      expect(all(picker, "table")).toHaveLength(1);
      const popup = inside(picker, '[part="popup"]');
      // A browser can need a moment for the new size of the window.
      await vi.waitFor(() => {
        const { left, right } = popup.getBoundingClientRect();
        expect(left, theme.name).toBeGreaterThanOrEqual(0);
        expect(right, theme.name).toBeLessThanOrEqual(320);
        expect(popup.scrollWidth, theme.name).toBeLessThanOrEqual(popup.clientWidth);
      });
    }
  });
});

describe("shortcuts", () => {
  const SHORTCUTS = `<cuttle-date-shortcut value="-6" end="0">Last 7 days</cuttle-date-shortcut>
    <cuttle-date-shortcut value="2026-12-24" end="2026-12-28">Christmas</cuttle-date-shortcut>
    <cuttle-date-shortcut value="1" end="2">Too late</cuttle-date-shortcut>`;

  it("choose a period, and show which one is chosen", async () => {
    const picker = await mountPicker(`${PERIOD} max="${today()}"`, SHORTCUTS);
    picker.max = today() > "2026-12-28" ? today() : "2026-12-28";
    const events = heard(picker);
    await open(picker);
    await expect
      .element(page.getByRole("button", { name: "Christmas" }))
      .toHaveAttribute("aria-pressed", "true");
    // Going from the calendar to a shortcut does not leave the popup.
    page.getByRole("button", { name: "Last 7 days" }).element().focus();
    await rendered(picker);
    expect(isOpen(picker)).toBe(true);
    await userEvent.click(page.getByRole("button", { name: "Last 7 days" }));
    expect(days(picker)).toEqual([addDays(today(), -6), today()]);
    expect(events).toEqual(["input", "change"]);
    await vi.waitFor(() => expect(isOpen(picker)).toBe(false));
  });

  it("cannot be used outside the limits", async () => {
    const picker = await mountPicker(`max="${today()}"`, SHORTCUTS);
    await open(picker);
    await expect.element(page.getByRole("button", { name: "Too late" })).toBeDisabled();
    await expect.element(page.getByRole("button", { name: "Last 7 days" })).toBeEnabled();
  });
});
