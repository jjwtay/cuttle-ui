/** Opens the menu of a filter under its header, and closes it when the reader leaves it. */
import { Popup } from "../popup/popup.js";
import type { FilterInfo } from "./filter-info.js";
import { focusableIn } from "../focus.js";
import { isForFilter } from "./grid-header.js";

/** What the popup needs of the grid. */
export interface FilterPopupOptions {
  readonly host: HTMLElement & { readonly updateComplete: Promise<unknown> };
  /** The element with `popover="manual"`. */
  readonly element: () => HTMLElement | null;
  /** The header of a column. */
  readonly header: (key: string) => Element | undefined;
  /** What a menu gets, or nothing when the column has no filter. */
  readonly infoOf: (key: string) => FilterInfo | undefined;
  /** Whether the app has its own menu for the column. */
  readonly isOwn: (key: string) => boolean;
  /** Puts the focus back on the header. */
  readonly focusHeader: (key: string) => void;
  /** Draws the grid again. */
  readonly update: () => void;
  readonly warn: (text: string) => void;
}

/** What is open. */
interface Menu {
  readonly key: string;
  /** What our own menu got when it opened, so that a change of the grid does not empty it. */
  readonly info: FilterInfo;
}

const isIn = (event: Event, element: Element | null | undefined): boolean =>
  element ? event.composedPath().includes(element) : false;

/** The menu that is open, if any. */
export class FilterPopup {
  readonly #options: FilterPopupOptions;
  readonly #popup: Popup;
  #menu: Menu | undefined;
  /** What a press has closed just now, so that its button does not open it again. */
  #dismissed: { readonly key: string; readonly event: Event } | undefined;

  constructor(options: FilterPopupOptions) {
    this.#options = options;
    this.#popup = new Popup({
      host: options.host,
      element: options.element,
      anchor: () => (this.#menu && options.header(this.#menu.key)) ?? null,
      placement: () => ({ side: "bottom", align: "start" }),
      // A press on the grid closes it too, and that is inside the host.
      closesOutside: false,
      dismiss: () => this.close(),
    });
  }

  /** What is in the popup now, also while it closes. */
  get menu(): Menu | undefined {
    return this.#menu;
  }
  /** Whether the filter of this column is open. */
  isOpen(key: string): boolean {
    return this.#menu?.key === key && this.#popup.isOpen;
  }

  /** Opens the filter of a column, when it has one. */
  async open(key: string): Promise<void> {
    const { host, element, infoOf, isOwn, update, warn } = this.#options;
    const info = infoOf(key);
    if (!info) return;
    const menu = { key, info };
    this.#menu = menu;
    if (!isOwn(key)) {
      try {
        const { loadFilterMenu } = await import("./filter-menu.js");
        await loadFilterMenu(info);
      } catch (error) {
        warn(`The menu of a filter did not load: ${String(error)}`);
        if (this.#menu === menu) this.#menu = undefined;
        return;
      }
    }
    update();
    await host.updateComplete;
    // The reader may have gone on while it loaded.
    if (this.#menu !== menu || !host.isConnected) return;
    this.#popup.open();
    window.addEventListener("pointerdown", this.#pressedOutside, { capture: true });
    update();
    const ours = element()?.querySelector<FilterPopupOptions["host"]>("cuttle-grid-filter");
    await ours?.updateComplete;
    if (!this.isOpen(key)) return;
    const [first] = this.#widget ? focusableIn(this.#widget) : [];
    (first ?? ours ?? element())?.focus();
  }
  /** Closes it. The focus goes back to the header, unless the reader is somewhere else. */
  close({ focus = true }: { readonly focus?: boolean } = {}): void {
    const menu = this.#menu;
    window.removeEventListener("pointerdown", this.#pressedOutside, { capture: true });
    if (!menu) return;
    if (!this.#popup.isOpen) {
      // It is still loading.
      if (!this.#options.element()?.matches(":popover-open")) this.#menu = undefined;
      return;
    }
    if (focus) this.#options.focusHeader(menu.key);
    void this.#popup.close().then(() => {
      if (this.#menu !== menu || this.#popup.isOpen) return;
      this.#menu = undefined;
      this.#options.update();
    });
    this.#options.update();
  }

  /** The reader presses the button in a header: opens, or closes what is open. */
  toggle(key: string): void {
    if (this.#dismissed?.key !== key) void this.open(key);
    this.#dismissed = undefined;
  }
  /** Any press in the grid. Only the click of the press that has closed it is ignored. */
  pressed(event: Event): void {
    if (this.#dismissed?.event !== event) this.#dismissed = undefined;
  }
  /** The focus leaves something in the popup. */
  readonly left = ({ relatedTarget: next }: FocusEvent): void => {
    if (!(next instanceof Node)) return;
    if (!this.#options.element()?.contains(next) && !this.#widget?.contains(next))
      this.close({ focus: false });
  };

  /** The menu of the app. */
  get #widget(): Element | null {
    return this.#options.host.querySelector(':scope > [slot="filter-menu"]');
  }
  readonly #pressedOutside = (event: PointerEvent): void => {
    const { element, header } = this.#options;
    const { key } = this.#menu ?? {};
    if (key === undefined || isIn(event, element())) return;
    this.close({ focus: false });
    this.#dismissed = isForFilter(event) && isIn(event, header(key)) ? { key, event } : undefined;
  };
}
