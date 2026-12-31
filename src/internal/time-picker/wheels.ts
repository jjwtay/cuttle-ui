/** Wheels that turn: the choice in the middle is the chosen one. */
import { isCalm } from "../media.js";
import { CELL, REACHABLE } from "./cells.js";

/** How long a wheel has to stand still. */
const STILL_MS = 110;
/** What is further away looks the same. */
const FAR = 4;

const cellsIn = (wheel: Element): readonly HTMLElement[] => [
  ...wheel.querySelectorAll<HTMLElement>(CELL),
];
const rowOf = ([first]: readonly HTMLElement[]): number => first?.offsetHeight || 1;

/** Follows the wheels, and says what they stop at. */
export class Wheels {
  readonly #take: (cell: HTMLElement) => void;
  readonly #timers = new WeakMap<Element, ReturnType<typeof setTimeout>>();
  /** The wheels that turn by themselves, to this choice. */
  readonly #targets = new WeakMap<Element, HTMLElement>();
  /**
   * The wheels that the reader turns. Something else can scroll one too, such as a screen reader that
   * looks at another number, and that does not choose it.
   */
  readonly #grabbed = new WeakSet<Element>();

  /** `take` chooses what a wheel stops at. */
  constructor(take: (cell: HTMLElement) => void) {
    this.#take = take;
  }

  /** It turns by itself to a choice, so where it stops is not one of the reader. */
  goes(wheel: HTMLElement, cell: HTMLElement): void {
    this.#targets.set(wheel, cell);
    this.#grabbed.delete(wheel);
    this.bend(wheel);
    this.#wait(wheel);
  }
  /** What is further from the middle looks smaller, and turned away. */
  bend(wheel: HTMLElement): void {
    const cells = cellsIn(wheel);
    const middle = wheel.scrollTop / rowOf(cells);
    for (const [index, cell] of cells.entries()) {
      const away = Math.max(-FAR, Math.min(FAR, index - middle));
      cell.style.setProperty("--_away", away.toFixed(3));
      cell.toggleAttribute("data-middle", Math.abs(away) < 0.5);
    }
  }
  /** The reader turns it. */
  readonly grabbed = (event: Event): void => {
    const wheel = event.currentTarget as HTMLElement;
    this.#targets.delete(wheel);
    this.#grabbed.add(wheel);
  };
  /** For `scroll`. */
  readonly scrolled = (event: Event): void => {
    const wheel = event.currentTarget as HTMLElement;
    this.bend(wheel);
    this.#wait(wheel);
  };

  #wait(wheel: HTMLElement): void {
    clearTimeout(this.#timers.get(wheel));
    this.#timers.set(
      wheel,
      setTimeout(() => this.#stopped(wheel), STILL_MS),
    );
  }
  #stopped(wheel: HTMLElement): void {
    const cells = cellsIn(wheel);
    if (!wheel.isConnected || cells.length === 0) return;
    const row = rowOf(cells);
    const at = Math.round(wheel.scrollTop / row);
    const target = this.#targets.get(wheel);
    this.#targets.delete(wheel);
    if (target) {
      // A busy computer can turn it with pauses. It has to arrive, without choosing on the way.
      const index = cells.indexOf(target);
      if (index >= 0 && index !== at) wheel.scrollTop = index * row;
      return;
    }
    if (!this.#grabbed.delete(wheel)) return;
    const [nearest] = cells
      .map((cell, index) => ({ cell, index, away: Math.abs(index - at) }))
      .filter(({ cell }) => cell.ariaDisabled !== "true")
      .toSorted((one, other) => one.away - other.away);
    if (!nearest) return;
    if (nearest.away > 0)
      wheel.scrollTo({ top: nearest.index * row, behavior: isCalm() ? "instant" : "smooth" });
    if (nearest.cell !== wheel.querySelector(REACHABLE)) this.#take(nearest.cell);
  }
}
