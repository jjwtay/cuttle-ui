/** The date picker: a day to type, or to choose from a calendar. */
import type { CuttleCalendar } from "../calendar/calendar.js";
import { dayPattern, isDay, readDay, writeDay } from "../calendar/dates.js";
import { html } from "../lit.js";
import type { PropertyOptions } from "../lit.js";
import { PickerField, pickerBase, pickerForcedColors } from "../picker/picker-field.js";

/**
 * A date picker. Its value is always such as `2026-12-31`, and it shows the date as people write it
 * in their language.
 *
 * Slot: `start` for an icon. Events: `input` and `change`, when the date is complete,
 * and `cuttle-open` and `cuttle-close` for its popup.
 * Parts: those of the text field, and `toggle`, `popup` and `calendar`.
 */
export class CuttleDatePicker extends PickerField {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    previousLabel: { attribute: "previous-label" },
    nextLabel: { attribute: "next-label" },
    yearLabel: { attribute: "year-label" },
  };

  /** The name of the button to the month before. Default: `Previous month`. */
  declare previousLabel: string;
  /** The name of the button to the month after. Default: `Next month`. */
  declare nextLabel: string;
  /** What the button with the month does, for a screen reader. Default: `Choose a year`. */
  declare yearLabel: string;

  protected override readonly component = "date-picker";
  protected override readonly componentStyles = {
    base: `${pickerBase} [part="popup"] { width: max-content; }`,
    forcedColors: pickerForcedColors,
  };
  protected override readonly nativeType = "date";
  protected override readonly icon = "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4";

  constructor() {
    super();
    this.openLabel = "Choose a date";
    this.formatError = "Write a date like this";
    this.previousLabel = "Previous month";
    this.nextLabel = "Next month";
    this.yearLabel = "Choose a year";
  }

  protected override read(text: string): string | undefined {
    return readDay(text, this.language);
  }
  protected override write(value: string): string {
    return isDay(value) ? writeDay(value, this.language) : value;
  }
  protected override get pattern(): string {
    return dayPattern(this.language);
  }
  protected override picker(): unknown {
    return html`<cuttle-calendar
      part="calendar"
      .value=${this.value}
      .min=${this.min}
      .max=${this.max}
      .locale=${this.language}
      .previousLabel=${this.previousLabel}
      .nextLabel=${this.nextLabel}
      .yearLabel=${this.yearLabel}
      @change=${this.#chosen}
    ></cuttle-calendar>`;
  }
  protected override focusPicker(): void {
    this.shadowRoot?.querySelector<CuttleCalendar>("cuttle-calendar")?.focus();
  }
  readonly #chosen = (event: Event): void => {
    event.stopPropagation();
    this.choose((event.target as CuttleCalendar).value);
    this.closePicker(true);
  };
}
