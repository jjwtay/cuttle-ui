/** The avatar: a picture of someone, or the first letters of their name. */
import { CuttleElement } from "../element.js";
import type { ControlSize } from "../form/field.js";
import { intentStylesFor } from "../intents.js";
import { html } from "../lit.js";
import type { PropertyOptions } from "../lit.js";
import type { Intent } from "../variables.js";
import { initialsOf } from "./initials.js";

const base = `
  ${intentStylesFor("neutral")}
  :host { display: inline-flex; flex: none; vertical-align: middle; }
  [part="base"] {
    box-sizing: border-box;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: var(--_size);
    height: var(--_size);
    overflow: hidden;
    font-family: var(--cuttle-font-family);
    line-height: 1;
    text-transform: uppercase;
    user-select: none;
    -webkit-user-select: none;
  }
  [data-shape="round"] { border-radius: 50%; }
  [part="image"] { width: 100%; height: 100%; object-fit: cover; }
  [part="icon"], ::slotted(svg) { width: 60%; height: 60%; }
  [part="icon"] { fill: currentColor; }
`;

/** The form of an avatar: `round` for people, `square` for other things. */
export type AvatarShape = "round" | "square";

/**
 * An avatar. Without a picture it shows the first letters of the name, and without a name a sign.
 *
 * Slot: an icon or text to show instead. Parts: `base`, `image` and `icon`.
 */
export class CuttleAvatar extends CuttleElement {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    src: {},
    name: {},
    size: { reflect: true, useDefault: true },
    shape: { reflect: true, useDefault: true },
    intent: { reflect: true, useDefault: true },
    failed: { state: true },
  };

  /** The address of the picture. */
  declare src: string;
  /** Who it is. Also what a screen reader says. */
  declare name: string;
  /** Default: `medium`. */
  declare size: ControlSize;
  /** Default: `round`. */
  declare shape: AvatarShape;
  /** The color behind the letters. Default: `neutral`. */
  declare intent: Intent;
  /** The picture that could not be loaded. */
  declare protected failed: string;

  protected override readonly component = "avatar";
  protected override readonly componentStyles = {
    base,
    forcedColors: `[part="base"] { border: 1px solid CanvasText; }`,
  };
  readonly #internals: ElementInternals = this.attachInternals();

  constructor() {
    super();
    this.src = "";
    this.name = "";
    this.size = "medium";
    this.shape = "round";
    this.intent = "neutral";
    this.failed = "";
  }

  protected override render(): unknown {
    this.#internals.role = this.name ? "img" : null;
    this.#internals.ariaLabel = this.name || null;
    const letters = initialsOf(this.name);
    const instead = letters
      ? html`<span part="letters" aria-hidden="true">${letters}</span>`
      : html`<svg part="icon" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 12a4 4 0 1 0 0-8a4 4 0 1 0 0 8M4 20c0-4 4-6 8-6s8 2 8 6z" />
        </svg>`;
    return html`<span
      part="base"
      data-size=${this.size}
      data-shape=${this.shape}
      data-intent=${this.intent}
      >${
        this.src && this.failed !== this.src
          ? html`<img part="image" src=${this.src} alt="" @error=${this.#broken} />`
          : html`<slot>${instead}</slot>`
      }</span
    >`;
  }
  readonly #broken = (): void => {
    this.failed = this.src;
  };
}
