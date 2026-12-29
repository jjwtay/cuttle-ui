/** Calculates which rows are chosen. Rows that do not show stay chosen. */

/** What tells a row apart. */
export type RowKey = string | number;

/** Whether a value can tell a row apart. */
export const isRowKey = (value: unknown): value is RowKey =>
  typeof value === "string" || typeof value === "number";

/** Adds a range of rows, or removes it. */
export const withRange = (
  chosen: readonly RowKey[],
  keys: readonly unknown[],
  { from, to, on }: { from: number; to: number; on: boolean },
): readonly RowKey[] => {
  const range = keys.slice(Math.min(from, to), Math.max(from, to) + 1).filter(isRowKey);
  if (on) return [...new Set([...chosen, ...range])];
  const gone = new Set(range);
  return chosen.filter((key) => !gone.has(key));
};

/** Whether all of these are chosen, some of them, or none. */
export const chosenIn = (
  chosen: ReadonlySet<RowKey>,
  keys: readonly unknown[],
): "all" | "some" | "none" => {
  const usable = keys.filter(isRowKey);
  const count = usable.filter((key) => chosen.has(key)).length;
  if (count === 0) return "none";
  return count === usable.length ? "all" : "some";
};

/** Chooses all of these, or none of them when all are chosen. */
export const withAll = (chosen: readonly RowKey[], keys: readonly unknown[]): readonly RowKey[] => {
  const on = chosenIn(new Set(chosen), keys) !== "all";
  return withRange(chosen, keys, { from: 0, to: keys.length, on });
};
