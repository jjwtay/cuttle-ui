/** What one tab of a ribbon shows: its groups, that get smaller until they fit. */
import { CuttleElement } from "../element.js";
import { html } from "../lit.js";
import type { PropertyOptions } from "../lit.js";
import { keyAlong, Roving } from "../roving.js";
import { levelsFor } from "./fit.js";
import type { Fitting } from "./fit.js";
import { isInLine, tabChanged } from "./layout.js";
import { CuttleRibbonGroup } from "./ribbon-group.js";

const base = `
  :host { display: block; min-width: 0; border-radius: inherit; }
  [part="base"] {
    box-sizing: border-box;
    display: flex;
    height: 100%;
    border-radius: inherit;
    overflow: auto hidden;
    scrollbar-width: none;
  }
`;

/**
 * A tab of a ribbon, with its commands.
 *
 * Slot: `<cuttle-ribbon-group>` elements. Part: `base`.
 */
export class CuttleRibbonTab extends CuttleElement {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    value: {},
    label: {},
    context: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
  };

  static override get observedAttributes(): string[] {
    return [...super.observedAttributes, "hidden"];
  }

  /** What the ribbon has as its `value` when this one shows. Default: the label. */
  declare value: string;
  /** Its text. */
  declare label: string;
  /** Whether it is for what is chosen now, such as a chart. It has a color of its own. */
  declare context: boolean;
  /** Whether it cannot be chosen. */
  declare disabled: boolean;

  protected override readonly component = "ribbon-tab";
  protected override readonly componentStyles = { base, forcedColors: "" };
  /** How wide each group is at each level. */
  #widths = new Map<CuttleRibbonGroup, Fitting["widths"]>();
  #wasInLine = false;
  #frame = 0;
  readonly #keys = new Roving(() => this.#groups.flatMap(({ stops }) => stops));
  readonly #sizes = new ResizeObserver((entries) => this.#sized(entries));
  readonly #changes = new MutationObserver(() => this.#fitAgain());

  constructor() {
    super();
    this.value = "";
    this.label = "";
    this.context = false;
    this.disabled = false;
    this.internals.role = "tabpanel";
    this.addEventListener("focusin", this.#focusMoved);
    this.addEventListener("focusout", () => queueMicrotask(this.#focusMoved));
    // A group that was open could not get smaller or larger.
    this.addEventListener("cuttle-close", () => this.#fitAgain(), { capture: true });
    // Before a menu in it, which uses the arrows too.
    this.addEventListener("keydown", this.#keyPressed, { capture: true });
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.#changes.observe(this, {
      attributeFilter: ["aria-haspopup", "disabled", "hidden", "keep", "large", "slot"],
      characterData: true,
      childList: true,
      subtree: true,
    });
  }
  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#changes.disconnect();
    this.#sizes.disconnect();
    cancelAnimationFrame(this.#frame);
  }
  override attributeChangedCallback(name: string, old: string | null, value: string | null): void {
    super.attributeChangedCallback(name, old, value);
    if (name === "hidden") tabChanged(this);
  }
  override themeChanged(): void {
    super.themeChanged();
    this.#fitAgain();
  }

  get #groups(): readonly CuttleRibbonGroup[] {
    return [...this.children].filter(
      (child): child is CuttleRibbonGroup => child instanceof CuttleRibbonGroup && !child.hidden,
    );
  }
  get #bar(): HTMLElement | null {
    return this.shadowRoot?.querySelector<HTMLElement>('[part="base"]') ?? null;
  }

  /** Focuses its first command, or the one that had the focus. */
  enter(): void {
    this.#keys.sync();
    this.#keys.current?.focus();
  }

  protected override render(): unknown {
    this.internals.ariaLabel = this.label;
    return html`<div part="base" role="toolbar" aria-label=${this.label}>
      <slot @slotchange=${this.#groupsChanged}></slot>
    </div>`;
  }
  protected override updated(changed: ReadonlyMap<PropertyKey, unknown>): void {
    super.updated(changed);
    if (changed.size > 0) tabChanged(this);
    if (this.#wasInLine !== isInLine(this)) this.#fitAgain();
    this.#wasInLine = isInLine(this);
  }

  readonly #groupsChanged = (): void => {
    this.#sizes.disconnect();
    if (this.#bar) this.#sizes.observe(this.#bar);
    for (const group of this.#groups) this.#sizes.observe(group);
    this.#fitAgain();
  };
  /** When the window is another size, or a font has come. */
  #sized(entries: readonly ResizeObserverEntry[]): void {
    const isOther = (group: CuttleRibbonGroup): boolean => {
      const known = this.#widths.get(group)?.[group.level] ?? 0;
      return Math.abs(group.getBoundingClientRect().width - known) > 1;
    };
    // The groups may change in the same moment as what is around them, and not after each other.
    if (this.#groups.some(isOther)) this.#fitAgain();
    if (entries.some(({ target }) => target === this.#bar)) this.#fit();
  }
  /** After something in it has changed, and what is in it has drawn that. */
  #fitAgain(): void {
    this.#widths.clear();
    cancelAnimationFrame(this.#frame);
    this.#frame = requestAnimationFrame(() => this.#fit());
  }
  #fit(): void {
    const [bar, groups] = [this.#bar, this.#groups];
    // It does not show, or a group is in use. Closing that comes back here.
    if (!bar || bar.clientWidth === 0 || groups.some(({ isOpen }) => isOpen)) return;
    const held = groups.find((group) => group.matches(":focus-within"));
    const before = held?.level;
    if (groups.some((group) => !this.#widths.has(group))) this.#measure(groups);
    const { paddingLeft, paddingRight } = getComputedStyle(bar);
    const room = bar.clientWidth - Number.parseFloat(paddingLeft) - Number.parseFloat(paddingRight);
    const levels = levelsFor(
      groups.map((group) => ({ widths: this.#widths.get(group) ?? [0, 0, 0], keep: group.keep })),
      room,
    );
    for (const [index, group] of groups.entries()) group.level = levels[index] ?? 0;
    // What had the focus is somewhere else now, and cannot have it any more.
    if (held && (before === 2) !== (held.level === 2)) held.stops[0]?.focus();
    this.#keys.sync();
  }
  /** All at once at each level, so that the browser lays them out only twice. */
  #measure(groups: readonly CuttleRibbonGroup[]): void {
    const widthsAt = (level: 0 | 1): readonly number[] => {
      for (const group of groups) group.level = level;
      return groups.map((group) => group.getBoundingClientRect().width);
    };
    const [large, small] = [widthsAt(0), widthsAt(1)];
    this.#widths = new Map(
      groups.map((group, index) => [
        group,
        [large[index] ?? 0, small[index] ?? 0, group.narrowest] as const,
      ]),
    );
  }

  /** The keyboard goes through the open group, or through all of them. */
  get #row(): Roving {
    return this.#groups.find(({ isOpen }) => isOpen)?.keys ?? this.#keys;
  }
  readonly #focusMoved = (): void => this.#row.sync();
  readonly #keyPressed = (event: KeyboardEvent): void => {
    if (event.defaultPrevented || event.metaKey || event.altKey || event.shiftKey) return;
    const key = keyAlong(this, event.key);
    if (!(event.ctrlKey ? this.#toGroup(key) : this.#row.move(key))) return;
    event.preventDefault();
    event.stopPropagation();
  };
  /** To the first command of the next group, or of the one before. */
  #toGroup(key: string): boolean {
    const groups = this.#groups.filter(({ stops }) => stops.length > 0);
    const index = groups.findIndex((group) => group.matches(":focus-within"));
    const step = { ArrowDown: 1, ArrowUp: -1 }[key];
    if (!step || index === -1) return false;
    groups.at((index + step) % groups.length)?.stops[0]?.focus();
    return true;
  }
}
