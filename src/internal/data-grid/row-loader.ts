/** Asks for rows that are missing, once, and stops what is no longer needed. */
import { missingRanges } from "./blocks.js";
import type { RowRange } from "./blocks.js";

/** What is needed now. */
export interface RowNeed extends RowRange {
  readonly count: number;
  /** How many rows to ask for at once. */
  readonly size: number;
  readonly has: (index: number) => boolean;
}

const isInside = (index: number, { first, last }: RowRange): boolean =>
  index >= first && index <= last;

/** See the top of the file. */
export class RowLoader {
  readonly #ask: (range: RowRange, signal: AbortSignal) => void;
  readonly #warn: (text: string) => void;
  readonly #asked = new Map<AbortSignal, { controller: AbortController; range: RowRange }>();
  /** What has been answered. It is not asked for again, or a wrong answer would never end. */
  #answered: RowRange[] = [];

  constructor(options: {
    readonly ask: (range: RowRange, signal: AbortSignal) => void;
    readonly warn: (text: string) => void;
  }) {
    this.#ask = options.ask;
    this.#warn = options.warn;
  }

  get isBusy(): boolean {
    return this.#asked.size > 0;
  }

  /** Asks for what is missing. */
  need({ first, last, count, size, has }: RowNeed): void {
    for (const [signal, { controller, range }] of this.#asked) {
      const end = Math.min(range.last, count - 1);
      let at = range.first;
      while (at <= end && has(at)) at += 1;
      if (at > end) this.#asked.delete(signal);
      else if (range.first > last || range.last < first) {
        this.#asked.delete(signal);
        controller.abort();
      }
    }
    const open = [...this.#asked.values()].map(({ range }) => range);
    const isKnown = (index: number): boolean =>
      has(index) || [...open, ...this.#answered].some((range) => isInside(index, range));
    for (const range of missingRanges({ first, last, count, size, has: isKnown })) {
      const controller = new AbortController();
      this.#asked.set(controller.signal, { controller, range });
      this.#ask(range, controller.signal);
    }
  }
  /** An answer has come, with this many rows out of all. */
  answer(signal: AbortSignal, amount: number, total: number): void {
    const range = this.#asked.get(signal)?.range;
    if (!range) return;
    this.#asked.delete(signal);
    this.#answered.push(range);
    if (range.first + amount <= Math.min(range.last, total - 1))
      this.#warn(`cuttle-load got fewer rows than it asked for: ${amount} from ${range.first} on.`);
  }
  /** Stops everything, and forgets the answers. */
  stop(): void {
    const asked = [...this.#asked.values()];
    this.#asked.clear();
    this.#answered = [];
    for (const { controller } of asked) controller.abort();
  }
}
