/** What the reader has changed: plain JSON, to save and to pass in the next time. */
import type { Sort } from "./sorting.js";

/** What the reader has changed in a data grid. It only has what is different. */
export interface GridState {
  /** The order of the rows. */
  readonly sort?: Sort;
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

/** The state with another order. Without one, it does not have the key. */
export const withSort = (state: GridState, sort: Sort): GridState => {
  const { sort: _, ...others } = state;
  return Object.keys(sort).length > 0 ? { ...others, sort } : others;
};
