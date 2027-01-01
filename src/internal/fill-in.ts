/** Texts of an app with numbers in them. */

/** Puts numbers in a text, such as `{from}`. */
export const fillIn = (
  text: string,
  numbers: Readonly<Record<string, number>>,
  language: string,
): string => {
  const format = new Intl.NumberFormat(language);
  return text.replace(/\{(\w+)\}/g, (whole, name: string) =>
    Object.hasOwn(numbers, name) ? format.format(numbers[name] ?? 0) : whole,
  );
};
