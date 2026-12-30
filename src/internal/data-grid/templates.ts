/** The markup of a header, and of the checkboxes. */
import { svg } from "../icon.js";
import { html, nothing } from "../lit.js";
import { pinStyle } from "./pins.js";
import type { Pin } from "./pins.js";
import { partOf } from "./shown-columns.js";
import type { ShownColumn } from "./shown-columns.js";
import type { ChoiceInfo, HeaderInfo } from "./widgets.js";

const CHECK = "M5 12.5l4.5 4.5L19 7.5";
const DASH = "M6 12h12";

/** What a header shows, apart from its column. */
export interface HeaderPlace {
  /** The place of the column, from 1. */
  readonly number: number;
  readonly pin: Pin | undefined;
  /** Whether the reader is changing its width. */
  readonly isResizing: boolean;
  /** Whether the reader is dragging it, or it is on its way. */
  readonly isMoving: boolean;
  /** What is in it. */
  readonly info: HeaderInfo;
  /** What a screen reader hears about a header with a filter. */
  readonly filteredLabel: string;
}

/** The header of a column, which is the one with this number, and the pin when it has one. */
export const headerCell = (
  column: ShownColumn,
  { number, pin, isResizing, isMoving, info, filteredLabel }: HeaderPlace,
): unknown => {
  const { title, description, headerTag, key } = column;
  const { direction, isSortable, canFilter, filter, isFilterOpen } = info;
  const id = `title-${number}`;
  const text = html`<span id=${id}>${title}</span>`;
  const about = [description, filter ? filteredLabel : ""].filter(Boolean).join(". ");
  const names = { "1": "ascending", "-1": "descending" } as const;
  const own = html`<cuttle-grid-header
    exportparts="title: header-title, sort-icon, sort-number, filter, filter-icon"
    .header=${info}
    >${text}</cuttle-grid-header
  >`;
  return html`<div
    part=${`header ${partOf(key)}${isMoving ? " header-moving" : ""}`}
    class="cell"
    role="columnheader"
    tabindex="-1"
    aria-colindex=${number}
    aria-sort=${direction ? names[direction] : isSortable ? "none" : nothing}
    aria-labelledby=${headerTag ? nothing : id}
    aria-description=${about || nothing}
    aria-keyshortcuts=${canFilter ? "Alt+ArrowDown" : nothing}
    title=${description ?? nothing}
    ?data-numeric=${info.isNumeric}
    ?data-resizing=${isResizing}
    ?data-filtered=${filter !== undefined}
    ?data-filtering=${isFilterOpen}
    data-pinned=${pin?.side ?? nothing}
    .style=${pinStyle(pin, number - 1)}
  >
    ${headerTag ? html`<slot name=${`header-${key}`}>${text}</slot>` : own}
    <span part="resizer" aria-hidden="true"></span>
  </div>`;
};

/** What is around a checkbox. */
export interface CheckboxPlace {
  /** The place of the column, from 1. */
  readonly number: number;
  readonly pin: Pin | undefined;
  /** The slot for a component of the app, when there is one. */
  readonly slot: string | undefined;
}

/**
 * The cell or the header with a checkbox in it. A component of the app is only what the reader sees:
 * the grid still has the checkbox for the focus and for a screen reader.
 */
export const checkboxCell = (
  part: string,
  { checked, label, isDisabled }: Omit<ChoiceInfo, "row">,
  { number, pin, slot }: CheckboxPlace,
): unknown => {
  const mark = html`<span part="mark" class="icon" aria-hidden="true">
    ${svg(checked === "mixed" ? DASH : CHECK)}
  </span>`;
  return html`<div
    part=${`${part} column-choose`}
    class="cell"
    role=${part === "header" ? "columnheader" : "gridcell"}
    tabindex="-1"
    aria-colindex=${number}
    data-choose
    data-pinned=${pin?.side ?? nothing}
    .style=${pinStyle(pin, number - 1)}
  >
    <span
      part=${slot ? nothing : "checkbox"}
      class="choice"
      role="checkbox"
      tabindex="-1"
      aria-checked=${String(checked)}
      aria-label=${label}
      aria-disabled=${isDisabled ? "true" : nothing}
      >${slot ? html`<slot name=${slot}></slot>` : mark}</span
    >
  </div>`;
};
