/** The menu of a filter: a condition, its fields, and buttons. It loads when the reader opens it. */
import "../../button.js";
import "../../select.js";
import "../../text-field.js";
import { space } from "../css.js";
import { missing } from "../form/required.js";
import { html, LitElement } from "../lit.js";
import type { PropertyOptions } from "../lit.js";
import { register } from "../register.js";
import { sheetOf } from "../theme-registry.js";
import type { FilterInfo } from "./filter-info.js";
import { asQuery } from "./filter-types.js";
import type { FilterField, FilterOperator } from "./filter-types.js";

/** The texts in the menu. */
export interface FilterLabels {
  readonly condition: string;
  readonly value: string;
  readonly from: string;
  readonly to: string;
  readonly several: string;
  readonly custom: string;
  readonly clear: string;
  readonly apply: string;
  readonly yes: string;
  readonly no: string;
}

const CUSTOM = "\u0000custom";
const css = `
  :host { display: block; }
  form { display: flex; flex-direction: column; gap: ${space(12)}; margin: 0; }
  cuttle-select, cuttle-text-field, cuttle-date-picker { width: 100%; }
  .choices { display: flex; flex-direction: column; gap: ${space(8)}; max-height: 240px; margin: 0; padding: ${space(4)}; overflow: auto; }
  .actions { display: flex; justify-content: flex-end; gap: ${space(8)}; }
`;

/** What only some fields need. */
const LOADERS: Partial<Record<FilterField, () => Promise<unknown>>> = {
  date: () => import("../../date-picker.js"),
  options: () => import("../../checkbox.js"),
  boolean: () => import("../../radio-group.js"),
};

/** Without values to choose from, the reader writes them. */
const fieldOf = (operator: FilterOperator | undefined, info: FilterInfo): FilterField => {
  if (!operator) return "none";
  const field = operator.field ?? info.field;
  return field === "options" && info.options.length === 0 ? "texts" : field;
};

const isNumeric = (type: string | undefined): boolean => type === "number" || type === "integer";
/** The number that a text says, when the values are numbers. */
const asValue = (text: string, type: string | undefined): unknown =>
  isNumeric(type) && text !== "" && Number.isFinite(Number(text)) ? Number(text) : text;

const textOf = (value: unknown): string => (value === undefined ? "" : String(value));
const limitOf = (value: unknown): string | undefined =>
  typeof value === "number" ? String(value) : undefined;

type Input = HTMLElement & { readonly value: string };

/** See the top of the file. It is a part of the grid, and not a component of its own. */
class GridFilter extends LitElement {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    filter: { attribute: false },
    labels: { attribute: false },
    condition: { state: true },
    texts: { state: true },
    chosen: { state: true },
    isIncomplete: { state: true },
  };

  declare filter: FilterInfo;
  declare labels: FilterLabels;
  /** The name of the condition that shows. */
  declare condition: string;
  /** What is in the fields that the reader writes in. */
  declare texts: readonly string[];
  /** The values that the reader has chosen. */
  declare chosen: readonly unknown[];
  /** Whether the reader wanted to go on with a field empty. */
  declare isIncomplete: boolean;

  protected override willUpdate(changed: ReadonlyMap<PropertyKey, unknown>): void {
    if (changed.has("filter")) this.#start();
  }
  /** Fills in the filter that there is. */
  #start(): void {
    const { conditions, query } = this.filter;
    const operators = Object.entries(conditions.operators);
    this.texts = [];
    this.chosen = [];
    this.isIncomplete = false;
    this.condition = this.#operators[0]?.[0] ?? CUSTOM;
    if (query === undefined) return;
    this.condition = CUSTOM;
    for (const [name, operator] of operators) {
      const values = operator.read?.(asQuery(query), this.filter);
      if (!values) continue;
      this.condition = name;
      if (this.#field === "texts") this.texts = [values.map(textOf).join(", ")];
      else this.texts = values.map(textOf);
      this.chosen = values;
      return;
    }
  }

  /** The conditions that fit, and the one that is used now. */
  get #operators(): readonly (readonly [string, FilterOperator])[] {
    const { conditions, canBeEmpty } = this.filter;
    return Object.entries(conditions.operators).filter(
      ([name, { forEmpty }]) => !forEmpty || canBeEmpty || name === this.condition,
    );
  }
  get #operator(): FilterOperator | undefined {
    const { operators } = this.filter.conditions;
    return Object.hasOwn(operators, this.condition) ? operators[this.condition] : undefined;
  }
  get #field(): FilterField {
    return fieldOf(this.#operator, this.filter);
  }
  get #count(): number {
    return this.#operator?.fields ?? 1;
  }

  protected override createRenderRoot(): HTMLElement | DocumentFragment {
    const root = this.attachShadow({ mode: "open" });
    root.adoptedStyleSheets = [sheetOf(css)];
    return root;
  }
  /** Goes to what the reader fills in, or else to the condition. */
  override focus(options?: FocusOptions): void {
    const find = (part: string): HTMLElement | null | undefined =>
      this.shadowRoot?.querySelector<HTMLElement>(`[part="${part}"]`);
    (find("field") ?? find("condition"))?.focus(options);
  }

  protected override render(): unknown {
    const { labels } = this;
    return html`<form @submit=${this.#submitted}>
      <cuttle-select
        part="condition"
        size="small"
        .label=${labels.condition}
        .value=${this.condition}
        @change=${this.#conditionChosen}
      >
        ${this.condition === CUSTOM ? html`<cuttle-option .value=${CUSTOM}>${labels.custom}</cuttle-option>` : ""}
        ${this.#operators.map(([name, { label }]) => html`<cuttle-option .value=${name}>${label}</cuttle-option>`)}
      </cuttle-select>
      ${this.#fields()}
      <div class="actions">
        <cuttle-button part="clear" size="small" variant="text" @click=${this.#clear}
          >${labels.clear}</cuttle-button
        >
        <cuttle-button part="apply" size="small" intent="primary" type="submit"
          >${labels.apply}</cuttle-button
        >
      </div>
    </form>`;
  }
  #fields(): unknown {
    const field = this.#field;
    if (field === "none") return "";
    if (field === "options") return this.#choices();
    if (field === "boolean") return this.#yesOrNo();
    const { labels } = this;
    const names = this.#count === 2 ? [labels.from, labels.to] : [labels.value];
    return names.map((label, index) => this.#input(field, label, index));
  }
  #input(field: FilterField, label: string, index: number): unknown {
    const text = this.texts[index] ?? "";
    const error = this.isIncomplete && text === "" ? missing("text").message : "";
    const changed = (event: Event): void => {
      const { value } = event.currentTarget as Input;
      this.isIncomplete = false;
      this.texts = Array.from({ length: this.#count }, (_, at) =>
        at === index ? value : (this.texts[at] ?? ""),
      );
    };
    if (field === "date")
      return html`<cuttle-date-picker
        part="field"
        size="small"
        .label=${label}
        .locale=${this.filter.language}
        .value=${text}
        .error=${error}
        @input=${changed}
        @change=${changed}
      ></cuttle-date-picker>`;
    const { schema = {} } = this.filter;
    const isNumber = field === "number";
    return html`<cuttle-text-field
      part="field"
      size="small"
      .type=${isNumber ? "number" : "text"}
      .step=${isNumber ? (limitOf(schema["multipleOf"]) ?? "any") : undefined}
      .min=${isNumber ? limitOf(schema["minimum"]) : undefined}
      .max=${isNumber ? limitOf(schema["maximum"]) : undefined}
      .label=${label}
      .help=${field === "texts" ? this.labels.several : ""}
      .value=${text}
      .error=${error}
      @input=${changed}
    ></cuttle-text-field>`;
  }
  #choices(): unknown {
    return html`<div class="choices" role="group" aria-label=${this.labels.value}>
      ${this.filter.options.map(({ value, title }) => {
        const toggle = (): void => {
          const others = this.chosen.filter((one) => one !== value);
          this.chosen = others.length < this.chosen.length ? others : [...others, value];
        };
        return html`<cuttle-checkbox
          part="field"
          size="small"
          .checked=${this.chosen.includes(value)}
          @change=${toggle}
          >${title}</cuttle-checkbox
        >`;
      })}
    </div>`;
  }
  #yesOrNo(): unknown {
    const [now] = this.chosen;
    const changed = (event: Event): void => {
      this.chosen = [(event.currentTarget as Input).value === "yes"];
    };
    return html`<cuttle-radio-group
      part="field"
      size="small"
      .label=${this.labels.value}
      .value=${now === true ? "yes" : now === false ? "no" : ""}
      @change=${changed}
    >
      <cuttle-radio value="yes">${this.labels.yes}</cuttle-radio>
      <cuttle-radio value="no">${this.labels.no}</cuttle-radio>
    </cuttle-radio-group>`;
  }

  readonly #conditionChosen = (event: Event): void => {
    event.stopPropagation();
    this.condition = (event.currentTarget as Input).value;
    this.isIncomplete = false;
  };
  readonly #clear = (): void => {
    this.filter.clear();
    this.filter.close();
  };
  /** What the reader has filled in. */
  #values(): readonly unknown[] {
    const field = this.#field;
    const { itemType } = this.filter;
    if (field === "none") return [];
    if (field === "options") {
      const { options } = this.filter;
      return options.map(({ value }) => value).filter((value) => this.chosen.includes(value));
    }
    if (field === "boolean") return this.chosen.filter((value) => typeof value === "boolean");
    if (field === "texts") {
      const parts = (this.texts[0] ?? "").split(",").map((part) => part.trim());
      return parts.filter(Boolean).map((part) => asValue(part, itemType));
    }
    const texts = Array.from({ length: this.#count }, (_, at) => this.texts[at] ?? "");
    return field === "number" ? texts.map((text) => asValue(text, field)) : texts;
  }
  readonly #submitted = (event: Event): void => {
    event.preventDefault();
    const { filter } = this;
    const operator = this.#operator;
    const values = this.#values();
    if (operator) {
      const isNothing = values.every((value) => value === "");
      if (this.#field !== "none" && isNothing) filter.clear();
      else if (values.includes("")) {
        this.isIncomplete = true;
        const fields = this.shadowRoot?.querySelectorAll<HTMLElement>('[part="field"]');
        fields?.[values.indexOf("")]?.focus();
        return;
      } else filter.setFilter(operator.query(values, filter));
    }
    filter.close();
  };
}

/** Registers the menu, and loads the fields that the conditions of a column need. */
export const loadFilterMenu = async (info: FilterInfo): Promise<void> => {
  register("cuttle-grid-filter", GridFilter);
  const operators = Object.values(info.conditions.operators);
  const fields = new Set(operators.map((operator) => fieldOf(operator, info)));
  await Promise.all([...fields].map((field) => LOADERS[field]?.()));
};
