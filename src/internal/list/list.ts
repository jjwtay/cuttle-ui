/** The list: rows of text, with something at the start and the end of each. */
import { CuttleElement } from "../element.js";
import { html, nothing } from "../lit.js";
import type { PropertyOptions } from "../lit.js";
import { Row, rowBase, rowForcedColors } from "./row.js";

/** A list. Slot: `<cuttle-list-item>` and `<cuttle-divider>` elements. Part: `base`. */
export class CuttleList extends CuttleElement {
  static override properties: Readonly<Record<string, PropertyOptions>> = { label: {} };

  /** Its name for a screen reader. */
  declare label: string;

  protected override readonly component = "list";
  protected override readonly componentStyles = {
    base: `:host { display: block; } [part="base"] { box-sizing: border-box; }`,
    forcedColors: "",
  };

  constructor() {
    super();
    this.label = "";
  }
  protected override render(): unknown {
    return html`<div part="base" role="list" aria-label=${this.label || nothing}>
      <slot></slot>
    </div>`;
  }
}

/**
 * One row of a list. With `href` it is a link, and with `interactive` a button.
 *
 * Slots: the text, `description`, `start` for an icon or an avatar, and `end`, which can have a
 * button of its own. Parts: `base`, `action`, `text`, `description` and `effects`.
 */
export class CuttleListItem extends Row {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    interactive: { type: Boolean },
    selected: { type: Boolean, reflect: true },
  };

  /** Whether it can be pressed. Listen to `click`. */
  declare interactive: boolean;
  /** Whether it is the chosen one. */
  declare selected: boolean;

  protected override readonly component = "list-item";
  protected override readonly componentStyles = { base: rowBase, forcedColors: rowForcedColors };
  protected override readonly chosenAs = "selected";

  constructor() {
    super();
    this.interactive = false;
    this.selected = false;
  }
  protected override get isButton(): boolean {
    return this.interactive;
  }
  protected override get isChosen(): boolean {
    return this.selected;
  }
}
