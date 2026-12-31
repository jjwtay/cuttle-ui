/** Where the numbers of the round clock are. Has no DOM, so that it can be tested by itself. */
import type { TimeColumn } from "./time-columns.js";

/** How large it is, in pixels: across, and from the middle to the numbers. */
export const FACE = { size: 236, outer: 94, inner: 62 } as const;
/** So many numbers fit beside each other in one ring. */
const FIT = 15;

/** One number on it. */
export interface ClockMark {
  /** How far around, from 0 to 1. */
  readonly turn: number;
  /** Whether it is in the second ring: with 24 hours those after noon, and midnight. */
  readonly inner: boolean;
  /** Whether there is no room to write it. It can still be chosen. */
  readonly minor: boolean;
}

/** The numbers of the hours, the minutes or the seconds. */
export const clockMarks = ({ unit, cells }: Pick<TimeColumn, "unit" | "cells">): ClockMark[] =>
  cells.map(({ value }) =>
    unit === "hour"
      ? {
          turn: (value % 12) / 12,
          inner: cells.length > 12 && (value === 0 || value > 12),
          minor: false,
        }
      : { turn: value / 60, inner: false, minor: cells.length > FIT && value % 5 !== 0 },
  );

/** The index of the number at a point, with its distance from the middle. */
export const markAt = (marks: readonly ClockMark[], x: number, y: number): number => {
  const turn = (Math.atan2(x, -y) / (2 * Math.PI) + 1) % 1;
  const isInner =
    marks.some(({ inner }) => inner) && Math.hypot(x, y) < (FACE.outer + FACE.inner) / 2;
  const away = marks.map((mark) => {
    const distance = Math.abs(mark.turn - turn);
    return mark.inner === isInner ? Math.min(distance, 1 - distance) : Infinity;
  });
  return away.indexOf(Math.min(...away));
};
