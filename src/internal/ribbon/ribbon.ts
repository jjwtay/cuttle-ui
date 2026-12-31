/** The ribbon: tabs with groups of commands under them, in the place of an app bar. */
import { CuttleElement } from "../element.js";
import { icon } from "../icon.js";
import { html, live, nothing } from "../lit.js";
import type { PropertyOptions } from "../lit.js";
import { SAFE } from "../safe-area.js";
import { flagSlot } from "../slots.js";
import type { CuttleTabs } from "../tabs/tabs.js";
import { layoutChanged } from "./layout.js";
import type { RibbonLayout } from "./layout.js";
import { CuttleRibbonTab } from "./ribbon-tab.js";

/** The texts of a ribbon. */
export interface RibbonLabels {
  /** For the button that leaves only the tabs. */
  readonly hide: string;
  /** For the same button, when it brings the commands back. */
  readonly show: string;
}
const LABELS: RibbonLabels = { hide: "Hide the commands", show: "Keep the commands open" };

/** What `cuttle-tab` says. */
export interface RibbonTabDetail {
  /** The `value` of the tab that the reader has chosen. */
  readonly value: string;
}
/** What `cuttle-layout` says. */
export interface RibbonLayoutDetail {
  readonly layout: RibbonLayout;
}

const base = `
  :host { display: block; position: relative; z-index: 10; padding-top: ${SAFE.top}; }
  [part="base"] {
    position: relative;
    container-type: inline-size;
    border-inline: ${SAFE.inline} solid transparent;
    background: var(--cuttle-color-surface);
    color: var(--cuttle-color-on-surface);
    font-family: var(--cuttle-font-family);
  }
  /* Its color goes on behind the clock of a phone. */
  [part="base"]::before {
    content: "";
    position: absolute;
    bottom: 100%;
    inset-inline: calc(-1 * ${SAFE.inline});
    height: ${SAFE.top};
    background: inherit;
  }
  :is([part="title-row"], [part="tab-row"]) { box-sizing: border-box; display: flex; align-items: center; }
  /* The title is in the middle of what is left. */
  [part="title"] { flex: 1 1 0; min-width: 0; overflow: hidden; text-align: center; text-overflow: ellipsis; white-space: nowrap; }
  :is([part="quick"], [part="end"]) { display: flex; flex: none; align-items: center; }
  [part="base"]:not([data-has-quick]) [part="quick"],
  [part="base"]:not([data-has-end]) [part="end"] { display: none; }
  [part="tabs"] { flex: 0 1 auto; min-width: 0; touch-action: manipulation; }
  [data-title-above] [part="tabs"] { margin-inline-end: auto; }
  [part="tabs"]::part(panels) { display: none; }
  [part="tabs"]::part(base) { gap: 0; }
  [part="toggle"] { flex: none; }

  [part="commands"] { position: relative; background: var(--cuttle-color-surface); }
  /* Only the tabs. The commands show over the page when one of them is pressed. */
  [data-layout="tabs"] [part="commands"] { position: absolute; top: 100%; inset-inline: 0; }
  [data-layout="tabs"]:not([data-shown]) [part="commands"] { display: none; }

  /* On a phone the tabs need the room. */
  @container (max-width: 520px) {
    [part="tab-row"] [part="title"] { flex: 0 0 0; }
    [part="tab-row"] [part="title"] slot { display: none; }
    [part="tab-row"] [part="tabs"] { margin-inline-end: auto; }
  }
`;

/**
 * A ribbon. It takes the place of an app bar, for an app with many commands.
 *
 * Slots: `<cuttle-ribbon-tab>` elements, `start` for a menu or a logo, `title`, `quick` for a few
 * buttons that always show, `end` for other actions, and `toggle-icon`.
 *
 * Events: `cuttle-tab` when the reader has chosen another tab, and `cuttle-layout` when they have
 * made it smaller or larger. It is not `change`, because that also comes from the fields in it.
 *
 * Parts: `base`, `title-row`, `tab-row`, `title`, `quick`, `end`, `tabs`, `tab-list`, `indicator`,
 * `tab`, `tab-context`, `toggle`, `toggle-icon` and `commands`. The bases of the tabs and of that
 * button are `tab-base` and `toggle-base`.
 */
export class CuttleRibbon extends CuttleElement {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    label: {},
    value: {},
    layout: { reflect: true, useDefault: true },
    titleAbove: { type: Boolean, reflect: true, attribute: "title-above" },
    labels: { attribute: false },
    isShown: { state: true },
  };

  /** Its name for a screen reader, such as that of the app. */
  declare label: string;
  /** The value of the tab that shows. Without one it is the first. */
  declare value: string;
  /** How high it is. `tabs` shows the commands only after a press on a tab. Default: `full`. */
  declare layout: RibbonLayout;
  /** Whether the title has a row of its own, above the tabs. */
  declare titleAbove: boolean;
  /** Other texts, for another language. */
  declare labels: Partial<RibbonLabels>;
  /** Whether the commands show over the page. */
  declare protected isShown: boolean;

  protected override readonly component = "ribbon";
  protected override readonly componentStyles = {
    base,
    forcedColors: `
      [part="base"], [part="commands"] { border-bottom: 1px solid CanvasText; }
      [data-layout="tabs"] [part="commands"] { border: 1px solid CanvasText; }
    `,
  };
  readonly #tabsChanged = new MutationObserver(() => this.requestUpdate());
  /** Where it goes back to from only the tabs. */
  #before: Exclude<RibbonLayout, "tabs"> = "full";
  /** Whether the press that is going on has chosen another tab. */
  #isOther = false;

  constructor() {
    super();
    this.label = "";
    this.value = "";
    this.layout = "full";
    this.titleAbove = false;
    this.labels = {};
    this.isShown = false;
    this.addEventListener("keydown", this.#keyPressed);
    this.addEventListener("focusout", this.#focusLeft);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.#tabsChanged.observe(this, { childList: true });
    window.addEventListener("pointerdown", this.#pressedOutside, { capture: true });
  }
  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#tabsChanged.disconnect();
    window.removeEventListener("pointerdown", this.#pressedOutside, { capture: true });
  }

  /** Whether its commands are in one line, also when they only show over the page. */
  get isLine(): boolean {
    return this.layout === "line" || (this.layout === "tabs" && this.#before === "line");
  }
  get #tabs(): readonly CuttleRibbonTab[] {
    return [...this.children].filter(
      (child): child is CuttleRibbonTab => child instanceof CuttleRibbonTab && !child.hidden,
    );
  }
  get #selected(): CuttleRibbonTab | undefined {
    const usable = this.#tabs.filter(({ disabled }) => !disabled);
    return usable.find((tab) => valueOf(tab) === this.value) ?? usable[0];
  }
  get #tabList(): CuttleTabs | null {
    return this.shadowRoot?.querySelector<CuttleTabs>("cuttle-tabs") ?? null;
  }

  protected override willUpdate(changed: ReadonlyMap<PropertyKey, unknown>): void {
    super.willUpdate(changed);
    if (this.layout !== "tabs") {
      this.#before = this.layout;
      this.isShown = false;
    }
    // One that went away does not take the reader back when it comes again.
    const selected = this.#selected;
    const wasThere = this.hasUpdated && !changed.has("value") && this.value !== "";
    if (wasThere && selected && valueOf(selected) !== this.value) this.value = valueOf(selected);
    for (const child of this.children)
      if (child instanceof CuttleRibbonTab) {
        const slot = child === selected ? "shown" : "";
        if (child.slot !== slot) child.slot = slot;
      }
  }
  protected override render(): unknown {
    const selected = this.#selected;
    const texts = { ...LABELS, ...this.labels };
    const isSmall = this.layout === "tabs";
    const title = html`<div part="title"><slot name="title"></slot></div>`;
    const quick = html`<div part="quick"><slot name="quick"></slot></div>`;
    const end = html`<div part="end"><slot name="end"></slot></div>`;
    return html`<header
      part="base"
      aria-label=${this.label || nothing}
      data-layout=${this.layout}
      ?data-line=${this.isLine}
      ?data-shown=${this.isShown}
      ?data-title-above=${this.titleAbove}
      @slotchange=${this.#slotChanged}
    >
      ${this.titleAbove ? html`<div part="title-row">${quick}${title}${end}</div>` : nothing}
      <div part="tab-row">
        <slot name="start"></slot>
        <cuttle-tabs
          part="tabs"
          exportparts="list: tab-list, indicator"
          label=${this.label}
          .value=${live(selected ? valueOf(selected) : "")}
          @change=${this.#tabChosen}
          @click=${this.#tabPressed}
          @dblclick=${this.#toggle}
          >${this.#tabs.map(
            (tab) =>
              html`<cuttle-tab
                part=${tab.context ? "tab tab-context" : "tab"}
                exportparts="base: tab-base"
                value=${valueOf(tab)}
                ?disabled=${tab.disabled}
                ?data-context=${tab.context}
                >${tab.label}</cuttle-tab
              >`,
          )}</cuttle-tabs
        >
        ${this.titleAbove ? nothing : [title, quick, end]}
        <cuttle-button
          part="toggle"
          exportparts="base: toggle-base"
          size="extra-small"
          variant="text"
          icon-only
          aria-label=${isSmall ? texts.show : texts.hide}
          title=${isSmall ? texts.show : texts.hide}
          @click=${this.#toggle}
          >${icon("toggle-icon", isSmall ? "M6 9l6 6 6-6" : "M6 15l6-6 6 6")}</cuttle-button
        >
      </div>
      <div part="commands"><slot name="shown"></slot></div>
    </header>`;
  }
  protected override updated(changed: ReadonlyMap<PropertyKey, unknown>): void {
    super.updated(changed);
    if (changed.has("layout")) layoutChanged(this);
  }

  readonly #slotChanged = (event: Event): void =>
    flagSlot(event, event.currentTarget as HTMLElement);

  readonly #tabChosen = (event: Event): void => {
    event.stopPropagation();
    this.#isOther = true;
    this.value = this.#tabList?.value ?? "";
    const detail: RibbonTabDetail = { value: this.value };
    this.dispatchEvent(new CustomEvent("cuttle-tab", { detail }));
  };
  /** Shows the commands, and hides them after a second press on the same tab. */
  readonly #tabPressed = ({ target }: Event): void => {
    const isTab = (target as Element).localName === "cuttle-tab";
    if (this.layout === "tabs" && isTab) this.isShown = this.#isOther || !this.isShown;
    this.#isOther = false;
  };
  readonly #toggle = (): void => {
    this.layout = this.layout === "tabs" ? this.#before : "tabs";
    this.isShown = false;
    const detail: RibbonLayoutDetail = { layout: this.layout };
    this.dispatchEvent(new CustomEvent("cuttle-layout", { detail }));
  };

  readonly #keyPressed = (event: KeyboardEvent): void => {
    if (event.defaultPrevented || event.altKey || event.metaKey || event.shiftKey) return;
    if (event.ctrlKey) {
      if (event.key !== "F1") return;
      const isInside = this.matches(":focus-within") && !this.#isOnTab;
      this.#toggle();
      // What had the focus does not show any more.
      if (isInside && this.layout === "tabs") this.#focusTab();
    } else if (event.key === "Escape" && this.isShown) {
      this.isShown = false;
      this.#focusTab();
    } else if (this.#isOnTab && ["ArrowDown", "Enter", " "].includes(event.key)) {
      this.isShown = this.layout === "tabs";
      void this.updateComplete.then(() => this.#selected?.enter());
    } else return;
    event.preventDefault();
  };
  get #isOnTab(): boolean {
    return this.shadowRoot?.activeElement?.localName === "cuttle-tab";
  }
  #focusTab(): void {
    this.#tabList?.querySelector<HTMLElement>('cuttle-tab[tabindex="0"]')?.focus();
  }
  readonly #pressedOutside = (event: Event): void => {
    if (!event.composedPath().includes(this)) this.isShown = false;
  };
  readonly #focusLeft = ({ relatedTarget: next }: FocusEvent): void => {
    if (next instanceof Node && !this.contains(next)) this.isShown = false;
  };
}

const valueOf = ({ value, label }: CuttleRibbonTab): string => value || label;
