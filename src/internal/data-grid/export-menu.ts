/** The form that saves the data as a file. It loads with the toolbar. */
import "../../button.js";
import "../../popover.js";
import "../../radio-group.js";
import type { CuttlePopover } from "../popover/popover.js";
import { space } from "../css.js";
import { iconStyles, svg } from "../icon.js";
import { html } from "../lit.js";
import type { PropertyOptions } from "../lit.js";
import { columnsFor, exportText, rowsFor } from "./export.js";
import type { GridExportDetail } from "./export.js";
import { GridPart } from "./grid-part.js";
import { DEFAULT_LABELS } from "./labels.js";
import type { GridTools } from "./tools.js";

const ICON = "M12 4v11M7 10.5l5 5 5-5M5 20h14";
type Format = "csv" | "plain" | "json";

const save = (name: string, text: string, type: string): void => {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([text], { type }));
  link.download = name;
  link.click();
  // Safari still needs it for a moment.
  setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
};

/** See the top of the file. */
export class GridExport extends GridPart {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    tools: { attribute: false },
    format: { state: true },
    rows: { state: true },
    columns: { state: true },
    values: { state: true },
  };
  declare tools: GridTools;
  declare format: Format;
  declare rows: GridExportDetail["rows"];
  declare columns: GridExportDetail["columns"];
  /** What the reader has chosen. Until then it follows the format. */
  declare values: GridExportDetail["values"] | undefined;
  protected override readonly css = `${iconStyles}
    :host { display: inline-block; }
    form { display: flex; flex-direction: column; gap: ${space(16)}; margin: 0; }
    [part="save"] { align-self: flex-end; }
  `;

  constructor() {
    super();
    this.format = "csv";
    this.rows = "shown";
    this.columns = "shown";
    this.values = undefined;
  }

  get #detail(): GridExportDetail {
    const isJson = this.format === "json";
    const hasChosen = this.tools.values.length > 0;
    return {
      format: isJson ? "json" : "csv",
      headers: this.format !== "plain",
      rows: this.rows === "chosen" && !hasChosen ? "shown" : this.rows,
      columns: this.columns,
      values: this.values ?? (isJson ? "raw" : "text"),
    };
  }

  protected override render(): unknown {
    const { tools } = this;
    const labels = { ...DEFAULT_LABELS, ...tools.labels };
    const detail = this.#detail;
    const format = new Intl.NumberFormat(tools.language);
    const counted = (label: string, amount: number | undefined): string =>
      amount === undefined ? label : `${label} (${format.format(amount)})`;
    const amountOf = (choice: GridExportDetail["rows"]): number | undefined => {
      if (!tools.amounts) return rowsFor(choice, tools).length;
      return choice === "chosen" ? tools.values.length : tools.amounts[choice];
    };
    const rows = (choice: GridExportDetail["rows"], label: string): readonly [string, string] => [
      choice,
      counted(label, amountOf(choice)),
    ];
    const columns = (
      choice: GridExportDetail["columns"],
      label: string,
    ): readonly [string, string] => [choice, counted(label, columnsFor(choice, tools).length)];
    return html`<cuttle-popover .label=${labels.export}>
      <cuttle-button slot="trigger" part="button" size="small" variant="text">
        <span slot="start" class="icon">${svg(ICON)}</span>${labels.export}
      </cuttle-button>
      <form @submit=${this.#submitted}>
        ${this.#group(labels.format, "format", this.format, [
          ["csv", labels.csv],
          ["plain", labels.csvPlain],
          ["json", labels.json],
        ])}
        ${this.#group(labels.rows, "rows", detail.rows, [
          rows("shown", labels.shown),
          rows("all", labels.all),
          ...(tools.values.length > 0 ? [rows("chosen", labels.chosen)] : []),
        ])}
        ${this.#group(labels.columns, "columns", detail.columns, [
          columns("shown", labels.shown),
          columns("data", labels.allData),
          columns("all", labels.allDerived),
        ])}
        ${this.#group(labels.values, "values", detail.values, [
          ["text", labels.asShown],
          ["raw", labels.raw],
        ])}
        <cuttle-button part="save" size="small" intent="primary" type="submit"
          >${labels.export}</cuttle-button
        >
      </form>
    </cuttle-popover>`;
  }
  #group(
    label: string,
    name: "format" | "rows" | "columns" | "values",
    value: string,
    choices: readonly (readonly [string, string])[],
  ): unknown {
    const changed = (event: Event): void => {
      Reflect.set(this, name, (event.currentTarget as HTMLInputElement).value);
    };
    return html`<cuttle-radio-group size="small" .label=${label} .value=${value} @change=${changed}>
      ${choices.map(([one, text]) => html`<cuttle-radio .value=${one}>${text}</cuttle-radio>`)}
    </cuttle-radio-group>`;
  }

  readonly #submitted = (event: Event): void => {
    event.preventDefault();
    const { tools } = this;
    const detail = this.#detail;
    if (tools.exports(detail)) {
      const type = detail.format === "json" ? "application/json" : "text/csv;charset=utf-8";
      // These signs cannot be in the name of a file everywhere.
      const name = tools.label.replaceAll(/[\\/:*?"<>|]+/g, " ").trim() || "data";
      save(`${name}.${detail.format}`, exportText(detail, tools), type);
    }
    this.shadowRoot?.querySelector<CuttlePopover>("cuttle-popover")?.close();
  };
}
