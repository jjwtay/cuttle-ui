/** Reads values from the data, and sees what they are. */
import type { DataType } from "./settings.js";

/** Whether it has parts to read. */
export const isObject = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === "object" && value !== null;

/** Whether there is nothing. */
export const isEmpty = (value: unknown): value is null | undefined =>
  value === null || value === undefined;

/** The value at a path, such as `address.city`. A part that is missing gives nothing. */
export const valueAt = (row: unknown, key: string): unknown => {
  let value = row;
  for (const part of key.split(".")) {
    if (!isObject(value) || !Object.hasOwn(value, part)) return undefined;
    value = value[part];
  }
  return value;
};

/** What a value is. A time is a number, so that has to be said. */
export const typeOfValue = (value: unknown): DataType => {
  if (Array.isArray(value)) return "array";
  if (typeof value === "number" || typeof value === "bigint") return "number";
  if (typeof value === "boolean") return "boolean";
  return isObject(value) ? "object" : "string";
};
