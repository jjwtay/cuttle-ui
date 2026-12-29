/** The calendar in the date range picker: two months, and two days to choose. */
import { CalendarBase, calendarBase, calendarForcedColors } from "../calendar/calendar-base.js";
import type { DayLook } from "../calendar/calendar-base.js";
import type { PropertyOptions } from "../lit.js";
import { html } from "../lit.js";
import { isLengthAllowed } from "./period.js";

const base = `
  ${calendarBase}
  /* Only for screen readers. */
  .status {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
`;

/** For inside the date range picker, which documents its parts. Event: `change`, with both days. */
export class CuttleRangeCalendar extends CalendarBase {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    value: {},
    end: {},
    minDays: { type: Number },
    maxDays: { type: Number },
    startLabel: {},
    endLabel: {},
    chooseEndLabel: {},
    months: { type: Number },
    picked: { state: true },
    over: { state: true },
  };

  /** The first day, such as `2026-12-24`. */
  declare value: string;
  /** The last day. */
  declare end: string;
  declare minDays: number | undefined;
  declare maxDays: number | undefined;
  declare startLabel: string;
  declare endLabel: string;
  /** What a screen reader hears after the first day. */
  declare chooseEndLabel: string;
  /** How many months are beside each other. */
  declare months: number;
  /** The first day that was chosen, until there is a second one. */
  declare protected picked: string;
  /** The day that the mouse is on. */
  declare protected over: string;

  protected override readonly component = "calendar";
  protected override readonly componentStyles = { base, forcedColors: calendarForcedColors };

  constructor() {
    super();
    this.value = "";
    this.end = "";
    this.startLabel = "";
    this.endLabel = "";
    this.chooseEndLabel = "";
    this.months = 1;
    this.picked = "";
    this.over = "";
  }

  protected override willUpdate(changed: ReadonlyMap<PropertyKey, unknown>): void {
    super.willUpdate(changed);
    // The keyboard goes on from where it is, and not from the mouse.
    if (changed.has("shown")) this.over = "";
  }

  protected override get monthCount(): number {
    return this.months;
  }
  protected override get firstShown(): string {
    return this.value || this.end;
  }
  #isAllowed(first: string, last: string): boolean {
    return isLengthAllowed(first, last, { min: this.minDays, max: this.maxDays });
  }
  /** What to show: the period, or the one that the reader is choosing. */
  get #shownPeriod(): readonly [first: string, last: string] {
    const { picked, value, end } = this;
    if (!picked) return value && end && value <= end ? [value, end] : [value || end, value || end];
    const [first = picked, last = picked] = [picked, this.over || this.current].toSorted();
    return this.#isAllowed(first, last) ? [first, last] : [picked, picked];
  }

  protected override lookOf(day: string): DayLook {
    const { picked } = this;
    const [first, last] = this.#shownPeriod;
    const [isFirst, isLast] = [day === first, day === last];
    const isBetween = first < day && day < last;
    // The second day is only chosen when it is pressed.
    const isEdge = picked ? day === picked : isFirst || isLast;
    const starts = isEdge && (picked ? true : isFirst);
    const ends = isEdge && !picked && isLast;
    const labels = [starts && this.startLabel, ends && this.endLabel].filter(Boolean);
    return {
      isSelected: isEdge,
      isEdge,
      isBetween,
      band:
        first === last
          ? undefined
          : isFirst
            ? "start"
            : isLast
              ? "end"
              : isBetween
                ? "between"
                : undefined,
      parts: [starts ? "day-start" : "", ends ? "day-end" : "", isBetween ? "day-between" : ""],
      prefix: labels.join(" – "),
    };
  }
  protected override press(day: string): void {
    const { picked } = this;
    const [first = day, last = day] = [picked || day, day].toSorted();
    // A period that is too long or too short begins again at this day.
    if (!picked || !this.#isAllowed(first, last)) {
      this.picked = day;
      return;
    }
    this.picked = "";
    this.value = first;
    this.end = last;
    this.dispatchEvent(new Event("change", { bubbles: true }));
  }
  protected override pointAt(day: string): void {
    if (this.picked) this.over = day;
  }
  protected override extra(): unknown {
    return html`<div class="status" role="status">${this.picked ? this.chooseEndLabel : ""}</div>`;
  }
}
