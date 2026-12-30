/** The web components of the app in the grid. They get the CSS of the page, so they are outside. */
import type { FilterInfo } from "./filter-info.js";
import type { FilterQuery } from "./filter-types.js";
import type { PropertySchema } from "./settings.js";

/** What a cell widget gets in its property `cell`. */
export interface CellInfo {
  /** The value in the data. A derived column has none. */
  readonly value: unknown;
  /** What the formatter has made of it. */
  readonly text: string;
  /** The entire data element. Only read from it, because the grid does not see a change in it. */
  readonly row: object;
  /** The key of the column. */
  readonly key: string;
  /** The language of the grid, such as `en`. */
  readonly language: string;
  /** The time zone of the grid, such as `Europe/Oslo`. */
  readonly timeZone: string;
}

/** What a component instead of the checkboxes gets in its property `choice`. It only shows it. */
export interface ChoiceInfo {
  /** `mixed` is for the one in the header, when only some rows are chosen. */
  readonly checked: boolean | "mixed";
  /** Whether it cannot be used now. */
  readonly isDisabled: boolean;
  /** What a screen reader hears. The grid says that itself. */
  readonly label: string;
  /** The entire data element, and nothing in the header. */
  readonly row: object | undefined;
}

/** What a header widget gets in its property `header`. */
export interface HeaderInfo {
  readonly title: string;
  /** What the JSON Schema says about the column. */
  readonly description: string | undefined;
  /** The key of the column. */
  readonly key: string;
  /** What the app has set for the column. */
  readonly settings: PropertySchema;
  /** The order: `1` is up, and `-1` is down. */
  readonly direction: 1 | -1 | undefined;
  /** Sorts by this column, and by the others too when it is one more. */
  readonly setSort: (direction: 1 | -1 | undefined, isMore?: boolean) => void;
  /** The filter of this column, if any. */
  readonly filter: FilterQuery | undefined;
  /** Sets the filter of this column. `undefined` takes it away. */
  readonly setFilter: (query: FilterQuery | undefined) => void;
  /** Opens the menu of the filter under the header. */
  readonly openFilter: () => void;
  /** Opens that menu, or closes it when it is open. */
  readonly toggleFilter: () => void;
  readonly isFilterOpen: boolean;
  /** Whether the column has a filter that can be opened. */
  readonly canFilter: boolean;
  /** What the button of the filter does, for a screen reader. */
  readonly filterLabel: string;
  /** Whether the reader can sort by the column. */
  readonly isSortable: boolean;
  /** Its place in the order, from 1, when the rows are sorted by several columns. */
  readonly sortPlace: number | undefined;
  /** Whether the cells have numbers, which are at the end. */
  readonly isNumeric: boolean;
}

/** Tag names by the name that the settings use. */
export type Widgets = Readonly<Record<string, string>>;

/** Finds, makes and removes the widgets. */
export class WidgetHost {
  readonly #host: HTMLElement;
  /** Called when a widget has loaded. */
  readonly #loaded: () => void;
  readonly #warn: (text: string) => void;
  /** Those in the page, by the name of their slot. */
  readonly #shown = new Map<string, HTMLElement>();
  readonly #awaited = new Set<string>();

  constructor(host: HTMLElement, loaded: () => void, warn: (text: string) => void) {
    this.#host = host;
    this.#loaded = loaded;
    this.#warn = warn;
  }

  /** The tag for a name, when it can be used already. */
  tagOf(widgets: Widgets, name: string | undefined, map: string): string | undefined {
    if (!name) return undefined;
    const tag = Object.hasOwn(widgets, name) ? widgets[name] : undefined;
    if (!tag) this.#warn(`There is no "${name}" in ${map}.`);
    return tag ? this.ready(tag) : undefined;
  }
  /** The tag, when it can be used already. Otherwise the grid draws again when it can. */
  ready(tag: string): string | undefined {
    if (!tag) return undefined;
    if (customElements.get(tag)) return tag;
    void this.#wait(tag);
    return undefined;
  }
  async #wait(tag: string): Promise<void> {
    if (this.#awaited.has(tag)) return;
    this.#awaited.add(tag);
    try {
      await customElements.whenDefined(tag);
      this.#loaded();
    } catch {
      this.#warn(`"${tag}" cannot be the name of a web component.`);
    }
  }

  /** Puts a widget in a slot, or gives the one that is there something else to show. */
  show(
    slot: string,
    tag: string,
    info:
      | { cell: CellInfo }
      | { header: HeaderInfo }
      | { choice: ChoiceInfo }
      | { filter: FilterInfo }
      | { grid: HTMLElement },
  ): void {
    let widget = this.#shown.get(slot);
    if (widget?.localName !== tag || widget.parentElement !== this.#host) {
      widget?.remove();
      widget = document.createElement(tag);
      widget.slot = slot;
      this.#shown.set(slot, widget);
    }
    Object.assign(widget, info);
    if (!widget.parentElement) this.#host.append(widget);
  }
  /** Removes the widgets of slots that start like this, except for these. */
  clear(start: string, except: ReadonlySet<string> = new Set()): void {
    for (const [slot, widget] of this.#shown) {
      if (!slot.startsWith(start) || except.has(slot)) continue;
      widget.remove();
      this.#shown.delete(slot);
    }
  }
}
