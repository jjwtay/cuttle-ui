/** Which columns there are, and in which order. */
import { describedBy, keysOfSchema } from "./json-schema.js";
import { CHOOSE_KEY } from "./settings.js";
import type { ColumnOption, PropertySchema, UiSchema } from "./settings.js";
import { titleOf } from "./titles.js";
import { isEmpty, typeOfValue, valueAt } from "./values.js";

/** One column, with everything that is known about it. */
export interface Column {
  readonly key: string;
  /** Its place in the data, when nobody has said another one. */
  readonly place: number;
  readonly title: string;
  readonly description: string | undefined;
  readonly type: string;
  readonly options: readonly ColumnOption[] | undefined;
  /** What a list can have in it, and what that is. */
  readonly itemOptions: readonly ColumnOption[] | undefined;
  readonly itemType: string | undefined;
  /** Whether the JSON Schema says that a value can be missing. */
  readonly canBeEmpty: boolean;
  /** What the JSON Schema says about it. */
  readonly schema: Readonly<Record<string, unknown>> | undefined;
  readonly format: string | undefined;
  readonly unit: "milliseconds" | "seconds";
  readonly derived: boolean;
  /** Whether the reader sees it. A column that is hidden can still be sorted. */
  readonly isShown: boolean;
  /** Whether there is something to show: not for an object without a format. */
  readonly canShow: boolean;
  /** What the app has set for it. */
  readonly settings: PropertySchema;
}

/** What the columns are made of. */
export interface ColumnSources {
  readonly rows: readonly object[];
  readonly schema: object | undefined;
  readonly uiSchema: UiSchema;
  readonly columnOrder: readonly string[];
  /** What the reader has shown or hidden. It wins from the settings. */
  readonly visible: Readonly<Record<string, boolean>>;
  /** The key that tells rows apart. It is a name, and not an amount. */
  readonly rowKey: string;
  readonly warn: (text: string) => void;
}

/** Every key of every row, in the order in which they come. */
const keysOfRows = (rows: readonly object[]): ReadonlySet<string> => {
  const keys = new Set<string>();
  for (const row of rows) for (const key of Object.keys(row)) keys.add(key);
  return keys;
};

const firstValue = (rows: readonly object[], key: string): unknown => {
  for (const row of rows) {
    const value = valueAt(row, key);
    if (!isEmpty(value)) return value;
  }
  return undefined;
};

/** All columns, from the first to the last. */
export const columnsOf = (sources: ColumnSources): readonly Column[] => {
  const { rows, schema, uiSchema, columnOrder, visible, rowKey, warn } = sources;
  const inData = keysOfRows(rows);
  const settingsOf = (key: string): PropertySchema =>
    (Object.hasOwn(uiSchema, key) ? uiSchema[key] : undefined) ?? {};

  const make = (key: string): Column => {
    const settings = settingsOf(key);
    const derived = settings.derived ?? false;
    const described = describedBy(schema, key);
    const value = derived ? undefined : firstValue(rows, key);
    if (rows.length > 0 && !derived && !described && isEmpty(value) && !inData.has(key))
      warn(`No row has "${key}", which is in uiSchema. Set derived when that is right.`);
    const type = settings.type ?? described?.type ?? typeOfValue(value);
    const isReadable = type !== "object" || Boolean(settings.format ?? settings.cell);
    const isWanted = (Object.hasOwn(visible, key) ? visible[key] : undefined) ?? !settings.hide;
    return {
      key,
      place: places.indexOf(key),
      title: settings.title ?? described?.title ?? titleOf(key, settings.humanize ?? true),
      description: described?.description,
      type,
      options: described?.options,
      itemOptions: described?.itemOptions,
      itemType: described?.itemType,
      canBeEmpty: described?.canBeEmpty ?? false,
      schema: described?.schema,
      format: settings.format ?? (key === rowKey && type !== "timestamp" ? "text" : undefined),
      unit: settings.unit ?? "milliseconds",
      derived,
      isShown: isReadable && isWanted,
      canShow: isReadable,
      settings,
    };
  };

  const known = new Set<string>();
  for (const key of [...inData, ...keysOfSchema(schema)])
    if (key.includes(".")) warn(`The key "${key}" has a dot in it, so it cannot be a column.`);
    else known.add(key);
  const own = Object.keys(uiSchema);
  for (const key of own.filter((one) => !settingsOf(one).derived)) known.add(key);
  for (const key of own) known.add(key);
  known.delete(CHOOSE_KEY);
  const places = [...known];
  const ordered = new Set([...columnOrder.filter((key) => known.has(key)), ...known]);
  return [...ordered].map(make);
};
