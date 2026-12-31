/** The field for a day and a time together. */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

import type { CuttleCalendar } from "../src/calendar.js";
import type { CuttleDateTimePicker } from "../src/date-time-picker.js";
import "../src/date-time-picker.js";
import { setStyleTheme } from "../src/theme.js";
import { bootstrap } from "../src/themes/bootstrap.js";
import { fluent } from "../src/themes/fluent.js";
import { ios } from "../src/themes/ios.js";
import { material2 } from "../src/themes/material-2.js";
import { material3 } from "../src/themes/material-3.js";
import { shadcn } from "../src/themes/shadcn.js";
import { entries, inside, mount, rendered } from "./helpers.js";

beforeEach(async () => {
  setStyleTheme(fluent);
  await page.viewport(1000, 800);
});
afterEach(async () => {
  document.body.innerHTML = "";
  vi.useRealTimers();
});

const mountPicker = async (attributes = ""): Promise<CuttleDateTimePicker> => {
  const picker = await mount<CuttleDateTimePicker>(
    `<form><cuttle-date-time-picker name="at" label="Starts" locale="en-GB" ${attributes}></cuttle-date-time-picker></form>`,
    "cuttle-date-time-picker",
  );
  picker.closest("form")?.addEventListener("submit", (event) => event.preventDefault());
  return picker;
};
const eventsOf = (element: Element): string[] => {
  const events: string[] = [];
  for (const type of ["input", "change", "cuttle-open", "cuttle-close"])
    element.addEventListener(type, () => events.push(type));
  return events;
};
const inputOf = (picker: Element): HTMLInputElement => inside<HTMLInputElement>(picker, "#input");
const calendarOf = (picker: Element): CuttleCalendar =>
  inside<CuttleCalendar>(picker, "cuttle-calendar");
const daysOf = (picker: Element): HTMLButtonElement[] => [
  ...(calendarOf(picker).shadowRoot?.querySelectorAll<HTMLButtonElement>('[part~="day"]') ?? []),
];
const cellsOf = (picker: Element, column: number): HTMLElement[] => {
  const columns = picker.shadowRoot?.querySelectorAll('[part="column"]') ?? [];
  return [...(columns[column]?.querySelectorAll<HTMLElement>('[part~="cell"]') ?? [])];
};
const usable = (picker: Element, column: number): string[] =>
  cellsOf(picker, column)
    .filter((cell) => cell.ariaDisabled !== "true")
    .map((cell) => cell.textContent.trim());
const chosen = (picker: Element): (string | undefined)[] =>
  [0, 1, 2]
    .map((column) => cellsOf(picker, column).find((cell) => cell.ariaSelected === "true"))
    .map((cell) => cell?.textContent.trim());
const isOpen = (picker: Element): boolean =>
  inside(picker, '[part="toggle"]').ariaExpanded === "true";
const openPicker = async (picker: Element): Promise<void> => {
  await userEvent.click(inside(picker, '[part="toggle"]'));
  await vi.waitFor(() => expect(daysOf(picker).length).toBeGreaterThan(0));
};
/** Waits until the popup has its size. A busy WebKit can draw nothing for more than a second. */
const standsStill = async (picker: Element): Promise<void> => {
  const popup = inside(picker, '[part="popup"]');
  await vi.waitFor(() => expect(popup.getAnimations()).toEqual([]), { timeout: 8000 });
};
const press = async (
  picker: CuttleDateTimePicker,
  target: HTMLElement | undefined,
): Promise<void> => {
  target?.click();
  await rendered(picker);
  await rendered(calendarOf(picker));
};

describe("typing", () => {
  it("reads a day with a time, and gives it to the form", async () => {
    const picker = await mountPicker('value="2026-12-30T14:30"');
    const events = eventsOf(picker);
    expect(inputOf(picker).value).toBe("30/12/2026 14:30");
    await userEvent.fill(inputOf(picker), "31.12.26 9:05");
    expect(events).toEqual([]);
    await userEvent.tab();
    await rendered(picker);
    expect([picker.value, inputOf(picker).value]).toEqual(["2026-12-31T09:05", "31/12/2026 09:05"]);
    expect(events).toEqual(["input", "change"]);
    expect(entries(picker.closest("form") as HTMLFormElement)).toEqual([
      ["at", "2026-12-31T09:05"],
    ]);
  });
  it("keeps what it cannot read, and says how to write it", async () => {
    const picker = await mountPicker('value="2026-12-30T14:30"');
    await userEvent.fill(inputOf(picker), "31/12/2026");
    await userEvent.tab();
    await rendered(picker);
    await rendered(picker);
    expect([picker.value, inputOf(picker).value]).toEqual(["", "31/12/2026"]);
    expect(picker.validity.badInput).toBe(true);
    await vi.waitFor(() =>
      expect(inside(picker, '[part="help"]').textContent).toContain("DD/MM/YYYY HH:MM"),
    );
    picker.closest("form")?.reset();
    await rendered(picker);
    await rendered(picker);
    expect(picker.value).toBe("2026-12-30T14:30");
  });
  it("knows its limits, and whether it is required", async () => {
    const picker = await mountPicker(
      'value="2026-12-30T14:30" min="2026-12-30T15:00" max="2026-12-31T12:00" required',
    );
    expect(picker.validity.rangeUnderflow).toBe(true);
    picker.value = "2026-12-31T12:01";
    expect(picker.validity.rangeOverflow).toBe(true);
    picker.value = "2026-12-30T15:00";
    expect(picker.validity.valid).toBe(true);
    picker.value = "";
    await rendered(picker);
    expect(picker.validity.valueMissing).toBe(true);
  });
  it("sends the form on Enter", async () => {
    const picker = await mountPicker();
    const submitted = vi.fn((event: Event) => event.preventDefault());
    picker.closest("form")?.addEventListener("submit", submitted);
    await userEvent.fill(inputOf(picker), "1/2/2027 8");
    await userEvent.keyboard("{Enter}");
    await vi.waitFor(() => expect(submitted).toHaveBeenCalledOnce());
    expect(picker.value).toBe("2027-02-01T08:00");
  });
});

describe("seconds", () => {
  it("are in the text, the lists and the value", async () => {
    const picker = await mountPicker('value="2026-12-30T14:30" seconds second-step="15"');
    expect(inputOf(picker).value).toBe("30/12/2026 14:30:00");
    await openPicker(picker);
    expect(usable(picker, 2)).toEqual(["00", "15", "30", "45"]);
    await press(picker, cellsOf(picker, 2)[1]);
    expect(picker.value).toBe("2026-12-30T14:30:15");
    picker.seconds = false;
    await rendered(picker);
    await rendered(picker);
    expect(inputOf(picker).value).toBe("30/12/2026 14:30");
  });
  it("of a value stay when nobody changes it, also where they are not shown", async () => {
    const picker = await mountPicker('value="2026-12-30T14:30:15"');
    const events = eventsOf(picker);
    expect(inputOf(picker).value).toBe("30/12/2026 14:30");
    inputOf(picker).focus();
    await userEvent.keyboard("{Enter}");
    await rendered(picker);
    expect([picker.value, events]).toEqual(["2026-12-30T14:30:15", []]);
  });
});

describe("the popup", () => {
  it("stays open while a day and a time are chosen, and each counts at once", async () => {
    const picker = await mountPicker('value="2026-12-30T14:30"');
    const events = eventsOf(picker);
    await openPicker(picker);
    expect(chosen(picker)).toEqual(["14", "30", undefined]);
    await press(picker, daysOf(picker)[23]);
    expect([picker.value, inputOf(picker).value]).toEqual(["2026-12-24T14:30", "24/12/2026 14:30"]);
    await press(picker, cellsOf(picker, 0)[9]);
    await press(picker, cellsOf(picker, 1)[1]);
    expect(picker.value).toBe("2026-12-24T09:05");
    expect(isOpen(picker)).toBe(true);
    expect(events).toEqual([
      "cuttle-open",
      ...Array.from({ length: 3 }, () => ["input", "change"]).flat(),
    ]);
  });
  it.each(["mouse", "keyboard"])("closes with Done, by %s", async (way) => {
    const picker = await mountPicker('value="2026-12-30T14:30"');
    await openPicker(picker);
    const done = inside(picker, '[part="done"]');
    if (way === "mouse") await userEvent.click(done);
    else {
      done.focus();
      await userEvent.keyboard("{Enter}");
    }
    await vi.waitFor(() => expect(isOpen(picker)).toBe(false));
    expect(picker.shadowRoot?.activeElement).toBe(inside(picker, '[part="toggle"]'));
  });
  it("starts at midnight when a day is chosen first", async () => {
    const picker = await mountPicker('min="2026-12-01T00:00" max="2026-12-31T23:59"');
    await openPicker(picker);
    expect(chosen(picker)).toEqual([undefined, undefined, undefined]);
    await press(picker, daysOf(picker)[9]);
    expect(picker.value).toBe("2026-12-10T00:00");
  });
  it("takes today, or the nearest day, when a time is chosen first", async () => {
    const picker = await mountPicker('min="2099-01-05T10:00"');
    await openPicker(picker);
    await press(picker, cellsOf(picker, 0)[12]);
    expect(picker.value).toBe("2099-01-05T12:00");
  });
  it("only offers what is allowed on the first and the last day", async () => {
    const picker = await mountPicker(
      'value="2026-12-11T06:00" min="2026-12-10T09:30" max="2026-12-12T17:00" minute-step="15"',
    );
    await openPicker(picker);
    expect(daysOf(picker).filter(({ disabled }) => !disabled)).toHaveLength(3);
    expect(usable(picker, 0)).toHaveLength(24);
    // 6:00 is too early there, so it goes to the first time.
    await press(picker, daysOf(picker)[9]);
    expect(picker.value).toBe("2026-12-10T09:30");
    expect(usable(picker, 0)[0]).toBe("09");
    expect(usable(picker, 1)).toEqual(["30", "45"]);
    await press(picker, daysOf(picker)[11]);
    await press(picker, cellsOf(picker, 0)[17]);
    expect(picker.value).toBe("2026-12-12T17:00");
    expect(usable(picker, 1)).toEqual(["00"]);
  });
  it("shows the chosen time in the middle of its list", async () => {
    const picker = await mountPicker('value="2026-12-30T20:45"');
    await openPicker(picker);
    const isInView = (column: number): void => {
      const cell = cellsOf(picker, column).find(({ ariaSelected }) => ariaSelected === "true");
      const list = cell?.parentElement?.getBoundingClientRect();
      const box = cell?.getBoundingClientRect();
      expect(box?.top).toBeGreaterThanOrEqual(list?.top ?? Infinity);
      expect(box?.bottom).toBeLessThanOrEqual(list?.bottom ?? 0);
    };
    await vi.waitFor(() => [0, 1].forEach((column) => isInView(column)));
  });
});

describe("now", () => {
  it("chooses this moment, and shows its month", async () => {
    vi.useFakeTimers({ toFake: ["Date"], now: new Date(2026, 11, 30, 9, 32, 7) });
    const picker = await mountPicker('value="2020-01-01T00:00"');
    await openPicker(picker);
    await press(picker, inside(picker, '[part="now"]'));
    expect(picker.value).toBe("2026-12-30T09:32");
    expect(inside(calendarOf(picker), '[part="title"]').textContent.trim()).toBe("December 2026");
    expect(isOpen(picker)).toBe(true);
  });
  it.each([
    ['min="2099-01-01T00:00"', false],
    ['max="2020-01-01T00:00"', false],
    ['min="2020-01-01T00:00" max="2099-01-01T00:00"', true],
  ])("is there when %s allow it: %s", async (limits, isThere) => {
    const picker = await mountPicker(limits);
    await openPicker(picker);
    expect(picker.shadowRoot?.querySelector('[part="now"]') !== null).toBe(isThere);
  });
});

describe("the keyboard", () => {
  it("goes from the days to the lists and the buttons, and Enter in a list closes it", async () => {
    const picker = await mountPicker('value="2026-12-30T14:30" time-view="columns"');
    inputOf(picker).focus();
    await userEvent.keyboard("{Alt>}{ArrowDown}{/Alt}");
    await vi.waitFor(() =>
      expect(calendarOf(picker).shadowRoot?.activeElement?.textContent.trim()).toBe("30"),
    );
    // Enter on a day chooses it, and there is still a time to choose.
    await userEvent.keyboard("{ArrowRight}{Enter}");
    await vi.waitFor(() => expect(picker.value).toBe("2026-12-31T14:30"));
    expect(isOpen(picker)).toBe(true);
    const focused = (): string | undefined =>
      picker.shadowRoot?.activeElement?.textContent.trim() ?? undefined;
    await userEvent.tab();
    expect(focused()).toBe("14");
    await userEvent.keyboard("{ArrowRight}{ArrowDown} ");
    await rendered(picker);
    expect([picker.value, focused()]).toEqual(["2026-12-31T14:35", "35"]);
    await userEvent.tab();
    expect(focused()).toBe("Now");
    await userEvent.tab();
    expect(focused()).toBe("Done");
    await userEvent.tab({ shift: true });
    await userEvent.tab({ shift: true });
    await userEvent.keyboard("{Enter}");
    await vi.waitFor(() => expect(isOpen(picker)).toBe(false));
    expect(picker.value).toBe("2026-12-31T14:35");
  });
  it("closes it with Escape", async () => {
    const picker = await mountPicker();
    await openPicker(picker);
    await userEvent.keyboard("{Escape}");
    await vi.waitFor(() => expect(isOpen(picker)).toBe(false));
  });
});

describe("its texts and parts", () => {
  it("can be changed from outside", async () => {
    const picker = await mount<CuttleDateTimePicker>(
      `<cuttle-date-time-picker label="Beginn" now-label="Jetzt"><b slot="done">Fertig</b></cuttle-date-time-picker>`,
    );
    await openPicker(picker);
    await expect.element(page.getByRole("button", { name: "Jetzt" })).toBeVisible();
    await expect.element(page.getByRole("button", { name: "Fertig" })).toBeVisible();
  });
});

const boxes = (picker: Element): Record<"days" | "time" | "popup" | "done", DOMRect> => ({
  days: calendarOf(picker).getBoundingClientRect(),
  time: inside(picker, ".times").getBoundingClientRect(),
  popup: inside(picker, '[part="popup"]').getBoundingClientRect(),
  done: inside(picker, '[part="done"]').getBoundingClientRect(),
});

describe.each([material2, material3, bootstrap, shadcn, fluent, ios])("in $name", (theme) => {
  beforeEach(() => setStyleTheme(theme));
  it("has the time beside the days, and as high", async () => {
    const picker = await mountPicker('value="2026-12-30T14:30"');
    await openPicker(picker);
    await vi.waitFor(() => {
      const { days, time } = boxes(picker);
      expect(time.left).toBeGreaterThanOrEqual(days.right - 1);
      expect(Math.abs(time.height - days.height)).toBeLessThanOrEqual(1);
    });
  });
  it("has the buttons on the color of the popup", async () => {
    const picker = await mountPicker();
    await openPicker(picker);
    const colorOf = (part: string): string =>
      getComputedStyle(inside(picker, `[part="${part}"]`)).backgroundColor;
    // That of iOS lets the page through, and what scrolls under the buttons should not be seen.
    if (theme === ios) expect(colorOf("actions")).not.toMatch(/\/|rgba/);
    else expect(colorOf("actions")).toBe(colorOf("popup"));
  });
  it.each([360, 480])("can be closed in a low window, and has all of it: %i px", async (height) => {
    await page.viewport(360, height);
    const picker = await mountPicker('value="2026-12-30T14:30"');
    await openPicker(picker);
    await standsStill(picker);
    await vi.waitFor(() => {
      const { popup, done } = boxes(picker);
      expect(done.bottom).toBeLessThanOrEqual(popup.bottom + 1);
      expect(done.bottom).toBeLessThanOrEqual(height);
    });
    // The rest of it scrolls. Before, the time was cut off here.
    await vi.waitFor(() => {
      const box = inside(picker, '[part="popup"]');
      box.scrollTop = box.scrollHeight;
      const { time, done } = boxes(picker);
      expect(time.height).toBeGreaterThan(200);
      expect(time.bottom).toBeLessThanOrEqual(done.top + 1);
    });
  });
});

it("has no value when a framework says so with null", async () => {
  const picker = await mount<CuttleDateTimePicker>(
    `<cuttle-date-time-picker label="Starts" value="2026-12-30T14:30"></cuttle-date-time-picker>`,
  );
  Object.assign(picker, { value: null });
  await rendered(picker);
  expect([picker.value, inside<HTMLInputElement>(picker, "#input").value]).toEqual(["", ""]);
  inside(picker, "#input").dispatchEvent(new Event("change", { bubbles: true }));
  await rendered(picker);
  expect(picker.validity.valid).toBe(true);
});
