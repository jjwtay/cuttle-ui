/** The time picker: a time to type, or to choose in one of several designs. */
import type { PropertyOptions } from "../lit.js";
import { PickerField } from "../picker/picker-field.js";
import { pickerBase, pickerForcedColors } from "../picker/popup-field.js";
import { TIME_PROPERTIES, TimePane } from "./time-pane.js";
import type { TimeChoices } from "./time-pane.js";
import { timeBase, timeForcedColors } from "./time-styles.js";
import type { TimeView } from "./time-view.js";
import { isTime, readTime, timePattern, writeTime } from "./times.js";

const base = `
  ${pickerBase}
  [part="popup"] { width: max-content; max-width: calc(100vw - 16px); }
  ${timeBase}
`;
const forcedColors = pickerForcedColors + timeForcedColors;

/**
 * A time picker. Its value is always such as `14:30`, and it shows the time as people write it in
 * their language. `time-view` says what a time is chosen from: tiles, wheels, a clock, one list,
 * numbers with arrows, or lists of hours and minutes.
 *
 * Slots: those of the text field, `toggle-icon`, and `hour` and `minute` for the names above them.
 * Events: `input` and `change`, when the time is complete, and `cuttle-open` and `cuttle-close` for
 * its popup.
 * Parts: those of the text field, and `toggle`, `toggle-icon`, `popup` and `time`. In that, each
 * design has some of these: `heading`, `column`, `cell`, also `cell-selected` and `cell-disabled`,
 * `band`, `dial`, `hand`, `number`, also `number-current`, `step`, also `step-later` and
 * `step-earlier`, `step-icon`, and `halves` and `half` with `halves-items` and `half-base`.
 */
export class CuttleTimePicker extends PickerField {
  static override properties: Readonly<Record<string, PropertyOptions>> = TIME_PROPERTIES;

  /** What a time is chosen from. Default: `auto`, which is tiles, and wheels on a phone. */
  declare timeView: TimeView | "auto";
  /** The minutes between two choices. Any minute can be typed. Default: 5. */
  declare minuteStep: number;
  /** The minutes between two times in the design `list`. Default: 30. */
  declare listStep: number;
  /** The name of the hours. Default: `Hour`. */
  declare hourLabel: string;
  /** The name of the minutes. Default: `Minute`. */
  declare minuteLabel: string;
  /** The name of the choice between AM and PM. Default: `Half of the day`. */
  declare halfLabel: string;
  /** The name of the list with whole times. Default: `Time`. */
  declare timeLabel: string;
  /** The name of the arrows up, after that of the number. Default: `Later`. */
  declare laterLabel: string;
  /** The name of the arrows down. Default: `Earlier`. */
  declare earlierLabel: string;

  protected override readonly component = "time-picker";
  protected override readonly componentStyles = { base, forcedColors };
  protected override readonly nativeType = "time";
  protected override readonly icon = "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 7v5l3 2";

  readonly #pane = new TimePane({
    host: this,
    choices: () => this.#choices,
    choose: (time, isComplete) => this.choose(time || this.value, isComplete),
    close: () => this.closePicker(true),
    closesWithList: true,
  });

  constructor() {
    super();
    this.openLabel = "Choose a time";
    this.formatError = "Write a time like this";
    this.timeView = "auto";
    this.minuteStep = 5;
    this.listStep = 30;
    this.hourLabel = "Hour";
    this.minuteLabel = "Minute";
    this.halfLabel = "Half of the day";
    this.timeLabel = "Time";
    this.laterLabel = "Later";
    this.earlierLabel = "Earlier";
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
  get #choices(): TimeChoices {
    return {
      view: this.timeView,
      value: isTime(this.value) ? this.value : "",
      // Without a value it starts at the first time that is allowed.
      start: isTime(this.min) ? this.min : "00:00",
      limits: [this.min, this.max].filter((limit) => isTime(limit)),
      isAllowed: (time) => this.#isAllowed(time),
      locale: this.language,
      minuteStep: this.minuteStep,
      listStep: this.listStep,
      names: {
        hour: this.hourLabel,
        minute: this.minuteLabel,
        second: "",
        half: this.halfLabel,
        time: this.timeLabel,
        later: this.laterLabel,
        earlier: this.earlierLabel,
      },
    };
  }
  protected override picker(): unknown {
    return this.#pane.render();
  }
  protected override updated(changed: ReadonlyMap<PropertyKey, unknown>): void {
    super.updated(changed);
    this.#pane.updated(this.open);
  }
  protected override focusPicker(): void {
    this.#pane.focus();
  }
}
