/** What stands between the items of a menu. */
import { CuttleElement } from "../element.js";
import { html } from "../lit.js";
import type { PropertyOptions } from "../lit.js";

/** Items that belong together, with an optional heading. Parts: `base` and `label`. */
export class CuttleMenuGroup extends CuttleElement {
  static override properties: Readonly<Record<string, PropertyOptions>> = { label: {} };

  /** The heading. */
  declare label: string;

  protected override readonly component = "menu-group";
  protected override readonly componentStyles = {
    base: `:host { display: block; }
      [part="label"] { color: var(--cuttle-color-on-surface-muted); font-family: var(--cuttle-font-family); }
      [part="label"]:empty { display: none; }`,
    forcedColors: "",
  };
  readonly #internals: ElementInternals = this.attachInternals();

  constructor() {
    super();
    this.label = "";
    this.#internals.role = "group";
  }

  protected override render(): unknown {
    this.#internals.ariaLabel = this.label;
    return html`<div part="base">
      <div part="label" aria-hidden="true">${this.label}</div>
      <slot></slot>
    </div>`;
  }
}

/** A line between items. Part: `base`. */
export class CuttleMenuDivider extends CuttleElement {
  protected override readonly component = "menu-divider";
  protected override readonly componentStyles = {
    base: `:host { display: block; }
      [part="base"] { border-top: 1px solid var(--cuttle-color-border); }`,
    forcedColors: `[part="base"] { border-color: CanvasText; }`,
  };

  constructor() {
    super();
    this.attachInternals().role = "separator";
  }

  protected override render(): unknown {
    return html`<div part="base"></div>`;
  }
}
