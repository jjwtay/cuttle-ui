/** Which rows of a tree are checked, when a parent and the rows in it follow each other. */

/** What counts of a row. */
export interface CheckRow {
  /** Tells it apart in the values. */
  readonly key: string;
  readonly disabled: boolean;
  readonly items: readonly CheckRow[];
  /** Whether the rows in it are still to come. */
  readonly lazy?: boolean;
}
/** What the page has chosen. */
export interface CheckRules {
  /** Whether a parent and the rows in it do not follow each other. */
  readonly independent: boolean;
  /** Whether only rows without others in them can be checked. */
  readonly endsOnly: boolean;
}
/** `mixed` is half checked: some of the rows in it are. */
export type CheckState = boolean | "mixed";

/** The state of every row, from top to bottom. A value of a parent also counts for what is in it. */
export const checkedRows = <Row extends CheckRow>(
  rows: readonly Row[],
  values: readonly string[],
  { independent, endsOnly }: CheckRules,
): ReadonlyMap<CheckRow, CheckState> => {
  const wanted = new Set(values);
  const states = new Map<CheckRow, CheckState>();
  const look = (row: CheckRow, isInChecked: boolean): CheckState => {
    const own = wanted.has(row.key) || (isInChecked && !row.disabled);
    // Its place in the order. The rows in it decide the rest.
    states.set(row, own);
    const isFree = independent || endsOnly;
    const found = row.items.map((item) => [item, look(item, own && !isFree)] as const);
    const counting = found.filter(([item]) => !item.disabled).map(([, state]) => state);
    if (endsOnly && (row.lazy || row.items.length > 0)) states.set(row, false);
    else if (!isFree && counting.length > 0) {
      const isAll = counting.every((state) => state === true);
      states.set(row, isAll || (counting.some((state) => state !== false) ? "mixed" : false));
    }
    return states.get(row) ?? false;
  };
  for (const row of rows) look(row, false);
  return states;
};

const everyKey = (rows: readonly CheckRow[]): readonly string[] =>
  rows.flatMap(({ key, items }) => [key, ...everyKey(items)]);

/** The values of all checked rows, and then those that have no row, because it can come later. */
export const valuesOf = (
  rows: readonly CheckRow[],
  values: readonly string[],
  rules: CheckRules,
): readonly string[] => {
  const checked = [...checkedRows(rows, values, rules)]
    .filter(([, state]) => state === true)
    .map(([{ key }]) => key);
  const known = new Set(everyKey(rows));
  return [...new Set([...checked, ...values.filter((value) => !known.has(value))])];
};

/** The rows from the top to the one with this key, or nothing. */
const pathTo = (rows: readonly CheckRow[], key: string): readonly CheckRow[] => {
  for (const row of rows) {
    if (row.key === key) return [row];
    const rest = pathTo(row.items, key);
    if (rest.length > 0) return [row, ...rest];
  }
  return [];
};
/** The row and what follows it: not what is disabled. */
const following = (row: CheckRow): readonly string[] => [
  row.key,
  ...row.items.filter((item) => !item.disabled).flatMap(following),
];

/** The values after the reader presses a row. */
export const toggled = (
  rows: readonly CheckRow[],
  values: readonly string[],
  key: string,
  rules: CheckRules,
): readonly string[] => {
  const before = valuesOf(rows, values, rules);
  const path = pathTo(rows, key);
  const row = path.at(-1);
  if (!row || row.disabled) return before;
  if (checkedRows(rows, before, rules).get(row) !== true)
    return valuesOf(rows, [...before, key], rules);
  // A parent that stays would check it again.
  const gone = new Set(
    rules.independent ? [key] : [...path.map((one) => one.key), ...following(row)],
  );
  return valuesOf(
    rows,
    before.filter((value) => !gone.has(value)),
    rules,
  );
};
