/** The settings of the columns: plain JSON, so that they can be saved and shared. */

/** What a type of data is called. An app can add its own. */
export type DataType =
  | "string"
  | "number"
  | "integer"
  | "boolean"
  | "timestamp"
  | "enum"
  | "array"
  | "object";

/** The settings of one column. */
export interface PropertySchema {
  /** The text of the header, shown exactly as it is written. Default: made from the key. */
  readonly title?: string;
  /** Whether a title that is made from the key is made readable. Default: `true`. */
  readonly humanize?: boolean;
  /** What the data is. Default: from the JSON Schema, or the data. */
  // The `&` keeps the names that we know in the suggestions of an editor.
  readonly type?: DataType | (string & {});
  /** For a timestamp. Default: `milliseconds`. */
  readonly unit?: "milliseconds" | "seconds";
  /** The name of a formatter. Default: from the type. */
  readonly format?: string;
  /** The name of a cell widget. Default: the text. */
  readonly cell?: string;
  /** The name of a header widget. Default: our own header. */
  readonly header?: string;
  /** `false`, or a name in `sortTypes`. Default: from the type. */
  readonly sort?: string | false;
  /** `false`, or a name in `filterTypes`. Default: from the type. */
  readonly filter?: string | false;
  /** The name of a menu in `filterMenus`. Default: from the type. */
  readonly filterMenu?: string;
  /** Whether the column is not a key of the data. */
  readonly derived?: boolean;
  /** Whether the column does not show. */
  readonly hide?: boolean;
  /** Its width in pixels. Default: it shares the free room. */
  readonly width?: number;
  /** The edge where the column stays in view while the others scroll sideways. */
  readonly pinned?: "start" | "end";
  /** Whether the reader can change that. Default: `true`. */
  readonly pinnable?: boolean;
  /** Whether the column is the name of the row for a screen reader. */
  readonly rowHeader?: boolean;
}

/** The key of the column with the checkboxes. It is not a key of the data. */
export const CHOOSE_KEY = "$choose";

/**
 * The settings of the columns, by the key of the data, or by a path such as `address.city`.
 *
 * `$choose` is the column with the checkboxes, with `choose="several"`. It takes `pinned`, `width`,
 * `hide`, `cell` and `header`.
 */
export type UiSchema = Readonly<Record<string, PropertySchema>>;

/** One of the values that a column can have. */
export interface ColumnOption {
  readonly value: unknown;
  /** What the reader sees. */
  readonly title: string;
}
