/** The data of a data tree, and where each row is in it. */

/** One row, with the rows in it. What else the app has in it is for the app. */
export interface DataTreeRow {
  /** Tells it apart in the entire tree. */
  readonly id: string;
  /** What a screen reader hears, and what typing goes to, whatever draws the row. */
  readonly name: string;
  /** Which component of the app draws it, and which form it has. */
  readonly kind?: string;
  /** The rows in it. */
  readonly children?: DataTreeData;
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

/** Finds all rows, and which ids there are more than once. Only the first row with one counts. */
export const indexOf = (
  data: DataTreeData,
): { readonly rows: RowIndex; readonly repeated: readonly string[] } => {
  const rows = new Map<string, RowPlace>();
  const repeated: string[] = [];
  const look = (list: DataTreeData, parent: DataTreeRow | undefined): void => {
    for (const [place, row] of list.entries()) {
      if (rows.has(row.id)) {
        repeated.push(row.id);
        continue;
      }
      rows.set(row.id, { row, parent, place, beside: list.length });
      look(row.children ?? [], row);
    }
  };
  look(data, undefined);
  return { rows, repeated };
};

/** The rows of a parent without those that are somewhere else too. */
export const placesIn = (
  index: RowIndex,
  list: DataTreeData,
  parent: DataTreeRow | undefined,
): readonly RowPlace[] =>
  list.flatMap(({ id }, place) => {
    const found = index.get(id);
    return found?.parent === parent && found?.place === place ? [found] : [];
  });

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
    const { parent, place } = at;
    const beside = [...index.values()].filter(
      (one) => one.parent === parent && one.place >= place && isShown(one.row.id),
    );
    if (beside[0]) return beside[0].row.id;
    at = parent && index.get(parent.id);
  }
  return undefined;
};
