/** Shows the lists of a time, and moves through them with the keyboard. */
import { space } from "../css.js";
import { html } from "../lit.js";
import { indexAfter } from "../popup/list-keys.js";
import type { TimeColumn } from "./time-columns.js";

/** Before the theme. */
export const timeListsBase = `
  [part="column"] {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 2px;
    box-sizing: border-box;
    max-height: 232px;
    padding: ${space(4)};
    overflow-y: auto;
    scrollbar-width: thin;
  }
  [part="column"] + [part="column"] { border-inline-start: 1px solid var(--cuttle-color-border); }
  [part~="cell"] {
    box-sizing: border-box;
    flex: none;
    min-width: 48px;
    padding: ${space(6)} ${space(8)};
    outline: none;
    border-radius: var(--cuttle-radius-control);
    color: var(--cuttle-color-on-surface);
    font-size: var(--cuttle-font-size-md);
    font-variant-numeric: tabular-nums;
    line-height: 1.4;
    text-align: center;
    cursor: pointer;
    user-select: none;
    -webkit-user-select: none;
  }
  [part~="cell"][aria-disabled="true"] { cursor: default; opacity: 0.38; }
  [part~="cell"]:focus-visible {
    outline: var(--cuttle-focus-width) solid var(--cuttle-focus);
    outline-offset: calc(-1 * var(--cuttle-focus-width));
  }
`;
/** Windows high contrast mode, after the theme. */
export const timeListsForcedColors = `
  [part~="cell"][aria-selected="true"] { forced-color-adjust: none; background: Highlight; color: HighlightText; }
  [part~="cell"][aria-disabled="true"] { color: GrayText; opacity: 1; }
`;

const CELL = '[part~="cell"]';
const REACHABLE = `${CELL}[tabindex="0"]`;

/** What the component does with a choice. */
export interface TimeListsOptions {
  readonly host: HTMLElement;
  readonly choose: (time: string) => void;
  /** The reader is ready: Enter also closes it. */
  readonly close: () => void;
}

/** See `TimeListsOptions`. */
export class TimeLists {
  readonly #options: TimeListsOptions;

  constructor(options: TimeListsOptions) {
    this.#options = options;
  }

  get #reachable(): readonly HTMLElement[] {
    return [...(this.#options.host.shadowRoot?.querySelectorAll<HTMLElement>(REACHABLE) ?? [])];
  }
  /** Puts what is chosen in the middle of each list. */
  scroll(): void {
    for (const cell of this.#reachable) {
      const column = cell.parentElement;
      if (column) column.scrollTop = cell.offsetTop - (column.clientHeight - cell.offsetHeight) / 2;
    }
  }
  /** Goes to the first list. */
  focus(): void {
    this.scroll();
    this.#reachable[0]?.focus({ preventScroll: true });
  }

  /** The lists. */
  render(columns: readonly TimeColumn[]): unknown {
    return columns.map(
      ({ name, cells, reachable }) =>
        // Firefox lets Tab go to everything that scrolls, but the choices in it are enough.
        html`<div
          part="column"
          role="listbox"
          tabindex="-1"
          aria-label=${name}
          @keydown=${this.#keyPressed}
        >
          ${cells.map(({ label, time, selected }, index) => {
            const disabled = time === "";
            return html`<div
              part="cell${selected ? " cell-selected" : ""}${disabled ? " cell-disabled" : ""}"
              role="option"
              tabindex=${index === reachable ? 0 : -1}
              aria-selected=${String(selected)}
              aria-disabled=${String(disabled)}
              data-time=${time}
              @click=${this.#clicked}
            >
              ${label}
            </div>`;
          })}
        </div>`,
    );
  }

  #take(cell: HTMLElement): void {
    if (cell.ariaDisabled !== "true") this.#options.choose(cell.dataset["time"] ?? "");
    cell.focus();
  }
  readonly #clicked = (event: Event): void => this.#take(event.currentTarget as HTMLElement);
  readonly #keyPressed = (event: KeyboardEvent): void => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const column = event.currentTarget as HTMLElement;
    const cell = event.target as HTMLElement;
    const cells = [...column.querySelectorAll<HTMLElement>(`${CELL}:not([aria-disabled="true"])`)];
    const index = indexAfter(event.key, cells.indexOf(cell), cells.length);
    const rtl = getComputedStyle(this.#options.host).direction === "rtl";
    const beside =
      event.key === (rtl ? "ArrowLeft" : "ArrowRight")
        ? column.nextElementSibling
        : event.key === (rtl ? "ArrowRight" : "ArrowLeft")
          ? column.previousElementSibling
          : null;
    if (index !== undefined) cells[index]?.focus();
    else if (beside) beside.querySelector<HTMLElement>(REACHABLE)?.focus();
    else if (event.key === " ") this.#take(cell);
    else if (event.key === "Enter") {
      this.#take(cell);
      this.#options.close();
    } else return;
    event.preventDefault();
  };
}
