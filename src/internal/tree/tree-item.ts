/** One row of a tree, with the rows in it. The tree does everything but drawing it. */
import { CuttleElement } from "../element.js";
import { icon, iconSlot } from "../icon.js";
import { html, nothing } from "../lit.js";
import type { PropertyOptions } from "../lit.js";
import { treeItemBase, treeItemForcedColors } from "./styles.js";

/** The height of the rows. */
export type TreeSize = "small" | "medium";

/** How it is chosen: by itself, with a checkbox, or not at all. */
export type TreeChoice = "one" | "several" | "none";

/** The slots that say nothing about the row in words. */
const SILENT = ["start", "arrow", "mark", "dash"];

/**
 * One row of a `<cuttle-tree>`. The rows in it are `<cuttle-tree-item>` elements inside it.
 *
 * Slots: the text and the rows, `start` for an icon, `end` for something such as a badge, and
 * `arrow`, `mark` and `dash` for other ones. `items` is where the rows go, by themselves.
 * Parts: `base`, `row`, `arrow`, `checkbox`, `mark`, `text`, `items`, `guide` and `effects`.
 */
export class CuttleTreeItem extends CuttleElement {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    value: {},
    open: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    selected: { type: Boolean },
    indeterminate: { state: true },
    choice: { state: true },
    size: { state: true },
    guides: { state: true },
  };

  /** What the tree gets when it is chosen. Default: its text. */
  declare value: string;
  /** Whether the rows in it show. */
  declare open: boolean;
  /** Whether it cannot be chosen. It can still be opened. */
  declare disabled: boolean;
  /** Whether it is chosen. The attribute is for the start. */
  declare selected: boolean;
  /** Set by the tree: whether only some of the rows in it are checked. */
  declare indeterminate: boolean;
  /** Set by the tree. */
  declare choice: TreeChoice;
  /** Set by the tree. */
  declare size: TreeSize;
  /** Set by the tree: whether a line shows which rows are in it. */
  declare guides: boolean;

  protected override readonly component = "tree-item";
  protected override readonly componentStyles = {
    base: treeItemBase,
    forcedColors: treeItemForcedColors,
  };

  constructor() {
    super();
    this.value = "";
    this.open = false;
    this.disabled = false;
    this.selected = false;
    this.indeterminate = false;
    this.choice = "one";
    this.size = "medium";
    this.guides = false;
    this.internals.role = "treeitem";
  }

  /** The rows directly in it. */
  get items(): readonly CuttleTreeItem[] {
    return [...this.children].filter((child) => child instanceof CuttleTreeItem);
  }
  /** What it is called in the values of the tree. */
  get key(): string {
    return this.value || this.label;
  }
  /** Its own text, without that of the rows in it. */
  get label(): string {
    return this.#textOf((node) => !(node instanceof Element && node.slot));
  }
  #textOf(counts: (node: ChildNode) => boolean): string {
    return [...this.childNodes]
      .filter((node) => !(node instanceof CuttleTreeItem) && counts(node))
      .map((node) => (node instanceof Comment ? "" : node.textContent))
      .join(" ")
      .replaceAll(/\s+/g, " ")
      .trim();
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (this.parentElement instanceof CuttleTreeItem) this.slot = "items";
    else if (this.slot === "items") this.removeAttribute("slot");
  }

  protected override willUpdate(changed: ReadonlyMap<PropertyKey, unknown>): void {
    super.willUpdate(changed);
    if (!changed.has("open") || this.open) return;
    // The focus would be lost in what is hidden now.
    const { activeElement } = this.getRootNode() as Document | ShadowRoot;
    if (this.items.some((item) => item.contains(activeElement))) this.focus();
  }

  protected override render(): unknown {
    const { internals, choice, disabled, indeterminate, open, selected } = this;
    const several = choice === "several";
    const isParent = this.items.length > 0;
    internals.ariaLabel = this.#textOf(
      (node) => !(node instanceof Element && SILENT.includes(node.slot)),
    );
    internals.ariaExpanded = isParent ? String(open) : null;
    // What cannot be chosen says nothing about it, unless the page chose it.
    internals.ariaSelected = choice === "one" && (selected || !disabled) ? String(selected) : null;
    internals.ariaChecked = several ? (indeterminate ? "mixed" : String(selected)) : null;
    internals.ariaDisabled = disabled ? "true" : null;
    return html`<div
      part="base"
      data-size=${this.size}
      ?data-parent=${isParent}
      ?data-open=${isParent && open}
      ?data-selected=${selected && choice === "one"}
      ?data-checked=${selected && several}
      ?data-indeterminate=${indeterminate && several}
      ?data-disabled=${disabled}
      ?data-guides=${this.guides}
    >
      <div part="row">
        <span part="effects" aria-hidden="true"></span>
        ${icon("arrow", "M9 6l6 6-6 6")}
        ${
          several
            ? html`<span part="checkbox" aria-hidden="true">
                <span part="mark" class="icon">
                  <span class="check">${iconSlot("mark", "M5 12.5l4.5 4.5L19 7.5")}</span>
                  <span class="dash">${iconSlot("dash", "M6 12h12")}</span>
                </span>
              </span>`
            : nothing
        }
        <slot name="start"></slot>
        <span part="text"><slot></slot></span>
        <slot name="end"></slot>
      </div>
      <div part="items" role="group" ?hidden=${!open || !isParent}>
        <span part="guide"></span>
        <slot name="items" @slotchange=${this.#itemsChanged}></slot>
      </div>
    </div>`;
  }
  protected override updated(changed: ReadonlyMap<PropertyKey, unknown>): void {
    super.updated(changed);
    if (["value", "open", "selected", "disabled"].some((name) => changed.has(name)))
      this.dispatchEvent(new Event(ROW_CHANGED, { bubbles: true }));
  }
  readonly #itemsChanged = (): void => this.requestUpdate();
}

/** Tells the tree that something changed that it needs to know. Not for pages. */
export const ROW_CHANGED = "cuttle:row-changed";
