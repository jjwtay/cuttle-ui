/** One of the things in a carousel. */
import { CuttleElement } from "../element.js";
import { html } from "../lit.js";
import type { PropertyOptions } from "../lit.js";

/** One of the things in a `<cuttle-carousel>`. Slots: the content, and `caption`. Parts: `base` and `caption`. */
export class CuttleCarouselItem extends CuttleElement {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    label: { reflect: true },
    hasCaption: { state: true },
  };

  /** The name of its dot. Default: its caption, or its number. */
  declare label: string;
  declare protected hasCaption: boolean;

  protected override readonly component = "carousel-item";
  protected override readonly componentStyles = {
    base: `
      :host { display: block; box-sizing: border-box; flex: none; min-width: 0; scroll-snap-align: start; }
      [part="base"] { position: relative; height: 100%; overflow: clip; color: var(--cuttle-color-on-surface); font-family: var(--cuttle-font-family); }
      [part="caption"] { position: absolute; inset: auto 0 0; pointer-events: none; }
      [part="base"]:not([data-has-caption]) [part="caption"] { display: none; }
    `,
    forcedColors: `[part="caption"] { background: Canvas; color: CanvasText; }`,
  };

  constructor() {
    super();
    this.label = "";
    this.hasCaption = false;
    this.internals.role = "listitem";
  }
  protected override render(): unknown {
    return html`<div part="base" ?data-has-caption=${this.hasCaption}>
      <slot></slot>
      <div part="caption"><slot name="caption" @slotchange=${this.#captionChanged}></slot></div>
    </div>`;
  }
  readonly #captionChanged = (event: Event): void => {
    this.hasCaption = (event.target as HTMLSlotElement).assignedNodes().length > 0;
  };
}
