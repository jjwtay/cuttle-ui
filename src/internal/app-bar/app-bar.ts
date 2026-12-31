/** The app bar: the name of an app, its main pages and actions, at the top of the window. */
import { onColor } from "../bar-variables.js";
import { barChanged } from "../bar.js";
import type { BarSize } from "../bar.js";
import { CuttleElement } from "../element.js";
import { intentStylesFor } from "../intents.js";
import { html } from "../lit.js";
import type { PropertyOptions } from "../lit.js";
import { SAFE } from "../safe-area.js";
import { flagSlot } from "../slots.js";
import type { Intent } from "../variables.js";

const base = `
  ${intentStylesFor("neutral")}
  :host { display: block; padding-top: ${SAFE.top}; }
  :host([sticky]) { position: sticky; top: 0; z-index: 10; }
  [part="base"] {
    box-sizing: border-box;
    position: relative;
    display: flex;
    align-items: center;
    width: 100%;
    border-inline: ${SAFE.inline} solid transparent;
    background: var(--cuttle-color-surface);
    color: var(--cuttle-color-on-surface);
    font-family: var(--cuttle-font-family);
  }
  /* Its color goes on behind the clock of a phone. */
  [part="base"]::before {
    content: "";
    position: absolute;
    bottom: 100%;
    inset-inline: calc(-1 * ${SAFE.inline});
    height: ${SAFE.top};
    background: inherit;
  }
  [part="base"]:not([data-intent="neutral"]) { ${onColor} background: var(--cuttle-intent); color: var(--cuttle-on-intent); }
  [part="title"] { flex: none; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  [part="content"] { display: flex; flex: 1 1 auto; align-items: center; min-width: 0; }
  [part="end"] { display: flex; flex: none; align-items: center; margin-inline-start: auto; }
  [part="base"]:not([data-has-title]) [part="title"],
  [part="base"]:not([data-has-content]) [part="content"],
  [part="base"]:not([data-has-end]) [part="end"] { display: none; }
  /* A button without a color takes that of the bar. */
  [part="base"]:not([data-intent="neutral"]) ::slotted(*) {
    --cuttle-color-neutral-text: currentColor;
    --cuttle-color-focus: currentColor;
  }
  ::slotted(svg) { flex: none; width: 1.5em; height: 1.5em; }
`;

/**
 * An app bar.
 *
 * Slots: `start` for a menu button or a logo, `title`, the content, such as links, and `end` for
 * actions. Parts: `base`, `title`, `content` and `end`.
 */
export class CuttleAppBar extends CuttleElement {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    intent: { reflect: true, useDefault: true },
    size: { reflect: true, useDefault: true },
    sticky: { type: Boolean, reflect: true },
  };

  /** Default: `neutral`, which is the color of the page. */
  declare intent: Intent;
  /**
   * Default: `medium`. `small` is a skinny one of 32px. Its buttons are extra small then, unless they
   * have a size of their own.
   */
  declare size: BarSize;
  /** Whether it stays at the top while the page scrolls. */
  declare sticky: boolean;

  protected override readonly component = "app-bar";
  protected override readonly componentStyles = {
    base,
    forcedColors: `[part="base"] { border-bottom: 1px solid CanvasText; }`,
  };

  constructor() {
    super();
    this.intent = "neutral";
    this.size = "medium";
    this.sticky = false;
  }
  protected override updated(changed: ReadonlyMap<PropertyKey, unknown>): void {
    super.updated(changed);
    if (changed.has("size")) barChanged(this);
  }
  protected override render(): unknown {
    return html`<header
      part="base"
      data-intent=${this.intent}
      data-size=${this.size}
      @slotchange=${this.#slotChanged}
    >
      <slot name="start"></slot>
      <div part="title"><slot name="title"></slot></div>
      <div part="content"><slot></slot></div>
      <div part="end"><slot name="end"></slot></div>
    </header>`;
  }
  readonly #slotChanged = (event: Event): void =>
    flagSlot(event, event.currentTarget as HTMLElement);
}
