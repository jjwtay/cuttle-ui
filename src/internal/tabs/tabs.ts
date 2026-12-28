/** The tabs: several panels in the place of one. */
import { CuttleElement } from "../element.js";
import { intentStylesFor } from "../intents.js";
import { html } from "../lit.js";
import type { PropertyOptions } from "../lit.js";
import type { Intent } from "../variables.js";
import { CuttleTab, CuttleTabPanel } from "./tab.js";

const base = `
  ${intentStylesFor("primary")}
  :host { display: block; }
  [part="base"] { display: flex; flex-direction: column; }
  [part="list"] {
    box-sizing: border-box;
    position: relative;
    display: flex;
    max-width: 100%;
    overflow: auto hidden;
    scrollbar-width: none;
  }
  [part="indicator"] {
    position: absolute;
    bottom: 0;
    left: 0;
    width: var(--_width, 0);
    height: 2px;
    background: var(--cuttle-intent-text);
    translate: var(--_left, 0) 0;
    pointer-events: none;
  }
`;

const STEPS: Readonly<Record<string, number>> = { ArrowRight: 1, ArrowLeft: -1 };

/**
 * Tabs.
 *
 * Slots: `<cuttle-tab>` elements, and a `<cuttle-tab-panel>` with the same `value` for each.
 * Event: `change`. Parts: `base`, `list`, `indicator` and `panels`.
 */
export class CuttleTabs extends CuttleElement {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    value: {},
    label: {},
    intent: { reflect: true, useDefault: true },
  };

  /** The value of the chosen tab. Without one the first tab is chosen. */
  declare value: string;
  /** The accessible name of the list of tabs. */
  declare label: string;
  /** Default: `primary`. */
  declare intent: Intent;

  protected override readonly component = "tabs";
  protected override readonly componentStyles = {
    base,
    forcedColors: `[part="indicator"] { background: Highlight; }`,
  };
  readonly #sizes = new ResizeObserver(() => requestAnimationFrame(this.#moveIndicator));

  constructor() {
    super();
    this.value = "";
    this.label = "";
    this.intent = "primary";
    this.addEventListener("click", this.#clicked);
    this.addEventListener("keydown", this.#keyPressed);
  }

  get #tabs(): readonly CuttleTab[] {
    return [...this.children].filter((child) => child instanceof CuttleTab);
  }
  get #selected(): CuttleTab | undefined {
    const usable = this.#tabs.filter(({ disabled }) => !disabled);
    return this.#tabs.find(({ value }) => value === this.value) ?? usable[0];
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#sizes.disconnect();
  }

  protected override render(): unknown {
    return html`<div part="base">
      <div part="list" role="tablist" aria-label=${this.label}>
        <slot name="tab"></slot>
        <span part="indicator"></span>
      </div>
      <div part="panels"><slot @slotchange=${this.#sync}></slot></div>
    </div>`;
  }
  protected override updated(changed: ReadonlyMap<PropertyKey, unknown>): void {
    super.updated(changed);
    this.#sync();
  }

  /** Shows the chosen panel. Only the chosen tab can be reached with the Tab key. */
  readonly #sync = (): void => {
    const selected = this.#selected;
    this.#sizes.disconnect();
    for (const tab of this.#tabs) {
      tab.slot = "tab";
      tab.selected = tab === selected;
      tab.tabIndex = tab === selected ? 0 : -1;
      this.#sizes.observe(tab);
    }
    for (const child of this.children) {
      if (!(child instanceof CuttleTabPanel)) continue;
      child.hidden = child.value !== selected?.value;
      child.label = child.hidden ? "" : (selected?.textContent.trim() ?? "");
      child.tabIndex = 0;
    }
  };
  readonly #moveIndicator = (): void => {
    const list = this.shadowRoot?.querySelector<HTMLElement>('[part="list"]');
    const selected = this.#selected;
    if (!list || !selected) return;
    const [around, tab] = [list.getBoundingClientRect(), selected.getBoundingClientRect()];
    list.style.setProperty("--_width", `${tab.width}px`);
    list.style.setProperty(
      "--_left",
      `${tab.left - around.left - list.clientLeft + list.scrollLeft}px`,
    );
  };

  #choose(tab: CuttleTab): void {
    tab.focus();
    tab.scrollIntoView({ block: "nearest", inline: "nearest" });
    if (tab === this.#selected) return;
    this.value = tab.value;
    this.#sync();
    this.dispatchEvent(new Event("change", { bubbles: true }));
  }
  readonly #clicked = (event: Event): void => {
    const tab = this.#tabs.find((one) => event.composedPath().includes(one));
    if (tab && !tab.disabled) this.#choose(tab);
  };
  readonly #keyPressed = (event: KeyboardEvent): void => {
    const usable = this.#tabs.filter(({ disabled }) => !disabled);
    const index = usable.findIndex((tab) => tab === event.target);
    if (index < 0 || event.ctrlKey || event.metaKey || event.altKey) return;
    const step = (STEPS[event.key] ?? 0) * (getComputedStyle(this).direction === "rtl" ? -1 : 1);
    const next =
      event.key === "Home"
        ? usable[0]
        : event.key === "End"
          ? usable.at(-1)
          : step && usable.at((index + step) % usable.length);
    if (!next) return;
    event.preventDefault();
    this.#choose(next);
  };
}
