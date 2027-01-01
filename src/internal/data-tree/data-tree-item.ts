/** One row of a data tree. The tree makes it, and sets everything. */
import "../../skeleton.js";
import { icon } from "../icon.js";
import { html, nothing } from "../lit.js";
import type { PropertyOptions } from "../lit.js";
import { treeItemBase, treeItemForcedColors } from "../tree/styles.js";
import { CuttleTreeItem } from "../tree/tree-item.js";
import type { DataTreeRow } from "./data.js";
import type { DataTreeRowInfo } from "./row-info.js";
import { dataTreeItemBase, dataTreeItemForcedColors } from "./styles.js";

/**
 * One row of a `<cuttle-data-tree>`. The tree makes it, and a page only styles it. An app that
 * needs more extends this class, and names its own tag in `elements` of the tree.
 *
 * Slots, which the tree fills: what draws the row, `form` for what opens under it, and `items` for
 * the rows in it.
 * Parts: `base`, `row`, `arrow`, `checkbox`, `mark`, `text`, `more`, `more-icon`, `items`, `form`,
 * `guide`, `effects`, and `skeleton` in a row that is still to come.
 */
export class CuttleDataTreeItem extends CuttleTreeItem {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    row: { state: true },
    info: { state: true },
    name: { state: true },
    canOpen: { state: true },
    hasForm: { state: true },
    place: { state: true },
    beside: { state: true },
    isComing: { state: true },
    isBusy: { state: true },
    isPaged: { state: true },
    isFound: { state: true },
    hasMenu: { state: true },
    isActive: { state: true },
    isMoving: { state: true },
    isReceiving: { state: true },
  };

  /** Set by the tree: the data. A row that is still to come has none. */
  declare row: DataTreeRow | undefined;
  /** Set by the tree: whether it is checked and open, with functions to change that. */
  declare info: DataTreeRowInfo | undefined;
  /** Set by the tree: what a screen reader hears. */
  declare name: string;
  /** Set by the tree: whether there is something in it. */
  declare canOpen: boolean;
  /** Set by the tree: whether a form is under it now. */
  declare hasForm: boolean;
  /** Set by the tree: its place among the rows beside it, from 1. */
  declare place: number;
  /** Set by the tree: how many those are, with itself. */
  declare beside: number;
  /** Set by the tree: whether it only stands for a row that is still to come. */
  declare isComing: boolean;
  /** Set by the tree: whether some of the rows in it are still to come. */
  declare isBusy: boolean;
  /** Set by the tree: whether a pager is under the rows in it. */
  declare isPaged: boolean;
  /** Set by the tree: whether the app went to it a moment ago. */
  declare isFound: boolean;
  /** Set by the tree: whether there is a menu for it. */
  declare hasMenu: boolean;
  /** Set by the tree: whether that is open now. */
  declare isActive: boolean;
  /** Set by the tree: whether the reader drags it now. */
  declare isMoving: boolean;
  /** Set by the tree: whether the row that the reader drags would go in this one. */
  declare isReceiving: boolean;

  protected override readonly component = "data-tree-item";
  protected override readonly componentStyles = {
    base: treeItemBase + dataTreeItemBase,
    forcedColors: treeItemForcedColors + dataTreeItemForcedColors,
  };

  constructor() {
    super();
    this.row = undefined;
    this.info = undefined;
    this.name = "";
    this.canOpen = false;
    this.hasForm = false;
    this.place = 1;
    this.beside = 1;
    this.isComing = false;
    this.isBusy = false;
    this.isPaged = false;
    this.isFound = false;
    this.hasMenu = false;
    this.isActive = false;
    this.isMoving = false;
    this.isReceiving = false;
    // Those of a field would look like those of the tree, which are about the chosen row.
    for (const type of ["input", "change"])
      this.addEventListener(type, (event) => event.stopPropagation());
  }

  /** Everything comes from the data, so a page has nothing to write here. */
  static override get observedAttributes(): string[] {
    // Lit prepares the properties when it is asked for them.
    return super.observedAttributes.slice(0, 0);
  }

  override get isParent(): boolean {
    return this.canOpen;
  }
  override get label(): string {
    return this.name;
  }
  protected override get spoken(): string {
    return this.name;
  }
  protected override get isEmpty(): boolean {
    return super.isEmpty && !this.hasForm;
  }
  /** What draws it has all of the room. */
  protected override texts(): unknown {
    return this.isComing
      ? html`<span part="text"><cuttle-skeleton part="skeleton"></cuttle-skeleton></span>`
      : html`<span part="text"><slot></slot></span>`;
  }
  /** Only for the mouse and a finger. The row tells a screen reader that there is a menu. */
  protected override atEnd(): unknown {
    return this.hasMenu && !this.isComing
      ? html`<button part="more" type="button" tabindex="-1" aria-hidden="true">
          ${icon("more-icon", "M5 12h.01M12 12h.01M19 12h.01")}
        </button>`
      : nothing;
  }
  protected override beforeItems(): unknown {
    return this.hasForm ? html`<div part="form"><slot name="form"></slot></div>` : nothing;
  }
  protected override render(): unknown {
    const { internals } = this;
    // The rows of the browser are only those that show now.
    internals.ariaPosInSet = String(this.place);
    internals.ariaSetSize = String(this.beside);
    const row = super.render();
    internals.ariaBusy = this.isBusy ? "true" : null;
    internals.ariaHasPopup = this.hasMenu ? "menu" : null;
    return row;
  }
  protected override updated(changed: ReadonlyMap<PropertyKey, unknown>): void {
    const base = this.shadowRoot?.querySelector('[part="base"]');
    base?.toggleAttribute("data-paged", this.isPaged);
    base?.toggleAttribute("data-found", this.isFound);
    base?.toggleAttribute("data-active", this.isActive);
    base?.toggleAttribute("data-menu", this.hasMenu);
    base?.toggleAttribute("data-moving", this.isMoving);
    base?.toggleAttribute("data-receiving", this.isReceiving);
    super.updated(changed);
  }
}
