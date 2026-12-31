/** The designs to choose a time from, in the time picker and in the date and time picker. */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

import type { CuttleDateTimePicker } from "../src/date-time-picker.js";
import "../src/date-time-picker.js";
import { setStyleTheme } from "../src/theme.js";
import { fluent } from "../src/themes/fluent.js";
import type { CuttleTimePicker } from "../src/time-picker.js";
import "../src/time-picker.js";
import type { CuttleToggleGroup } from "../src/toggle-group.js";
import { inside, mount, rendered } from "./helpers.js";

const VIEWS = ["tiles", "wheels", "clock", "list", "arrows", "columns"] as const;

beforeEach(async () => {
  setStyleTheme(fluent);
  await page.viewport(1000, 800);
});
afterEach(() => {
  document.body.innerHTML = "";
});

const eventsOf = (element: Element): string[] => {
  const events: string[] = [];
  for (const type of ["input", "change", "cuttle-close"])
    element.addEventListener(type, () => events.push(type));
  return events;
};
const mountTimes = async (attributes: string): Promise<CuttleTimePicker> =>
  mount<CuttleTimePicker>(
    `<cuttle-time-picker label="Time" locale="en-GB" value="14:30" ${attributes}></cuttle-time-picker>`,
  );
const mountMoments = async (attributes: string): Promise<CuttleDateTimePicker> =>
  mount<CuttleDateTimePicker>(
    `<cuttle-date-time-picker label="Starts" locale="en-GB" value="2026-12-30T14:30" ${attributes}></cuttle-date-time-picker>`,
  );
const isOpen = (picker: Element): boolean =>
  inside(picker, '[part="toggle"]').ariaExpanded === "true";
const open = async (picker: Element): Promise<void> => {
  await userEvent.click(inside(picker, '[part="toggle"]'));
  await vi.waitFor(() => inside(picker, '[part="time"]'));
  await rendered(picker);
  // A press on something that still moves can scroll it first, and that turns a wheel.
  const popup = inside(picker, '[part="popup"]');
  await Promise.all(popup.getAnimations().map(({ finished }) => finished));
};
const viewOf = (picker: Element): string | undefined =>
  inside(picker, '[part="time"]').dataset["view"];
const listsOf = (picker: Element): HTMLElement[] => [
  ...(picker.shadowRoot?.querySelectorAll<HTMLElement>('[role="listbox"]') ?? []),
];
const cellsOf = (picker: Element, list = 0): HTMLElement[] => [
  ...(listsOf(picker)[list]?.querySelectorAll<HTMLElement>('[part~="cell"]') ?? []),
];
const cellWith = (picker: Element, text: string, list = 0): HTMLElement => {
  const found = cellsOf(picker, list).find((cell) => cell.textContent.trim() === text);
  if (!found) throw new Error(`There is no ${text}`);
  return found;
};
const chosenOf = (picker: Element): string[] =>
  [...(picker.shadowRoot?.querySelectorAll('[part~="cell-selected"]') ?? [])].map((cell) =>
    cell.textContent.trim(),
  );
const press = async (picker: Element, target: HTMLElement): Promise<void> => {
  await userEvent.click(target);
  await rendered(picker);
};
const focusedOf = (picker: Element): string | undefined => {
  const focused = picker.shadowRoot?.activeElement;
  return focused instanceof HTMLInputElement ? focused.value : focused?.textContent.trim();
};
const numbersOf = (picker: Element): HTMLInputElement[] => [
  ...(picker.shadowRoot?.querySelectorAll<HTMLInputElement>('[part~="number"]') ?? []),
];
const numberTexts = (picker: Element): string[] =>
  numbersOf(picker).map((number) => number.value || number.textContent.trim());
const halvesOf = (picker: Element): CuttleToggleGroup =>
  inside<CuttleToggleGroup>(picker, '[part="halves"]');
const halfOf = (picker: Element, index: number): HTMLElement => {
  const half = halvesOf(picker).querySelectorAll<HTMLElement>("cuttle-toggle")[index];
  if (!half) throw new Error("There are no halves");
  return half;
};

describe("the design", () => {
  it("is tiles, and the page can choose another one", async () => {
    const picker = await mountTimes("");
    await open(picker);
    expect(viewOf(picker)).toBe("tiles");
    picker.timeView = "clock";
    await rendered(picker);
    expect(viewOf(picker)).toBe("clock");
  });
  it.each(VIEWS)("does not change the value when it opens: %s", async (view) => {
    for (const value of ["14:32", ""]) {
      const picker = await mountTimes(`time-view="${view}"`);
      picker.value = value;
      await rendered(picker);
      const events = eventsOf(picker);
      await open(picker);
      // A wheel says after a moment what it stops at.
      await new Promise((done) => setTimeout(done, 300));
      await userEvent.keyboard("{Escape}");
      await vi.waitFor(() => expect(isOpen(picker)).toBe(false));
      expect([picker.value, events]).toEqual([value, ["cuttle-close"]]);
    }
  });
  it.each(VIEWS)("has something to choose in, with the focus in it: %s", async (view) => {
    const picker = await mountTimes(`time-view="${view}"`);
    await open(picker);
    const time = inside(picker, '[part="time"]');
    await vi.waitFor(() =>
      expect(time.contains(picker.shadowRoot?.activeElement ?? null)).toBe(true),
    );
  });
});

describe("tiles", () => {
  it("choose an hour and a minute, with one press each", async () => {
    const picker = await mountTimes("");
    const events = eventsOf(picker);
    await open(picker);
    expect(chosenOf(picker)).toEqual(["14", "30"]);
    await press(picker, cellWith(picker, "09"));
    await press(picker, cellWith(picker, "15", 1));
    expect([picker.value, isOpen(picker)]).toEqual(["09:15", true]);
    expect(events).toEqual(["input", "change", "input", "change"]);
  });
  it("have the halves of the day beside the hours", async () => {
    const picker = await mountTimes("");
    picker.locale = "en-US";
    await rendered(picker);
    await open(picker);
    expect(listsOf(picker)).toHaveLength(2);
    expect(halvesOf(picker).value).toBe("1");
    await press(picker, halfOf(picker, 0));
    expect(picker.value).toBe("02:30");
    await press(picker, cellWith(picker, "12"));
    expect(picker.value).toBe("00:30");
  });
  it("do not offer a half of the day that is not allowed", async () => {
    const picker = await mountTimes('min="13:00" max="17:00"');
    picker.locale = "en-US";
    await rendered(picker);
    await open(picker);
    expect(halfOf(picker, 0)).toHaveProperty("disabled", true);
    expect(cellWith(picker, "6").ariaDisabled).toBe("true");
  });
  it("go in four directions with the keyboard", async () => {
    const picker = await mountTimes("");
    await open(picker);
    await vi.waitFor(() => expect(focusedOf(picker)).toBe("14"));
    await userEvent.keyboard("{ArrowUp}{ArrowLeft}");
    expect([focusedOf(picker), picker.value]).toEqual(["07", "14:30"]);
    await userEvent.keyboard(" {Tab}{ArrowRight}{Enter}");
    await vi.waitFor(() => expect(isOpen(picker)).toBe(false));
    expect(picker.value).toBe("07:35");
  });
  it("can have every minute", async () => {
    const picker = await mountTimes('minute-step="1"');
    await open(picker);
    expect(cellsOf(picker, 1)).toHaveLength(60);
    const list = listsOf(picker)[1];
    expect(list?.clientHeight).toBeLessThan(200);
    expect(list?.scrollTop).toBeGreaterThan(0);
  });
});

/** Turns a wheel as a finger does: it stops at this row. */
const turn = (picker: Element, wheel: number, row: number): void => {
  const list = listsOf(picker)[wheel];
  const height = cellsOf(picker, wheel)[0]?.offsetHeight ?? 0;
  list?.dispatchEvent(new PointerEvent("pointerdown"));
  list?.scrollTo({ top: row * height, behavior: "instant" });
};
/** What is in the middle of each wheel. */
const middlesOf = (picker: Element): (string | undefined)[] =>
  listsOf(picker).map((list, index) => {
    const cells = cellsOf(picker, index);
    return cells[Math.round(list.scrollTop / (cells[0]?.offsetHeight ?? 1))]?.textContent.trim();
  });

describe("wheels", () => {
  it("start at what is chosen, and choose what they stop at", async () => {
    const picker = await mountTimes('time-view="wheels"');
    const events = eventsOf(picker);
    await open(picker);
    expect(middlesOf(picker)).toEqual(["14", "30"]);
    turn(picker, 0, 9);
    await vi.waitFor(() => expect(picker.value).toBe("09:30"));
    turn(picker, 1, 3);
    await vi.waitFor(() => expect(picker.value).toBe("09:15"));
    expect(events).toEqual(["input", "change", "input", "change"]);
  });
  it("turn to what is pressed, and to a new value", async () => {
    const picker = await mountTimes('time-view="wheels"');
    await open(picker);
    await press(picker, cellWith(picker, "15"));
    expect(picker.value).toBe("15:30");
    await vi.waitFor(() => expect(middlesOf(picker)).toEqual(["15", "30"]));
    picker.value = "03:05";
    await vi.waitFor(() => expect(middlesOf(picker)).toEqual(["03", "05"]));
    expect(picker.value).toBe("03:05");
  });
  it("only choose what the reader turns them to, and not what a screen reader looks at", async () => {
    const picker = await mountTimes('time-view="wheels"');
    const events = eventsOf(picker);
    await open(picker);
    cellWith(picker, "17").scrollIntoView();
    await new Promise((done) => setTimeout(done, 400));
    expect([picker.value, events]).toEqual(["14:30", []]);
    cellWith(picker, "17").click();
    expect(picker.value).toBe("17:30");
  });
  it("go back to the nearest that is allowed", async () => {
    const picker = await mountTimes('time-view="wheels" min="09:00" max="17:00"');
    await open(picker);
    turn(picker, 0, 3);
    await vi.waitFor(() => expect(picker.value).toBe("09:30"));
    await vi.waitFor(() => expect(middlesOf(picker)).toEqual(["09", "30"]));
  });
  it("turn with the keyboard, and the halves of the day are one too", async () => {
    const picker = await mountTimes('time-view="wheels"');
    picker.locale = "en-US";
    await rendered(picker);
    await open(picker);
    await vi.waitFor(() => expect(focusedOf(picker)).toBe("2"));
    await userEvent.keyboard("{ArrowDown}{ArrowRight}{ArrowUp}{ArrowRight}{ArrowUp}");
    await rendered(picker);
    expect(picker.value).toBe("03:25");
    await vi.waitFor(() => expect(middlesOf(picker)).toEqual(["3", "25", "AM"]));
    await userEvent.keyboard("{Enter}");
    await vi.waitFor(() => expect(isOpen(picker)).toBe(false));
  });
});

/** Where a number on the dial is, from its corner. */
const placeOf = (picker: Element, text: string): { x: number; y: number } => {
  const dial = inside(picker, '[part="dial"]').getBoundingClientRect();
  const cell = cellWith(picker, text).getBoundingClientRect();
  return {
    x: Math.round(cell.x + cell.width / 2 - dial.x),
    y: Math.round(cell.y + cell.height / 2 - dial.y),
  };
};
const pressDial = async (picker: Element, text: string): Promise<void> => {
  await userEvent.click(inside(picker, '[part="dial"]'), { position: placeOf(picker, text) });
  await rendered(picker);
};
const dialName = (picker: Element): string | null => inside(picker, '[part="dial"]').ariaLabel;

describe("the clock", () => {
  it("asks for the hour, and then for the minute", async () => {
    const picker = await mountTimes('time-view="clock"');
    const events = eventsOf(picker);
    await open(picker);
    expect(numberTexts(picker)).toEqual(["14", "30"]);
    await pressDial(picker, "9");
    expect(picker.value).toBe("09:30");
    await vi.waitFor(() => expect(dialName(picker)).toBe("Minute"));
    await pressDial(picker, "15");
    expect([picker.value, isOpen(picker)]).toEqual(["09:15", true]);
    expect(events).toEqual(["input", "change", "input", "change"]);
    // The large number goes back to the hours, where those after noon are in the second ring.
    await press(picker, numbersOf(picker)[0] as HTMLElement);
    expect(dialName(picker)).toBe("Hour");
    await pressDial(picker, "21");
    expect(picker.value).toBe("21:15");
  });
  it("keeps the half of the day", async () => {
    const picker = await mountTimes('time-view="clock"');
    picker.locale = "en-US";
    await rendered(picker);
    await open(picker);
    expect(numberTexts(picker)).toEqual(["02", "30"]);
    await pressDial(picker, "12");
    expect(picker.value).toBe("12:30");
    await press(picker, halfOf(picker, 0));
    expect(picker.value).toBe("00:30");
  });
  it("tells the page about each number on the way, and once that it is ready", async () => {
    const picker = await mountTimes('time-view="clock"');
    const events = eventsOf(picker);
    await open(picker);
    const dial = inside(picker, '[part="dial"]');
    const { x, y } = dial.getBoundingClientRect();
    // The browser only captures a pointer that exists.
    const captured = vi.spyOn(dial, "setPointerCapture").mockImplementation(() => {});
    vi.spyOn(dial, "hasPointerCapture").mockImplementation(() => captured.mock.calls.length > 0);
    const send = (type: string, text: string): void => {
      const at = placeOf(picker, text);
      const point = { clientX: x + at.x, clientY: y + at.y };
      dial.dispatchEvent(new PointerEvent(type, { ...point, pointerId: 1, bubbles: true }));
    };
    send("pointerdown", "3");
    send("pointermove", "4");
    send("pointermove", "5");
    send("pointerup", "5");
    await rendered(picker);
    expect(picker.value).toBe("05:30");
    expect(events).toEqual(["input", "input", "input", "change"]);
  });
  it("works with the keyboard alone", async () => {
    const picker = await mountTimes('time-view="clock"');
    await open(picker);
    await vi.waitFor(() => expect(focusedOf(picker)).toBe("14"));
    await userEvent.keyboard("{ArrowUp}{ArrowRight}{Enter}");
    await vi.waitFor(() => expect(focusedOf(picker)).toBe("30"));
    await userEvent.keyboard("{ArrowDown}{Enter}");
    await vi.waitFor(() => expect(isOpen(picker)).toBe(false));
    expect(picker.value).toBe("16:25");
  });
  it("points between two numbers, and at nothing without a time", async () => {
    const picker = await mountTimes('time-view="clock"');
    picker.value = "14:32";
    await rendered(picker);
    await open(picker);
    await press(picker, numbersOf(picker)[1] as HTMLElement);
    expect(inside(picker, '[part="hand"]').hasAttribute("data-between")).toBe(true);
    picker.value = "";
    await rendered(picker);
    expect(picker.shadowRoot?.querySelector('[part="hand"]')).toBeNull();
    expect(numberTexts(picker)).toEqual(["--", "--"]);
  });
  it("changes nothing at a time that is not allowed, also not seconds that are not shown", async () => {
    const picker = await mountMoments('time-view="clock" max="2026-12-30T15:00"');
    picker.value = "2026-12-30T14:30:15";
    await rendered(picker);
    const events = eventsOf(picker);
    await open(picker);
    await pressDial(picker, "21");
    expect([picker.value, events, dialName(picker)]).toEqual(["2026-12-30T14:30:15", [], "Hour"]);
  });
  it("goes on to the seconds when there are any", async () => {
    const picker = await mountMoments('time-view="clock" seconds');
    await open(picker);
    for (const [number, name] of [
      ["9", "Minute"],
      ["15", "Second"],
    ] as const) {
      await pressDial(picker, number);
      await vi.waitFor(() => expect(dialName(picker)).toBe(name));
    }
    await pressDial(picker, "45");
    expect(picker.value).toBe("2026-12-30T09:15:45");
  });
});

describe("one list", () => {
  it("chooses a whole time, and closes", async () => {
    const picker = await mountTimes('time-view="list"');
    await open(picker);
    expect(listsOf(picker)).toHaveLength(1);
    expect(listsOf(picker)[0]?.ariaLabel).toBe("Time");
    expect(chosenOf(picker)).toEqual(["14:30"]);
    await press(picker, cellWith(picker, "15:00"));
    await vi.waitFor(() => expect(isOpen(picker)).toBe(false));
    expect(picker.value).toBe("15:00");
    expect(picker.shadowRoot?.activeElement).toBe(inside(picker, '[part="toggle"]'));
  });
  it("stays open beside the days, and can have another step", async () => {
    const picker = await mountMoments('time-view="list" list-step="15"');
    await open(picker);
    expect(cellsOf(picker)).toHaveLength(96);
    await press(picker, cellWith(picker, "14:45"));
    expect([picker.value, isOpen(picker)]).toEqual(["2026-12-30T14:45", true]);
  });
  it("only has the times that are allowed", async () => {
    const picker = await mountTimes('time-view="list" min="09:15" max="10:30"');
    await open(picker);
    expect(cellsOf(picker).map((cell) => cell.textContent.trim())).toEqual([
      "09:15",
      "09:30",
      "10:00",
      "10:30",
    ]);
  });
});

const stepOf = (picker: Element, name: "later" | "earlier", index: number): HTMLElement => {
  const step = picker.shadowRoot?.querySelectorAll<HTMLElement>(`[part~="step-${name}"]`)[index];
  if (!step) throw new Error("There is no such arrow");
  return step;
};

describe("arrows", () => {
  it("go up and down, over the end of the hour", async () => {
    const picker = await mountTimes('time-view="arrows"');
    await open(picker);
    await press(picker, stepOf(picker, "later", 0));
    expect(picker.value).toBe("15:30");
    for (let presses = 0; presses < 7; presses++) await press(picker, stepOf(picker, "earlier", 1));
    expect(picker.value).toBe("14:55");
    expect(numberTexts(picker)).toEqual(["14", "55"]);
  });
  it("can be typed over, also with the keyboard alone", async () => {
    const picker = await mountTimes('time-view="arrows"');
    const events = eventsOf(picker);
    await open(picker);
    await vi.waitFor(() => expect(focusedOf(picker)).toBe("14"));
    await userEvent.keyboard("9");
    expect(events).toEqual([]);
    await userEvent.keyboard("{Tab}07{ArrowUp}");
    await rendered(picker);
    expect([picker.value, numberTexts(picker)]).toEqual(["09:10", ["09", "10"]]);
    await userEvent.keyboard("42{Enter}");
    await vi.waitFor(() => expect(isOpen(picker)).toBe(false));
    expect(picker.value).toBe("09:42");
  });
  it("go back to what it was when it is not a time, or not allowed", async () => {
    const picker = await mountTimes('time-view="arrows" min="09:00" max="17:00"');
    await open(picker);
    for (const wrong of ["77", "8", "x", ""]) {
      await userEvent.fill(numbersOf(picker)[0] as HTMLInputElement, wrong);
      await userEvent.tab();
      await rendered(picker);
      expect([picker.value, numberTexts(picker)]).toEqual(["14:30", ["14", "30"]]);
    }
  });
  it("know the half of the day of what is typed", async () => {
    const picker = await mountTimes('time-view="arrows"');
    picker.locale = "en-US";
    await rendered(picker);
    await open(picker);
    expect(numberTexts(picker)).toEqual(["02", "30"]);
    for (const [text, value] of [
      ["4", "16:30"],
      ["12", "12:30"],
      ["21", "21:30"],
    ] as const) {
      await userEvent.fill(numbersOf(picker)[0] as HTMLInputElement, text);
      await userEvent.tab();
      await rendered(picker);
      expect(picker.value).toBe(value);
    }
  });
  it("start at the first time that is allowed", async () => {
    const picker = await mountTimes('time-view="arrows" min="09:00"');
    picker.value = "";
    await rendered(picker);
    await open(picker);
    expect(numbersOf(picker).map(({ value }) => value)).toEqual(["", ""]);
    await press(picker, stepOf(picker, "later", 0));
    expect(picker.value).toBe("09:00");
  });
  it("have a name and a value for a screen reader", async () => {
    const picker = await mountTimes('time-view="arrows" later-label="Senere" hour-label="Time"');
    await open(picker);
    await expect.element(page.getByRole("button", { name: "Time: Senere" })).toBeVisible();
    await expect.element(page.getByRole("spinbutton", { name: "Minute" })).toHaveValue("30");
  });
});

describe("lists of hours and minutes", () => {
  it("have what is chosen in the middle, also after another choice", async () => {
    const picker = await mountTimes('time-view="columns"');
    await open(picker);
    const awayOf = (list: number): number => {
      const box = listsOf(picker)[list]?.getBoundingClientRect();
      const cell = cellsOf(picker, list).find(({ ariaSelected }) => ariaSelected === "true");
      const { y = 0, height = 0 } = cell?.getBoundingClientRect() ?? {};
      return Math.abs(y + height / 2 - (box?.y ?? 0) - (box?.height ?? 0) / 2);
    };
    expect(awayOf(0)).toBeLessThan(2);
    await press(picker, cellWith(picker, "16"));
    expect(picker.value).toBe("16:30");
    await vi.waitFor(() => expect(awayOf(0)).toBeLessThan(2));
  });
});

describe("the names of the hours and the minutes", () => {
  it("can come from attributes, and from slots", async () => {
    const picker = await mount<CuttleTimePicker>(
      `<cuttle-time-picker label="Tid" value="14:30" locale="en-GB" hour-label="Time"><i slot="minute">Minutt</i></cuttle-time-picker>`,
    );
    await open(picker);
    expect(listsOf(picker).map((list) => list.ariaLabel)).toEqual(["Time", "Minutt"]);
    const own = document.querySelector("[slot=minute]")?.getBoundingClientRect();
    expect(own?.height).toBeGreaterThan(8);
  });
});

const tabOf = (picker: Element, index: 0 | 1): HTMLElement => {
  const tab = picker.shadowRoot?.querySelectorAll<HTMLElement>('[part="tab"]')[index];
  if (!tab) throw new Error("There are no tabs");
  return tab;
};
const isSeen = (picker: Element, selector: string): boolean =>
  getComputedStyle(inside(picker, selector)).visibility === "visible";

describe("without room beside the days", () => {
  beforeEach(() => page.viewport(400, 700));
  it("shows the day and the time one at a time", async () => {
    const picker = await mountMoments('time-label="Klokkeslett"');
    await open(picker);
    expect([isSeen(picker, "cuttle-calendar"), isSeen(picker, '[part="time"]')]) //
      .toEqual([true, false]);
    const { height } = inside(picker, '[part="popup"]').getBoundingClientRect();
    expect(tabOf(picker, 1).textContent).toBe("Klokkeslett");
    await press(picker, tabOf(picker, 1));
    expect([isSeen(picker, "cuttle-calendar"), isSeen(picker, '[part="time"]')]) //
      .toEqual([false, true]);
    expect(inside(picker, '[part="popup"]').getBoundingClientRect().height).toBe(height);
    await press(picker, cellWith(picker, "09"));
    expect(picker.value).toBe("2026-12-30T09:30");
    // It starts with the day again.
    await userEvent.keyboard("{Escape}");
    await vi.waitFor(() => expect(isOpen(picker)).toBe(false));
    await open(picker);
    expect(isSeen(picker, "cuttle-calendar")).toBe(true);
  });
  it("does not tell the page about its tabs", async () => {
    const picker = await mountMoments("");
    const events = eventsOf(picker);
    await open(picker);
    await press(picker, tabOf(picker, 1));
    expect(events).toEqual([]);
  });
  it("shows all at once when the window grows", async () => {
    const picker = await mountMoments("");
    await open(picker);
    await page.viewport(900, 700);
    await vi.waitFor(() => {
      expect(picker.shadowRoot?.querySelector('[part="tabs"]')).toBeNull();
      expect(isSeen(picker, '[part="time"]')).toBe(true);
    });
  });
});
