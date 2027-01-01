/** Texts of an app with numbers and names in them. */

/** Puts numbers and names in a text, such as `{from}`. */
export const fillIn = (
  text: string,
  values: Readonly<Record<string, number | string>>,
  language: string,
): string => {
  const format = new Intl.NumberFormat(language);
  return text.replace(/\{(\w+)\}/g, (whole, name: string) => {
    if (!Object.hasOwn(values, name)) return whole;
    const value = values[name] ?? "";
    return typeof value === "number" ? format.format(value) : value;
  });
};
