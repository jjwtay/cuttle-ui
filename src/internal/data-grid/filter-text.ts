/** Says in a few words what a filter does, such as "Is one of Design, Sales". */
import { conditionsOf, fieldOfType } from "./filter-info.js";
import { asQuery } from "./filter-types.js";
import type { FilterContext, FilterField, FilterQuery, FilterTypes } from "./filter-types.js";
import type { GridLabels } from "./labels.js";
import type { ColumnOption } from "./settings.js";

/** What this needs to know of a column. */
export interface FilterTextColumn extends FilterContext {
  readonly type: string;
  readonly filterType: string | undefined;
  readonly options: readonly ColumnOption[] | undefined;
  readonly itemOptions: readonly ColumnOption[] | undefined;
  readonly language: string;
  readonly yes: string;
  readonly no: string;
}

const valueText = (value: unknown, field: FilterField, column: FilterTextColumn): string => {
  const { language, yes, no } = column;
  if (typeof value === "boolean") return value ? yes : no;
  if (field === "date" && typeof value === "string") {
    const day = new Intl.DateTimeFormat(language, { dateStyle: "medium", timeZone: "UTC" });
    return day.format(Date.parse(`${value}T00:00:00Z`));
  }
  const option = (column.options ?? column.itemOptions)?.find((one) => one.value === value);
  if (option) return option.title;
  return typeof value === "number" ? new Intl.NumberFormat(language).format(value) : String(value);
};

/** The label of the condition, with what the reader has filled in. */
export const filterText = (
  query: FilterQuery,
  column: FilterTextColumn,
  types: FilterTypes,
  labels: GridLabels,
): string => {
  const conditions = conditionsOf(column.filterType ?? column.type, types);
  for (const operator of Object.values(conditions?.operators ?? {})) {
    const values = operator.read?.(asQuery(query), column);
    if (!values) continue;
    const field = operator.field ?? conditions?.field ?? fieldOfType(column.type);
    const texts = values.map((value) => valueText(value, field, column));
    return [operator.label, texts.join(operator.fields === 2 ? " – " : ", ")]
      .filter(Boolean)
      .join(" ");
  }
  return labels.custom;
};
