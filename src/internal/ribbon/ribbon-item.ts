/** A command in a ribbon: a button with an icon, that shows its text when there is room. */
import { ARIA_ATTRIBUTES, ariaOf, pressedOf } from "../aria.js";
import { CuttleElement } from "../element.js";
import { icon } from "../icon.js";
import { html, nothing } from "../lit.js";
import type { PropertyOptions } from "../lit.js";
import { SlotText } from "../slot-text.js";
import { defaultText, flagSlot } from "../slots.js";
import type { CuttleTooltip } from "../tooltip/tooltip.js";
import { isInLine } from "./layout.js";

const base = `
  :host { display: block; flex: none; grid-row: span 2; }
  :host([large]) { grid-row: span 6; }
  cuttle-tooltip { display: contents; }
  [part="base"] {
    all: unset;
    box-sizing: border-box;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    color: var(--cuttle-color-on-surface);
    font-family: var(--cuttle-font-family);
    white-space: nowrap;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }
  [part="base"]:not([data-large], [data-icon-only]) { justify-content: flex-start; }
  [part="base"]:disabled { cursor: default; }
  [data-large]:not([data-line]) { flex-direction: column; }
  /* A group says whether there is room for the texts. Without it, a screen reader still has them. */
  [part="label"] { max-width: var(--_short, none); overflow: hidden; }
  [data-large] [part="label"] { max-width: var(--_shorter, none); }
  [data-icon-only] [part="label"] { display: none; }
  slot[name="start"]::slotted(*) { flex: none; width: var(--_command-icon); height: var(--_command-icon); }
  [part="base"]:focus-visible {
    outline: var(--cuttle-focus-width) solid var(--cuttle-focus);
    outline-offset: calc(-1 * var(--cuttle-focus-width));
  }
`;

/**
 * A command in a group of a ribbon. It sends a `click`, as every button. To open a menu it is the
 * `trigger` of a `<cuttle-menu>`, and has an arrow by itself.
 *
 * Slots: the text, `start` for its icon, `description` for more in its tooltip, and `arrow-icon` for
 * another icon. Parts: `base`, `label`, `arrow-icon` and `tooltip`.
 */
export class CuttleRibbonItem extends CuttleElement {
  static override shadowRootOptions: ShadowRootInit = { mode: "open", delegatesFocus: true };
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    large: { type: Boolean, reflect: true },
    active: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    description: {},
    tabStop: { state: true },
  };

  static override get observedAttributes(): string[] {
    return [...super.observedAttributes, ...ARIA_ATTRIBUTES];
  }

  /** Whether it is as high as its group, with its text under a large icon. */
  declare large: boolean;
  /** Whether it is on. The page decides: a click does not change it. */
  declare active: boolean;
  /** Whether it cannot be used. */
  declare disabled: boolean;
  /** More about it, for its tooltip, such as its shortcut. */
  declare description: string;
  /** Set by the ribbon, which Tab only goes into once: whether Tab goes to this one. */
  declare tabStop: boolean;

  protected override readonly component = "ribbon-item";
  protected override readonly componentStyles = {
    base,
    forcedColors: `
      [part="base"] { border: 1px solid transparent; }
      [data-active] { forced-color-adjust: none; background: Highlight; color: HighlightText; }
      [part="base"]:disabled { color: GrayText; opacity: 1; }
      [part="base"]:focus-visible { outline: 2px solid ButtonText; outline-offset: -2px; }
    `,
  };
  readonly #texts = new SlotText(this, ["description"]);
  #goesOnAndOff = false;

  constructor() {
    super();
    this.large = false;
    this.active = false;
    this.disabled = false;
    this.description = "";
    this.tabStop = true;
    // Before the tooltip itself, which opens with these.
    for (const event of ["pointerenter", "focusin"])
      this.addEventListener(event, this.#entered, { capture: true });
  }

  /** Clicks it, unless it is disabled. */
  override click(): void {
    this.shadowRoot?.querySelector("button")?.click();
  }

  override attributeChangedCallback(name: string, old: string | null, value: string | null): void {
    super.attributeChangedCallback(name, old, value);
    if ((ARIA_ATTRIBUTES as readonly string[]).includes(name)) this.requestUpdate();
  }
  protected override willUpdate(changed: ReadonlyMap<PropertyKey, unknown>): void {
    super.willUpdate(changed);
    this.#goesOnAndOff ||= this.active;
  }

  get #more(): string {
    return this.#texts.read("description", this.description);
  }
  protected override render(): unknown {
    // The tooltip leaves a description alone that is there. It would read the text again.
    const more = this.#more || (this.getAttribute("aria-description") ?? "");
    return html`<cuttle-tooltip side="bottom" exportparts="popup: tooltip"
        ><button
          part="base"
          type="button"
          tabindex=${this.tabStop ? nothing : "-1"}
          ?disabled=${this.disabled}
          ?data-large=${this.large}
          ?data-line=${isInLine(this)}
          ?data-active=${this.active}
          ?data-icon-only=${defaultText(this) === ""}
          aria-label=${ariaOf(this, "aria-label")}
          aria-description=${more}
          aria-expanded=${ariaOf(this, "aria-expanded")}
          aria-haspopup=${ariaOf(this, "aria-haspopup")}
          aria-pressed=${pressedOf(this, this.#goesOnAndOff)}
          aria-current=${ariaOf(this, "aria-current")}
        >
          <slot name="start"></slot>
          <span part="label"><slot @slotchange=${this.#textChanged}></slot></span>
          ${this.hasAttribute("aria-haspopup") ? icon("arrow-icon", "M6 9l6 6 6-6") : nothing}
        </button></cuttle-tooltip
      ><slot name="description" hidden @slotchange=${this.#texts.changed}></slot>`;
  }

  readonly #textChanged = (event: Event): void => {
    flagSlot(event, this.shadowRoot?.querySelector('[part="base"]'));
    this.requestUpdate();
  };
  /** Its text, when that does not show, and more about it. */
  readonly #entered = (): void => {
    const tooltip = this.shadowRoot?.querySelector<CuttleTooltip>("cuttle-tooltip");
    const isShown = (this.shadowRoot?.querySelector('[part="label"]')?.clientWidth ?? 0) > 0;
    const name = this.getAttribute("aria-label") ?? defaultText(this);
    if (tooltip) tooltip.content = [isShown ? "" : name, this.#more].filter(Boolean).join(" · ");
  };
}
