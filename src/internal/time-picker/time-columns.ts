/** What is in the lists to choose a time from. Has no DOM, so that it can be tested by itself. */
import { halvesOf, numbersOf, timeOf } from "./times.js";

/** The names of the lists, for a screen reader. */
export interface TimeNames {
  readonly hour: string;
  readonly minute: string;
  readonly second: string;
  readonly half: string;
}
/** What a list is about. `time` is for whole times. */
export type TimeUnit = "hour" | "minute" | "second" | "half" | "time";
/** What the lists follow. All times have seconds when there is a `secondStep`, and else none has. */
export interface TimeColumnOptions {
  /** The chosen time, or an empty text. */
  readonly value: string;
  /** Where the lists are without one. */
  readonly start: string;
  /** The first and the last time that are allowed, when there are any. */
  readonly limits: readonly string[];
  readonly isAllowed: (time: string) => boolean;
  readonly locale: string;
  readonly minuteStep: number;
  /** Without it there is no list of seconds. */
  readonly secondStep?: number | undefined;
  readonly names: TimeNames;
}
/** One choice. */
export interface TimeCell {
  readonly label: string;
  /** The whole time that it chooses, or an empty text when it cannot be chosen. */
  readonly time: string;
  /** Its number: an hour goes to 23, and the halves of the day are 0 and 1. */
  readonly value: number;
  readonly selected: boolean;
}
/** One list. */
export interface TimeColumn {
  readonly unit: TimeUnit;
  readonly name: string;
  readonly cells: readonly TimeCell[];
  /** The index of the one that the keyboard goes to first. */
  readonly reachable: number;
}

/** Whether a time is in the part of the day that a choice stands for. */
type IsInPart = (hour: number, minute: number, second: number) => boolean;
interface Choice {
  readonly label: string;
  readonly value: number;
  readonly time: string;
  readonly isInPart: IsInPart;
}

const two = (number: number): string => String(number).padStart(2, "0");
const stepOf = (step: number): number => Math.max(1, Math.min(60, Math.floor(step) || 1));
const steps = (step: number): readonly number[] =>
  Array.from({ length: Math.ceil(60 / stepOf(step)) }, (_, index) => index * stepOf(step));

/** The lists. A choice in one keeps what is chosen in the others. */
export const timeColumns = ({
  value,
  start,
  limits,
  isAllowed,
  locale,
  minuteStep,
  secondStep,
  names,
}: TimeColumnOptions): readonly TimeColumn[] => {
  const now = numbersOf(value || start);
  const [hour, minute, second] = now;
  const at = (toHour: number, toMinute: number, toSecond: number): string =>
    timeOf(toHour, toMinute, secondStep === undefined ? undefined : toSecond);
  const column = (unit: keyof TimeNames, choices: readonly Choice[]): TimeColumn => {
    const isNow = choices.map(({ isInPart }) => isInPart(...now));
    const cells = choices.map(({ label, value: number, time, isInPart }, index) => ({
      label,
      value: number,
      // This time, or the limit in the same part of the day.
      time: [time, ...limits].find((one) => isInPart(...numbersOf(one)) && isAllowed(one)) ?? "",
      selected: value !== "" && isNow[index] === true,
    }));
    const before = choices.findLastIndex(
      ({ time }, index) => cells[index]?.time !== "" && time <= at(...now),
    );
    const current = isNow.findIndex((one, index) => one && cells[index]?.time !== "");
    const first = cells.findIndex(({ time }) => time !== "");
    return {
      unit,
      name: names[unit],
      cells,
      reachable: [current, before, first].find((one) => one >= 0) ?? -1,
    };
  };

  const halves = halvesOf(locale);
  const hours = Array.from({ length: halves ? 12 : 24 }, (_, index) => {
    const to = halves && hour >= 12 ? index + 12 : index;
    return {
      // As people say it: 9 AM, but 09:00.
      label: halves ? String(index || 12) : two(index),
      value: to,
      time: at(to, minute, second),
      isInPart: (one: number): boolean => one === to,
    };
  });
  const minutes = steps(minuteStep).map((to) => ({
    label: two(to),
    value: to,
    time: at(hour, to, second),
    isInPart: (one: number, other: number): boolean => one === hour && other === to,
  }));
  const seconds = steps(secondStep ?? 1).map((to) => ({
    label: two(to),
    value: to,
    time: at(hour, minute, to),
    isInPart: (one: number, other: number, last: number): boolean =>
      one === hour && other === minute && last === to,
  }));
  const parts = (halves ?? []).map((label, index) => ({
    label,
    value: index,
    time: at((hour % 12) + index * 12, minute, second),
    isInPart: (one: number): boolean => (one >= 12 ? 1 : 0) === index,
  }));
  return [
    column("hour", hours),
    column("minute", minutes),
    ...(secondStep === undefined ? [] : [column("second", seconds)]),
    ...(halves ? [column("half", parts)] : []),
  ];
};
