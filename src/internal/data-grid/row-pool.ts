/** The elements of the rows that are drawn. They are used again for other rows. */

/** What the pool needs to know about its rows. */
export interface RowPoolOptions {
  /** Draws a row in an element, which had another row, or none. */
  readonly fill: (element: HTMLElement, index: number) => void;
  /** An element is not used any longer. */
  readonly release: (element: HTMLElement) => void;
}

/** Keeps the elements in the order of the rows, because a screen reader reads them so. */
export class RowPool {
  #elements = new Map<number, HTMLElement>();
  readonly #options: RowPoolOptions;

  constructor(options: RowPoolOptions) {
    this.#options = options;
  }

  /** The element of a row, when it is drawn. */
  get(index: number): HTMLElement | undefined {
    return this.#elements.get(index);
  }

  /** Gives the element of a row to another row. That one gets the element in return. */
  move(from: number, to: number): void {
    const [element, other] = [this.#elements.get(from), this.#elements.get(to)];
    if (!element || from === to) return;
    this.#elements.set(to, element);
    if (other) this.#elements.set(from, other);
    else this.#elements.delete(from);
  }

  /**
   * Draws these rows, from the first to the last. The element that is kept never moves in the page,
   * because it would lose the focus.
   */
  show(
    body: HTMLElement,
    indexes: readonly number[],
    { kept, refill }: { kept: HTMLElement | undefined; refill: boolean },
  ): void {
    const wanted = new Set(indexes);
    const spare = [...this.#elements].filter(([index]) => !wanted.has(index)).map(([, one]) => one);
    const next = new Map<number, HTMLElement>();
    for (const index of indexes) {
      const known = this.#elements.get(index);
      const element = known ?? spare.shift() ?? document.createElement("div");
      if (!known || refill) this.#options.fill(element, index);
      next.set(index, element);
    }
    for (const element of spare) {
      element.remove();
      this.#options.release(element);
    }
    this.#elements = next;
    this.#order(body, [...next.values()], kept);
  }

  #order(body: HTMLElement, rows: readonly HTMLElement[], kept: HTMLElement | undefined): void {
    const [first] = rows;
    if (!first) return;
    const at = kept ? Math.max(0, rows.indexOf(kept)) : 0;
    const anchor = rows[at] ?? first;
    if (anchor.parentElement !== body) body.append(anchor);
    let beside = anchor;
    for (const row of rows.slice(0, at).toReversed()) {
      if (beside.previousElementSibling !== row) beside.before(row);
      beside = row;
    }
    beside = anchor;
    for (const row of rows.slice(at + 1)) {
      if (beside.nextElementSibling !== row) beside.after(row);
      beside = row;
    }
  }
}
