/** Where a row of a data tree can go: what its menu offers, and whether it has one at all. */
import { whereIs } from "./data.js";
import type { DataTreeData, DataTreeRow, RowIndex } from "./data.js";
import { accepts, foldersFor } from "./moves.js";
import type { CanMove } from "./moves.js";

/** What the top is called among the folders. No row of an app has this id. */
export const TOP = "\u0000top";

interface Question {
  readonly index: RowIndex;
  readonly id: string;
  readonly canMove: CanMove | undefined;
}
/** Where a row can go now. */
export interface RowWays {
  /** Its place, from 0, and how many rows there are with it. */
  readonly place: number;
  readonly count: number;
  /** Whether it can have another place beside the same rows. */
  readonly canStay: boolean;
  /** What it can go into, as the rows of a tree. */
  readonly folders: DataTreeData;
  /** The one that it is in now. */
  readonly folder: string;
  /** Whether there is another one. */
  readonly canLeave: boolean;
}

const canStayIn = (question: Question, into: DataTreeRow | undefined): boolean =>
  (question.index.get(question.id)?.beside ?? 1) > 1 && accepts({ ...question, into });

/** The rows that can have others in them. It is asked for every row that shows, so it has them once. */
const FOLDERS = new WeakMap<RowIndex, readonly DataTreeRow[]>();
const foldersIn = (index: RowIndex): readonly DataTreeRow[] => {
  const folders =
    FOLDERS.get(index) ??
    [...index.values()]
      .map(({ row }) => row)
      .filter(({ children, total }) => children !== undefined || total !== undefined);
  FOLDERS.set(index, folders);
  return folders;
};
/** Whether there is any other place for a row. It stops at the first one. */
export const canGo = (question: Question): boolean => {
  const { id, index } = question;
  const found = index.get(id);
  if (!found) return false;
  const { parent } = found;
  if (canStayIn(question, parent)) return true;
  if (parent && accepts({ ...question, into: undefined })) return true;
  return foldersIn(index).some((into) => into !== parent && accepts({ ...question, into }));
};

/** Whether a row can go into another one of these than this. */
const hasOther = (folders: DataTreeData, folder: string): boolean =>
  folders.some(
    ({ children = [], disabled, id }) => (!disabled && id !== folder) || hasOther(children, folder),
  );
/** All of them, or nothing when the row has to stay. `top` is the name of the top. */
export const waysFor = (
  data: DataTreeData,
  question: Question,
  top: string,
): RowWays | undefined => {
  const where = whereIs(question.index, question.id);
  if (!where) return undefined;
  const parent = where.parents.at(-1);
  const canStay = canStayIn(question, parent);
  const folders = [
    ...(accepts({ ...question, into: undefined }) ? [{ id: TOP, name: top }] : []),
    ...foldersFor({ data, ...question }),
  ];
  const folder = parent?.id ?? TOP;
  const canLeave = hasOther(folders, folder);
  const count = question.index.get(question.id)?.beside ?? 1;
  return canStay || canLeave
    ? { place: where.index, count, canStay, folders, folder, canLeave }
    : undefined;
};
