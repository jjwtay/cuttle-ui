/** The menu that shows and hides columns. It loads with the toolbar. */
import "../../button.js";
import type { CuttleButton } from "../../button.js";
import "../../checkbox.js";
import "../../popover.js";
import "../../text-field.js";
import { space } from "../css.js";
import { iconStyles, svg } from "../icon.js";
import { html, nothing } from "../lit.js";
import type { PropertyOptions } from "../lit.js";
import { filterText } from "./filter-text.js";
import { GridPart } from "./grid-part.js";
import { DEFAULT_LABELS, fillIn } from "./labels.js";
import type { GridLabels } from "./labels.js";
import { canMove, moved } from "./order.js";
import type { Step } from "./order.js";
import { inPlace, nextPin, pinnedSide } from "./pins.js";
import type { ShownColumn } from "./shown-columns.js";
import type { GridTools } from "./tools.js";
import { isArranged, withoutArrangement, withVisible } from "./visible.js";

const ICON = "M4 5h16v14H4zM9.3 5v14M14.7 5v14";
/** An arrow to the edge where the column is, or a pin. */
const PINS = {
  start: "M4 5v14M20 12H9M13 8l-4 4 4 4",
  end: "M20 5v14M4 12h11M11 8l4 4-4 4",
  none: "M12 15v6M9 4h6M10 4v6l-3 5h10l-3-5V4",
} as const;
const WAYS = [
  { part: "up", step: -1, label: "moveUp", path: "M12 19V6M6 11l6-6 6 6" },
  { part: "down", step: 1, label: "moveDown", path: "M12 5v13M6 13l6 6 6-6" },
] as const;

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
  /** What a screen reader hears after a press on a pin, or on a button that moves a column. */
  declare said: string;
  /** The button that was pressed. Its column is somewhere else when the grid has answered. */
  #pressed: { readonly key: string; readonly parts: readonly string[] } | undefined;
  protected override readonly css = `${iconStyles}
    :host { display: inline-block; }
    /* Only what is under the search scrolls. With hardly any room all of it does, or nothing is left for the list. */
    cuttle-popover::part(content) { display: flex; flex-direction: column; }
    .menu { display: flex; flex-direction: column; gap: ${space(8)}; min-width: 200px; min-height: 160px; }
    [part="search"] { flex: none; }
    .rest { display: flex; flex-direction: column; gap: ${space(8)}; min-height: 0; max-height: 360px; padding: ${space(4)}; overflow: auto; }
    .rest > * { flex: none; }
    .list { display: flex; flex-direction: column; gap: ${space(8)}; }
    [part="still"] { display: flex; flex-wrap: wrap; align-items: center; gap: ${space(4)}; padding-inline-start: ${space(28)}; color: var(--cuttle-color-on-surface-muted); font-size: 0.875em; }
    .row { display: flex; align-items: center; justify-content: space-between; gap: ${space(8)}; }
    .buttons { display: flex; flex: none; }
    [part="line"] { flex: none; border-top: var(--cuttle-border-width) solid var(--cuttle-color-border); }
    [part="pin"] .icon:dir(rtl) { transform: scaleX(-1); }
    .said { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
  `;

  constructor() {
    super();
    this.search = "";
    this.said = "";
  }

  /** The columns that can be here, in the order of the grid. */
  get #listed(): readonly ShownColumn[] {
    return inPlace(this.tools.columns.filter(({ canShow }) => canShow));
  }
  protected override updated(changed: ReadonlyMap<PropertyKey, unknown>): void {
    super.updated(changed);
    if (changed.has("tools")) void this.#follow();
  }
  /** Keeps the focus on the button that was pressed, at the new place of its column. */
  async #follow(): Promise<void> {
    if (!this.#pressed) return;
    const { key, parts } = this.#pressed;
    this.#pressed = undefined;
    const { columns, language, labels } = this.tools;
    const count = this.#listed.length;
    const place = this.#listed.findIndex((column) => column.key === key) + 1;
    const text = fillIn({ ...DEFAULT_LABELS, ...labels }.place, { place, count }, language);
    // Where it is now, because the app can have put it somewhere else.
    if (!parts.includes("pin"))
      this.said = `${columns.find((column) => column.key === key)?.title}: ${text}`;
    const row = this.shadowRoot?.querySelector(`[data-key="${CSS.escape(key)}"]`);
    // At an end one of the two does nothing any longer, and then the other one gets it.
    const [button] = parts
      .map((part) => row?.querySelector<CuttleButton>(`[part="${part}"]`))
      .filter((one) => one && !one.disabled);
    await button?.updateComplete;
    button?.focus();
  }

  protected override render(): unknown {
    const { state } = this.tools;
    const labels = { ...DEFAULT_LABELS, ...this.tools.labels };
    const wanted = this.search.trim().toLowerCase();
    const found = this.#listed.filter(({ title }) => title.toLowerCase().includes(wanted));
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
        <div class="rest">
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
            ${found.map((column, at) => [
              at > 0 && column.side !== found[at - 1]?.side
                ? html`<div part="line"></div>`
                : nothing,
              this.#choice(column, labels),
            ])}
          </div>
          <cuttle-button
            part="reset"
            size="small"
            variant="text"
            ?disabled=${!isArranged(state)}
            @click=${this.#reset}
            >${labels.reset}</cuttle-button
          >
        </div>
        <span class="said" role="status">${this.said}</span>
      </div>
    </cuttle-popover>`;
  }
  #choice(column: ShownColumn, labels: GridLabels): unknown {
    const { shown, state, filterTypes, filterBy } = this.tools;
    const { key, title, isShown } = column;
    const query = Object.hasOwn(state.filters ?? {}, key) ? state.filters?.[key] : undefined;
    return html`<div class="row" data-key=${key}>
        <cuttle-checkbox
          part="column"
          size="small"
          .checked=${isShown}
          ?disabled=${isShown && shown.length === 1}
          @change=${() => this.#set([column], !isShown)}
          >${title}</cuttle-checkbox
        >
        <span class="buttons">
          ${WAYS.map((way) => this.#mover(column, way, labels))}
          ${column.settings.pinnable === false ? nothing : this.#pin(column, labels)}
        </span>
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
  #mover(
    { key, title }: ShownColumn,
    { part, step, label, path }: (typeof WAYS)[number],
    labels: GridLabels,
  ): unknown {
    const name = `${labels[label]}: ${title}`;
    // While the reader searches, the column to change places with may not be there.
    const isOff = this.search.trim() !== "" || !canMove(this.tools.columns, key, step);
    return html`<cuttle-button
      part=${part}
      size="small"
      variant="text"
      intent="neutral"
      icon-only
      aria-label=${name}
      title=${name}
      ?disabled=${isOff}
      @click=${() => this.#move(key, step)}
      ><span class="icon">${svg(path)}</span></cuttle-button
    >`;
  }
  #move(key: string, step: Step): void {
    const { columns, order, change } = this.tools;
    this.#pressed = { key, parts: step === -1 ? ["up", "down"] : ["down", "up"] };
    change((state) => ({ ...state, columnOrder: moved(order, columns, key, step) }));
  }
  #pin(column: ShownColumn, labels: GridLabels): unknown {
    const { side, isShown } = column;
    const name = pinName(column, side, labels);
    const press = (): void => {
      this.#pressed = { key: column.key, parts: ["pin"] };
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
