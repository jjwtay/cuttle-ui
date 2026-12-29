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
import { isArranged, withoutArrangement, withVisible } from "./visible.js";

/** From here on there is a field to search in. */
const MANY = 11;
const ICON = "M4 5h16v14H4zM9.3 5v14M14.7 5v14";

/** See the top of the file. */
export class GridColumns extends GridPart {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    tools: { attribute: false },
    search: { state: true },
  };
  declare tools: GridTools;
  declare search: string;
  protected override readonly css = `${iconStyles}
    :host { display: inline-block; }
    .menu { display: flex; flex-direction: column; gap: ${space(8)}; min-width: 200px; }
    .list { display: flex; flex-direction: column; gap: ${space(8)}; max-height: 320px; padding: ${space(4)}; overflow: auto; }
    [part="still"] { display: flex; flex-wrap: wrap; align-items: center; gap: ${space(4)}; padding-inline-start: ${space(28)}; color: var(--cuttle-color-on-surface-muted); font-size: 0.875em; }
  `;

  constructor() {
    super();
    this.search = "";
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
        ${
          usable.length >= MANY
            ? html`<cuttle-text-field
                part="search"
                size="small"
                type="search"
                autofocus
                .label=${labels.search}
                .value=${this.search}
                @input=${this.#searched}
              ></cuttle-text-field>`
            : nothing
        }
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
      </div>
    </cuttle-popover>`;
  }
  #choice(column: ShownColumn, labels: GridLabels): unknown {
    const { shown, state, filterTypes, filterBy } = this.tools;
    const { key, title, isShown } = column;
    const query = Object.hasOwn(state.filters ?? {}, key) ? state.filters?.[key] : undefined;
    return html`<cuttle-checkbox
        part="column"
        size="small"
        .checked=${isShown}
        ?disabled=${isShown && shown.length === 1}
        @change=${() => this.#set([column], !isShown)}
        >${title}</cuttle-checkbox
      >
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
