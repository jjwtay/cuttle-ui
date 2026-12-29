/** What the reader has changed: plain JSON, to save and to pass in the next time. */
import type { Filters } from "./filtering.js";
import type { Sort } from "./sorting.js";

/** What the reader has changed in a data grid. It only has what is different. */
export interface GridState {
  /** The order of the rows. */
  readonly sort?: Sort;
  /** A query of MongoDB for each key that has a filter. */
  readonly filters?: Filters;
  /** The columns that were hidden or shown. */
  readonly visible?: Readonly<Record<string, boolean>>;
  /** The columns that come first. */
  readonly columnOrder?: readonly string[];
  /** The widths of columns in pixels. */
  readonly widths?: Readonly<Record<string, number>>;
  /** How many rows a page has. */
  readonly pageSize?: number;
}

/** What `cuttle-state` of a data grid says. */
export interface GridStateDetail {
  /** All of what the reader has changed. */
  readonly state: GridState;
}

/** What `cuttle-sort` of a data grid says. */
export interface GridSortDetail {
  /** The new order. Empty when the rows are not sorted any longer. */
  readonly sort: Sort;
}

/** What `cuttle-filter` of a data grid says. */
export interface GridFilterDetail {
  /** All filters, with the new one. Empty when there are none any longer. */
  readonly filters: Filters;
}

/** What `cuttle-resize` of a data grid says. */
export interface GridResizeDetail {
  /** The key of the column. */
  readonly key: string;
  /** Its new width in pixels. */
  readonly width: number;
}

/** What `cuttle-load` of a data grid says. */
export interface GridLoadDetail {
  /** The first row that is needed, counted from 0, and the last one. */
  readonly first: number;
  readonly last: number;
  /** The order of the rows. */
  readonly sort: Sort;
  /** A query of MongoDB for each key that has a filter. All together they are one query. */
  readonly filters: Filters;
  /** Says when the rows are no longer needed. Give it to `fetch`. */
  readonly signal: AbortSignal;
  /** Shows the rows from the first one on, and how many there are in all. Does nothing when they are no longer needed. */
  readonly show: (rows: readonly object[], total: number) => void;
}

/** What `cuttle-page` of a data grid says. */
export interface GridPageDetail {
  /** The number of the page, from 1. */
  readonly page: number;
  /** How many rows a page has. */
  readonly pageSize: number;
}

/** The state with another width for a column. */
export const withWidth = (state: GridState, { key, width }: GridResizeDetail): GridState => ({
  ...state,
  widths: { ...state.widths, [key]: width },
});

/** The state with another order. Without one, it does not have the key. */
export const withSort = (state: GridState, sort: Sort): GridState => {
  const { sort: _, ...others } = state;
  return Object.keys(sort).length > 0 ? { ...others, sort } : others;
};
