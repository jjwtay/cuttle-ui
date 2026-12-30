/** Moves a column among the others, in the state of the reader. */
import type { GridState } from "./state.js";

/** What this needs to know of a column. */
export interface MovableColumn {
  readonly key: string;
  /** Whether there is something to show: not for an object without a format. */
  readonly canShow: boolean;
  /** The edge where it stays in view. */
  readonly side: "start" | "end" | undefined;
}

/** `-1` for the place before it, and `1` for the one after it. */
export type Step = -1 | 1;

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

/** The state with a column one place further. */
export const moved = (
  state: GridState,
  columns: readonly MovableColumn[],
  key: string,
  step: Step,
): GridState => {
  const neighbor = neighborOf(columns, key, step);
  if (!neighbor) return state;
  const others = columns.map((column) => column.key).filter((one) => one !== key);
  const at = others.indexOf(neighbor.key) + (step === 1 ? 1 : 0);
  return { ...state, columnOrder: others.toSpliced(at, 0, key) };
};
