/** The time picker: a time to type, or to choose from lists of hours and minutes. */
import type { PropertyOptions } from "../lit.js";
import { PickerField } from "../picker/picker-field.js";
import { pickerBase, pickerForcedColors } from "../picker/popup-field.js";
import { timeColumns } from "./time-columns.js";
import { TimeLists, timeListsBase, timeListsForcedColors } from "./time-lists.js";
import { isTime, readTime, timePattern, writeTime } from "./times.js";

const base = `
  ${pickerBase}
  [part="popup"] { width: max-content; overflow: hidden; }
  [part="popup"]:popover-open { display: flex; }
  ${timeListsBase}
`;
const forcedColors = pickerForcedColors + timeListsForcedColors;

/**
 * A time picker. Its value is always such as `14:30`, and it shows the time as people write it in
 * their language.
 *
 * Slots: those of the text field, and `toggle-icon`. Events: `input` and `change`, when the time is complete,
 * and `cuttle-open` and `cuttle-close` for its popup.
 * Parts: those of the text field, and `toggle`, `toggle-icon`, `popup`, `column` and `cell`,
 * also `cell-selected` and `cell-disabled`.
 */
export class CuttleTimePicker extends PickerField {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    minuteStep: { type: Number, attribute: "minute-step" },
    hourLabel: { attribute: "hour-label" },
    minuteLabel: { attribute: "minute-label" },
    halfLabel: { attribute: "half-label" },
  };

  /** The minutes between the choices in the list. Any minute can be typed. Default: 5. */
  declare minuteStep: number;
  /** The name of the list of hours. Default: `Hour`. */
  declare hourLabel: string;
  /** The name of the list of minutes. Default: `Minute`. */
  declare minuteLabel: string;
  /** The name of the list with AM and PM. Default: `Half of the day`. */
  declare halfLabel: string;

  protected override readonly component = "time-picker";
  protected override readonly componentStyles = { base, forcedColors };
  protected override readonly nativeType = "time";
  protected override readonly icon = "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 7v5l3 2";

  readonly #lists = new TimeLists({
    host: this,
    choose: (time) => this.choose(time),
    close: () => this.closePicker(true),
  });

  constructor() {
    super();
    this.openLabel = "Choose a time";
    this.formatError = "Write a time like this";
    this.minuteStep = 5;
    this.hourLabel = "Hour";
    this.minuteLabel = "Minute";
    this.halfLabel = "Half of the day";
  }

  protected override read(text: string): string | undefined {
    return readTime(text, this.language);
  }
  protected override write(value: string): string {
    return isTime(value) ? writeTime(value, this.language) : value;
  }
  protected override get pattern(): string {
    return timePattern(this.language);
  }

  /** The limits can go past midnight, as from 22:00 to 06:00. */
  #isAllowed(time: string): boolean {
    const [late, early] = [
      this.min === "" || time >= this.min,
      this.max === "" || time <= this.max,
    ];
    return this.min !== "" && this.max !== "" && this.min > this.max
      ? late || early
      : late && early;
  }
  protected override picker(): unknown {
    const isGiven = isTime(this.value);
    return this.#lists.render(
      timeColumns({
        value: isGiven ? this.value : "",
        // Without a value the lists start at the first time that is allowed.
        start: isTime(this.min) ? this.min : "00:00",
        limits: [this.min, this.max].filter((limit) => isTime(limit)),
        isAllowed: (time) => this.#isAllowed(time),
        locale: this.language,
        minuteStep: this.minuteStep,
        names: {
          hour: this.hourLabel,
          minute: this.minuteLabel,
          second: "",
          half: this.halfLabel,
        },
      }),
    );
  }
  protected override focusPicker(): void {
    this.#lists.focus();
  }
}
