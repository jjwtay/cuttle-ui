/** The button: its attributes, its markup, and what it does in a form. */
import { sizeInBar } from "../bar.js";
import { CuttleElement } from "../element.js";
import { html, nothing } from "../lit.js";
import type { PropertyOptions } from "../lit.js";
import type { Intent } from "../variables.js";
import { base, forcedColors } from "./styles.js";

/** How much a button stands out. */
export type ButtonVariant = "solid" | "soft" | "outline" | "text";
/** The size of a button. */
export type ButtonSize = "extra-small" | "small" | "medium" | "large";
/** What a button does in a form. */
export type ButtonType = "button" | "submit" | "reset";

/** Belong on the real button, since the element around it has no role. */
const ARIA_ATTRIBUTES = [
  "aria-label",
  "aria-description",
  "aria-expanded",
  "aria-haspopup",
  "aria-pressed",
  "aria-current",
] as const;

const isFilled = (slot: HTMLSlotElement): boolean => slot.assignedNodes().length > 0;

/**
 * A button.
 *
 * Slots: the label, and `start` and `end` for an icon beside it.
 * Parts: `base`, `label` and `effects`.
 */
export class CuttleButton extends CuttleElement {
  /** Takes part in forms. */
  static readonly formAssociated = true;
  static override shadowRootOptions: ShadowRootInit = { mode: "open", delegatesFocus: true };
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    intent: { reflect: true, useDefault: true },
    variant: { reflect: true, useDefault: true },
    size: { reflect: true, useDefault: true },
    type: {},
    active: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    iconOnly: { type: Boolean, reflect: true, attribute: "icon-only" },
    name: { reflect: true, useDefault: true },
    value: {},
    tabStop: { state: true },
  };

  static override get observedAttributes(): string[] {
    return [...super.observedAttributes, ...ARIA_ATTRIBUTES];
  }

  /** What the button is for. Default: `neutral`. */
  declare intent: Intent;
  /** How much it stands out. Default: `solid`. */
  declare variant: ButtonVariant;
  /**
   * Default: `medium`. `extra-small` is 24px high in every theme, for a mouse. In a skinny bar a
   * medium button looks extra small.
   */
  declare size: ButtonSize;
  /** Default: `button`, so that a button only submits a form when asked to. */
  declare type: ButtonType;
  /**
   * Whether it looks pressed until this is off again. The page decides: a click does not change it.
   * A screen reader hears that it is pressed, unless the button has another `aria-` state.
   */
  declare active: boolean;
  /** Whether it cannot be used. */
  declare disabled: boolean;
  /** Whether the label is only an icon. Give the button an `aria-label` then. */
  declare iconOnly: boolean;
  /** The name of its value, when it submits a form. */
  declare name: string;
  /** Its value, when it submits a form. */
  declare value: string;

  protected override readonly component = "button";
  protected override readonly componentStyles = { base, forcedColors };
  /** Set by a toolbar, which Tab only goes into once: whether Tab goes to this one. */
  declare tabStop: boolean;
  /** Whether it was ever active, because then a screen reader also hears that it is not. */
  #goesOnAndOff = false;
  #disabledByForm = false;
  /** What the last render used. */
  #shownDisabledByForm = false;

  constructor() {
    super();
    this.intent = "neutral";
    this.variant = "solid";
    this.size = "medium";
    this.type = "button";
    this.active = false;
    this.disabled = false;
    this.iconOnly = false;
    this.tabStop = true;
    this.name = "";
    this.value = "";
    this.addEventListener("click", this.#afterClick);
  }

  /** The form that it belongs to. */
  get form(): HTMLFormElement | null {
    return this.internals.form;
  }

  /** Clicks the button, unless it is disabled. */
  override click(): void {
    this.shadowRoot?.querySelector("button")?.click();
  }

  /** Called by the browser when a fieldset around it is disabled or enabled. */
  formDisabledCallback(disabled: boolean): void {
    this.#disabledByForm = disabled;
    this.requestUpdate();
  }

  override connectedCallback(): void {
    super.connectedCallback();
    // It can have moved into a skinny bar, or out of one.
    this.requestUpdate();
  }

  override attributeChangedCallback(name: string, old: string | null, value: string | null): void {
    super.attributeChangedCallback(name, old, value);
    if ((ARIA_ATTRIBUTES as readonly string[]).includes(name)) this.requestUpdate();
  }

  protected override willUpdate(changed: ReadonlyMap<PropertyKey, unknown>): void {
    super.willUpdate(changed);
    this.#shownDisabledByForm = this.#disabledByForm;
    this.#goesOnAndOff ||= this.active;
  }
  protected override updated(changed: ReadonlyMap<PropertyKey, unknown>): void {
    super.updated(changed);
    // Writing the attribute `disabled` makes the browser call `formDisabledCallback` in the middle of
    // an update, after the component has rendered.
    if (this.#shownDisabledByForm !== this.#disabledByForm) this.requestUpdate();
  }
  /** What the page says goes first. A button that opens something, or is a page, is not pressed. */
  get #pressed(): unknown {
    const given = this.getAttribute("aria-pressed");
    if (given !== null) return given;
    const other = this.hasAttribute("aria-expanded") || this.hasAttribute("aria-current");
    return this.#goesOnAndOff && !other ? String(this.active) : nothing;
  }
  protected override render(): unknown {
    const disabled = this.disabled || this.#disabledByForm;
    const aria = (name: (typeof ARIA_ATTRIBUTES)[number]): unknown =>
      this.getAttribute(name) ?? nothing;
    return html`<button
      part="base"
      type="button"
      tabindex=${this.tabStop ? nothing : "-1"}
      ?disabled=${disabled}
      data-intent=${this.intent}
      data-variant=${this.variant}
      data-size=${sizeInBar(this, this.size)}
      ?data-active=${this.active}
      ?data-icon-only=${this.iconOnly}
      aria-label=${aria("aria-label")}
      aria-description=${aria("aria-description")}
      aria-expanded=${aria("aria-expanded")}
      aria-haspopup=${aria("aria-haspopup")}
      aria-pressed=${this.#pressed}
      aria-current=${aria("aria-current")}
    >
      <span part="effects" aria-hidden="true"></span>
      <slot name="start" @slotchange=${this.#slotChanged}></slot>
      <span part="label"><slot></slot></span>
      <slot name="end" @slotchange=${this.#slotChanged}></slot>
    </button>`;
  }

  readonly #slotChanged = (event: Event): void => {
    const slot = event.currentTarget as HTMLSlotElement;
    const name = slot.name === "start" ? "data-has-start" : "data-has-end";
    slot.parentElement?.toggleAttribute(name, isFilled(slot));
  };

  readonly #afterClick = (event: Event): void => {
    const { form } = this;
    if (!form || this.type === "button") return;
    // Other listeners can still cancel the click, so wait until all of them have run.
    afterListeners(event, () => {
      if (this.type === "reset") form.reset();
      else this.#submit(form);
    });
  };

  /** The value of a button is only sent when that button submits the form. */
  #submit(form: HTMLFormElement): void {
    if (this.name) this.internals.setFormValue(this.value);
    form.requestSubmit();
    this.internals.setFormValue(null);
  }
}

/** Runs `action` after an event has gone to all listeners, unless one of them canceled it. */
function afterListeners(event: Event, action: () => void): void {
  setTimeout(() => {
    if (!event.defaultPrevented) action();
  });
}
