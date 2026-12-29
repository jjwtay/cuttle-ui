/** What is in the header of a column: the order, the title and the filter, each in a slot. */
import { space } from "../css.js";
import { CuttleElement } from "../element.js";
import { svg } from "../icon.js";
import { html, nothing } from "../lit.js";
import type { PropertyOptions } from "../lit.js";
import type { HeaderInfo } from "./widgets.js";

const FUNNEL = "M4 5h16l-6 7.5V19l-4-2v-4.5z";
const UP = "M12 19V5M6 11l6-6 6 6";

/** The grid sets `--_active` while the reader is in the header, and `--_pad` for the room beside it. */
const base = `
  :host { display: block; flex: 1 1 auto; min-width: 0; }
  :host([hidden]) { display: none; }
  [part="base"] { --_filter: var(--_active, 0); position: relative; display: flex; align-items: center; min-width: 0; }
  [data-numeric] { justify-content: flex-end; }
  [part="title"] { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  ::slotted([slot="start"]) { flex: none; margin-inline-end: ${space(4)}; }
  ::slotted([slot="end"]) { flex: none; margin-inline-start: ${space(4)}; }
  /* At the end of the header, so that a press in the middle of it sorts. */
  :not([data-numeric]) > [part="title"] { margin-inline-end: auto; }
  /* Without an order it is in the room beside the header, so that the title does not move. */
  [part="sort-icon"] {
    position: absolute;
    /* In the middle of that room. What does not fit is empty. */
    inset-inline-start: calc(-0.5 * var(--cuttle-grid-cell-padding, var(--_pad, 0px)) - 7px);
    width: 14px;
    height: 14px;
    opacity: calc(0.6 * var(--_active, 0));
    transition: rotate var(--cuttle-duration-fast) var(--cuttle-easing);
  }
  /* A title over numbers is at the end, so there is room before it. */
  [data-numeric] [part="sort-icon"] { position: static; margin-inline-end: 2px; }
  [data-sorted] [part="sort-icon"] { position: static; width: 18px; height: 18px; margin-inline-end: ${space(4)}; opacity: 1; }
  [data-sorted="down"] [part="sort-icon"] { rotate: 180deg; }
  [part="sort-number"] { flex: none; margin-inline-end: ${space(4)}; font-size: 0.75em; }
  [part="filter"] {
    box-sizing: border-box;
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    /* It takes no room until it is needed. A touch screen always shows it. */
    width: calc(24px * var(--_filter));
    height: 24px;
    margin: 0;
    margin-inline-start: calc(${space(4)} * var(--_filter));
    padding: 0;
    overflow: hidden;
    border: 0;
    border-radius: var(--cuttle-radius-control);
    background: none;
    color: inherit;
    cursor: pointer;
    opacity: var(--_filter);
    -webkit-tap-highlight-color: transparent;
  }
  [data-filtered], [data-filtering] { --_filter: 1; }
  @media (hover: none) { [part="base"] { --_filter: 1; } }
  [part="filter"]:focus-visible { outline: var(--cuttle-focus-width) solid var(--cuttle-focus); outline-offset: calc(-1 * var(--cuttle-focus-width)); }
  [part="filter-icon"] { width: 16px; height: 16px; }
  [data-filtered] [part="filter"] { color: var(--cuttle-color-primary-text); }
  [data-filtered] [part="filter-icon"] { fill: currentColor; }
  @media (prefers-reduced-motion: reduce) { [part="sort-icon"] { transition: none; } }
`;

/** Says that a header has come, or has another name. It never leaves the grid. */
const HEADER_READY = "grid-header";

/**
 * The header of the data grid. The grid uses it itself, and a header component of a page can have
 * it, and give it the `header` that it gets.
 *
 * Slots: `start` for the arrow of the order, the default slot for the title, and `end` for the
 * button of the filter. Parts: `base`, `title`, `sort-icon`, `sort-number`, `filter` and
 * `filter-icon`. It has no events: the grid sorts when it is pressed.
 */
export class CuttleGridHeader extends CuttleElement {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    header: { attribute: false },
  };
  /** What the grid gives to a header. */
  declare header: HeaderInfo | undefined;

  protected override readonly component = "grid-header";
  protected override readonly componentStyles = {
    base,
    forcedColors: `
      [part="filter"] { color: ButtonText; }
      [data-filtered] [part="filter"] { color: Highlight; }
    `,
  };
  /** The name that the grid knows. */
  #told: string | undefined;

  constructor() {
    super();
    this.header = undefined;
  }

  /** What it says: the text of the page, or the title of the column. */
  get name(): string {
    const own = [...this.childNodes].filter((node) => !(node instanceof Element && node.slot));
    const text = own.map(({ textContent }) => textContent).join("");
    return text.trim() || (this.header?.title ?? "");
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.#told = undefined;
    this.requestUpdate();
  }
  protected override updated(changed: ReadonlyMap<PropertyKey, unknown>): void {
    super.updated(changed);
    const { name } = this;
    if (name === this.#told) return;
    this.#told = name;
    this.dispatchEvent(new Event(HEADER_READY, { bubbles: true, composed: true }));
  }

  protected override render(): unknown {
    const { header } = this;
    const { direction, sortPlace } = header ?? {};
    return html`<div
      part="base"
      ?data-numeric=${header?.isNumeric}
      data-sorted=${direction ? (direction === 1 ? "up" : "down") : nothing}
      ?data-filtered=${header?.filter !== undefined}
      ?data-filtering=${header?.isFilterOpen}
    >
      <slot name="start"
        >${
          header?.isSortable
            ? html`<span part="sort-icon" class="icon" aria-hidden="true">${svg(UP)}</span>`
            : nothing
        }${sortPlace ? html`<span part="sort-number">${sortPlace}</span>` : nothing}</slot
      >
      <span part="title"
        ><slot @slotchange=${() => this.requestUpdate()}>${header?.title}</slot></span
      >
      <slot name="end">${header?.canFilter ? this.#filterButton(header) : nothing}</slot>
    </div>`;
  }
  #filterButton({ filterLabel, isFilterOpen, toggleFilter }: HeaderInfo): unknown {
    return html`<button
      part="filter"
      type="button"
      tabindex="-1"
      aria-label=${filterLabel}
      aria-haspopup="dialog"
      aria-expanded=${String(isFilterOpen)}
      @click=${toggleFilter}
    >
      <span part="filter-icon" class="icon" aria-hidden="true">${svg(FUNNEL)}</span>
    </button>`;
  }
}

/** Our header in a component of the page, also inside its shadow root. */
export const gridHeaderIn = (element: Element | undefined): CuttleGridHeader | undefined => {
  if (!element || element instanceof CuttleGridHeader) return element;
  for (const child of [...(element.shadowRoot?.children ?? []), ...element.children]) {
    const found = gridHeaderIn(child);
    if (found) return found;
  }
  return undefined;
};

/** Whether an event is for the button of a filter. */
export const isForFilter = (event: Event): boolean =>
  event.composedPath().some((one) => one instanceof Element && one.matches('[part="filter"]'));
