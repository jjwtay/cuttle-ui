/** The card: a box around things that belong together. */
import { CuttleElement } from "../element.js";
import { html } from "../lit.js";
import { flagSlot } from "../slots.js";

const base = `
  :host { display: block; }
  [part="base"] {
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    height: 100%;
    overflow: hidden;
    background: var(--cuttle-color-surface-raised);
    color: var(--cuttle-color-on-surface);
    font-family: var(--cuttle-font-family);
  }
  [part="header"] { display: flex; align-items: flex-start; }
  [part="heading"] { flex: 1 1 auto; min-width: 0; }
  [part="content"] { flex: 1 1 auto; }
  [part="actions"] { display: flex; flex-wrap: wrap; align-items: center; }
  [part="base"]:not([data-has-title], [data-has-description], [data-has-end]) [part="header"],
  [part="base"]:not([data-has-title]) [part="title"],
  [part="base"]:not([data-has-description]) [part="description"],
  [part="base"]:not([data-has-media]) [part="media"],
  [part="base"]:not([data-has-content]) [part="content"],
  [part="base"]:not([data-has-actions]) [part="actions"] { display: none; }
  ::slotted(img[slot="media"]) { display: block; width: 100%; }
`;

/**
 * A card.
 *
 * Slots: the content, `media` for a picture, `title`, `description`, `end` for something beside
 * the title, and `actions`.
 * Parts: `base`, `media`, `header`, `heading`, `title`, `description`, `content` and `actions`.
 */
export class CuttleCard extends CuttleElement {
  protected override readonly component = "card";
  protected override readonly componentStyles = {
    base,
    forcedColors: `[part="base"] { border: 1px solid CanvasText; }`,
  };

  protected override render(): unknown {
    return html`<div part="base" @slotchange=${this.#slotChanged}>
      <div part="media"><slot name="media"></slot></div>
      <div part="header">
        <div part="heading">
          <div part="title"><slot name="title"></slot></div>
          <div part="description"><slot name="description"></slot></div>
        </div>
        <slot name="end"></slot>
      </div>
      <div part="content"><slot></slot></div>
      <div part="actions"><slot name="actions"></slot></div>
    </div>`;
  }
  readonly #slotChanged = (event: Event): void =>
    flagSlot(event, event.currentTarget as HTMLElement);
}
