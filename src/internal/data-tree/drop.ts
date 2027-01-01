/** Where a dragged row of a data tree would go, by what is under the pointer. */
import { countOf, whereIs } from "./data.js";
import type { DataTreeRow } from "./data.js";
import { accepts } from "./moves.js";
import type { Question } from "./moves.js";

/** What is under the pointer. */
export interface Pointed {
  /** The id of that row. */
  readonly over: string;
  /** How far down it is there: from 0 at the top of the row to 1 at the bottom. */
  readonly part: number;
  /** Whether the rows in it show under it. */
  readonly isOpen: boolean;
}
export interface Drop {
  /** What it goes into. Nothing for the top. */
  readonly into: DataTreeRow | undefined;
  /** Its place there afterwards, from 0. */
  readonly place: number;
  /** Where that is, from the row under the pointer. */
  readonly side: "before" | "after" | "inside";
  /** Whether it is there already. */
  readonly isSame: boolean;
}

/** How much of a row, at the top and at the bottom, is for the place beside it. */
const EDGE = 0.28;

/** Nothing when it cannot go there. */
export const dropAt = (question: Question, { isOpen, over, part }: Pointed): Drop | undefined => {
  const { id, index } = question;
  const [from, found] = [whereIs(index, id), whereIs(index, over)];
  if (!from || !found) return undefined;
  const { index: at, parents, row } = found;
  const parent = parents.at(-1);
  const to = (into: DataTreeRow | undefined, place: number, side: Drop["side"]): Drop => {
    const isHere = into === from.parents.at(-1);
    // It leaves its own place, so what is below that goes up.
    const after = isHere && from.index < place ? place - 1 : place;
    return { into, place: after, side, isSame: isHere && after === from.index };
  };
  const isBeside = accepts({ ...question, into: parent });
  const edge = isBeside ? EDGE : 0;
  // Under an open row is the first one in it, and not the next one beside it.
  if (accepts({ ...question, into: row }) && part >= edge && (isOpen || part <= 1 - edge))
    return to(row, 0, "inside");
  if (!isBeside) return undefined;
  return part < 0.5 ? to(parent, at, "before") : to(parent, at + 1, "after");
};

/** Whether the row under the pointer opens when that stays there. What is in it may accept more. */
export const opensAt = ({ id, index }: Question, { isOpen, over, part }: Pointed): boolean => {
  const row = index.get(over)?.row;
  return (
    !isOpen &&
    over !== id &&
    countOf(row?.children, row?.total) > 0 &&
    part >= EDGE &&
    part <= 1 - EDGE
  );
};
