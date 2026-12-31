/** The date picker: a day to type, or to choose from a calendar. */
import { dayPattern, isDay, readDay, writeDay } from "../calendar/dates.js";
import { CalendarField, calendarFieldBase } from "../picker/calendar-field.js";
import { pickerForcedColors } from "../picker/popup-field.js";

/**
 * A date picker. Its value is always such as `2026-12-31`, and it shows the date as people write it
 * in their language.
 *
 * Slots: those of the text field and of the calendar, and `toggle-icon`. Events: `input` and `change`, when the date is complete,
 * and `cuttle-open` and `cuttle-close` for its popup.
 * Parts: those of the text field, and `toggle`, `toggle-icon`, `popup` and `calendar`, and
 * those of the calendar, such as `calendar-day`.
 */
export class CuttleDatePicker extends CalendarField {
  protected override readonly component = "date-picker";
  protected override readonly componentStyles = {
    base: calendarFieldBase,
    forcedColors: pickerForcedColors,
  };
  protected override readonly nativeType = "date";

  constructor() {
    super();
    this.openLabel = "Choose a date";
    this.formatError = "Write a date like this";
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
    return this.days({
      value: this.value,
      min: this.min,
      max: this.max,
      choose: (day) => {
        this.choose(day);
        this.closePicker(true);
      },
    });
  }
}
