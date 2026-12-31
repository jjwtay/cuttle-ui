/** One item of a menu. The menu does everything but drawing it. */
import { icon } from "../icon.js";
import { CuttleElement } from "../element.js";
import { intentStylesFor } from "../intents.js";
import { html, nothing } from "../lit.js";
import type { PropertyOptions } from "../lit.js";
import { itemBase, itemForcedColors } from "../popup/styles.js";
import { defaultText } from "../slots.js";
import type { Intent } from "../variables.js";

/** Whether an item does something, can be on and off, or is one of several to choose from. */
export type MenuItemType = "normal" | "checkbox" | "radio";

const ROLES = { normal: "menuitem", checkbox: "menuitemcheckbox", radio: "menuitemradio" } as const;

/**
 * One item of a `<cuttle-menu>`.
 *
 * Slots: the label, `start` for an icon, `end` for a shortcut, and `submenu` for a `<cuttle-menu>`.
 * `mark` and `arrow` are for other icons.
 * Event: `cuttle-select`. Calling `preventDefault()` on it keeps the menu open.
 * Parts: `base`, `mark`, `label`, `arrow` and `effects`.
 */
export class CuttleMenuItem extends CuttleElement {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    value: {},
    type: { reflect: true, useDefault: true },
    checked: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    intent: { reflect: true, useDefault: true },
    expanded: { state: true },
    hasSubmenu: { state: true },
  };

  /** Tells items apart in the event. */
  declare value: string;
  /**
   * Default: `normal`. Of the items with `radio` in the same group, or in the menu, one is chosen.
   */
  declare type: MenuItemType;
  /** Whether it is on, for the types `checkbox` and `radio`. */
  declare checked: boolean;
  /** Whether it cannot be used. */
  declare disabled: boolean;
  /** Default: `neutral`. Use `danger` for what cannot be taken back. */
  declare intent: Intent;
  /** Set by the menu. */
  declare expanded: boolean;
  declare protected hasSubmenu: boolean;

  protected override readonly component = "menu-item";
  protected override readonly componentStyles = {
    base: `${intentStylesFor("neutral")} ${itemBase}
      [part="mark"] { visibility: hidden; } [data-checked] [part="mark"] { visibility: visible; }`,
    forcedColors: itemForcedColors,
  };

  constructor() {
    super();
    this.value = "";
    this.type = "normal";
    this.checked = false;
    this.disabled = false;
    this.intent = "neutral";
    this.expanded = false;
    this.hasSubmenu = false;
  }

  /** The text of the item itself, without that of its submenu. */
  get label(): string {
    return defaultText(this);
  }

  protected override render(): unknown {
    const isCheckable = this.type === "checkbox" || this.type === "radio";
    const internals = this.internals;
    internals.role = ROLES[this.type] ?? ROLES.normal;
    internals.ariaChecked = isCheckable ? String(this.checked) : null;
    internals.ariaDisabled = String(this.disabled);
    internals.ariaHasPopup = this.hasSubmenu ? "menu" : null;
    internals.ariaExpanded = this.hasSubmenu ? String(this.expanded) : null;
    internals.ariaLabel = this.label;
    return html`<div
        part="base"
        data-intent=${this.intent}
        ?data-checkbox=${isCheckable}
        ?data-checked=${isCheckable && this.checked}
        ?data-disabled=${this.disabled}
        ?data-expanded=${this.expanded}
      >
        <span part="effects" aria-hidden="true"></span>
        ${isCheckable ? icon("mark", "M5 12.5l4.5 4.5L19 7.5") : nothing}
        <slot name="start"></slot>
        <span part="label"><slot @slotchange=${this.#textChanged}></slot></span>
        <slot name="end"></slot>
        ${this.hasSubmenu ? icon("arrow", "M9 6l6 6-6 6") : nothing}
      </div>
      <slot name="submenu" @slotchange=${this.#submenuChanged}></slot>`;
  }

  readonly #textChanged = (): void => this.requestUpdate();
  readonly #submenuChanged = (event: Event): void => {
    this.hasSubmenu = (event.target as HTMLSlotElement).assignedElements().length > 0;
  };
}
