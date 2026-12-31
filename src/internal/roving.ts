/** Lets Tab go into a row of controls once, and the arrow keys go through it. */
import { indexAfter } from "./popup/list-keys.js";
import { isField, isUsable, needsArrows, release, setReachable } from "./toolbar/stops.js";

/** Whether it has the focus. One of our controls has it for what is inside. */
const hasFocus = (stop: HTMLElement): boolean =>
  (stop.getRootNode() as Document | ShadowRoot).activeElement === stop;

/** The key as if the row was a list from top to bottom, or nothing when it does not go through it. */
export const keyAlong = (row: Element, key: string): string => {
  if (!key.startsWith("Arrow")) return key;
  const isRtl = getComputedStyle(row).direction === "rtl";
  if (key === (isRtl ? "ArrowLeft" : "ArrowRight")) return "ArrowDown";
  return key === (isRtl ? "ArrowRight" : "ArrowLeft") ? "ArrowUp" : "";
};

/** See the top of the file. */
export class Roving {
  readonly #read: () => readonly HTMLElement[];
  /** What it changed, to give it back when it leaves the row. */
  #stops: readonly HTMLElement[] = [];
  /** Where Tab goes to. */
  #current: HTMLElement | undefined;

  constructor(stops: () => readonly HTMLElement[]) {
    this.#read = stops;
  }

  get #usable(): readonly HTMLElement[] {
    return this.#stops.filter(isUsable);
  }
  /** What has the focus. */
  get focused(): HTMLElement | undefined {
    return this.#usable.find(hasFocus);
  }
  /** Where Tab goes to when it comes into the row. */
  get current(): HTMLElement | undefined {
    return this.#current;
  }

  /** Reads what is in the row again. Only one of it can be reached with Tab. */
  sync(): void {
    const stops = this.#read();
    for (const stop of this.#stops) if (!stops.includes(stop)) release(stop);
    this.#stops = stops;
    const usable = this.#usable;
    const buttons = usable.filter((stop) => !isField(stop));
    const index = usable.findIndex(hasFocus);
    const focused = usable[index];
    this.#current =
      buttons.find((stop) => stop === focused) ??
      buttons.find((stop) => stop === this.#current) ??
      buttons[0];
    // A field needs the arrows itself, so Tab goes on from there: to what is beside it.
    const reachable =
      focused && isField(focused)
        ? [
            usable.slice(0, index).findLast((stop) => !isField(stop)),
            usable.slice(index).find((stop) => !isField(stop)),
          ]
        : [this.#current];
    for (const stop of stops) setReachable(stop, reachable.includes(stop));
  }

  /** Goes to where a key leads, and says whether it did. The key is that of a list. */
  move(key: string): boolean {
    const usable = this.#usable;
    const index = usable.findIndex(hasFocus);
    const focused = usable[index];
    if (!focused || needsArrows(focused)) return false;
    const next = usable[indexAfter(key, index, usable.length) ?? -1];
    next?.focus();
    return next !== undefined;
  }
}
