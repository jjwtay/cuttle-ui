/** The tree: rows in rows that open and close, to choose from. */
import { CuttleElement } from "../element.js";
import { html } from "../lit.js";
import type { PropertyOptions } from "../lit.js";
import { Typeahead } from "../popup/list-keys.js";
import { checkedRows, toggled, valuesOf } from "./checked.js";
import type { CheckRules } from "./checked.js";
import { CuttleTreeItem, ROW_CHANGED } from "./tree-item.js";
import type { TreeSize } from "./tree-item.js";

/** What `cuttle-open` and `cuttle-close` of a tree say. */
export interface TreeToggleDetail {
  /** The row that opens or closes. */
  readonly item: CuttleTreeItem;
}

const isRow = (node: unknown): node is CuttleTreeItem => node instanceof CuttleTreeItem;
/** The rows that show, from top to bottom. */
const shownIn = (parent: Element): readonly CuttleTreeItem[] =>
  [...parent.children]
    .filter(isRow)
    .filter((row) => !row.hidden)
    .flatMap((row) => (row.open ? [row, ...shownIn(row)] : [row]));

/**
 * Rows in rows, such as folders, to choose one from, or several.
 *
 * Slot: `<cuttle-tree-item>` elements. Part: `base`.
 * Events: `input` and `change` for another choice, and `cuttle-open` and `cuttle-close` when the
 * reader opens or closes a row. `detail.item` is the row.
 */
export class CuttleTree extends CuttleElement {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    label: {},
    size: { reflect: true, useDefault: true },
    guides: { type: Boolean, reflect: true },
    multiple: { type: Boolean, reflect: true },
    independent: { type: Boolean, reflect: true },
    endsOnly: { type: Boolean, reflect: true, attribute: "ends-only" },
  };

  /** Its name for a screen reader. */
  declare label: string;
  /** Default: `medium`. */
  declare size: TreeSize;
  /** Whether lines show the levels. */
  declare guides: boolean;
  /** Whether several can be chosen, with checkboxes. */
  declare multiple: boolean;
  /** Whether a parent and the rows in it are checked apart from each other. */
  declare independent: boolean;
  /** Whether only rows without others in them can be chosen. */
  declare endsOnly: boolean;

  protected override readonly component = "tree";
  protected override readonly componentStyles = {
    base: `:host { display: block; } [part="base"] { --_level: 0; box-sizing: border-box; }`,
    forcedColors: "",
  };

  /** What was chosen. A parent in it also counts for the rows that are not there yet. */
  #given: readonly string[] = [];
  /** Whether the page or the reader has chosen, so that the markup no longer decides. */
  #touched = false;
  /** The row that had the focus last. */
  #active: CuttleTreeItem | undefined;
  /** The one row that Tab goes to. */
  #stop: CuttleTreeItem | undefined;
  #hasFocus = false;
  readonly #typeahead = new Typeahead();
  readonly #changes = new MutationObserver((records) => this.#rowsChanged(records));

  constructor() {
    super();
    this.label = "";
    this.size = "medium";
    this.guides = false;
    this.multiple = false;
    this.independent = false;
    this.endsOnly = false;
    this.internals.role = "tree";
    this.addEventListener("click", this.#clicked);
    this.addEventListener("keydown", this.#keyPressed);
    this.addEventListener("focusin", this.#entered);
    this.addEventListener("focusout", this.#left);
    this.addEventListener(ROW_CHANGED, (event) => {
      event.stopPropagation();
      this.requestUpdate();
    });
  }

  static override get observedAttributes(): string[] {
    return [...super.observedAttributes, "value"];
  }
  override attributeChangedCallback(name: string, old: string | null, value: string | null): void {
    super.attributeChangedCallback(name, old, value);
    if (name === "value" && old !== value) this.value = value ?? "";
  }
  override connectedCallback(): void {
    super.connectedCallback();
    this.#changes.observe(this, {
      attributeFilter: ["hidden"],
      characterData: true,
      childList: true,
      subtree: true,
    });
  }
  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#changes.disconnect();
  }

  /** The value of the chosen row, or of the first one. Empty when there is none. */
  get value(): string {
    return this.values[0] ?? "";
  }
  set value(value: string) {
    this.values = value === "" ? [] : [value];
  }
  /** The values of all chosen rows. A parent is only in it when it is checked, and not half. */
  get values(): readonly string[] {
    return valuesOf(this.#top, this.#given, this.#rules);
  }
  set values(values: readonly string[]) {
    this.#touched = true;
    this.#given = [...values];
    this.requestUpdate();
  }

  get #rules(): CheckRules {
    return { independent: this.independent || !this.multiple, endsOnly: this.endsOnly };
  }
  /** The rows that are not in another one. */
  get #top(): readonly CuttleTreeItem[] {
    return [...this.children].filter(isRow);
  }

  get #rows(): readonly CuttleTreeItem[] {
    return [...this.querySelectorAll("*")].filter(isRow);
  }
  /** Focuses the chosen row, or the first one. */
  override focus(options?: FocusOptions): void {
    this.#stop?.focus(options);
  }

  protected override willUpdate(changed: ReadonlyMap<PropertyKey, unknown>): void {
    super.willUpdate(changed);
    if (this.#touched || this.#given.length > 0) return;
    const marked = this.#rows.filter((row) => row.hasAttribute("selected"));
    this.#given = (this.multiple ? marked : marked.slice(-1)).map(({ key }) => key);
  }
  protected override render(): unknown {
    this.internals.ariaLabel = this.label || null;
    this.internals.ariaMultiSelectable = this.multiple ? "true" : null;
    return html`<div part="base"><slot></slot></div>`;
  }
  protected override updated(changed: ReadonlyMap<PropertyKey, unknown>): void {
    super.updated(changed);
    const rows = this.#rows;
    this.#showChosen();
    for (const row of rows) {
      const isShut = this.endsOnly && row.items.length > 0;
      row.choice = isShut ? "none" : this.multiple ? "several" : "one";
      row.size = this.size;
      row.guides = this.guides;
    }
    const chosen = rows.find((row) => row.selected);
    this.#moveStop(this.#closestShown(this.#hasFocus ? this.#active : (chosen ?? this.#active)));
    // Without the attribute it also says -1, but cannot get the focus.
    for (const row of rows)
      if (row !== this.#stop && row.getAttribute("tabindex") !== "-1") row.tabIndex = -1;
  }

  #showChosen(): void {
    const states = checkedRows(this.#top, this.#given, this.#rules);
    for (const row of this.#rows) {
      const state = states.get(row) ?? false;
      row.selected = state === true;
      row.indeterminate = state === "mixed";
    }
  }

  /** The row itself, or the closest one around it that shows. Otherwise the first one. */
  #closestShown(row: CuttleTreeItem | undefined): CuttleTreeItem | undefined {
    const shown = new Set(shownIn(this));
    let one: Element | null | undefined = row;
    while (one && one !== this) {
      if (isRow(one) && shown.has(one)) return one;
      one = one.parentElement;
    }
    return shown.values().next().value;
  }
  #moveStop(row: CuttleTreeItem | undefined): void {
    if (this.#stop && this.#stop !== row) this.#stop.tabIndex = -1;
    this.#stop = row;
    if (row && row.getAttribute("tabindex") !== "0") row.tabIndex = 0;
  }

  readonly #entered = ({ target }: FocusEvent): void => {
    const row = target instanceof Element ? target.closest("cuttle-tree-item") : null;
    if (!isRow(row)) return;
    this.#hasFocus = true;
    this.#active = row;
    this.#moveStop(row);
  };
  readonly #left = ({ target, relatedTarget }: FocusEvent): void => {
    if (relatedTarget instanceof Node && this.contains(relatedTarget)) return;
    // A row that is removed also loses the focus. Then the focus stays in the tree.
    queueMicrotask(() => {
      if (!(target instanceof Node) || !this.contains(target) || this.matches(":focus-within"))
        return;
      this.#hasFocus = false;
      this.requestUpdate();
    });
  };

  #rowsChanged(records: readonly MutationRecord[]): void {
    for (const { target } of records) {
      const element = target instanceof Element ? target : target.parentElement;
      const row = element?.closest("cuttle-tree-item");
      // Its name for a screen reader comes from its text.
      if (isRow(row)) row.requestUpdate();
    }
    const active = this.#active;
    if (active && !this.contains(active)) {
      const { activeElement } = this.getRootNode() as Document | ShadowRoot;
      const isLost = activeElement === null || activeElement === document.body;
      this.#active = this.#replacement(active, records);
      if (this.#hasFocus && isLost) this.#active?.focus();
      else this.#hasFocus = false;
    }
    this.requestUpdate();
  }
  /** What is closest to a row that was removed: the next one, the one around it, or any. */
  #replacement(
    removed: CuttleTreeItem,
    records: readonly MutationRecord[],
  ): CuttleTreeItem | undefined {
    const record = records.find(({ removedNodes }) =>
      [...removedNodes].some((node) => node.contains(removed)),
    );
    let next = record?.nextSibling;
    while (next && !(isRow(next) && this.contains(next))) next = next.nextSibling;
    const around = record && isRow(record.target) ? record.target : undefined;
    return this.#closestShown(isRow(next) ? next : (around ?? shownIn(this).at(-1)));
  }

  #choose(row: CuttleTreeItem): void {
    if (this.endsOnly && row.items.length > 0) {
      this.#toggle(row);
      return;
    }
    if (row.disabled || (row.selected && !this.multiple)) return;
    this.values = this.multiple ? toggled(this.#top, this.#given, row.key, this.#rules) : [row.key];
    // At once, so that a second press before the next rendering does not count twice.
    this.#showChosen();
    for (const type of ["input", "change"])
      this.dispatchEvent(new Event(type, { bubbles: true, composed: type === "input" }));
  }
  #toggle(row: CuttleTreeItem, open = !row.open): void {
    if (row.open === open || row.items.length === 0) return;
    row.open = open;
    this.dispatchEvent(
      new CustomEvent<TreeToggleDetail>(open ? "cuttle-open" : "cuttle-close", {
        detail: { item: row },
      }),
    );
  }

  readonly #clicked = (event: Event): void => {
    const path = event.composedPath();
    const row = path.find(isRow);
    if (!row) return;
    const isIn = (part: string): boolean => {
      const element = row.shadowRoot?.querySelector(`[part="${part}"]`);
      return element ? path.includes(element) : false;
    };
    if (isIn("arrow")) this.#toggle(row);
    // Not between the rows in it. `click()` starts at the row itself.
    else if (isIn("row") || path[0] === row) this.#choose(row);
  };

  readonly #keyPressed = (event: KeyboardEvent): void => {
    const { key, target: row } = event;
    if (!isRow(row) || event.ctrlKey || event.metaKey || event.altKey) return;
    if (this.#moved(row, key) || this.#acted(row, key)) event.preventDefault();
  };
  /** Goes to another row, or in and out of this one. Whether the key does that. */
  #moved(row: CuttleTreeItem, key: string): boolean {
    const shown = shownIn(this);
    const index = shown.indexOf(row);
    const isRtl = getComputedStyle(this).direction === "rtl";
    const [into, out] = isRtl ? ["ArrowLeft", "ArrowRight"] : ["ArrowRight", "ArrowLeft"];
    const isOpen = row.open && row.items.length > 0;
    if (key === "ArrowDown") shown[index + 1]?.focus();
    else if (key === "ArrowUp") shown[index - 1]?.focus();
    else if (key === "Home") shown[0]?.focus();
    else if (key === "End") shown.at(-1)?.focus();
    else if (key === into && isOpen) row.items.find((item) => !item.hidden)?.focus();
    else if (key === into) this.#toggle(row, true);
    else if (key === out && isOpen) this.#toggle(row, false);
    else if (key === out && isRow(row.parentElement)) row.parentElement.focus();
    else return key === out;
    return true;
  }
  /** Chooses, opens the rows beside it, or goes to what is typed. Whether the key does that. */
  #acted(row: CuttleTreeItem, key: string): boolean {
    if (key === "*") {
      for (const one of row.parentElement?.children ?? []) if (isRow(one)) this.#toggle(one, true);
      return true;
    }
    if (key === "Enter") {
      this.#choose(row);
      return true;
    }
    const shown = shownIn(this);
    const texts = shown.map(({ label }) => label);
    const found = this.#typeahead.find(key, { texts, current: shown.indexOf(row) });
    if (found !== undefined) shown[found]?.focus();
    else if (key === " ") this.#choose(row);
    return found !== undefined || key === " ";
  }
}
