/** The base of a row that can be a link, a button, or neither: in a list, or in a navigation. A tab of a tab bar is one too. */
import { CuttleElement } from "../element.js";
import { html, nothing } from "../lit.js";
import type { PropertyOptions } from "../lit.js";
import { flagSlot } from "../slots.js";

/** Before the theme. */
export const rowBase = `
  :host { display: block; }
  [part="base"] {
    box-sizing: border-box;
    position: relative;
    display: flex;
    align-items: center;
    color: var(--cuttle-color-on-surface);
    font-family: var(--cuttle-font-family);
  }
  [part="action"] {
    all: unset;
    box-sizing: border-box;
    display: flex;
    flex: 1 1 auto;
    align-items: center;
    align-self: stretch;
    min-width: 0;
    border-radius: inherit;
  }
  a[part="action"], button[part="action"] { cursor: pointer; -webkit-tap-highlight-color: transparent; }
  [part="action"]:focus-visible {
    outline: var(--cuttle-focus-width) solid var(--cuttle-focus);
    outline-offset: calc(-1 * var(--cuttle-focus-width));
  }
  [part="text"] { flex: 1 1 auto; min-width: 0; overflow-wrap: anywhere; }
  [part="description"] { color: var(--cuttle-color-on-surface-muted); }
  [part="base"]:not([data-has-description]) [part="description"] { display: none; }
  [part="effects"] { position: absolute; inset: 0; overflow: hidden; border-radius: inherit; pointer-events: none; }
  [part="base"]:not([data-usable]) [part="effects"] { display: none; }
  ::slotted(svg) { flex: none; width: 1.5em; height: 1.5em; }
  ::slotted([slot="end"]) { flex: none; }
`;
/** Windows high contrast mode, after the theme. */
export const rowForcedColors = `
  :is([data-selected], [data-current]) { forced-color-adjust: none; background: Highlight; color: HighlightText; }
  a[part="action"], button[part="action"] { color: LinkText; }
  :is([data-selected], [data-current]) :is([part="action"], [part="description"]) { color: HighlightText; }
  [data-disabled] :is([part="action"], [part="text"]) { color: GrayText; opacity: 1; }
  [part="effects"] { display: none; }
`;

/** Draws a row. */
export abstract class Row extends CuttleElement {
  static override shadowRootOptions: ShadowRootInit = { mode: "open", delegatesFocus: true };
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    href: {},
    disabled: { type: Boolean, reflect: true },
  };

  /** Where it leads. It is a link then. */
  declare href: string;
  /** Whether it cannot be used. */
  declare disabled: boolean;

  constructor() {
    super();
    this.href = "";
    this.disabled = false;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    // A row to swipe is the item of the list, and what is in it is not another one.
    this.internals.role = this.parentElement?.localName === "cuttle-swipe" ? null : "listitem";
  }

  /** Whether it is a button when it is not a link. */
  protected abstract get isButton(): boolean;
  /** The attribute that says that it is the chosen one, such as `data-selected`. */
  protected abstract readonly chosenAs: "selected" | "current";
  protected abstract get isChosen(): boolean;

  /** What is in the link or the button. */
  protected renderContent(): unknown {
    return html`<slot name="start"></slot>
      <span part="text"
        ><slot></slot
        ><span part="description"
          ><slot name="description" @slotchange=${this.slotChanged}></slot></span
      ></span>`;
  }
  /** What is beside it. */
  protected renderEnd(): unknown {
    return html`<slot name="end"></slot>`;
  }
  protected override render(): unknown {
    const { disabled, isChosen } = this;
    const content = this.renderContent();
    const current = isChosen ? (this.chosenAs === "current" ? "page" : "true") : nothing;
    const action =
      this.href && !disabled
        ? html`<a part="action" href=${this.href} aria-current=${current}>${content}</a>`
        : this.isButton || this.href
          ? html`<button part="action" type="button" ?disabled=${disabled} aria-current=${current}>
              ${content}
            </button>`
          : html`<div part="action" aria-current=${current}>${content}</div>`;
    return html`<div
      part="base"
      ?data-usable=${!disabled && (this.isButton || this.href !== "")}
      ?data-selected=${isChosen && this.chosenAs === "selected"}
      ?data-current=${isChosen && this.chosenAs === "current"}
      ?data-disabled=${disabled}
    >
      <span part="effects" aria-hidden="true"></span>
      ${action} ${this.renderEnd()}
    </div>`;
  }
  /** Tells the theme which slots are used. */
  protected readonly slotChanged = (event: Event): void =>
    flagSlot(event, this.shadowRoot?.querySelector('[part="base"]'));
}
