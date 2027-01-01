/** The rows of the draft: one for a piece of data, and the small pager. Both look like our tree. */
import { html } from "cuttle-ui/internal/lit.js";
import { treeItemBase, treeItemForcedColors } from "cuttle-ui/internal/tree/styles.js";
import { CuttleTreeItem } from "cuttle-ui/tree.js";

/** Where a row itself is on the screen, without the rows in it. */
export const boxOf = (row) =>
  row.shadowRoot?.querySelector('[part="row"]')?.getBoundingClientRect();

/** A row for one piece of data. The tree sets everything. */
export class DraftTreeRow extends CuttleTreeItem {
  node = undefined;
  /** Whether the app still has to hand it in. */
  isWaiting = false;
  /** Whether there are rows or a form in it. */
  canOpen = false;
  /** The form of the app, while it is open. */
  panel = undefined;
  /** Its place among all rows beside it, also on other pages, from 1. */
  place = 0;
  beside = 0;

  get isParent() {
    return this.canOpen;
  }
  get items() {
    return this.panel ? [this.panel, ...super.items] : super.items;
  }
  updated(changed) {
    super.updated(changed);
    const { internals } = this;
    // Whatever draws the row, this is what a screen reader hears.
    internals.ariaLabel = this.isWaiting ? "Loading" : this.node.name;
    internals.ariaPosInSet = String(this.place);
    internals.ariaSetSize = String(this.beside);
  }
}
customElements.define("draft-tree-row", DraftTreeRow);

const pagerCss = `
  [part="row"] { gap: 2px; cursor: default; }
  [part="lead"] { flex: none; width: 24px; }
  button, input {
    all: unset;
    box-sizing: border-box;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 24px;
    height: 24px;
    padding: 0 4px;
    border-radius: var(--cuttle-radius-control);
    color: var(--cuttle-color-on-surface-muted);
    font: inherit;
    font-size: 0.8125rem;
    font-variant-numeric: tabular-nums;
    line-height: 1;
    cursor: pointer;
  }
  button:disabled { opacity: 0.38; cursor: default; }
  button svg { width: 16px; height: 16px; fill: none; stroke: currentColor; stroke-width: 2; }
  button:dir(rtl) svg { transform: scaleX(-1); }
  @media (hover: hover) {
    button:enabled:hover { background: color-mix(in srgb, currentColor 12%, transparent); }
  }
  button:enabled:active, [data-over] {
    background: color-mix(in srgb, currentColor 22%, transparent);
  }
  input { width: 52px; border: 1px solid var(--cuttle-border-control); text-align: center; cursor: text; }
  [part="rows"] {
    margin-inline-start: 6px;
    overflow: hidden;
    color: var(--cuttle-color-on-surface-muted);
    font-size: 0.75rem;
    font-weight: 400;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
`;
const arrow = (path) => html`<svg viewBox="0 0 24 24" aria-hidden="true"><path d=${path} /></svg>`;
const whole = (value) => value.toLocaleString("en");

/** Goes through the rows of one parent. It is a row itself, or a screen reader could not find it. */
export class DraftTreePager extends CuttleTreeItem {
  static properties = {
    page: { state: true },
    pages: { state: true },
    isEditing: { state: true },
    over: { state: true },
  };
  componentStyles = { base: treeItemBase + pagerCss, forcedColors: treeItemForcedColors };
  /** The id of the parent, or `null` for the rows that are in none. */
  list = null;
  name = "";
  first = 0;
  last = 0;
  total = 0;

  constructor() {
    super();
    this.page = 1;
    this.pages = 1;
    this.isEditing = false;
    /** The button that something is held over during a drag: `previous` or `next`. */
    this.over = "";
  }
  get isParent() {
    return false;
  }
  render() {
    const { page, pages } = this;
    const step = (name, label, isOff, path) =>
      html`<button
        part=${name}
        type="button"
        tabindex="-1"
        title=${label}
        ?disabled=${isOff}
        ?data-over=${this.over === name}
      >
        ${arrow(path)}
      </button>`;
    return html`<div part="base" data-size=${this.size}>
      <div part="row">
        <span part="lead"></span>
        ${step("previous", "Previous page", page <= 1, "M15 6l-6 6 6 6")}
        ${
          this.isEditing
            ? html`<input
                part="field"
                inputmode="numeric"
                aria-label="Page"
                .value=${String(page)}
                @keydown=${this.#typed}
                @blur=${this.#done}
              />`
            : html`<button part="number" type="button" tabindex="-1" title="Go to a page">
                ${whole(page)} / ${whole(pages)}
              </button>`
        }
        ${step("next", "Next page", page >= pages, "M9 6l6 6-6 6")}
        <span part="rows">${whole(this.first)}–${whole(this.last)} of ${whole(this.total)}</span>
      </div>
    </div>`;
  }
  updated(changed) {
    super.updated(changed);
    const { internals, page, pages, name } = this;
    internals.ariaLabel = `${name ? `${name}, page` : "Page"} ${page} of ${pages}`;
    internals.ariaDescription = "Left and right arrow turn the page. Enter to type a number";
    internals.ariaSelected = null;
    internals.ariaChecked = null;
    if (!changed.has("isEditing") || !this.isEditing) return;
    const field = this.shadowRoot.querySelector("input");
    field.focus();
    field.select();
  }
  #typed = (event) => {
    // The tree would take the letters and the arrows.
    event.stopPropagation();
    if (event.key === "Enter") this.#go(event.target.value);
    else if (event.key !== "Escape") return;
    event.preventDefault();
    this.isEditing = false;
    this.focus();
  };
  #done = () => {
    this.isEditing = false;
  };
  #go(text) {
    const page = Math.round(Number(text));
    if (!Number.isFinite(page) || text.trim() === "") return;
    this.dispatchEvent(new CustomEvent("draft-page", { bubbles: true, detail: { page } }));
  }
}
customElements.define("draft-tree-pager", DraftTreePager);
