/** The parts of the player that have no page: its clock, its texts, its times and its types. */
import { describe, expect, expectTypeOf, it } from "vitest";

import { Clock } from "../src/internal/player/clock.js";
import type { ClockState } from "../src/internal/player/clock.js";
import { barsPath } from "../src/internal/player/bars.js";
import { fitPeriod, roundIn, stepFrom } from "../src/internal/player/period.js";
import { ticksOf } from "../src/internal/player/ticks.js";
import {
  needsSeconds,
  spanText,
  speedText,
  tickText,
  timeParts,
  timeText,
} from "../src/internal/player/words.js";
import { momentIn, timeOfMomentIn } from "../src/internal/time/moments-in.js";
import type {
  CuttlePlayer,
  PlayerLabels,
  PlayerMark,
  PlayerPeriodDetail,
  PlayerTimeDetail,
} from "../src/player.js";

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const MIDNIGHT = Date.parse("2026-12-29T00:00Z");

/** A clock whose frames come when the test says so. */
const clockWith = (
  given: Partial<ClockState> = {},
): {
  state: ClockState & { time: number; isHeld: boolean };
  clock: Clock;
  sent: number[];
  frame: (now: number) => void;
  ends: () => number;
} => {
  const state = { time: 0, start: 0, end: 10_000, speed: 10, loop: false, isHeld: false, ...given };
  const sent: number[] = [];
  const waiting: FrameRequestCallback[] = [];
  let ends = 0;
  const clock = new Clock({
    read: () => state,
    move: (time) => {
      state.time = time;
      sent.push(time);
    },
    over: () => (ends += 1),
    frame: (callback) => waiting.push(callback),
    cancel: () => waiting.splice(0),
  });
  const frame = (now: number): void => {
    for (const callback of waiting.splice(0)) callback(now);
  };
  return { state, clock, sent, frame, ends: () => ends };
};

describe("the clock", () => {
  it("counts the time that has gone by, and not the frames", () => {
    const { clock, sent, frame } = clockWith();
    clock.start();
    for (const now of [500, 516, 616, 617]) frame(now);
    expect(sent).toEqual([160, 1160, 1170]);
  });
  it("is as slow as it is told, also when a frame is less than a millisecond", () => {
    const { clock, state, frame } = clockWith({ speed: 0.01 });
    clock.start();
    for (let now = 0; now <= 1000; now += 10) frame(now);
    expect(state.time).toBe(10);
  });
  it("always sends the last moment, and stops there", () => {
    const { clock, sent, frame, ends } = clockWith({ speed: 100 });
    clock.start();
    for (const now of [0, 60, 120, 180]) frame(now);
    expect(sent).toEqual([6000, 10_000]);
    expect([clock.isRunning, ends()]).toEqual([false, 1]);
  });
  it("starts again at the end, and sends both", () => {
    const { clock, sent, frame, ends } = clockWith({ speed: 100, loop: true, start: 1000 });
    clock.start();
    for (const now of [0, 60, 120, 180, 190]) frame(now);
    expect(sent).toEqual([6000, 10_000, 1000, 2000]);
    expect([clock.isRunning, ends()]).toEqual([true, 0]);
  });
  it("stands still while it is held, and does not catch up", () => {
    const { clock, state, sent, frame } = clockWith();
    clock.start();
    frame(0);
    state.isHeld = true;
    frame(500);
    state.isHeld = false;
    frame(510);
    expect(sent).toEqual([100]);
  });
  it("goes on where it was after a rest", () => {
    const { clock, sent, frame } = clockWith({ end: DAY });
    clock.start();
    frame(0);
    clock.rest();
    frame(60_000);
    frame(60_010);
    expect(sent).toEqual([100]);
    // Such as after the computer slept, when nobody says so.
    frame(600_000);
    expect(sent).toEqual([100, 10_100]);
  });
  it("goes on from where someone else has moved it", () => {
    const { clock, state, sent, frame } = clockWith();
    clock.start();
    frame(0);
    state.time = 5000;
    frame(10);
    expect(sent).toEqual([5100]);
    clock.stop();
    frame(20);
    expect(sent).toEqual([5100]);
  });
});

/** Where a key goes to. */
const from50 = (key: string): number | undefined =>
  stepFrom(key, 50, { min: 0, max: 1000, step: 10 });
/** Where the mouse leaves an edge that it lets go at this minute, in steps of an hour. */
const roundAt = (minute: number, zone = "UTC"): number => {
  const limits = { min: MIDNIGHT + 7 * MINUTE, max: MIDNIGHT + DAY, step: HOUR };
  return (roundIn(MIDNIGHT + minute * MINUTE, zone, limits) - MIDNIGHT) / MINUTE;
};
describe("the period", () => {
  const limits = { min: 0, max: 100, step: 10 };
  it("keeps at least one step", () => {
    expect(fitPeriod({ start: 20, end: 60 }, { start: 58 }, limits)).toEqual({
      start: 50,
      end: 60,
    });
    expect(fitPeriod({ start: 20, end: 60 }, { end: 5 }, limits)).toEqual({ start: 20, end: 30 });
    expect(fitPeriod({ start: 20, end: 60 }, { end: 500 }, limits)).toEqual({
      start: 20,
      end: 100,
    });
  });
  it("moves as a whole when a field goes past the other", () => {
    const isWhole = true;
    expect(fitPeriod({ start: 20, end: 40 }, { start: 60 }, { ...limits, isWhole })).toEqual({
      start: 60,
      end: 80,
    });
    expect(fitPeriod({ start: 20, end: 40 }, { start: 95 }, { ...limits, isWhole })).toEqual({
      start: 90,
      end: 100,
    });
    expect(fitPeriod({ start: 60, end: 80 }, { end: 30 }, { ...limits, isWhole })).toEqual({
      start: 10,
      end: 30,
    });
  });
  it("is round for the mouse, on the clock of the time zone, and can still be the ends", () => {
    expect(roundAt(80)).toBe(60);
    expect(roundAt(95)).toBe(120);
    expect(roundAt(80, "Asia/Kolkata")).toBe(90);
    expect(roundAt(8)).toBe(7);
    expect(roundAt(9999)).toBe(24 * 60);
  });
  it("goes in steps with the keyboard", () => {
    expect(["ArrowRight", "ArrowUp", "ArrowLeft", "ArrowDown"].map(from50)).toEqual([
      60, 60, 40, 40,
    ]);
    expect(["PageUp", "PageDown", "Home", "End", "a"].map(from50)).toEqual([
      150,
      0,
      0,
      1000,
      undefined,
    ]);
  });
});

describe("the texts", () => {
  it("say a speed as time in a second", () => {
    expect(speedText(3600, "en", "long")).toBe("1 hour per second");
    expect(speedText(1800, "en", "long")).toBe("30 minutes per second");
    expect(speedText(1800, "en", "short")).toBe("30 min/s");
    expect(speedText(90, "en", "long")).toBe("90 seconds per second");
    expect(speedText(172_800, "en", "long")).toBe("2 days per second");
    expect(speedText(0.5, "en", "long")).toBe("0.5 seconds per second");
    expect(speedText(1800, "de", "long")).toBe("30 Minuten pro Sekunde");
  });
  it("say how much shows", () => {
    expect(spanText(HOUR, "en")).toBe("1 hour");
    expect(spanText(3 * HOUR, "nb")).toBe("3 timer");
    expect(spanText(90 * MINUTE, "en")).toBe("90 minutes");
    expect(spanText(2 * DAY, "en")).toBe("2 days");
  });
  it("have seconds when the steps have, or when it is slow", () => {
    expect(needsSeconds({ step: MINUTE, speed: 3600 })).toBe(false);
    expect(needsSeconds({ step: 15 * SECOND, speed: 3600 })).toBe(true);
    expect(needsSeconds({ step: MINUTE, speed: 1 })).toBe(true);
    const text = (seconds: boolean): string =>
      timeText(MIDNIGHT + 15 * SECOND, { language: "en-GB", zone: "Europe/Oslo", seconds });
    expect(text(false)).toBe("29 Dec 2026, 01:00");
    expect(text(true)).toBe("29 Dec 2026, 01:00:15");
  });
});

describe("the day and the time apart", () => {
  it.each([
    ["en-GB", "29 Dec 2026,", "14:30"],
    ["en-US", "Dec 29, 2026,", "2:30 PM"],
    ["de", "29.12.2026,", "14:30"],
    ["ja", "2026/12/29", "14:30"],
  ])("can go on two lines in %s", (language, day, time) => {
    const words = { language, zone: "UTC", seconds: false };
    const parts = timeParts(MIDNIGHT + 14.5 * HOUR, words);
    expect(parts.map((part) => part.replaceAll(/\s/g, " ").trim())).toEqual([day, time]);
    expect(parts.join("")).toBe(timeText(MIDNIGHT + 14.5 * HOUR, words));
  });
});

describe("a time in a time zone", () => {
  it.each(["UTC", "Europe/Oslo", "America/New_York", "Asia/Kolkata", "Pacific/Auckland"])(
    "is the same after it was in a field, in %s",
    (zone) => {
      for (const time of [MIDNIGHT, MIDNIGHT + 13 * HOUR, Date.parse("2026-07-01T10:30Z")])
        expect(timeOfMomentIn(momentIn(time, zone, false), zone)).toBe(time);
    },
  );
  it("has seconds or not", () => {
    expect(momentIn(MIDNIGHT + 75 * SECOND, "Europe/Oslo", true)).toBe("2026-12-29T01:01:15");
    expect(momentIn(MIDNIGHT + 75 * SECOND, "Europe/Oslo", false)).toBe("2026-12-29T01:01");
  });
  it("is there also when the clocks change", () => {
    // 2:30 does not exist on that day, and on the other day it is there twice.
    expect(timeOfMomentIn("2026-03-29T02:30", "Europe/Oslo")).toBe(Date.parse("2026-03-29T01:30Z"));
    expect(timeOfMomentIn("2026-10-25T02:30", "Europe/Oslo")).toBe(Date.parse("2026-10-25T00:30Z"));
    expect(timeOfMomentIn("", "Europe/Oslo")).toBeNaN();
  });
});

/** The texts under a timeline. */
const shown = (min: number, max: number, most: number, zone = "UTC"): string[] => {
  const { times, step } = ticksOf({ min, max, most, zone });
  return times.map((time) => tickText(time, { language: "en-GB", zone, step }));
};
describe("the times on the timeline", () => {
  it("are round, and not more than there is room for", () => {
    expect(shown(MIDNIGHT, MIDNIGHT + DAY, 8)).toEqual(
      ["29 Dec", "03:00", "06:00", "09:00", "12:00", "15:00", "18:00", "21:00", "30 Dec"].slice(
        1,
        8,
      ),
    );
    expect(shown(MIDNIGHT, MIDNIGHT + DAY, 4)).toEqual(["06:00", "12:00", "18:00"]);
    expect(shown(MIDNIGHT + 7 * MINUTE, MIDNIGHT + 41 * MINUTE, 5)).toEqual([
      "00:10",
      "00:20",
      "00:30",
      "00:40",
    ]);
    expect(shown(MIDNIGHT, MIDNIGHT + 40 * SECOND, 5)).toEqual([
      "00:00:10",
      "00:00:20",
      "00:00:30",
    ]);
  });
  it("are days, months and years when it is long", () => {
    expect(shown(MIDNIGHT, MIDNIGHT + 5 * DAY, 6)).toEqual(["30 Dec", "31 Dec", "1 Jan", "2 Jan"]);
    expect(shown(MIDNIGHT, MIDNIGHT + 2 * DAY, 5)).toEqual(["12:00", "30 Dec", "12:00"]);
    expect(shown(MIDNIGHT, MIDNIGHT + 150 * DAY, 6)).toEqual([
      "Jan 2027",
      "Feb 2027",
      "Mar 2027",
      "Apr 2027",
      "May 2027",
    ]);
    expect(shown(MIDNIGHT, MIDNIGHT + 4 * 365 * DAY, 5)).toEqual(["2027", "2028", "2029", "2030"]);
  });
  it("follow the days of the time zone, also when the clocks change", () => {
    const day = Date.parse("2026-03-28T23:00Z");
    expect(shown(day, day + DAY, 4, "Europe/Oslo")).toEqual(["06:00", "12:00", "18:00", "30 Mar"]);
  });
  it("are few, whatever it gets", () => {
    expect(ticksOf({ min: 0, max: 0, most: 5, zone: "UTC" }).times).toEqual([]);
    expect(ticksOf({ min: 0, max: 1, most: 5, zone: "UTC" }).times.length).toBeLessThan(6);
    expect(
      ticksOf({ min: 0, max: 5000 * 365 * DAY, most: 5, zone: "UTC" }).times.length,
    ).toBeLessThan(6);
  });
});

describe("the bars", () => {
  it("are one drawing, as high as the highest", () => {
    expect(barsPath([1, 2])).toBe("M0 100V50H1V100ZM1 100V0H2V100Z");
    expect(barsPath([0, 4])).toBe("M1 100V0H2V100Z");
  });
  it("leave out what is no height", () => {
    expect(barsPath([])).toBe("");
    expect(barsPath([0, 0])).toBe("");
    expect(barsPath([Number.NaN, -1, 5])).toBe("M2 100V0H3V100Z");
  });
});

it("has these types", () => {
  expectTypeOf<PlayerTimeDetail>().toEqualTypeOf<{
    readonly time: number;
    readonly from: number;
  }>();
  expectTypeOf<PlayerPeriodDetail>().toEqualTypeOf<{
    readonly start: number;
    readonly end: number;
  }>();
  expectTypeOf<CuttlePlayer["time"]>().toEqualTypeOf<number | undefined>();
  expectTypeOf<CuttlePlayer["speeds"]>().toEqualTypeOf<readonly number[]>();
  expectTypeOf<CuttlePlayer["marks"]>().toEqualTypeOf<readonly PlayerMark[]>();
  expectTypeOf<CuttlePlayer["labels"]>().toEqualTypeOf<Partial<PlayerLabels>>();
  expectTypeOf<CuttlePlayer["play"]>().toEqualTypeOf<() => void>();
  // Only its methods and the reader change it.
  expectTypeOf<Pick<CuttlePlayer, "playing" | "from">>().toEqualTypeOf<{
    readonly playing: boolean;
    readonly from: number;
  }>();
});
