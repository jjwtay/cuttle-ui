/** Where a row of a data tree can go, and what follows from it. The app changes the data itself. */
import type { CheckRules } from "../tree/checked.js";
import { changesBetween, checksOf, listsOf } from "./checks.js";
import type { CheckLists, DataTreeChange } from "./checks.js";
import { countOf, whereIs } from "./data.js";
import type { DataTreeData, DataTreeRow, DataTreeRowDetail, RowIndex } from "./data.js";

/**
 * Says whether a row can go into another one, or to the top, where `into` is `undefined`. It is only
 * asked about rows with `children` or `total`, and also about the parent that the row is in, for
 * another place there.
 */
export type CanMove<Row extends DataTreeRow = DataTreeRow> = {
  ask(row: Row, into: Row | undefined): boolean;
}["ask"];

/** What `cuttle-move` of a data tree says. */
export interface DataTreeMoveDetail<Row extends DataTreeRow = DataTreeRow> extends CheckLists {
  /** The rows that move, and where they are now. There is one, and later there can be several. */
  readonly items: readonly DataTreeRowDetail<Row>[];
  /** The rows around the new place, from the top to its parent. Empty for a place at the top. */
  readonly parents: readonly Row[];
  /** The place there afterwards, from 0. */
  readonly index: number;
  /** The row above that place. There is none at the start, or when it is still to come. */
  readonly before: Row | undefined;
  /** The row below that place. */
  readonly after: Row | undefined;
  /** With `multiple`, the rows around it that get another state by this, such as half checked. */
  readonly changes: readonly DataTreeChange<Row>[];
}

/** What is asked about one row. */
export interface Question {
  readonly index: RowIndex;
  readonly id: string;
  readonly canMove: CanMove | undefined;
}
/** Whether a row can go into another one, and never into itself or something in it. */
export const accepts = ({
  canMove,
  id,
  index,
  into,
}: Question & { readonly into: DataTreeRow | undefined }): boolean => {
  const found = index.get(id);
  if (!found) return false;
  for (let at = into; at; at = index.get(at.id)?.parent) if (at.id === id) return false;
  // What has a list can have rows, also when that is empty.
  const isOpenTo = !into || into.children !== undefined || into.total !== undefined;
  return isOpenTo && (canMove?.(found.row, into) ?? true);
};

/** The rows that it can go into, with those around them, which cannot be chosen. */
export const foldersFor = ({
  data,
  ...question
}: Question & { readonly data: DataTreeData }): DataTreeData =>
  data.flatMap((row: DataTreeRow | undefined) => {
    if (!row || row.id === question.id) return [];
    const children = foldersFor({ data: row.children ?? [], ...question });
    const isFolder = accepts({ ...question, into: row });
    if (!isFolder && children.length === 0) return [];
    const { id, name } = row;
    return [
      { id, name, ...(children.length > 0 && { children }), ...(!isFolder && { disabled: true }) },
    ];
  });

/** The rows in one parent. */
interface List {
  readonly data: DataTreeData;
  readonly total: number | undefined;
}
/** Changes the rows in one parent, which is the last one of these. */
const changed = (
  list: List,
  parents: readonly DataTreeRow[],
  change: (list: List) => List,
): List => {
  const [parent, ...others] = parents;
  if (!parent) return change(list);
  const data = list.data.map((row: DataTreeRow | undefined) => {
    if (row?.id !== parent.id) return row as DataTreeRow;
    const inside = changed({ data: row.children ?? [], total: row.total }, others, change);
    const { total: _total, ...rest } = row;
    return {
      ...rest,
      children: inside.data,
      ...(inside.total !== undefined && { total: inside.total }),
    };
  });
  return { data, total: list.total };
};
const without = ({ data, total }: List, place: number): List => ({
  data: data.toSpliced(place, 1),
  total: total === undefined ? undefined : total - 1,
});
const withRow = ({ data, total }: List, place: number, row: DataTreeRow): List => {
  const next = data.slice();
  // Past the end, everything between is still to come.
  if (place > next.length) next[place] = row;
  else next.splice(place, 0, row);
  return { data: next, total: total === undefined ? undefined : total + 1 };
};

interface Move extends Question {
  readonly data: DataTreeData;
  readonly total: number | undefined;
  readonly into: DataTreeRow | undefined;
  /** Its place there afterwards, from 0. */
  readonly place: number;
  /** What is checked now, with `multiple`. */
  readonly checks: { readonly lists: CheckLists; readonly rules: CheckRules } | undefined;
}
/** The lists with which the row stays checked or not, now and at its new place. */
const keeping = (
  { data, id, into }: Move,
  { lists, rules }: NonNullable<Move["checks"]>,
): CheckLists => {
  if (rules.independent || rules.endsOnly) return lists;
  const shortest = listsOf(data, lists, rules);
  const states = checksOf(data, shortest, rules);
  const own = states.get(id)?.rest ?? false;
  const around = (into && states.get(into.id)?.rest) ?? false;
  const name = own ? "checked" : "unchecked";
  if (own === around || shortest[name].includes(id)) return shortest;
  return { ...shortest, [name]: [...shortest[name], id] };
};

/** What the app hears. Nothing, when the row cannot go there, or is there already. */
export const moveOf = (move: Move): DataTreeMoveDetail | undefined => {
  const { checks, data, id, index, into, total } = move;
  const from = whereIs(index, id);
  if (!from || !accepts(move)) return undefined;
  const isSame = from.parents.at(-1) === into;
  const list = into ? { data: into.children ?? [], total: into.total } : { data, total };
  const others = isSame ? without(list, from.index) : list;
  const place = Math.max(0, Math.min(move.place, countOf(others.data, others.total)));
  if (isSame && place === from.index) return undefined;
  const around = into && whereIs(index, into.id);
  const parents = around ? [...around.parents, around.row] : [];
  const lists = checks ? keeping(move, checks) : { checked: [], unchecked: [] };
  const detail = {
    items: [from],
    parents,
    index: place,
    before: others.data[place - 1],
    after: others.data[place],
    ...lists,
  };
  if (!checks) return { ...detail, changes: [] };
  // What the app will hand in, only to know what becomes of the rows around it.
  const left = changed({ data, total }, from.parents, (one) => without(one, from.index));
  const next = changed(left, parents, (one) => withRow(one, place, from.row));
  const before = checksOf(data, checks.lists, checks.rules);
  const after = checksOf(next.data, lists, checks.rules);
  return { ...detail, changes: changesBetween(before, after, index) };
};
