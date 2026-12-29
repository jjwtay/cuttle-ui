/** The time picker: a time to type, or to choose from lists of hours and minutes. */
import { space } from "../css.js";
import { html } from "../lit.js";
import type { PropertyOptions } from "../lit.js";
import { PickerField } from "../picker/picker-field.js";
import { pickerBase, pickerForcedColors } from "../picker/popup-field.js";
import { indexAfter } from "../popup/list-keys.js";
import {
  halvesOf,
  hourAndMinute,
  isTime,
  readTime,
  timeOf,
  timePattern,
  writeTime,
} from "./times.js";

const base = `
  ${pickerBase}
  [part="popup"] { width: max-content; overflow: hidden; }
  [part="popup"]:popover-open { display: flex; }
  [part="column"] {
    display: flex;
    flex-direction: column;
    gap: 2px;
    box-sizing: border-box;
    max-height: 232px;
    padding: ${space(4)};
    overflow-y: auto;
    scrollbar-width: thin;
  }
  [part="column"] + [part="column"] { border-inline-start: 1px solid var(--cuttle-color-border); }
  [part~="cell"] {
    box-sizing: border-box;
    flex: none;
    min-width: 48px;
    padding: ${space(6)} ${space(8)};
    outline: none;
    border-radius: var(--cuttle-radius-control);
    color: var(--cuttle-color-on-surface);
    font-size: var(--cuttle-font-size-md);
    font-variant-numeric: tabular-nums;
    line-height: 1.4;
    text-align: center;
    cursor: pointer;
    user-select: none;
    -webkit-user-select: none;
  }
  [part~="cell"][aria-disabled="true"] { cursor: default; opacity: 0.38; }
  [part~="cell"]:focus-visible {
    outline: var(--cuttle-focus-width) solid var(--cuttle-focus);
    outline-offset: calc(-1 * var(--cuttle-focus-width));
  }
`;
const forcedColors = `
  ${pickerForcedColors}
  [part~="cell"][aria-selected="true"] { forced-color-adjust: none; background: Highlight; color: HighlightText; }
  [part~="cell"][aria-disabled="true"] { color: GrayText; opacity: 1; }
`;

interface Cell {
  readonly label: string;
  readonly time: string;
  readonly selected: boolean;
  readonly disabled: boolean;
}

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
  /** This time, or the limit in the same part of the day, or `undefined` when none of it is allowed. */
  #nearest(time: string, isInPart: (hour: number) => boolean): string | undefined {
    return [time, this.min, this.max].find(
      (one) => isTime(one) && isInPart(hourAndMinute(one)[0]) && this.#isAllowed(one),
    );
  }
  /** The lists. A choice in one keeps what is chosen in the others. */
  get #columns(): readonly { readonly name: string; readonly cells: readonly Cell[] }[] {
    const chosen = isTime(this.value);
    // Without a value the lists start at the first time that is allowed.
    const [hour, minute] = hourAndMinute(
      chosen ? this.value : isTime(this.min) ? this.min : "00:00",
    );
    const halves = halvesOf(this.language);
    const cell = (label: string | number, time: string | undefined, selected: boolean): Cell => ({
      label: String(label).padStart(2, "0"),
      time: time ?? "",
      selected: chosen && selected,
      disabled: time === undefined,
    });
    const hours = Array.from({ length: halves ? 12 : 24 }, (_, index) => {
      const at = halves && hour >= 12 ? index + 12 : index;
      const time = this.#nearest(timeOf(at, minute), (one) => one === at);
      return cell(halves ? index || 12 : index, time, at === hour);
    });
    const step = Math.max(1, Math.min(60, Math.floor(this.minuteStep) || 1));
    const minutes = Array.from({ length: Math.ceil(60 / step) }, (_, index) => {
      const time = timeOf(hour, index * step);
      return cell(index * step, this.#isAllowed(time) ? time : undefined, index * step === minute);
    });
    const parts = (halves ?? []).map((label, index) => {
      const isInPart = (one: number): boolean => (one >= 12 ? 1 : 0) === index;
      const time = this.#nearest(timeOf((hour % 12) + index * 12, minute), isInPart);
      return cell(label, time, isInPart(hour));
    });
    return [
      { name: this.hourLabel, cells: hours },
      { name: this.minuteLabel, cells: minutes },
      ...(halves ? [{ name: this.halfLabel, cells: parts }] : []),
    ];
  }

  protected override picker(): unknown {
    return this.#columns.map(({ name, cells }) => {
      const reachable = cells.find((cell) => cell.selected) ?? cells.find((cell) => !cell.disabled);
      return html`<div part="column" role="listbox" aria-label=${name} @keydown=${this.#cellKey}>
        ${cells.map(
          (cell) =>
            html`<div
              part="cell${cell.selected ? " cell-selected" : ""}${cell.disabled ? " cell-disabled" : ""}"
              role="option"
              tabindex=${cell === reachable ? 0 : -1}
              aria-selected=${String(cell.selected)}
              aria-disabled=${String(cell.disabled)}
              data-time=${cell.time}
              @click=${this.#cellClicked}
            >
              ${cell.label}
            </div>`,
        )}
      </div>`;
    });
  }
  protected override focusPicker(): void {
    const cells =
      this.shadowRoot?.querySelectorAll<HTMLElement>('[part~="cell"][tabindex="0"]') ?? [];
    for (const cell of cells) cell.scrollIntoView({ block: "center" });
    cells[0]?.focus();
  }

  #take(cell: HTMLElement): void {
    if (cell.getAttribute("aria-disabled") !== "true") this.choose(cell.dataset["time"] ?? "");
    cell.focus();
  }
  readonly #cellClicked = (event: Event): void => this.#take(event.currentTarget as HTMLElement);
  readonly #cellKey = (event: KeyboardEvent): void => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const column = event.currentTarget as HTMLElement;
    const cell = event.target as HTMLElement;
    const cells = [
      ...column.querySelectorAll<HTMLElement>('[part~="cell"]:not([aria-disabled="true"])'),
    ];
    const index = indexAfter(event.key, cells.indexOf(cell), cells.length);
    const rtl = getComputedStyle(this).direction === "rtl";
    const beside =
      event.key === (rtl ? "ArrowLeft" : "ArrowRight")
        ? column.nextElementSibling
        : event.key === (rtl ? "ArrowRight" : "ArrowLeft")
          ? column.previousElementSibling
          : null;
    if (index !== undefined) cells[index]?.focus();
    else if (beside) beside.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
    else if (event.key === " ") this.#take(cell);
    else if (event.key === "Enter") {
      this.#take(cell);
      this.closePicker(true);
    } else return;
    event.preventDefault();
  };
}
