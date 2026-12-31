/** What the designs to choose a time from share, without a browser. */
import { describe, expect, expectTypeOf, it } from "vitest";

import { clockMarks, markAt } from "../src/internal/time-picker/clock-face.js";
import { nextTime, timeWith } from "../src/internal/time-picker/next-time.js";
import type { TimeRules } from "../src/internal/time-picker/next-time.js";
import { timeColumns } from "../src/internal/time-picker/time-columns.js";
import type { TimeColumn } from "../src/internal/time-picker/time-columns.js";
import { cellAfter } from "../src/internal/time-picker/time-keys.js";
import { timeList } from "../src/internal/time-picker/time-list.js";
import { shownView } from "../src/internal/time-picker/time-view.js";
import type { TimeView } from "../src/internal/time-picker/time-view.js";
import type { CuttleDateTimePicker } from "../src/date-time-picker.js";
import type { CuttleTimePicker } from "../src/time-picker.js";

const between =
  (min: string, max: string) =>
  (time: string): boolean =>
    time >= min && time <= max;
const always = (): boolean => true;

describe("the design that shows", () => {
  it("is tiles, and wheels on a phone", () => {
    expect(shownView("auto", false)).toBe("tiles");
    expect(shownView("auto", true)).toBe("wheels");
    expect(shownView("round", false)).toBe("tiles");
  });
  it.each(["arrows", "clock", "columns", "list", "tiles", "wheels"])(
    "is %s when the page wants it, also on a phone",
    (view) => {
      expect([shownView(view, false), shownView(view, true)]).toEqual([view, view]);
    },
  );
  it("has a type, the same in both pickers", () => {
    expectTypeOf<CuttleTimePicker["timeView"]>().toEqualTypeOf<TimeView | "auto">();
    expectTypeOf<CuttleDateTimePicker["timeView"]>().toEqualTypeOf<TimeView | "auto">();
    expectTypeOf<CuttleTimePicker["listStep"]>().toEqualTypeOf<number>();
    expectTypeOf<CuttleDateTimePicker["listStep"]>().toEqualTypeOf<number>();
  });
});

const listOf = (options: Partial<Parameters<typeof timeList>[0]>): TimeColumn =>
  timeList({
    value: "",
    start: "00:00",
    limits: [],
    isAllowed: always,
    locale: "en-GB",
    step: 30,
    name: "Time",
    ...options,
  });
const startOf = (options: Partial<Parameters<typeof timeList>[0]>): string => {
  const { cells, reachable } = listOf(options);
  return `${cells[reachable]?.label} ${cells[reachable]?.selected}`;
};
const labels = ({ cells }: TimeColumn): string[] => cells.map(({ label }) => label);

describe("one list with whole times", () => {
  it("has one for every half hour, or for another step", () => {
    expect(labels(listOf({}))).toHaveLength(48);
    expect(labels(listOf({})).slice(0, 3)).toEqual(["00:00", "00:30", "01:00"]);
    expect(labels(listOf({ step: 60 }))).toHaveLength(24);
    expect(labels(listOf({ step: 0 }))).toHaveLength(1440);
  });
  it("is written as in the language, without a zero in front of AM and PM", () => {
    expect(labels(listOf({ locale: "en-US" })).slice(17, 21)).toEqual([
      "8:30 AM",
      "9:00 AM",
      "9:30 AM",
      "10:00 AM",
    ]);
  });
  it("only has what is allowed, with the limits themselves", () => {
    const limits = ["09:10", "10:45"];
    expect(labels(listOf({ limits, isAllowed: between("09:10", "10:45") }))).toEqual([
      "09:10",
      "09:30",
      "10:00",
      "10:30",
      "10:45",
    ]);
  });
  it("starts at what is chosen, or at the last one before it", () => {
    expect(startOf({ value: "14:30" })).toBe("14:30 true");
    expect(startOf({ value: "14:40" })).toBe("14:30 false");
    expect(startOf({ start: "09:00" })).toBe("09:00 false");
  });
  it("gives times with seconds where the others have them", () => {
    expect(listOf({ start: "00:00:00" }).cells[1]?.time).toBe("00:30:00");
  });
});

const rules = (options: Partial<TimeRules>): TimeRules => ({
  value: "14:30",
  start: "00:00",
  limits: [],
  isAllowed: always,
  minuteStep: 5,
  ...options,
});

describe("one step later or earlier", () => {
  it.each([
    ["14:30", "hour", 1, "15:30"],
    ["23:30", "hour", 1, "00:30"],
    ["00:30", "hour", -1, "23:30"],
    ["14:30", "minute", 1, "14:35"],
    ["14:32", "minute", 1, "14:35"],
    ["14:32", "minute", -1, "14:30"],
    ["14:55", "minute", 1, "15:00"],
    ["00:00", "minute", -1, "23:55"],
  ] as const)("%s, %s %i: %s", (value, unit, by, time) => {
    expect(nextTime(rules({ value }), unit, by)).toBe(time);
  });
  it("goes over seconds too", () => {
    const seconds = { secondStep: 15, start: "00:00:00" };
    expect(nextTime(rules({ value: "14:30:45", ...seconds }), "second", 1)).toBe("14:31:00");
    expect(nextTime(rules({ value: "14:30:45", ...seconds }), "hour", 1)).toBe("15:30:45");
  });
  it("starts at the first time when there is none", () => {
    expect(nextTime(rules({ value: "", start: "09:00" }), "hour", 1)).toBe("09:00");
  });
  it("stops at a limit, and then goes to the other one", () => {
    const limited = { limits: ["09:30", "17:00"], isAllowed: between("09:30", "17:00") };
    expect(nextTime(rules({ value: "16:30", ...limited }), "hour", 1)).toBe("17:00");
    expect(nextTime(rules({ value: "17:00", ...limited }), "hour", 1)).toBe("09:30");
    expect(nextTime(rules({ value: "09:30", ...limited }), "minute", -1)).toBe("17:00");
  });
  it("is nothing when nothing is allowed", () => {
    expect(nextTime(rules({ isAllowed: () => false }), "hour", 1)).toBe("");
  });
});

describe("another number", () => {
  it("is in the same time, or the limit in that hour", () => {
    expect(timeWith(rules({}), "hour", 9)).toBe("09:30");
    expect(timeWith(rules({}), "minute", 7)).toBe("14:07");
    const limited = { limits: ["09:45"], isAllowed: (time: string) => time >= "09:45" };
    expect(timeWith(rules(limited), "hour", 9)).toBe("09:45");
    expect(timeWith(rules(limited), "hour", 8)).toBe("");
  });
  it("has to exist", () => {
    expect(timeWith(rules({}), "hour", 24)).toBe("");
    expect(timeWith(rules({}), "minute", 60)).toBe("");
    expect(timeWith(rules({}), "minute", Number.NaN)).toBe("");
  });
});

describe("the keyboard", () => {
  const all = Array.from({ length: 12 }, () => true);
  const go = (
    view: TimeView,
    key: string,
    current: number,
    usable: readonly boolean[] = all,
    rtl = false,
  ): number | undefined => cellAfter(key, { view, current, usable, rtl });
  it("goes up and down in a list, and around", () => {
    expect([go("columns", "ArrowDown", 11), go("columns", "ArrowUp", 0)]).toEqual([0, 11]);
    expect(go("columns", "ArrowRight", 3)).toBeUndefined();
    expect([go("list", "Home", 5), go("list", "End", 5)]).toEqual([0, 11]);
  });
  it("stops at the ends of a wheel", () => {
    expect([go("wheels", "ArrowDown", 11), go("wheels", "ArrowDown", 3)]).toEqual([undefined, 4]);
  });
  it("goes in four directions over tiles", () => {
    expect(
      ["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"].map((key) => go("tiles", key, 3)),
    ).toEqual([4, 2, 9, undefined]);
    expect(go("tiles", "ArrowRight", 3, all, true)).toBe(2);
  });
  it("goes around the clock, later with up and right", () => {
    expect(
      ["ArrowUp", "ArrowRight", "ArrowDown", "ArrowLeft"].map((key) => go("clock", key, 11)),
    ).toEqual([0, 0, 10, 10]);
    expect(go("clock", "ArrowRight", 3, all, true)).toBe(4);
  });
  it("skips what cannot be chosen", () => {
    const some = all.map((_, index) => index !== 4 && index !== 9);
    expect(go("columns", "ArrowDown", 3, some)).toBe(5);
    expect(go("tiles", "ArrowDown", 3, some)).toBeUndefined();
    expect(
      go(
        "clock",
        "ArrowUp",
        3,
        all.map(() => false),
      ),
    ).toBeUndefined();
  });
});

const column = (locale: string, unit: 0 | 1, minuteStep = 5): TimeColumn => {
  const found = timeColumns({
    value: "14:30",
    start: "00:00",
    limits: [],
    isAllowed: always,
    locale,
    minuteStep,
    names: { hour: "Hour", minute: "Minute", second: "Second", half: "Half" },
  })[unit];
  if (!found) throw new Error("There is no such list");
  return found;
};

const written = (step: number): number =>
  clockMarks(column("en-GB", 1, step)).filter(({ minor }) => !minor).length;

describe("the face of the clock", () => {
  it("has twelve hours in one ring, or 24 in two", () => {
    const twelve = clockMarks(column("en-US", 0));
    expect(twelve.map(({ turn }) => turn * 12)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
    expect(twelve.some(({ inner }) => inner)).toBe(false);
    const day = clockMarks(column("en-GB", 0));
    // 12 is at the top of the outer ring, and midnight at that of the inner one.
    expect(day.map(({ inner }, hour) => (inner ? hour : -1)).filter((hour) => hour >= 0)).toEqual([
      0, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23,
    ]);
    expect([day[12]?.turn, day[15]?.turn]).toEqual([0, 0.25]);
  });
  it("writes every fifth minute when there are many", () => {
    expect([written(5), written(1), written(15), written(4)]).toEqual([12, 12, 4, 15]);
  });
  it("knows what is pressed, from the middle of it", () => {
    const day = clockMarks(column("en-GB", 0));
    expect(markAt(day, 90, 0)).toBe(3);
    expect(markAt(day, 60, 0)).toBe(15);
    expect(markAt(day, 0, -90)).toBe(12);
    expect(markAt(day, -5, -60)).toBe(0);
    const minutes = clockMarks(column("en-GB", 1));
    // Just before the whole hour is still the last one, or already the first.
    expect([markAt(minutes, -40, -80), markAt(minutes, -10, -90)]).toEqual([11, 0]);
    expect(markAt(minutes, 10, 0)).toBe(3);
  });
});
