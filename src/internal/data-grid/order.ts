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

/** The column to change places with. It is at the same edge, because the grid keeps those together. */
const neighborOf = (
  columns: readonly MovableColumn[],
  key: string,
  step: Step,
): MovableColumn | undefined => {
  const own = columns.find((column) => column.key === key);
  if (!own) return undefined;
  const group = columns.filter(({ canShow, side }) => canShow && side === own.side);
  return group[group.indexOf(own) + step];
};

/** Whether there is a place to go to. */
export const canMove = (columns: readonly MovableColumn[], key: string, step: Step): boolean =>
  neighborOf(columns, key, step) !== undefined;

/** The order with a column one place further. The checkboxes stay where they are. */
export const moved = (
  order: readonly string[],
  columns: readonly MovableColumn[],
  key: string,
  step: Step,
): readonly string[] => {
  const neighbor = neighborOf(columns, key, step);
  if (!neighbor) return order;
  const others = order.filter((one) => one !== key && one !== CHOOSE_KEY);
  const next = others.toSpliced(others.indexOf(neighbor.key) + (step === 1 ? 1 : 0), 0, key);
  const choose = order.indexOf(CHOOSE_KEY);
  return choose === -1 ? next : next.toSpliced(choose, 0, CHOOSE_KEY);
};
