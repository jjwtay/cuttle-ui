/** The tab bar: the main pages of an app, at the bottom of a phone. */
import { CuttleElement } from "../element.js";
import { html, nothing } from "../lit.js";
import type { PropertyOptions } from "../lit.js";
import { SAFE } from "../safe-area.js";
import { BAR_BOTTOM, takeRoom } from "./room.js";
import { CuttleTabBarItem } from "./tab-bar-item.js";
import { WIDE } from "./wide.js";

const base = `
  /* It is in the page with the height of the bar, so that the end of the page is above it. */
  :host { display: block; height: ${BAR_BOTTOM}; }
  [part="base"] {
    box-sizing: border-box;
    position: fixed;
    z-index: 10;
    inset: auto 0 0;
    padding: 0 ${SAFE.inline} ${SAFE.bottom};
    font-family: var(--cuttle-font-family);
  }
  [part="list"] { box-sizing: border-box; position: relative; display: flex; }
  [part="indicator"] {
    position: absolute;
    inset-block: 0;
    left: 0;
    width: var(--_width, 0);
    translate: var(--_left, 0) 0;
    pointer-events: none;
  }
  [part="list"]:not([data-has-current]) [part="indicator"] { display: none; }
  [part="list"]:not([data-moves]) [part="indicator"] { transition: none; }
  ${WIDE} { [part="list"] { width: fit-content; max-width: 100%; margin-inline: auto; } }
`;

/**
 * A tab bar. It is always at the bottom of the window, and keeps its own place free at the end of
 * the page. It has no events of its own: the tabs are links and buttons.
 *
 * Slot: `<cuttle-tab-bar-item>` elements. Parts: `base`, `list` and `indicator`.
 */
export class CuttleTabBar extends CuttleElement {
  static override properties: Readonly<Record<string, PropertyOptions>> = { label: {} };

  /** Its name for a screen reader, when a page has several navigations. */
  declare label: string;

  protected override readonly component = "tab-bar";
  protected override readonly componentStyles = {
    base,
    forcedColors: `
      [part="list"] { border-top: 1px solid CanvasText; }
      [part="indicator"] { display: none; }`,
  };
  readonly #sizes = new ResizeObserver(() => requestAnimationFrame(this.#measure));
  readonly #tabs = new MutationObserver(() => this.#follow());
  /** The tab that the indicator is at. */
  #shown: CuttleTabBarItem | undefined;

  constructor() {
    super();
    this.label = "";
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.#tabs.observe(this, { attributeFilter: ["current"], childList: true, subtree: true });
    // After it was somewhere else in the page.
    this.requestUpdate();
  }
  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#tabs.disconnect();
    this.#sizes.disconnect();
    takeRoom(this, 0);
  }

  protected override render(): unknown {
    return html`<nav part="base" aria-label=${this.label || nothing}>
      <div part="list" role="list">
        <span part="indicator" aria-hidden="true"></span>
        <slot></slot>
      </div>
    </nav>`;
  }
  protected override updated(changed: ReadonlyMap<PropertyKey, unknown>): void {
    super.updated(changed);
    this.#follow();
  }

  #part(name: string): HTMLElement | null | undefined {
    return this.shadowRoot?.querySelector<HTMLElement>(`[part="${name}"]`);
  }
  /** Looks at the bar and its tabs again, also when one of them changes its size later. */
  #follow(): void {
    this.#sizes.disconnect();
    const bar = this.#part("base");
    // With its padding, which is all that changes with the line at the bottom of a phone.
    if (bar) this.#sizes.observe(bar, { box: "border-box" });
    for (const tab of this.querySelectorAll("cuttle-tab-bar-item")) this.#sizes.observe(tab);
    this.#measure();
  }
  readonly #measure = (): void => {
    const [bar, list] = [this.#part("base"), this.#part("list")];
    if (!bar || !list || !this.isConnected) return;
    takeRoom(this, bar.getBoundingClientRect().height);

    const current = [...this.querySelectorAll("cuttle-tab-bar-item")].find(
      (tab) => tab instanceof CuttleTabBarItem && tab.current,
    );
    // It only slides to another tab, and not when the window or the text changes its size.
    if (this.#shown && current && current !== this.#shown) list.toggleAttribute("data-moves", true);
    else if (!this.#part("indicator")?.getAnimations().length) list.removeAttribute("data-moves");
    this.#shown = current;
    list.toggleAttribute("data-has-current", current !== undefined);
    if (!current) return;
    const [around, tab] = [list.getBoundingClientRect(), current.getBoundingClientRect()];
    list.style.setProperty("--_width", `${tab.width}px`);
    list.style.setProperty("--_left", `${tab.left - around.left - list.clientLeft}px`);
  };
}
