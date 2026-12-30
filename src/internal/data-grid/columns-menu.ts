/** The menu that shows and hides columns. It loads with the toolbar. */
import "../../button.js";
import "../../checkbox.js";
import "../../popover.js";
import "../../text-field.js";
import { space } from "../css.js";
import { iconStyles, svg } from "../icon.js";
import { html, nothing } from "../lit.js";
import type { PropertyOptions } from "../lit.js";
import { filterText } from "./filter-text.js";
import { GridPart } from "./grid-part.js";
import { DEFAULT_LABELS } from "./labels.js";
import type { GridLabels } from "./labels.js";
import type { ShownColumn } from "./shown-columns.js";
import type { GridTools } from "./tools.js";
import { nextPin, pinnedSide } from "./pins.js";
import { isArranged, withoutArrangement, withVisible } from "./visible.js";

const ICON = "M4 5h16v14H4zM9.3 5v14M14.7 5v14";
/** An arrow to the edge where the column is, or a pin. */
const PINS = {
  start: "M4 5v14M20 12H9M13 8l-4 4 4 4",
  end: "M20 5v14M4 12h11M11 8l4 4-4 4",
  none: "M12 15v6M9 4h6M10 4v6l-3 5h10l-3-5V4",
} as const;

/** What the button to pin a column says: what it does, and where the column is now. */
const pinName = (
  { title }: ShownColumn,
  side: "start" | "end" | undefined,
  { pin, pinnedStart, pinnedEnd, notPinned }: GridLabels,
): string => {
  const where = side === "start" ? pinnedStart : side === "end" ? pinnedEnd : notPinned;
  return `${pin} ${title}: ${where}`;
};

/** See the top of the file. */
export class GridColumns extends GridPart {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    tools: { attribute: false },
    search: { state: true },
    said: { state: true },
  };
  declare tools: GridTools;
  declare search: string;
  /** What a screen reader hears after a press on a pin. */
  declare said: string;
  protected override readonly css = `${iconStyles}
    :host { display: inline-block; }
    .menu { display: flex; flex-direction: column; gap: ${space(8)}; min-width: 200px; }
    .list { display: flex; flex-direction: column; gap: ${space(8)}; max-height: 320px; padding: ${space(4)}; overflow: auto; }
    [part="still"] { display: flex; flex-wrap: wrap; align-items: center; gap: ${space(4)}; padding-inline-start: ${space(28)}; color: var(--cuttle-color-on-surface-muted); font-size: 0.875em; }
    .row { display: flex; align-items: center; justify-content: space-between; gap: ${space(8)}; }
    [part="pin"] .icon:dir(rtl) { transform: scaleX(-1); }
    .said { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
  `;

  constructor() {
    super();
    this.search = "";
    this.said = "";
  }

  protected override render(): unknown {
    const { columns, state } = this.tools;
    const labels = { ...DEFAULT_LABELS, ...this.tools.labels };
    const usable = columns.filter(({ canShow }) => canShow);
    const wanted = this.search.trim().toLowerCase();
    const found = usable.filter(({ title }) => title.toLowerCase().includes(wanted));
    const on = found.filter(({ isShown }) => isShown).length;
    const isAll = on === found.length;
    const all = (event: Event): void => {
      this.#set(found, !isAll);
      // It can stay as it was, because one column always shows.
      (event.currentTarget as HTMLInputElement).checked = !isAll;
      this.requestUpdate();
    };
    return html`<cuttle-popover .label=${labels.columns} @cuttle-close=${this.#closed}>
      <cuttle-button slot="trigger" part="button" size="small" variant="text">
        <span slot="start" class="icon">${svg(ICON)}</span>${labels.columns}
      </cuttle-button>
      <div class="menu">
        <cuttle-text-field
          part="search"
          size="small"
          type="search"
          autofocus
          .label=${labels.search}
          .value=${this.search}
          @input=${this.#searched}
        ></cuttle-text-field>
        <div class="list" role="group" aria-label=${labels.columns}>
          <cuttle-checkbox
            part="all"
            size="small"
            .checked=${isAll}
            .indeterminate=${on > 0 && !isAll}
            ?disabled=${found.length === 0}
            @change=${all}
            >${labels.allColumns}</cuttle-checkbox
          >
          ${found.map((column) => this.#choice(column, labels))}
        </div>
        <cuttle-button
          part="reset"
          size="small"
          variant="text"
          ?disabled=${!isArranged(state)}
          @click=${this.#reset}
          >${labels.reset}</cuttle-button
        >
        <span class="said" role="status">${this.said}</span>
      </div>
    </cuttle-popover>`;
  }
  #choice(column: ShownColumn, labels: GridLabels): unknown {
    const { shown, state, filterTypes, filterBy } = this.tools;
    const { key, title, isShown } = column;
    const query = Object.hasOwn(state.filters ?? {}, key) ? state.filters?.[key] : undefined;
    return html`<div class="row">
        <cuttle-checkbox
          part="column"
          size="small"
          .checked=${isShown}
          ?disabled=${isShown && shown.length === 1}
          @change=${() => this.#set([column], !isShown)}
          >${title}</cuttle-checkbox
        >
        ${column.settings.pinnable === false ? nothing : this.#pin(column, labels)}
      </div>
      ${
        query && !isShown
          ? html`<div part="still">
              <span
                >${labels.stillFiltering}: ${filterText(query, column, filterTypes, labels)}</span
              >
              <cuttle-button
                size="small"
                variant="text"
                @click=${() => filterBy({ [key]: undefined })}
                >${labels.clear}</cuttle-button
              >
            </div>`
          : nothing
      }`;
  }
  #pin(column: ShownColumn, labels: GridLabels): unknown {
    const { side, isShown } = column;
    const name = pinName(column, side, labels);
    const press = (): void => {
      this.tools.change((state) => {
        const next = nextPin(state, column);
        this.said = pinName(column, pinnedSide(column, next.pinned), labels);
        return next;
      });
    };
    return html`<cuttle-button
      part="pin"
      size="small"
      variant="text"
      intent=${side ? "primary" : "neutral"}
      icon-only
      aria-label=${name}
      title=${name}
      ?disabled=${!isShown}
      @click=${press}
      ><span class="icon">${svg(PINS[side ?? "none"])}</span></cuttle-button
    >`;
  }
  #set(columns: readonly ShownColumn[], on: boolean): void {
    const { columns: known, change } = this.tools;
    change((state) =>
      withVisible(
        state,
        known,
        columns.map(({ key }) => key),
        on,
      ),
    );
  }
  readonly #searched = (event: Event): void => {
    this.search = (event.currentTarget as HTMLInputElement).value;
  };
  readonly #reset = (): void => this.tools.change(withoutArrangement);
  readonly #closed = (): void => {
    this.search = "";
  };
}
