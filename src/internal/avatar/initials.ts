/** The letters that stand for a name. Has no DOM, so that it can be tested by itself. */

/** The first letter of the first word and of the last one. */
export const initialsOf = (name: string): string => {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const letters = [words[0], words.length > 1 ? words.at(-1) : undefined];
  // Spread, because some letters are more than one unit of a string.
  return letters.map((word) => [...(word ?? "")][0] ?? "").join("");
};
