/** Which rows of a data tree are checked, also when the app has not handed in all of them. */
import type { CheckRules, CheckState } from "../tree/checked.js";
import { countOf } from "./data.js";
import type { DataTreeData, DataTreeRow, RowIndex } from "./data.js";

/** The shortest way to say it. */
export interface CheckLists {
  /** The ids of what is checked. That of a parent also counts for everything in it. */
  readonly checked: readonly string[];
  /** The ids of what is in those, and is not checked. */
  readonly unchecked: readonly string[];
}
/** A row that changes, and what it becomes. */
export interface DataTreeChange<Row extends DataTreeRow = DataTreeRow> {
  /** The object that the app has handed in. */
  readonly row: Row;
  /** `mixed` is half checked: some of the rows in it are. */
  readonly state: CheckState;
}
/** What is known of one row. */
export interface RowCheck {
  readonly state: CheckState;
  /** What a row in it gets that is still to come. */
  readonly rest: boolean;
}
/** `true` or `false` by the id of a row. It also counts for what is in it, without its own mark. */
type Marks = ReadonlyMap<string, boolean>;

const marksOf = ({ checked, unchecked }: CheckLists): Map<string, boolean> =>
  new Map([
    ...checked.map((id) => [id, true] as const),
    ...unchecked.map((id) => [id, false] as const),
  ]);
/** Those that the app has handed in. */
const knownIn = (list: DataTreeData | undefined): readonly DataTreeRow[] =>
  (list ?? []).filter((row: DataTreeRow | undefined) => row !== undefined);
const isParent = (row: DataTreeRow): boolean => countOf(row.children, row.total) > 0;

const look = (
  data: DataTreeData,
  marks: Marks,
  { endsOnly, independent }: CheckRules,
): ReadonlyMap<string, RowCheck> => {
  const isFree = independent || endsOnly;
  const found = new Map<string, RowCheck>();
  const lookAt = (row: DataTreeRow, around: boolean): CheckState | undefined => {
    // Only the first row with an id counts.
    if (found.has(row.id)) return undefined;
    const own = marks.get(row.id) ?? (isFree ? false : around);
    // Its place in the order. The rows in it decide the rest.
    found.set(row.id, { state: own, rest: own });
    const known = knownIn(row.children);
    const states = known.map((one) => ({ one, state: lookAt(one, own) }));
    if (endsOnly && isParent(row)) found.set(row.id, { state: false, rest: false });
    else if (!isFree) {
      // One with the id of a row before it has no state, and does not show either.
      const counting = states.flatMap(({ one, state }) =>
        one.disabled || state === undefined ? [] : [state],
      );
      const isPartly = known.length < countOf(row.children, row.total);
      const isAll = (state: boolean): boolean =>
        counting.every((one) => one === state) && (own === state || !isPartly);
      if (counting.length > 0) {
        const state = isAll(true) || (isAll(false) ? false : "mixed");
        // With all of them there, what they have in common is what a new one gets.
        found.set(row.id, { state, rest: state === "mixed" ? own : state });
      }
    }
    return found.get(row.id)?.state;
  };
  for (const row of knownIn(data)) lookAt(row, false);
  return found;
};
/** Every row that the app has handed in, from top to bottom. */
export const checksOf = (
  data: DataTreeData,
  lists: CheckLists,
  rules: CheckRules,
): ReadonlyMap<string, RowCheck> => look(data, marksOf(lists), rules);

const shortest = (data: DataTreeData, marks: Marks, rules: CheckRules): CheckLists => {
  const found = look(data, marks, rules);
  const next = new Map<string, boolean>();
  const isFree = rules.independent || rules.endsOnly;
  const seen = new Set<string>();
  const add = (row: DataTreeRow, around: boolean): void => {
    const rest = found.get(row.id)?.rest ?? around;
    if (seen.has(row.id)) return;
    seen.add(row.id);
    if (rest !== (isFree ? false : around)) next.set(row.id, rest);
    for (const one of knownIn(row.children)) add(one, rest);
  };
  for (const row of knownIn(data)) add(row, false);
  // The app can know rows that it has not handed in yet.
  for (const [id, mark] of marks) if (!found.has(id)) next.set(id, mark);
  const idsOf = (wanted: boolean): readonly string[] =>
    [...next].filter(([, mark]) => mark === wanted).map(([id]) => id);
  return { checked: idsOf(true), unchecked: idsOf(false) };
};
/** The same, in the shortest way. */
export const listsOf = (data: DataTreeData, lists: CheckLists, rules: CheckRules): CheckLists =>
  shortest(data, marksOf(lists), rules);

/** What is checked after the reader presses a row. */
export const pressed = (
  data: DataTreeData,
  lists: CheckLists,
  id: string,
  rules: CheckRules,
): CheckLists => {
  const marks = marksOf(lists);
  const before = look(data, marks, rules);
  const find = (list: DataTreeData | undefined): DataTreeRow | undefined => {
    for (const row of knownIn(list)) {
      const found = row.id === id ? row : find(row.children);
      if (found) return found;
    }
    return undefined;
  };
  const row = find(data);
  if (!row || row.disabled || (rules.endsOnly && isParent(row))) return listsOf(data, lists, rules);
  marks.set(id, before.get(id)?.state !== true);
  /** What is in it follows, but what is disabled keeps what it had. */
  const follow = (parent: DataTreeRow): void => {
    for (const one of knownIn(parent.children)) {
      if (one.disabled) marks.set(one.id, before.get(one.id)?.rest ?? false);
      else {
        marks.delete(one.id);
        follow(one);
      }
    }
  };
  if (!rules.independent && !rules.endsOnly) follow(row);
  return shortest(data, marks, rules);
};

/** The rows that have another state than before, from top to bottom. */
export const changesBetween = (
  before: ReadonlyMap<string, RowCheck>,
  after: ReadonlyMap<string, RowCheck>,
  rows: RowIndex,
): readonly DataTreeChange[] =>
  [...rows].flatMap(([id, { row }]) => {
    const state = after.get(id)?.state;
    return state !== undefined && state !== before.get(id)?.state ? [{ row, state }] : [];
  });
