/** Moves through a list with the keyboard, also by typing the start of an item. */

/** The index that a key goes to, or `undefined` when it does not move. */
export const indexAfter = (key: string, current: number, count: number): number | undefined => {
  if (count === 0) return undefined;
  if (key === "ArrowDown") return (current + 1) % count;
  if (key === "ArrowUp") return current <= 0 ? count - 1 : current - 1;
  if (key === "Home") return 0;
  if (key === "End") return count - 1;
  return undefined;
};

/** How long the letters that were typed belong together. */
const PAUSE_MS = 600;

/** Remembers what was typed. */
export class Typeahead {
  #typed = "";
  #last = -Infinity;

  /** The index of the item that starts with what was typed, or `undefined`. */
  find(
    letter: string,
    {
      texts,
      current,
      now = performance.now(),
    }: { texts: readonly string[]; current: number; now?: number },
  ): number | undefined {
    if (letter.length !== 1) return undefined;
    if (now - this.#last > PAUSE_MS) this.#typed = "";
    if (letter === " " && this.#typed === "") return undefined;
    this.#typed += letter.toLowerCase();
    this.#last = now;
    // The same letter again goes to the next item that starts with it.
    const repeated = [...this.#typed].every((one) => one === this.#typed[0]);
    const wanted = repeated ? (this.#typed[0] ?? "") : this.#typed;
    const start = repeated ? current + 1 : Math.max(0, current);
    for (let offset = 0; offset < texts.length; offset++) {
      const index = (start + offset) % texts.length;
      if (texts[index]?.trim().toLowerCase().startsWith(wanted)) return index;
    }
    return undefined;
  }
}
