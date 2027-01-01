/** The data of a data tree, where each row is in it, and which rows show. */
import { pageAt } from "../page-at.js";
import type { Page } from "../page-at.js";

/** One row, with the rows in it. What else the app has in it is for the app. */
export interface DataTreeRow {
  /** Tells it apart in the entire tree. */
  readonly id: string;
  /** What a screen reader hears, and what typing goes to, whatever draws the row. */
  readonly name: string;
  /** Which component of the app draws it, and which form it has. */
  readonly kind?: string;
  /** The rows in it. With `total`, each is at its place, and what is still to come is missing. */
  readonly children?: DataTreeData;
  /** How many rows are in it, when `children` does not have all of them yet. */
  readonly total?: number;
  /** Whether it cannot be chosen or checked. It can still be opened. */
  readonly disabled?: boolean;
}
/** The rows in a parent, or those at the top. They may have more in them than we know. */
export type DataTreeData = readonly (
  | DataTreeRow
  | (DataTreeRow & Readonly<Record<string, unknown>>)
)[];

/** Where a row is. */
export interface RowPlace {
  readonly row: DataTreeRow;
  /** There is none at the top. */
  readonly parent: DataTreeRow | undefined;
  /** Its place in the parent, from 0. */
  readonly place: number;
  /** How many rows the parent has. */
  readonly beside: number;
}
/** The place of every row, by its id. */
export type RowIndex = ReadonlyMap<string, RowPlace>;

/** How many rows there are, with those that are still to come. */
export const countOf = (list: DataTreeData | undefined, total: number | undefined): number =>
  Math.max(list?.length ?? 0, total || 0);

/** Finds all rows, and which ids there are more than once. Only the first row with one counts. */
export const indexOf = (
  data: DataTreeData,
  total?: number,
): { readonly rows: RowIndex; readonly repeated: readonly string[] } => {
  const rows = new Map<string, RowPlace>();
  const repeated: string[] = [];
  const look = (list: DataTreeData, parent: DataTreeRow | undefined, beside: number): void => {
    // This goes past what is missing. An app can also have something empty there.
    list.forEach((row: DataTreeRow | undefined, place) => {
      if (!row) return;
      if (rows.has(row.id)) {
        repeated.push(row.id);
        return;
      }
      rows.set(row.id, { row, parent, place, beside });
      look(row.children ?? [], row, countOf(row.children, row.total));
    });
  };
  look(data, undefined, countOf(data, total));
  return { rows, repeated };
};

/** Where a row is, for an app that looks it up in its own data. `Row` is the type of its rows. */
export interface DataTreeRowDetail<Row extends DataTreeRow = DataTreeRow> {
  /** The object that the app has handed in. */
  readonly row: Row;
  /** The rows around it, from the top to its parent. Empty for a row at the top. */
  readonly parents: readonly Row[];
  /** Its place in its parent, or at the top, from 0. */
  readonly index: number;
}
/** The same for a parent, which there is none of at the top. */
export interface DataTreeParentDetail<Row extends DataTreeRow = DataTreeRow> {
  /** The object that the app has handed in. At the top there is none. */
  readonly row: Row | undefined;
  /** The rows around it, from the top to its own parent. */
  readonly parents: readonly Row[];
  /** Its place in its own parent, from 0. */
  readonly index: number | undefined;
}
/** Where the row with this id is. */
export const whereIs = (rows: RowIndex, id: string): DataTreeRowDetail | undefined => {
  const found = rows.get(id);
  if (!found) return undefined;
  const parents: DataTreeRow[] = [];
  for (let at = found.parent; at; at = rows.get(at.id)?.parent) parents.unshift(at);
  return { row: found.row, parents, index: found.place };
};
/** Where a parent is. Without one, it is about the top. */
export const whereIsParent = (
  rows: RowIndex,
  parent: DataTreeRow | undefined,
): DataTreeParentDetail =>
  (parent && whereIs(rows, parent.id)) ?? { row: undefined, parents: [], index: undefined };

/** What shows of the rows in one parent. */
export interface Level {
  /** There is none at the top. */
  readonly parent: DataTreeRow | undefined;
  readonly page: Page;
  readonly count: number;
  /** Each row on the page, or the place of one that is still to come. */
  readonly places: readonly (RowPlace | number)[];
}
/** Whether a pager is under it. */
export const hasPages = (level: Level | undefined): boolean => (level?.page.pages ?? 1) > 1;

/** What says which rows show. */
export interface Shown {
  readonly data: DataTreeData;
  readonly total: number | undefined;
  readonly index: RowIndex;
  /** The ids of the open rows. */
  readonly open: ReadonlySet<string>;
  /** How many rows a page has, or 0 for all of them. */
  readonly pageSize: number;
  /** The page of each parent, by its id. The top has no id. */
  readonly pages: ReadonlyMap<string | undefined, number>;
}
/** One page of each open parent that shows. An outer one comes before those in it. */
export const levelsOf = ({
  data,
  total,
  index,
  open,
  pageSize,
  pages,
}: Shown): readonly Level[] => {
  const levels: Level[] = [];
  const look = (parent: DataTreeRow | undefined, list: DataTreeData, count: number): void => {
    const page = pageAt({ count, size: pageSize, page: pages.get(parent?.id) ?? 1 });
    const places: (RowPlace | number)[] = [];
    for (let place = page.start; place < page.end; place += 1) {
      const row = list[place];
      const found = row && index.get(row.id);
      if (!row) places.push(place);
      // A row with the id of another one only shows there.
      else if (found?.parent === parent && found?.place === place) places.push(found);
    }
    levels.push({ parent, page, count, places });
    for (const one of places)
      if (typeof one !== "number" && open.has(one.row.id))
        look(one.row, one.row.children ?? [], countOf(one.row.children, one.row.total));
  };
  look(undefined, data, countOf(data, total));
  return levels;
};

/**
 * The row itself when it shows, or the next one beside it, or the one around it, and so on. The
 * index can be that from before a change, to find what is closest to a row that is gone.
 */
export const nearest = (
  id: string,
  index: RowIndex,
  isShown: (id: string) => boolean,
): string | undefined => {
  let at = index.get(id);
  while (at) {
    const { parent, place, row } = at;
    if (isShown(row.id)) return row.id;
    const beside = [...index.values()].filter(
      (one) => one.parent === parent && one.place >= place && isShown(one.row.id),
    );
    if (beside[0]) return beside[0].row.id;
    at = parent && index.get(parent.id);
  }
  return undefined;
};
