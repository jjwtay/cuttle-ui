/** Changes which columns show, in the state of the reader. */
import type { PropertySchema } from "./settings.js";
import type { GridState } from "./state.js";

/** What this needs to know of a column. */
export interface VisibleColumn {
  readonly key: string;
  /** Whether there is something to show: not for an object without a format. */
  readonly canShow: boolean;
  readonly settings: PropertySchema;
}

const isOn = (
  { key, settings }: VisibleColumn,
  visible: Readonly<Record<string, boolean>>,
): boolean => visible[key] ?? !settings.hide;

/** The state with these columns on or off. At least one column stays. */
export const withVisible = (
  state: GridState,
  columns: readonly VisibleColumn[],
  keys: readonly string[],
  on: boolean,
): GridState => {
  const usable = columns.filter(({ canShow }) => canShow);
  const wanted = new Map(Object.entries(state.visible ?? {}));
  const set = (key: string, value: boolean): void => {
    const column = usable.find((one) => one.key === key);
    // Only what is different from the settings, so that the rest follows the app.
    if (column && value === !column.settings.hide) wanted.delete(key);
    else if (column) wanted.set(key, value);
  };
  for (const key of keys) set(key, on);
  const [first] = keys;
  if (first !== undefined && !usable.some((column) => isOn(column, Object.fromEntries(wanted))))
    set(first, true);
  const { visible: _, ...others } = state;
  return wanted.size > 0 ? { ...others, visible: Object.fromEntries(wanted) } : others;
};

/** Whether the reader has changed the columns. */
export const isArranged = ({ visible, pinned, columnOrder, widths }: GridState): boolean =>
  Boolean(visible ?? pinned ?? columnOrder ?? widths);

/** The state with the columns as the app has set them. */
export const withoutArrangement = (state: GridState): GridState => {
  const { visible: _, pinned: _pinned, columnOrder: _order, widths: _widths, ...others } = state;
  return others;
};
