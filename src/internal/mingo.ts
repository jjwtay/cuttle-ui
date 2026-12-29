/**
 * The only module that imports mingo, which filters and sorts as MongoDB does. The build bundles it
 * into this file, because a browser cannot load its published files by itself.
 */
import { Query } from "mingo";

/** How texts are compared, as in MongoDB. */
export interface Collation {
  /** A language, such as `en`. */
  readonly locale: string;
  /** Whether "Item 9" comes before "Item 10". */
  readonly numericOrdering?: boolean;
  /** `1` ignores case and accents, `2` only case, and `3` nothing. Default: `3`. */
  readonly strength?: 1 | 2 | 3;
  readonly caseLevel?: boolean;
  readonly caseFirst?: "upper" | "lower" | "off";
}

/** The rows in another order, in a new list. Rows that are equal keep their order. */
export const sortWithMingo = <Row extends object>(
  rows: readonly Row[],
  sort: Readonly<Record<string, 1 | -1>>,
  collation: Collation | undefined,
): readonly Row[] => {
  const found = new Query({}, { scriptEnabled: false }).find<Row>([...rows]).sort({ ...sort });
  return (collation ? found.collation(collation) : found).all();
};

/** Whether a row matches a query. It is prepared once, and an error in it shows at once. */
export const matcherWithMingo = (
  query: Readonly<Record<string, unknown>>,
): ((row: object) => boolean) => {
  const prepared = new Query<object>({ ...query }, { scriptEnabled: false });
  return (row) => prepared.test(row);
};
