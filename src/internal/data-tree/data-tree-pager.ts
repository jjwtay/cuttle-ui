/** The pager of a data tree: a small row that goes through the rows of one parent. */
import { CuttleElement } from "../element.js";
import { fillIn } from "../fill-in.js";
import { icon } from "../icon.js";
import { html } from "../lit.js";
import type { PropertyOptions } from "../lit.js";
import type { Page } from "../page-at.js";
import { treeItemBase, treeItemForcedColors } from "../tree/styles.js";
import type { TreeSize } from "../tree/tree-item.js";
import { DEFAULT_LABELS } from "./labels.js";
import type { DataTreeLabels } from "./labels.js";
import { pagerBase, pagerForcedColors } from "./styles.js";

/** What a pager shows and does. */
export interface DataTreePaging extends Page {
  /** The id of the row that it is in. There is none at the top. */
  readonly parent: string | undefined;
  /** How many rows there are on all pages. */
  readonly count: number;
  /** What a screen reader hears. */
  readonly name: string;
  readonly labels: DataTreeLabels;
  readonly language: string;
  /** Goes to another page. */
  readonly go: (page: number) => void;
}

/**
 * The pager under the rows of a `<cuttle-data-tree>`. The tree makes it, and a page only styles it.
 * It is a row itself, because a screen reader cannot find a button in a tree. An app that needs
 * more extends this class, and names its own tag in `elements` of the tree.
 *
 * Parts: `base`, `row`, `previous`, `number`, `next`, `previous-icon`, `next-icon`, `range`, and
 * `field` while the reader types a number.
 */
export class CuttleDataTreePager extends CuttleElement {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    paging: { state: true },
    size: { state: true },
    isEditing: { state: true },
    over: { state: true },
  };

  /** Set by the tree. */
  declare paging: DataTreePaging;
  /** Set by the tree. */
  declare size: TreeSize;
  /** Whether the reader types a number. The tree starts it with Enter. */
  declare isEditing: boolean;
  /** Set by the tree: the button that a dragged row is held over. */
  declare over: "previous" | "next" | undefined;

  /** For the keys of the tree: it has no rows in it, and typing does not go to it. */
  readonly open = false;
  readonly isParent = false;
  readonly label = "";

  protected override readonly component = "data-tree-pager";
  protected override readonly componentStyles = {
    base: treeItemBase + pagerBase,
    forcedColors: treeItemForcedColors + pagerForcedColors,
  };

  constructor() {
    super();
    this.paging = {
      page: 1,
      pages: 1,
      start: 0,
      end: 0,
      count: 0,
      parent: undefined,
      name: "",
      labels: DEFAULT_LABELS,
      language: "en",
      go: () => undefined,
    };
    this.size = "medium";
    this.isEditing = false;
    this.over = undefined;
    this.internals.role = "treeitem";
    // A screen reader can press the row itself, as Enter does.
    this.addEventListener("click", (event) => {
      if (event.composedPath()[0] === this) this.isEditing = true;
    });
    // Those of the field would look like those of the tree.
    for (const type of ["input", "change"])
      this.addEventListener(type, (event) => event.stopPropagation());
  }

  protected override render(): unknown {
    const { internals, paging } = this;
    const { count, end, go, labels, language, name, page, pages, start } = paging;
    internals.ariaLabel = name;
    internals.ariaDescription = labels.pagerHelp;
    const at = fillIn("{page} / {pages}", { page, pages }, language);
    const step = (part: string, label: string, to: number, path: string): unknown =>
      html`<button
        part=${part === this.over ? `${part} ${part}-over` : part}
        type="button"
        tabindex="-1"
        aria-label=${label}
        ?disabled=${to < 1 || to > pages}
        @click=${() => go(to)}
      >
        ${icon(`${part}-icon`, path)}
      </button>`;
    return html`<div part="base" data-size=${this.size}>
      <div part="row" @mousedown=${this.#pressed}>
        <span class="lead"></span>
        ${step("previous", labels.previousPage, page - 1, "M15 6l-6 6 6 6")}
        ${
          this.isEditing
            ? html`<input
                part="field"
                inputmode="numeric"
                aria-label=${labels.page}
                .value=${String(page)}
                @keydown=${this.#typed}
                @blur=${this.#stopEditing}
              />`
            : html`<button
                part="number"
                type="button"
                tabindex="-1"
                aria-label="${at}, ${labels.goToPage}"
                @click=${this.#startEditing}
              >
                ${at}
              </button>`
        }
        ${step("next", labels.nextPage, page + 1, "M9 6l6 6-6 6")}
        <span part="range">
          ${fillIn(labels.range, { from: start + 1, to: end, all: count }, language)}
        </span>
      </div>
    </div>`;
  }
  protected override updated(changed: ReadonlyMap<PropertyKey, unknown>): void {
    super.updated(changed);
    if (!changed.has("isEditing") || !this.isEditing) return;
    const field = this.shadowRoot?.querySelector("input");
    field?.focus({ preventScroll: true });
    field?.select();
  }

  readonly #startEditing = (): void => {
    this.isEditing = true;
  };
  readonly #stopEditing = (): void => {
    this.isEditing = false;
  };
  /** The row gets the focus, and not a button, which can be disabled after the press. */
  readonly #pressed = (event: MouseEvent): void => {
    if (event.target instanceof HTMLInputElement) return;
    event.preventDefault();
    this.focus({ preventScroll: true });
  };
  readonly #typed = (event: KeyboardEvent): void => {
    // The tree would take the arrows and the letters.
    event.stopPropagation();
    if (event.key !== "Enter" && event.key !== "Escape") return;
    event.preventDefault();
    const { value } = event.target as HTMLInputElement;
    // First, because the field goes away with the focus.
    this.focus({ preventScroll: true });
    const page = Math.round(Number(value));
    if (event.key === "Enter" && value.trim() !== "" && Number.isFinite(page)) this.paging.go(page);
  };
}
