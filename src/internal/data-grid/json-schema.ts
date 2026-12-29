/** Reads what a JSON Schema says about the parts of a row. It does not check the data. */
import type { ColumnOption, DataType } from "./settings.js";
import { isEmpty, isObject } from "./values.js";

type Schema = Readonly<Record<string, unknown>>;

/** What a JSON Schema says about one key. */
export interface Described {
  readonly type: DataType | undefined;
  readonly title: string | undefined;
  readonly description: string | undefined;
  readonly options: readonly ColumnOption[] | undefined;
}

const NONE: Schema = {};
const asSchema = (value: unknown): Schema =>
  isObject(value) && !Array.isArray(value) ? value : NONE;
const asText = (value: unknown): string | undefined =>
  typeof value === "string" ? value : undefined;

/** What a reference in the same schema stands for, such as `#/$defs/money`. */
const target = (reference: string, root: Schema): Schema => {
  if (!reference.startsWith("#")) return NONE;
  let found: unknown = root;
  for (const part of reference.slice(1).split("/").slice(1)) {
    const name = part.replaceAll("~1", "/").replaceAll("~0", "~");
    found = isObject(found) && Object.hasOwn(found, name) ? found[name] : undefined;
  }
  return asSchema(found);
};

/** The schema with its references and its `allOf` in it. What it says itself wins. */
const whole = (value: unknown, root: Schema, seen: ReadonlySet<Schema> = new Set()): Schema => {
  const schema = asSchema(value);
  if (seen.has(schema)) return NONE;
  const now = new Set([...seen, schema]);
  const reference = asText(schema["$ref"]);
  const parts = [
    ...(reference === undefined ? [] : [target(reference, root)]),
    ...(Array.isArray(schema["allOf"]) ? (schema["allOf"] as readonly unknown[]) : []),
  ].map((part) => whole(part, root, now));
  if (parts.length === 0) return schema;
  const properties = Object.assign(
    {},
    ...[...parts, schema].map((part) => asSchema(part["properties"])),
  ) as Schema;
  return Object.assign({}, ...parts, schema, { properties }) as Schema;
};

const TYPES: readonly string[] = [
  "string",
  "number",
  "integer",
  "boolean",
  "array",
  "object",
] satisfies readonly DataType[];
const isType = (value: unknown): value is DataType =>
  typeof value === "string" && TYPES.includes(value);

const optionsOf = (schema: Schema): readonly ColumnOption[] | undefined => {
  const { enum: values, oneOf } = schema;
  if (Array.isArray(values))
    return (values as readonly unknown[])
      .filter((value) => !isEmpty(value))
      .map((value) => ({ value, title: String(value) }));
  if (!Array.isArray(oneOf) || oneOf.length === 0) return undefined;
  const choices = oneOf.map(asSchema);
  if (!choices.every((choice) => "const" in choice)) return undefined;
  return choices
    .filter((choice) => !isEmpty(choice["const"]))
    .map((choice) => ({
      value: choice["const"],
      title: asText(choice["title"]) ?? String(choice["const"]),
    }));
};

const describe = (schema: Schema): Described => {
  const options = optionsOf(schema);
  const { type } = schema;
  const types = (Array.isArray(type) ? (type as readonly unknown[]) : [type]).filter(isType);
  return {
    // With several types, the data has to say it.
    type: options ? "enum" : types.length === 1 ? types[0] : undefined,
    title: asText(schema["title"]),
    description: asText(schema["description"]),
    options,
  };
};

/** The keys that a JSON Schema of a row describes. */
export const keysOfSchema = (schema: object | undefined): readonly string[] => {
  const root = asSchema(schema);
  return Object.keys(asSchema(whole(root, root)["properties"]));
};

/** What a JSON Schema of a row says about a key or a path, if anything. */
export const describedBy = (schema: object | undefined, key: string): Described | undefined => {
  const root = asSchema(schema);
  let here = whole(root, root);
  for (const part of key.split(".")) {
    const properties = asSchema(here["properties"]);
    if (!Object.hasOwn(properties, part)) return undefined;
    here = whole(properties[part], root);
  }
  return describe(here);
};
