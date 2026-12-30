/** The badge: a small label, such as a status or a number. */
import { CuttleElement } from "../element.js";
import type { ControlSize } from "../form/field.js";
import { intentStylesFor } from "../intents.js";
import { html } from "../lit.js";
import type { PropertyOptions } from "../lit.js";
import { flagSlot } from "../slots.js";
import type { Intent } from "../variables.js";

const base = `
  ${intentStylesFor("neutral")}
  :host { display: inline-flex; vertical-align: middle; }
  [part="base"] {
    box-sizing: border-box;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-family: var(--cuttle-font-family);
    white-space: nowrap;
  }
  ::slotted(svg) { flex: none; width: 1em; height: 1em; }
`;

/** How much a badge stands out. */
export type BadgeVariant = "solid" | "soft" | "outline";

/** A badge. With nothing in it, it is a dot. Slots: the text, and `start` for an icon. Part: `base`. */
export class CuttleBadge extends CuttleElement {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    intent: { reflect: true, useDefault: true },
    variant: { reflect: true, useDefault: true },
    size: { reflect: true, useDefault: true },
  };

  /** Default: `neutral`. */
  declare intent: Intent;
  /** Default: `solid`. */
  declare variant: BadgeVariant;
  /** Default: `medium`. */
  declare size: ControlSize;

  protected override readonly component = "badge";
  protected override readonly componentStyles = {
    base,
    forcedColors: `[part="base"] { border: 1px solid CanvasText; }`,
  };

  constructor() {
    super();
    this.intent = "neutral";
    this.variant = "solid";
    this.size = "medium";
  }

  protected override render(): unknown {
    return html`<span
      part="base"
      data-intent=${this.intent}
      data-variant=${this.variant}
      data-size=${this.size}
      @slotchange=${this.#slotChanged}
      ><slot name="start"></slot><slot></slot
    ></span>`;
  }
  readonly #slotChanged = (event: Event): void =>
    flagSlot(event, event.currentTarget as HTMLElement);
}
