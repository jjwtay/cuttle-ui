/** Finds text as a reader means it, without capitals and accents. */

/** What a text is compared with. */
export const plain = (text: string): string =>
  text.normalize("NFD").replaceAll(/\p{M}/gu, "").replaceAll(/\s+/g, " ").trim().toLowerCase();

/** Whether `wanted` is somewhere in `text`. */
export const isFoundIn = (text: string, wanted: string): boolean =>
  plain(text).includes(plain(wanted));
