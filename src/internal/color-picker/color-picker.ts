/** The color picker: a color to type, or to choose in one of several designs. */
import { DROPPER } from "../color/code-row.js";
import type { CuttleColorPanel } from "../color/color-panel.js";
import { AMOUNTS, COLOR_PROPERTIES } from "../color/color-panel.js";
import { sampleBase, sampleForcedColors } from "../color/color-styles.js";
import { isOnePress } from "../color/color-view.js";
import type { ColorView } from "../color/color-view.js";
import { hexOf } from "../color/colors.js";
import { LABELS } from "../color/labels.js";
import type { ColorLabels } from "../color/labels.js";
import { readColor } from "../color/read-color.js";
import type { ColorSwatches } from "../color/swatches.js";
import { space } from "../css.js";
import type { Problem } from "../form/form-control.js";
import { svg } from "../icon.js";
import { html } from "../lit.js";
import type { PropertyOptions } from "../lit.js";
import { pickerBase, pickerForcedColors } from "../picker/popup-field.js";
import { TypedField } from "../picker/typed-field.js";
import { SlotText } from "../slot-text.js";

const base = `
  ${pickerBase}
  ${sampleBase}
  [part="sample"] {
    width: 1.25em;
    height: 1.25em;
    margin-inline-end: ${space(8)};
    border-radius: 4px;
    cursor: pointer;
  }
  [data-disabled] [part="sample"] { cursor: default; opacity: 0.5; }
  [part="popup"] { width: max-content; max-width: calc(100vw - 16px); padding: ${space(12)}; }
  /* The icon that the page gives, on its way to the panel. */
  cuttle-color-panel svg, [slot="dropper-icon"]::slotted(*) { display: block; width: 100%; height: 100%; }
`;
const forcedColors = pickerForcedColors + sampleForcedColors;

/** The parts of the panel that have the same name here. */
const PANEL_PARTS =
  "area, wheel, knob, rail, rail-hue, rail-brightness, rail-opacity, rail-red, rail-green, rail-blue, swatches, families, shades, grid, swatch, family, shade, cell, swatch-selected, amount, number, number-base, number-control, number-input, code, code-base, code-control, code-input, dropper, dropper-base, dropper-icon, base: panel-base, sample: panel-sample";
/** How to write one, and what an empty field shows: a real code would look like a value. */
const EXAMPLE = "#2885fd";
const EMPTY = "#rrggbb";

/**
 * A color picker. Its value is always such as `#2885fd`, or `#2885fd80` with `alpha`. A reader can
 * type every color that CSS knows. `color-view` says what a color is chosen from: an area, a few
 * ready colors, shades, a grid, a wheel or sliders.
 *
 * Slots: those of the text field, `toggle-icon`, and those of the color panel.
 * Events: `input` and `change`, and `cuttle-open` and `cuttle-close` for its popup.
 * Parts: those of the text field, `sample` for the color in the field, `toggle`, `toggle-icon`,
 * `popup`, `panel`, and those of the color panel, with `panel-base` and `panel-sample`.
 */
export class CuttleColorPicker extends TypedField {
  static override properties: Readonly<Record<string, PropertyOptions>> = COLOR_PROPERTIES;

  /** What a color is chosen from. Default: `area`. */
  declare colorView: ColorView;
  /** Whether a color can let something through. */
  declare alpha: boolean;
  /** Colors of the page. They replace ours in the design `swatches`, and are under some others. */
  declare swatches: ColorSwatches;
  /** The texts of the panel, in another language. */
  declare labels: Partial<ColorLabels>;

  protected override readonly component = "color-picker";
  protected override readonly componentStyles = { base, forcedColors };
  protected override readonly icon = "M6 9l6 6 6-6";
  readonly #texts = new SlotText(this, AMOUNTS);
  readonly #checker = document.createElement("input");

  constructor() {
    super();
    this.openLabel = "Choose a color";
    this.formatError = "Write a color like this";
    this.colorView = "area";
    this.alpha = false;
    this.swatches = "";
    this.labels = {};
    this.#checker.required = true;
  }

  protected override read(text: string): string | undefined {
    const color = readColor(text);
    return color && hexOf(this.alpha ? color : { ...color, a: 1 });
  }
  protected override write(value: string): string {
    return this.read(value) ?? value;
  }
  protected override get pattern(): string {
    return EXAMPLE;
  }
  protected override get emptyText(): string {
    return EMPTY;
  }
  protected override isRewritten(changed: ReadonlyMap<PropertyKey, unknown>): boolean {
    return super.isRewritten(changed) || (changed.has("alpha") && this.value !== "");
  }
  /** The color shows also when there is none, so the label cannot be there. */
  protected override get filled(): boolean {
    return true;
  }
  protected override formValue(): string {
    return this.write(this.value);
  }
  protected override valueProblem(): Problem | undefined {
    if (this.value === "")
      return this.required
        ? { flags: { valueMissing: true }, message: this.#checker.validationMessage || EXAMPLE }
        : undefined;
    return this.read(this.value) === undefined
      ? { flags: { badInput: true }, message: `${this.formatError}: ${this.pattern}` }
      : undefined;
  }

  protected override control(): unknown {
    const color = this.read(this.value);
    return html`<span
        part="sample"
        style="--_color: ${color ?? "transparent"}"
        ?data-none=${color === undefined}
        @mousedown=${this.#held}
        @click=${this.#samplePressed}
      ></span
      >${super.control()}`;
  }
  /** The field would take the focus, and open the keyboard of a phone. */
  readonly #held = (event: Event): void => {
    event.preventDefault();
    event.stopPropagation();
  };
  readonly #samplePressed = (): void => {
    if (!this.isDisabled) this.togglePicker();
  };

  get #panel(): CuttleColorPanel | null {
    return this.shadowRoot?.querySelector<CuttleColorPanel>("cuttle-color-panel") ?? null;
  }
  protected override focusPicker(): void {
    this.#panel?.focus();
  }
  protected override picker(): unknown {
    const labels = { ...LABELS, ...this.labels };
    const names = Object.fromEntries(
      AMOUNTS.map((name) => [name, this.#texts.read(name, labels[name])]),
    );
    return html`<cuttle-color-panel
      part="panel"
      exportparts=${PANEL_PARTS}
      .value=${this.value}
      .colorView=${this.colorView}
      .alpha=${this.alpha}
      .swatches=${this.swatches}
      .labels=${{ ...labels, ...names }}
      @input=${this.#chosen}
      @change=${this.#chosen}
      @click=${this.#pressed}
      @keydown=${this.#panelKey}
      >${AMOUNTS.map(
        (name) =>
          html`<slot name=${name} slot=${name} @slotchange=${this.#texts.changed}
            >${names[name]}</slot
          >`,
      )}<slot name="dropper-icon" slot="dropper-icon">${svg(DROPPER)}</slot></cuttle-color-panel
    >`;
  }
  readonly #chosen = (event: Event): void => {
    event.stopPropagation();
    this.choose((event.currentTarget as CuttleColorPanel).value, event.type === "change");
  };
  /** One press on a ready color is all there is to do, also on the one that is chosen already. */
  readonly #pressed = (event: Event): void => {
    const [target] = event.composedPath();
    const isSwatch = target instanceof Element && target.part.contains("swatch");
    if (isSwatch && isOnePress(this.colorView, this.alpha)) this.closePicker(true);
  };
  readonly #panelKey = (event: KeyboardEvent): void => {
    const [target] = event.composedPath();
    if (event.key !== "Enter" || event.isComposing || target instanceof HTMLButtonElement) return;
    // What is typed counts first.
    setTimeout(() => this.closePicker(true));
  };
}
