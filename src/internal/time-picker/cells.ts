/** The choices of a time, which every design has in its own place. */
import { html, nothing } from "../lit.js";
import type { SlotText } from "../slot-text.js";
import type { TimeCell, TimeColumn } from "./time-columns.js";

/** All of them. */
export const CELL = '[part~="cell"]';
/** The one that Tab goes to in each list. */
export const REACHABLE = `${CELL}[tabindex="0"]`;
/** What they are in. */
export const LIST = '[role="listbox"]';

/** What every design does with them. */
export interface CellEvents {
  readonly pressed: (event: Event) => void;
  readonly keyPressed: (event: KeyboardEvent) => void;
}
/** What a list does when it turns, or `nothing`. */
export interface ListEvents {
  readonly scrolled: (event: Event) => void;
  /** The reader turns it. */
  readonly grabbed: (event: Event) => void;
}
/** Where one is on the clock. */
interface CellPlace {
  readonly turn: number;
  readonly inner: boolean;
  readonly minor: boolean;
}

const cell = (
  { label, time, selected }: TimeCell,
  isReachable: boolean,
  { pressed }: CellEvents,
  place?: CellPlace,
): unknown =>
  html`<div
    part="cell${selected ? " cell-selected" : ""}${time === "" ? " cell-disabled" : ""}"
    role="option"
    tabindex=${isReachable ? 0 : -1}
    aria-selected=${String(selected)}
    aria-disabled=${String(time === "")}
    data-time=${time}
    ?data-inner=${place?.inner}
    ?data-minor=${place?.minor}
    style=${place ? `--_turn: ${place.turn}` : nothing}
    @click=${pressed}
  >
    ${label}
  </div>`;

/** All choices of one list. */
export const cellsOf = (
  { cells, reachable }: TimeColumn,
  events: CellEvents,
  places?: readonly CellPlace[],
): unknown => cells.map((one, index) => cell(one, index === reachable, events, places?.[index]));

/** One list. Firefox lets Tab go to everything that scrolls, but the choices in it are enough. */
export const listOf = (column: TimeColumn, events: CellEvents, turning?: ListEvents): unknown =>
  html`<div
    part="column"
    role="listbox"
    tabindex="-1"
    aria-label=${column.name}
    @keydown=${events.keyPressed}
    @scroll=${turning?.scrolled}
    @pointerdown=${turning?.grabbed}
    @wheel=${turning && { handleEvent: turning.grabbed, passive: true }}
  >
    ${cellsOf(column, events)}
  </div>`;

/** Its name above it, for who sees it. The list itself has the same name for a screen reader. */
export const headingOf = ({ unit, name }: TimeColumn, texts: SlotText): unknown =>
  html`<span part="heading" aria-hidden="true"
    >${unit === "half" ? nothing : html`<slot name=${unit} @slotchange=${texts.changed}>${name}</slot>`}</span
  >`;
