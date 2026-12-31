/** Days with a time, the lists to choose a time from, and the types of the field for both. */
import { describe, expect, expectTypeOf, it } from "vitest";

import {
  inPrecision,
  momentNow,
  momentPattern,
  readMoment,
  writeMoment,
} from "../src/internal/date-time-picker/moments.js";
import { timeColumns } from "../src/internal/time-picker/time-columns.js";
import type { TimeColumnOptions } from "../src/internal/time-picker/time-columns.js";
import { readTime, timePattern, writeTime } from "../src/internal/time-picker/times.js";
import type { CuttleDateTimePicker } from "../src/date-time-picker.js";

const LOCALES = ["en", "en-GB", "nb", "de", "ja", "ar", "ko", "zh-TW", "el", "hi", "bg", "fi"];

describe("times with seconds", () => {
  it.each([
    ["14:30:15", "14:30:15"],
    ["143015", "14:30:15"],
    ["14.30.15", "14:30:15"],
    ["2:30:15 pm", "14:30:15"],
    ["14:30", "14:30:00"],
    ["9", "09:00:00"],
    ["14:30:75", undefined],
    ["14:30:15:10", undefined],
  ])("reads %s", (text, time) => {
    expect(readTime(text, "en-US", true)).toBe(time);
  });
  it("are not read where there are none", () => {
    expect(readTime("14:30:15", "en-GB")).toBeUndefined();
  });
  it("can be read back in every language", () => {
    for (const locale of LOCALES)
      for (const time of ["00:05:09", "12:00:00", "23:55:59"])
        expect([locale, readTime(writeTime(time, locale), locale, true)]).toEqual([locale, time]);
    expect(timePattern("en-GB", true)).toBe("HH:MM:SS");
    expect(timePattern("en-US", true)).toBe("HH:MM:SS AM");
  });
});

describe("a day with a time", () => {
  it("has seconds or not, as the field wants it", () => {
    expect(inPrecision("2026-12-30T14:30", false)).toBe("2026-12-30T14:30");
    expect(inPrecision("2026-12-30T14:30", true)).toBe("2026-12-30T14:30:00");
    expect(inPrecision("2026-12-30T14:30:15", true)).toBe("2026-12-30T14:30:15");
    expect(inPrecision("2026-12-30T14:30:15", false)).toBe("2026-12-30T14:30");
  });
  it("goes to the next minute for a first moment that is allowed", () => {
    expect(inPrecision("2026-12-31T23:59:30", false, true)).toBe("2027-01-01T00:00");
    expect(inPrecision("2026-12-31T23:59:00", false, true)).toBe("2026-12-31T23:59");
    expect(inPrecision("2026-12-31T23:59:30", true, true)).toBe("2026-12-31T23:59:30");
  });
  it.each([
    "",
    "2026-12-30",
    "2026-02-30T14:30",
    "2026-12-30T24:00",
    "2026-12-30T14:30:61",
    "soon",
  ])("is not %j", (text) => {
    expect(inPrecision(text, false)).toBe("");
  });
  it("is now, where the reader is", () => {
    const now = new Date(2026, 11, 30, 9, 5, 7);
    expect(momentNow(false, now)).toBe("2026-12-30T09:05");
    expect(momentNow(true, now)).toBe("2026-12-30T09:05:07");
  });

  it("is written as in the language", () => {
    expect(writeMoment("2026-12-30T14:30", "en-GB")).toBe("30/12/2026 14:30");
    expect(writeMoment("2026-12-30T14:30", "en-US")).toBe("12/30/2026 02:30 PM");
    expect(writeMoment("2026-12-30T14:30:15", "de")).toBe("30.12.2026 14:30:15");
    expect(momentPattern("en-GB", false)).toBe("DD/MM/YYYY HH:MM");
    expect(momentPattern("en-US", true)).toBe("MM/DD/YYYY HH:MM:SS AM");
  });
  it("can be read back in every language", () => {
    for (const locale of LOCALES)
      for (const [moment, seconds] of [
        ["2026-12-30T14:30", false],
        ["2026-02-03T00:05", false],
        ["2026-11-12T12:00:10", true],
      ] as const)
        expect([locale, readMoment(writeMoment(moment, locale), locale, seconds)]).toEqual([
          locale,
          moment,
        ]);
  });
  it.each([
    ["30/12/2026, 14:30", "2026-12-30T14:30"],
    ["30.12.26 1430", "2026-12-30T14:30"],
    ["30 12 2026 14 30", "2026-12-30T14:30"],
    ["30/12/2026 9", "2026-12-30T09:00"],
    ["30/12/2026 2.30 pm", "2026-12-30T14:30"],
    ["2026-12-30T14:30", "2026-12-30T14:30"],
    ["2026-12-30 14:30", "2026-12-30T14:30"],
    // A day alone is not enough, and its year is not a time.
    ["30/12/2026", undefined],
    ["30 12 2026", undefined],
    ["14:30", undefined],
    ["31/02/2026 14:30", undefined],
    ["30/12/2026 25:00", undefined],
    ["2026-12-30T14:30:15", undefined],
    ["2026-12-30T14:30:00Z", undefined],
    ["", undefined],
  ])("reads %j", (text, moment) => {
    expect(readMoment(text, "en-GB", false)).toBe(moment);
  });
  it("reads one with seconds, and does not take the year for a time", () => {
    expect(readMoment("30/12/2026 14:30:15", "en-GB", true)).toBe("2026-12-30T14:30:15");
    expect(readMoment("2026-12-30T14:30", "en-GB", true)).toBe("2026-12-30T14:30:00");
    expect(readMoment("30 12 2026 14", "en-GB", true)).toBe("2026-12-30T14:00:00");
  });
});

const columns = (options: Partial<TimeColumnOptions>): ReturnType<typeof timeColumns> =>
  timeColumns({
    value: "",
    start: "00:00",
    limits: [],
    isAllowed: () => true,
    locale: "en-GB",
    minuteStep: 5,
    names: { hour: "Hour", minute: "Minute", second: "Second", half: "Half" },
    ...options,
  });

const namesOf = (options: Partial<TimeColumnOptions>): string[] =>
  columns(options).map(({ name }) => name);

const reachable = (options: Partial<TimeColumnOptions>): (string | undefined)[] =>
  columns(options).map(({ cells, reachable: index }) => cells[index]?.label);

describe("the lists of a time", () => {
  it("are hours and minutes, with seconds and halves of the day when needed", () => {
    expect(namesOf({})).toEqual(["Hour", "Minute"]);
    expect(namesOf({ secondStep: 5, start: "00:00:00" })).toEqual(["Hour", "Minute", "Second"]);
    expect(namesOf({ secondStep: 5, start: "00:00:00", locale: "en-US" })).toEqual([
      "Hour",
      "Minute",
      "Second",
      "Half",
    ]);
  });
  it("keep what is chosen in the other lists", () => {
    const [hours, minutes, seconds] = columns({ value: "14:30:15", secondStep: 15 });
    expect(hours?.cells[9]?.time).toBe("09:30:15");
    expect(minutes?.cells[1]?.time).toBe("14:05:15");
    expect(seconds?.cells.map(({ time }) => time)).toEqual([
      "14:30:00",
      "14:30:15",
      "14:30:30",
      "14:30:45",
    ]);
    expect(seconds?.cells.map(({ selected }) => selected)).toEqual([false, true, false, false]);
  });
  it("go to the limit in the same minute", () => {
    const [, minutes] = columns({
      value: "14:45:00",
      secondStep: 5,
      limits: ["14:30:20"],
      isAllowed: (time) => time >= "14:30:20",
    });
    expect(minutes?.cells[5]?.time).toBe("");
    expect(minutes?.cells[6]?.time).toBe("14:30:20");
  });
  it("are reached at what is chosen, or at the nearest before it", () => {
    expect(reachable({ value: "14:30" })).toEqual(["14", "30"]);
    expect(reachable({ value: "14:32" })).toEqual(["14", "30"]);
    expect(reachable({ start: "09:30", isAllowed: (time) => time >= "09:30" })).toEqual([
      "09",
      "30",
    ]);
  });
});

it("has the types of both pickers, and its own", () => {
  expectTypeOf<CuttleDateTimePicker["value"]>().toEqualTypeOf<string>();
  expectTypeOf<CuttleDateTimePicker["seconds"]>().toEqualTypeOf<boolean>();
  expectTypeOf<CuttleDateTimePicker["minuteStep"]>().toEqualTypeOf<number>();
  expectTypeOf<CuttleDateTimePicker["secondStep"]>().toEqualTypeOf<number>();
  expectTypeOf<CuttleDateTimePicker["nowLabel"]>().toEqualTypeOf<string>();
  expectTypeOf<CuttleDateTimePicker["doneLabel"]>().toEqualTypeOf<string>();
});
