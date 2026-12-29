import { expect, it } from "vitest";

import {
  dayFrom,
  isLengthAllowed,
  writeLengths,
} from "../src/internal/date-range-picker/period.js";

it("counts the first and the last day", () => {
  expect(isLengthAllowed("2026-12-24", "2026-12-24", { min: 1, max: 1 })).toBe(true);
  expect(isLengthAllowed("2026-12-24", "2026-12-25", { max: 1 })).toBe(false);
  expect(isLengthAllowed("2026-12-24", "2027-01-03", { min: 11, max: 11 })).toBe(true);
  // Where the clock changes, a day does not have 24 hours.
  expect(isLengthAllowed("2026-03-01", "2026-03-31", { min: 31, max: 31 })).toBe(true);
  expect(isLengthAllowed("2026-12-24", "2030-12-24", {})).toBe(true);
});

it("writes which lengths are allowed", () => {
  expect(writeLengths({ min: 2, max: 14 })).toBe("2–14");
  expect(writeLengths({ min: 2 })).toBe("≥ 2");
  expect(writeLengths({ max: 14 })).toBe("≤ 14");
});

it("reads days, and days from today", () => {
  expect(dayFrom("2026-12-31", "2026-12-24")).toBe("2026-12-31");
  expect(dayFrom("-29", "2026-12-24")).toBe("2026-11-25");
  expect(dayFrom("0", "2026-12-24")).toBe("2026-12-24");
  expect(dayFrom("+8", "2026-12-24")).toBe("2027-01-01");
  for (const wrong of ["", "x", "1.5", "2026-02-30"]) expect(dayFrom(wrong)).toBe("");
});
