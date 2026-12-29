/** Makes a title for a column from its key. */

const isAbbreviation = (word: string): boolean => /^\p{Lu}{2}[\p{Lu}\d]*$/u.test(word);

/** The last part of the key. When it is made readable, `firstName` becomes "First name". */
export const titleOf = (key: string, isReadable: boolean): string => {
  const last = key.slice(key.lastIndexOf(".") + 1);
  if (!isReadable) return last;
  const words = last
    .replaceAll(/([\p{Ll}\d])(\p{Lu})/gu, "$1 $2")
    .replaceAll(/(\p{Lu})(\p{Lu}\p{Ll})/gu, "$1 $2")
    .split(/[\s_-]+/)
    .filter(Boolean)
    .map((word) => (isAbbreviation(word) ? word : word.toLowerCase()));
  const text = words.join(" ");
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : last;
};
