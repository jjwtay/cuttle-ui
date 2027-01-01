/** The keys that every tree has: to other rows, in and out of them, and to what is typed. */
import { Typeahead } from "../popup/list-keys.js";

/** What the keys need to know about a row. */
export interface KeyRow extends HTMLElement {
  readonly open: boolean;
  /** Whether it can be opened. */
  readonly isParent: boolean;
  /** What typing goes to. */
  readonly label: string;
}

/** What a tree does for a key. */
export interface TreeActions<Row> {
  /** The rows that show, from top to bottom. */
  readonly shown: () => readonly Row[];
  /** Opens or closes a row, when that can be done. */
  readonly toggle: (row: Row, open: boolean) => void;
  /** Opens this row and those beside it. */
  readonly openAround: (row: Row) => void;
  /** Goes to the first of what is in an open row. */
  readonly goInto: (row: Row) => void;
  /** The row that this one is in. */
  readonly around: (row: Row) => Row | undefined;
  /** Enter, or a space that is not a part of what is typed. */
  readonly press: (row: Row, event: KeyboardEvent) => void;
}

/** Knows what is typed in one tree. */
export class TreeKeys<Row extends KeyRow> {
  readonly #actions: TreeActions<Row>;
  readonly #typeahead = new Typeahead();

  constructor(actions: TreeActions<Row>) {
    this.#actions = actions;
  }

  /** For a key on a row itself, and not on a field in it. */
  pressed(row: Row, event: KeyboardEvent): void {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (this.#moved(row, event.key) || this.#acted(row, event)) event.preventDefault();
  }

  /** Goes to another row, or in and out of this one. Whether the key does that. */
  #moved(row: Row, key: string): boolean {
    const { around, goInto, toggle } = this.#actions;
    const shown = this.#actions.shown();
    const index = shown.indexOf(row);
    const isRtl = getComputedStyle(row).direction === "rtl";
    const [into, out] = isRtl ? ["ArrowLeft", "ArrowRight"] : ["ArrowRight", "ArrowLeft"];
    const isOpen = row.open && row.isParent;
    if (key === "ArrowDown") shown[index + 1]?.focus();
    else if (key === "ArrowUp") shown[index - 1]?.focus();
    else if (key === "Home") shown[0]?.focus();
    else if (key === "End") shown.at(-1)?.focus();
    else if (key === into && isOpen) goInto(row);
    else if (key === into) toggle(row, true);
    else if (key === out && isOpen) toggle(row, false);
    else if (key === out) around(row)?.focus();
    else return false;
    return true;
  }
  /** Presses it, opens the rows beside it, or goes to what is typed. Whether the key does that. */
  #acted(row: Row, event: KeyboardEvent): boolean {
    const { key } = event;
    const { openAround, press } = this.#actions;
    if (key === "*") {
      openAround(row);
      return true;
    }
    if (key === "Enter") {
      press(row, event);
      return true;
    }
    const shown = this.#actions.shown();
    const texts = shown.map(({ label }) => label);
    const found = this.#typeahead.find(key, { texts, current: shown.indexOf(row) });
    if (found !== undefined) shown[found]?.focus();
    else if (key === " ") press(row, event);
    return found !== undefined || key === " ";
  }
}
