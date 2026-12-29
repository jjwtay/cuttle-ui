/** The toolbar of a data grid, with the chips of the filters. It loads when it is used. */
import "../../button.js";
import "../../chip.js";
import { space } from "../css.js";
import { html, nothing } from "../lit.js";
import type { PropertyOptions } from "../lit.js";
import { register } from "../register.js";
import { filterText } from "./filter-text.js";
import { GridPart } from "./grid-part.js";
import { DEFAULT_LABELS, fillIn } from "./labels.js";
import type { GridLabels } from "./labels.js";
import type { GridTools } from "./tools.js";

/** See the top of the file. */
class GridToolbar extends GridPart {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    tools: { attribute: false },
  };
  declare tools: GridTools | undefined;
  protected override readonly css = `
    :host { display: flex; flex-direction: column; gap: ${space(8)}; }
    :host([hidden]) { display: none; }
    .bar, .chips { display: flex; flex-wrap: wrap; align-items: center; gap: ${space(8)}; }
    .bar:not([data-filled]) { display: none; }
    slot[name="end"] { display: flex; flex: 1 0 auto; justify-content: flex-end; gap: ${space(8)}; }
    [part="count"] { padding-inline: ${space(4)}; color: var(--cuttle-color-on-surface-muted); }
    cuttle-chip { max-width: 100%; }
  `;

  protected override render(): unknown {
    const { tools } = this;
    if (!tools) return nothing;
    const labels = { ...DEFAULT_LABELS, ...tools.labels };
    const isFilled = tools.items.some((name) => name !== "filters") || this.#hasSlotted;
    return html`<div class="bar" ?data-filled=${isFilled}>
        <slot name="start"></slot>
        ${tools.items.map((name) => this.#item(name, tools, labels))}
        <slot name="end"></slot>
      </div>
      ${tools.showsChips ? this.#chips(tools, labels) : nothing}`;
  }
  get #hasSlotted(): boolean {
    return [...this.children].some(
      (slot) => slot instanceof HTMLSlotElement && slot.assignedElements().length > 0,
    );
  }
  #item(name: string, tools: GridTools, labels: GridLabels): unknown {
    if (tools.own.includes(name)) return html`<slot name=${`tool-${name}`}></slot>`;
    if (name === "columns")
      return html`<cuttle-grid-columns part="columns" .tools=${tools}></cuttle-grid-columns>`;
    if (name === "export")
      return html`<cuttle-grid-export part="export" .tools=${tools}></cuttle-grid-export>`;
    if (name !== "count") return nothing;
    const { view, rows, values, language, countLabel } = tools;
    const count = fillIn(countLabel, { shown: view.length, all: rows.length }, language);
    const chosen = fillIn(labels.chosenCount, { chosen: values.length }, language);
    return html`<span part="count">${values.length > 0 ? `${count}, ${chosen}` : count}</span>`;
  }

  #chips({ columns, state, filterTypes, filterBy }: GridTools, labels: GridLabels): unknown {
    const chips = columns.flatMap((column) => {
      const { key, title } = column;
      const query = Object.hasOwn(state.filters ?? {}, key) ? state.filters?.[key] : undefined;
      if (query === undefined) return [];
      const remove = (event: Event): void => {
        // The grid decides, because the page can stop it.
        event.preventDefault();
        filterBy({ [key]: undefined });
        void this.#focusNext(event.currentTarget as HTMLElement);
      };
      return [
        html`<cuttle-chip
          part="chip"
          size="small"
          variant="outline"
          removable
          .removeLabel=${labels.removeFilter}
          @cuttle-remove=${remove}
          >${title}: ${filterText(query, column, filterTypes, labels)}</cuttle-chip
        >`,
      ];
    });
    const clear = (): void => {
      filterBy(Object.fromEntries(Object.keys(state.filters ?? {}).map((key) => [key, undefined])));
      void this.#focusNext();
    };
    return html`<div class="chips" role="group" aria-label=${labels.filters}>
      ${chips}
      ${
        chips.length > 1
          ? html`<cuttle-button part="clear-all" size="small" variant="text" @click=${clear}
              >${labels.clearAll}</cuttle-button
            >`
          : nothing
      }
    </div>`;
  }
  /** What had the focus is gone, so the next chip gets it, or the grid without any. */
  async #focusNext(chip?: HTMLElement): Promise<void> {
    const find = (): readonly HTMLElement[] => [
      ...(this.shadowRoot?.querySelectorAll<HTMLElement>("cuttle-chip") ?? []),
    ];
    // Without filters the toolbar can be gone, and what it got with it.
    const { tools } = this;
    const at = chip ? find().indexOf(chip) : 0;
    const { host } = this.getRootNode() as ShadowRoot;
    await (host as HTMLElement & { updateComplete: Promise<unknown> }).updateComplete;
    await this.updateComplete;
    const chips = find();
    const next = chips[Math.min(at, chips.length - 1)];
    if (!next) tools?.focusGrid();
    else next.shadowRoot?.querySelector<HTMLElement>('[part="remove"]')?.focus();
  }
}

const LOADERS: Readonly<Record<string, () => Promise<void>>> = {
  columns: async () => {
    const { GridColumns } = await import("./columns-menu.js");
    register("cuttle-grid-columns", GridColumns);
  },
  export: async () => {
    const { GridExport } = await import("./export-menu.js");
    register("cuttle-grid-export", GridExport);
  },
};

/** Registers the toolbar, and loads what is in it. */
export const loadToolbar = async (items: readonly string[]): Promise<void> => {
  await Promise.all(items.map((name) => LOADERS[name]?.()));
  register("cuttle-grid-toolbar", GridToolbar);
};
