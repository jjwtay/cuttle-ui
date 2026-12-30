/** The order of the columns, and moving one of them. */
import { CHOOSE_KEY } from "./settings.js";

/** What this needs to know of a column. */
export interface OrderedColumn {
  readonly key: string;
  /** Its place in the data, when nobody has said another one. */
  readonly place: number;
}

/** What it needs to know to move one. */
export interface MovableColumn extends OrderedColumn {
  /** Whether there is something to show: not for an object without a format. */
  readonly canShow: boolean;
  /** The edge where it stays in view. */
  readonly side: "start" | "end" | undefined;
}

/** `-1` for the place before it, and `1` for the one after it. */
export type Step = -1 | 1;

/** All columns: first those that are named, with the checkboxes if they are, and then the others. */
export const orderOf = (
  columns: readonly OrderedColumn[],
  named: readonly string[],
): readonly string[] => {
  const usual = columns.toSorted((a, b) => a.place - b.place).map(({ key }) => key);
  const known = new Set([...usual, CHOOSE_KEY]);
  return [...new Set([...named.filter((key) => known.has(key)), ...usual])];
};

/** The columns that it can change places with, and itself. The grid keeps those at one edge together. */
export const groupOf = <Column extends MovableColumn>(
  columns: readonly Column[],
  key: string,
): readonly Column[] => {
  const own = columns.find((column) => column.key === key);
  return columns.filter(
    (column) => own && column.canShow && column.side === own.side && column.key !== CHOOSE_KEY,
  );
};

/** Whether there is a place to go to. */
export const canMove = (columns: readonly MovableColumn[], key: string, step: Step): boolean => {
  const group = groupOf(columns, key);
  const at = group.findIndex((column) => column.key === key);
  return at !== -1 && group[at + step] !== undefined;
};

/** The order with a column at another place among those of its group. The checkboxes stay where they are. */
export const movedTo = (
  order: readonly string[],
  columns: readonly MovableColumn[],
  key: string,
  place: number,
): readonly string[] => {
  const keys = groupOf(columns, key).map((column) => column.key);
  const from = keys.indexOf(key);
  const neighbor = keys[place];
  if (from === -1 || neighbor === undefined || place === from) return order;
  const others = order.filter((one) => one !== key && one !== CHOOSE_KEY);
  // Beside the one that it has passed last. What is hidden stays with the others.
  const next = others.toSpliced(others.indexOf(neighbor) + (place > from ? 1 : 0), 0, key);
  const choose = order.indexOf(CHOOSE_KEY);
  return choose === -1 ? next : next.toSpliced(choose, 0, CHOOSE_KEY);
};

/** The order with a column one place further. */
export const moved = (
  order: readonly string[],
  columns: readonly MovableColumn[],
  key: string,
  step: Step,
): readonly string[] => {
  const at = groupOf(columns, key).findIndex((column) => column.key === key);
  return at === -1 ? order : movedTo(order, columns, key, at + step);
};

/** Where a column is after it was moved, for a screen reader. `labels` can have another text. */
export const PLACE = "{place} of {count}";
