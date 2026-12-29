/** The pagination: goes through a long list one page at a time. */
import { icon } from "../icon.js";
import { CuttleElement } from "../element.js";
import type { ControlSize } from "../form/field.js";
import { intentStylesFor } from "../intents.js";
import { html, nothing } from "../lit.js";
import type { PropertyOptions } from "../lit.js";
import type { Intent } from "../variables.js";
import { pagesToShow } from "./pages.js";

const base = `
  ${intentStylesFor("primary")}
  :host { display: block; }
  [part="base"] {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    color: var(--cuttle-color-on-surface);
    font-family: var(--cuttle-font-family);
  }
  [part~="page"], [part="gap"] {
    all: unset;
    box-sizing: border-box;
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: var(--_size);
    height: var(--_size);
    font-variant-numeric: tabular-nums;
    -webkit-tap-highlight-color: transparent;
  }
  [part~="page"]:not(:disabled) { cursor: pointer; }
  [part~="page"]:focus-visible {
    z-index: 1;
    outline: var(--cuttle-focus-width) solid var(--cuttle-focus);
    outline-offset: var(--cuttle-focus-offset);
  }
  .icon:dir(rtl) { transform: scaleX(-1); }
`;
const forcedColors = `
  [part~="page"] { border: 1px solid ButtonBorder; }
  [aria-current] { forced-color-adjust: none; border-color: Highlight; background: Highlight; color: HighlightText; }
  [part~="page"]:disabled { border-color: GrayText; color: GrayText; opacity: 1; }
`;

/**
 * A pagination. Event: `change`, when the reader goes to another page.
 *
 * Slots: `previous-icon` and `next-icon`, for other icons, which are parts too.
 * Parts: `base`, `page` for every button, also `page-current`, `previous` and `next` for those, and
 * `gap`.
 */
export class CuttlePagination extends CuttleElement {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    page: { type: Number, reflect: true },
    pages: { type: Number },
    around: { type: Number },
    size: { reflect: true, useDefault: true },
    intent: { reflect: true, useDefault: true },
    disabled: { type: Boolean },
    label: {},
    pageLabel: { attribute: "page-label" },
    previousLabel: { attribute: "previous-label" },
    nextLabel: { attribute: "next-label" },
  };

  /** The page that is shown. The first one is 1. */
  declare page: number;
  /** How many there are. */
  declare pages: number;
  /** How many show on each side of the current one. Default: 1. */
  declare around: number;
  /** Default: `medium`. */
  declare size: ControlSize;
  /** The color of the current page. Default: `primary`. */
  declare intent: Intent;
  /** Whether it cannot be used. */
  declare disabled: boolean;
  /** Its name for a screen reader. Default: `Pagination`. */
  declare label: string;
  /** What a screen reader says before the number of a page. Default: `Page`. */
  declare pageLabel: string;
  /** The name of the button to the page before. Default: `Previous page`. */
  declare previousLabel: string;
  /** The name of the button to the page after. Default: `Next page`. */
  declare nextLabel: string;

  protected override readonly component = "pagination";
  protected override readonly componentStyles = { base, forcedColors };

  constructor() {
    super();
    this.page = 1;
    this.pages = 1;
    this.around = 1;
    this.size = "medium";
    this.intent = "primary";
    this.disabled = false;
    this.label = "Pagination";
    this.pageLabel = "Page";
    this.previousLabel = "Previous page";
    this.nextLabel = "Next page";
  }

  /** Puts the focus on the current page. */
  override focus(options?: FocusOptions): void {
    this.shadowRoot?.querySelector<HTMLElement>("[aria-current]")?.focus(options);
  }

  protected override render(): unknown {
    const { disabled, page, pages } = this;
    const step = (part: string, label: string, to: number, path: string): unknown =>
      html`<button
        part="page ${part}"
        type="button"
        aria-label=${label}
        ?disabled=${disabled || to < 1 || to > pages}
        @click=${() => this.#goTo(to)}
      >
        ${icon(`${part}-icon`, path)}
      </button>`;
    return html`<nav part="base" aria-label=${this.label} data-size=${this.size}>
      ${step("previous", this.previousLabel, page - 1, "M15 6l-6 6 6 6")}
      ${pagesToShow(page, pages, this.around).map((entry) =>
        entry === "gap"
          ? html`<span part="gap" aria-hidden="true">…</span>`
          : html`<button
              part="page${entry === page ? " page-current" : ""}"
              type="button"
              aria-label="${this.pageLabel} ${entry}"
              aria-current=${entry === page ? "page" : nothing}
              ?disabled=${disabled}
              @click=${() => this.#goTo(entry)}
            >
              ${entry}
            </button>`,
      )}
      ${step("next", this.nextLabel, page + 1, "M9 6l6 6-6 6")}
    </nav>`;
  }

  #goTo(page: number): void {
    if (page === this.page) return;
    this.page = page;
    this.dispatchEvent(new Event("change", { bubbles: true }));
    // The button that was pressed can now stand for another page, or be disabled.
    void this.updateComplete.then(() => {
      if (this.shadowRoot?.activeElement?.matches(":enabled")) return;
      if (this.matches(":focus-within") || document.activeElement === document.body)
        this.shadowRoot?.querySelector<HTMLElement>("[aria-current]")?.focus();
    });
  }
}
