/** The table: the look of the theme for an ordinary `<table>`. */
import { space } from "../css.js";
import { CuttleElement } from "../element.js";
import type { ControlSize } from "../form/field.js";
import { html, nothing } from "../lit.js";
import type { PropertyOptions } from "../lit.js";
import { getStyleTheme } from "../theme-registry.js";
import type { TableBorders } from "./borders.js";
import { stylePage } from "./page-styles.js";

/** For the page, before the theme. `:where` lets any rule of the page win. */
const pageBase = `
  :where(cuttle-table) :where(table) {
    width: 100%;
    border-collapse: collapse;
    border-spacing: 0;
    color: var(--cuttle-color-on-surface);
    font-family: var(--cuttle-font-family);
    text-align: start;
  }
  :where(cuttle-table) :where(th, td) { text-align: start; vertical-align: middle; }
  :where(cuttle-table) :where([data-numeric]) { text-align: end; font-variant-numeric: tabular-nums; }
  :where(cuttle-table) :where(caption) {
    padding: ${space(8)} 0;
    color: var(--cuttle-color-on-surface-muted);
    text-align: start;
    caption-side: bottom;
  }
`;
/** After the theme, which draws the lines between the rows. */
const pageBorders = `
  :where(cuttle-table[borders="all"] :is(th, td)) { border: 1px solid var(--cuttle-color-border); }
  :where(cuttle-table[borders="none"] :is(tr, th, td)) { border: 0; }
`;
const pageForcedColors = `
  @media (forced-colors: active) {
    cuttle-table:not([borders="none"]) :is(th, td) { border-bottom: 1px solid CanvasText; }
    cuttle-table tr[aria-selected="true"] > * { forced-color-adjust: none; background: Highlight; color: HighlightText; }
  }
`;

/**
 * Gives a `<table>` the look of the theme, and lets it scroll sideways when it does not fit.
 * Numbers line up in cells with `data-numeric`, and a row with `aria-selected="true"` stands out.
 *
 * Slot: the `<table>`. Part: `base`.
 */
export class CuttleTable extends CuttleElement {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    size: { reflect: true, useDefault: true },
    borders: { reflect: true, useDefault: true },
    striped: { type: Boolean, reflect: true },
    hover: { type: Boolean, reflect: true },
    label: {},
    scrolls: { state: true },
  };

  /** Default: `medium`. */
  declare size: ControlSize;
  /** Which lines it has. Default: `rows`. */
  declare borders: TableBorders;
  /** Whether every other row has a background. */
  declare striped: boolean;
  /** Whether the row under the mouse stands out. */
  declare hover: boolean;
  /** The name of the table for a screen reader, when it can be scrolled. */
  declare label: string;
  declare protected scrolls: boolean;

  protected override readonly component = "table";
  protected override readonly componentStyles = {
    base: `
      :host { display: block; }
      [part="base"] { max-width: 100%; overflow-x: auto; }
      [part="base"]:focus-visible {
        outline: var(--cuttle-focus-width) solid var(--cuttle-focus);
        outline-offset: calc(-1 * var(--cuttle-focus-width));
      }`,
    forcedColors: "",
  };
  readonly #sizes = new ResizeObserver(() => requestAnimationFrame(this.#measure));

  constructor() {
    super();
    this.size = "medium";
    this.borders = "rows";
    this.striped = false;
    this.hover = false;
    this.label = "";
    this.scrolls = false;
  }

  override themeChanged(): void {
    super.themeChanged();
    const theme = getStyleTheme();
    const css = [pageBase, theme?.components.table ?? "", pageBorders, pageForcedColors].join("");
    stylePage(this.getRootNode(), css);
  }
  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#sizes.disconnect();
  }

  protected override render(): unknown {
    // What scrolls has to be reachable with the keyboard.
    return html`<div
      part="base"
      tabindex=${this.scrolls ? 0 : nothing}
      role=${this.scrolls ? "region" : nothing}
      aria-label=${this.scrolls ? this.label || (this.querySelector("caption")?.textContent.trim() ?? "Table") : nothing}
    >
      <slot @slotchange=${this.#observe}></slot>
    </div>`;
  }
  readonly #observe = (): void => {
    this.#sizes.disconnect();
    this.#sizes.observe(this);
    for (const child of this.children) this.#sizes.observe(child);
  };
  readonly #measure = (): void => {
    const scroller = this.shadowRoot?.querySelector('[part="base"]');
    this.scrolls = scroller ? scroller.scrollWidth > scroller.clientWidth + 1 : false;
  };
}
