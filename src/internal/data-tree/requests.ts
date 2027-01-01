/** Which rows a data tree asks for. It asks once, for as long as the reader stays there. */
import type { Level } from "./data.js";

/** The first and the last place, from 0. */
export interface RowRange {
  readonly first: number;
  readonly last: number;
}
/** What the app was asked for and has not handed in yet, by the id of the parent. */
export type OpenRequests = ReadonlyMap<string | undefined, RowRange>;

/** See `requestsFor`. */
export interface Requests {
  readonly open: OpenRequests;
  /** What to ask for now. */
  readonly ask: readonly (RowRange & { readonly level: Level })[];
  /** Where everything has come. */
  readonly done: readonly Level[];
}

/** What to do for the rows that show now, after what was asked for before. */
export const requestsFor = (before: OpenRequests, levels: readonly Level[]): Requests => {
  const open = new Map<string | undefined, RowRange>();
  const ask: (RowRange & { readonly level: Level })[] = [];
  const done: Level[] = [];
  for (const level of levels) {
    const { page, parent, places } = level;
    const asked = before.get(parent?.id);
    const missing = places.filter((one) => typeof one === "number");
    const [first, last] = [missing[0], missing.at(-1)];
    if (first === undefined || last === undefined) {
      // On another page, the reader did not wait for it.
      if (asked && asked.first >= page.start && asked.last < page.end) done.push(level);
    } else if (asked && asked.first <= first && asked.last >= last) open.set(parent?.id, asked);
    else {
      open.set(parent?.id, { first, last });
      ask.push({ level, first, last });
    }
  }
  return { open, ask, done };
};
