import { describe, expect, it } from "vitest";

import { initialsOf } from "../src/internal/avatar/initials.js";
import {
  addMonths,
  dayPattern,
  firstDayOf,
  isDay,
  readDay,
  today,
  weekdayOf,
  weeksOf,
  writeDay,
} from "../src/internal/calendar/dates.js";
import { pagesToShow } from "../src/internal/pagination/pages.js";
import { percentOf, snap } from "../src/internal/slider/steps.js";
import { halvesOf, readTime, writeTime } from "../src/internal/time-picker/times.js";

describe("the initials of a name", () => {
  it.each([
    ["Ada Lovelace", "AL"],
    ["Ada King Lovelace", "AL"],
    ["  Ada  ", "A"],
    ["𝒜da", "𝒜"],
    ["", ""],
  ])("of %s", (name, letters) => {
    expect(initialsOf(name)).toBe(letters);
  });
});

describe("the pages that a pagination shows", () => {
  it("leaves some out, and never only one", () => {
    expect(pagesToShow(1, 10)).toEqual([1, 2, 3, 4, 5, "gap", 10]);
    expect(pagesToShow(4, 10)).toEqual([1, 2, 3, 4, 5, "gap", 10]);
    expect(pagesToShow(5, 10)).toEqual([1, "gap", 4, 5, 6, "gap", 10]);
    expect(pagesToShow(10, 10)).toEqual([1, "gap", 6, 7, 8, 9, 10]);
    expect(pagesToShow(2, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(pagesToShow(1, 0)).toEqual([]);
  });

  it("always shows as many, with the current one", () => {
    for (const around of [0, 1, 2])
      for (let page = 1; page <= 30; page++) {
        const shown = pagesToShow(page, 30, around);
        expect(shown).toHaveLength(2 * around + 5);
        expect(shown).toContain(page);
        const numbers = shown.filter((one) => one !== "gap");
        expect(numbers).toEqual([...new Set(numbers)].toSorted((a, b) => a - b));
      }
  });
});

describe("the numbers of a slider", () => {
  it("go to the nearest step, inside the limits", () => {
    expect(snap(44, { min: 0, max: 100, step: 10 })).toBe(40);
    expect(snap(99, { min: 0, max: 95, step: 10 })).toBe(90);
    expect(snap(-3, { min: 5, max: 50, step: 5 })).toBe(5);
    expect(snap(0.31, { min: 0, max: 1, step: 0.1 })).toBe(0.3);
    expect(snap(7, { min: 10, max: 0, step: 1 })).toBe(10);
    expect(percentOf(30, { min: 20, max: 40, step: 1 })).toBe(50);
  });
});

describe("days", () => {
  it("exist or not", () => {
    expect(isDay("2028-02-29")).toBe(true);
    expect(isDay("2027-02-29")).toBe(false);
    expect(isDay("2027-13-01")).toBe(false);
    expect(isDay("27-01-01")).toBe(false);
  });

  it("go to the last day of a shorter month", () => {
    expect(addMonths("2027-01-31", 1)).toBe("2027-02-28");
    expect(addMonths("2027-01-31", -2)).toBe("2026-11-30");
    expect(addMonths("2028-02-29", 12)).toBe("2029-02-28");
  });

  it("make weeks that begin as they do in the region", () => {
    expect(weekdayOf("2026-12-28")).toBe(1);
    expect(firstDayOf("en-US")).toBe(7);
    expect(firstDayOf("en-GB")).toBe(1);
    const weeks = weeksOf("2026-12-24", 7);
    expect(weeks).toHaveLength(5);
    expect(weeks[0]?.slice(0, 3)).toEqual([undefined, undefined, "2026-12-01"]);
    expect(weeks.every((week) => week.length === 7)).toBe(true);
  });

  it("are written and read as people do", () => {
    expect(writeDay("2026-12-31", "en-US")).toBe("12/31/2026");
    expect(writeDay("2026-12-31", "de")).toBe("31.12.2026");
    expect(dayPattern("en-GB")).toBe("DD/MM/YYYY");
    const now = "2026-12-28";
    expect(readDay("31.12.2026", "de", now)).toBe("2026-12-31");
    expect(readDay("1/2/27", "en-US", now)).toBe("2027-01-02");
    expect(readDay("1/2/80", "en-GB", now)).toBe("1980-02-01");
    expect(readDay("24.12", "de", now)).toBe("2026-12-24");
    expect(readDay("2026-12-31", "de", now)).toBe("2026-12-31");
    expect(readDay("31/02/2026", "en-GB", now)).toBeUndefined();
    expect(readDay("tomorrow", "en", now)).toBeUndefined();
  });

  it("can be read back in every language", () => {
    for (const locale of ["en", "nb", "fr", "ja", "ar", "fa", "th", "ko", "hu", "he"])
      expect([locale, readDay(writeDay("2026-03-04", locale), locale)]).toEqual([
        locale,
        "2026-03-04",
      ]);
  });

  it("are those of the reader, also just after midnight", () => {
    expect(today(new Date(2026, 0, 5, 0, 1))).toBe("2026-01-05");
  });
});

describe("times", () => {
  it.each([
    ["14:30", "14:30"],
    ["1430", "14:30"],
    ["2.30 pm", "14:30"],
    ["2:30PM", "14:30"],
    ["12 am", "00:00"],
    ["12 pm", "12:00"],
    ["9", "09:00"],
    ["930", "09:30"],
    ["24:00", undefined],
    ["12:75", undefined],
    ["13 pm", undefined],
    ["soon", undefined],
    ["14:30 oslo", undefined],
  ])("reads %s", (text, time) => {
    expect(readTime(text, "en-US")).toBe(time);
  });

  it("can be read back in every language", () => {
    for (const locale of ["en", "en-GB", "nb", "ja", "ar", "ko", "zh-TW", "el", "hi"])
      for (const time of ["00:05", "09:30", "12:00", "23:55"])
        expect([
          locale,
          writeTime(time, locale),
          readTime(writeTime(time, locale), locale),
        ]).toEqual([locale, writeTime(time, locale), time]);
  });

  it("knows who counts to 24", () => {
    expect(halvesOf("en-US")).toEqual(["AM", "PM"]);
    expect(halvesOf("de")).toBeUndefined();
  });
});
