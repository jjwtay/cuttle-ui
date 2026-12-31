/** Large numbers to type in, with arrows to go up and down. */
import { svg } from "../icon.js";
import { html, live, nothing } from "../lit.js";
import { digitsOf } from "./clock.js";
import { halvesOfDay } from "./halves.js";
import type { NumberUnit } from "./next-time.js";
import type { TimeColumn } from "./time-columns.js";
import { numbersOf } from "./times.js";

/** What the numbers show, and do. */
export interface ArrowsOptions {
  readonly columns: readonly TimeColumn[];
  /** The chosen time, or an empty text. */
  readonly value: string;
  /** The names of the arrows up and down. */
  readonly names: { readonly later: string; readonly earlier: string };
  readonly step: (unit: NumberUnit, by: 1 | -1) => void;
  /** Takes what is typed. */
  readonly write: (unit: NumberUnit, text: string) => void;
  readonly choose: (time: string) => void;
  /** The reader is ready. */
  readonly close: () => void;
}

const STEPS: Readonly<Record<string, 1 | -1>> = { ArrowUp: 1, ArrowDown: -1 };

/** The numbers. */
export const arrowsOf = ({
  columns,
  value,
  names,
  step,
  write,
  choose,
  close,
}: ArrowsOptions): unknown => {
  const digits = digitsOf(columns, value);
  const numbers = numbersOf(value);
  const units = columns.filter(({ unit }) => unit !== "half");
  const arrow = (unit: NumberUnit, name: string, by: 1 | -1): unknown =>
    // The keys do the same, so Tab goes from number to number.
    html`<button
      part="step ${by > 0 ? "step-later" : "step-earlier"}"
      type="button"
      tabindex="-1"
      aria-label="${name}: ${by > 0 ? names.later : names.earlier}"
      @click=${() => step(unit, by)}
    >
      <span part="step-icon" class="icon">${svg(by > 0 ? "M6 15l6-6 6 6" : "M6 9l6 6 6-6")}</span>
    </button>`;
  const number = ({ unit: one, name }: TimeColumn, index: number): unknown => {
    const unit = one as NumberUnit;
    const typed = (event: Event): void => {
      event.stopPropagation();
      write(unit, (event.target as HTMLInputElement).value);
    };
    const keyPressed = (event: KeyboardEvent): void => {
      const by = STEPS[event.key];
      if (event.isComposing || (!by && event.key !== "Enter")) return;
      event.preventDefault();
      typed(event);
      if (by) step(unit, by);
      else close();
    };
    return html`${index > 0 ? html`<span class="colon" aria-hidden="true">:</span>` : nothing}
      <div class="unit">
        ${arrow(unit, name, 1)}
        <input
          part="number"
          type="text"
          role="spinbutton"
          inputmode="numeric"
          autocomplete="off"
          maxlength="2"
          placeholder="--"
          aria-label=${name}
          aria-valuenow=${value === "" ? nothing : numbers[index]}
          aria-valuetext=${digits[index] || nothing}
          .value=${live(digits[index])}
          @focus=${(event: Event) => (event.target as HTMLInputElement).select()}
          @input=${(event: Event) => event.stopPropagation()}
          @change=${typed}
          @keydown=${keyPressed}
        />
        ${arrow(unit, name, -1)}
      </div>`;
  };
  return html`<div class="row">
    <div class="digits">${units.map(number)}</div>
    ${halvesOfDay(columns, choose)}
  </div>`;
};
