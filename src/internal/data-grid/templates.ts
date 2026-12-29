/** The markup of a header, and of the checkboxes. */
import { svg } from "../icon.js";
import { html, nothing } from "../lit.js";
import { pinStyle } from "./pins.js";
import type { Pin } from "./pins.js";
import type { ShownColumn } from "./shown-columns.js";
import type { Sort } from "./sorting.js";

const CHECK = "M5 12.5l4.5 4.5L19 7.5";
const DASH = "M6 12h12";
const UP = "M12 19V5M6 11l6-6 6 6";

/** What a header shows, apart from its column. */
export interface HeaderPlace {
  /** The place of the column, from 1. */
  readonly number: number;
  readonly order: Sort;
  readonly pin: Pin | undefined;
  /** Whether the reader is changing its width. */
  readonly isResizing: boolean;
}

/** The header of a column, which is the one with this number, and the pin when it has one. */
export const headerCell = (
  column: ShownColumn,
  { number, order, pin, isResizing }: HeaderPlace,
): unknown => {
  const { title, description, headerTag, key, isNumeric, sort } = column;
  const text = html`<span class="text">${title}</span>`;
  const direction = order[key];
  const keys = Object.keys(order);
  const names = { "1": "ascending", "-1": "descending" } as const;
  const isSortable = sort !== false;
  const own = html`${text}
  ${isSortable ? html`<span part="sort-icon" class="icon" aria-hidden="true">${svg(UP)}</span>` : nothing}
  ${direction && keys.length > 1 ? html`<span part="sort-number">${keys.indexOf(key) + 1}</span>` : nothing}`;
  return html`<div
    part="header"
    class="cell"
    role="columnheader"
    tabindex="-1"
    aria-colindex=${number}
    aria-sort=${direction ? names[direction] : isSortable ? "none" : nothing}
    aria-description=${description ?? nothing}
    title=${description ?? nothing}
    ?data-numeric=${isNumeric}
    ?data-sortable=${isSortable && !headerTag}
    ?data-resizing=${isResizing}
    data-pinned=${pin?.side ?? nothing}
    ?data-last=${pin?.isLast}
    .style=${pinStyle(pin, number - 1)}
  >
    ${headerTag ? html`<slot name=${`header-${key}`}>${text}</slot>` : own}
    <span part="resizer" aria-hidden="true"></span>
  </div>`;
};

/** What a checkbox shows and says. */
export interface CheckboxInfo {
  readonly checked: boolean | "mixed";
  readonly label: string;
  readonly isDisabled?: boolean;
  readonly pin: Pin | undefined;
}

/** The first cell of a row, or the first header, with a checkbox in it. */
export const checkboxCell = (
  kind: "header" | "cell",
  { checked, label, isDisabled = false, pin }: CheckboxInfo,
): unknown =>
  html`<div
    part=${kind}
    class="cell"
    role=${kind === "header" ? "columnheader" : "gridcell"}
    tabindex="-1"
    aria-colindex="1"
    data-choose
    data-pinned=${pin?.side ?? nothing}
    ?data-last=${pin?.isLast}
    .style=${pinStyle(pin, 0)}
  >
    <span
      part="checkbox"
      role="checkbox"
      tabindex="-1"
      aria-checked=${String(checked)}
      aria-label=${label}
      aria-disabled=${isDisabled ? "true" : nothing}
    >
      <span part="mark" class="icon" aria-hidden="true">
        ${svg(checked === "mixed" ? DASH : CHECK)}
      </span>
    </span>
  </div>`;
