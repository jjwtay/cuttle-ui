/** The date and time picker: a day with a time to type, or to choose from a calendar and lists. */
import { clampDay, today } from "../calendar/dates.js";
import { space } from "../css.js";
import { html, nothing } from "../lit.js";
import type { PropertyOptions } from "../lit.js";
import { CalendarField, calendarFieldBase } from "../picker/calendar-field.js";
import { pickerForcedColors } from "../picker/popup-field.js";
import { timeColumns } from "../time-picker/time-columns.js";
import type { TimeColumn } from "../time-picker/time-columns.js";
import { TimeLists, timeListsBase, timeListsForcedColors } from "../time-picker/time-lists.js";
import { timeOf } from "../time-picker/times.js";
import {
  dayOfMoment,
  inPrecision,
  momentNow,
  momentOf,
  momentPattern,
  readMoment,
  timeOfMoment,
  writeMoment,
} from "./moments.js";

/** How wide the window has to be, in pixels, for this many lists to be beside the days. */
const WIDTHS = { 2: 500, 3: 580, 4: 660 } as const;

const base = `
  ${calendarFieldBase}
  ${timeListsBase}
  [part="popup"] { max-width: calc(100vw - 16px); }
  .panel { display: grid; justify-content: center; }
  cuttle-calendar { justify-self: center; }
  .times {
    display: flex;
    justify-content: center;
    height: 156px;
    border-block-start: 1px solid var(--cuttle-color-border);
  }
  .panel[data-beside] { grid-template-columns: auto auto; }
  /* As high as the days, however many weeks they have. */
  [data-beside] .times {
    height: 0;
    min-height: 100%;
    border-block-start: 0;
    border-inline-start: 1px solid var(--cuttle-color-border);
  }
  [part="column"] { max-height: none; }
  /* It can always be closed, also when a phone has no room for all of it. */
  [part="actions"] {
    position: sticky;
    z-index: 1;
    bottom: 0;
    grid-column: 1 / -1;
    display: flex;
    gap: ${space(8)};
    padding: ${space(8)};
    border-block-start: 1px solid var(--cuttle-color-border);
    background: var(--cuttle-color-surface-raised);
  }
  [part="done"] { margin-inline-start: auto; }
`;

/**
 * A date and time picker. Its value is always such as `2026-12-30T14:30`, or `2026-12-30T14:30:15`
 * with `seconds`. It has no time zone, and shows the day and the time as people write them in their
 * language. Its popup stays open until the reader is done, and each choice counts at once.
 *
 * Slots: those of the date picker, and `now` and `done` for the texts of its buttons. Events: `input`
 * and `change`, when there is a day with a time, and `cuttle-open` and `cuttle-close` for its popup.
 * Parts: those of the date picker and of the time picker, and `actions`, `now` and `done`, with
 * `now-base` and `done-base` in them.
 */
export class CuttleDateTimePicker extends CalendarField {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    seconds: { type: Boolean },
    minuteStep: { type: Number, attribute: "minute-step" },
    secondStep: { type: Number, attribute: "second-step" },
    hourLabel: { attribute: "hour-label" },
    minuteLabel: { attribute: "minute-label" },
    secondLabel: { attribute: "second-label" },
    halfLabel: { attribute: "half-label" },
    nowLabel: { attribute: "now-label" },
    doneLabel: { attribute: "done-label" },
  };

  /** Whether it shows seconds, and its value has them. */
  declare seconds: boolean;
  /** The minutes between the choices in the list. Any minute can be typed. Default: 5. */
  declare minuteStep: number;
  /** The seconds between the choices in the list. Any second can be typed. Default: 5. */
  declare secondStep: number;
  /** The name of the list of hours. Default: `Hour`. */
  declare hourLabel: string;
  /** The name of the list of minutes. Default: `Minute`. */
  declare minuteLabel: string;
  /** The name of the list of seconds. Default: `Second`. */
  declare secondLabel: string;
  /** The name of the list with AM and PM. Default: `Half of the day`. */
  declare halfLabel: string;
  /** The text of the button that chooses this moment. Default: `Now`. */
  declare nowLabel: string;
  /** The text of the button that closes the popup. Default: `Done`. */
  declare doneLabel: string;

  protected override readonly component = "date-time-picker";
  protected override readonly componentStyles = {
    base,
    forcedColors: pickerForcedColors + timeListsForcedColors,
  };
  protected override readonly nativeType = "datetime-local";
  readonly #lists = new TimeLists({
    host: this,
    choose: (time) => this.#take(momentOf(this.#day, time)),
    close: () => this.closePicker(true),
  });

  /** Not in the styles: WebKit can use the width that the window had before. */
  readonly #isWide = Object.entries(WIDTHS).map(
    ([lists, width]) => [Number(lists), matchMedia(`(min-width: ${width}px)`)] as const,
  );

  constructor() {
    super();
    this.openLabel = "Choose a date and time";
    this.formatError = "Write a date and time like this";
    this.seconds = false;
    this.minuteStep = 5;
    this.secondStep = 5;
    this.hourLabel = "Hour";
    this.minuteLabel = "Minute";
    this.secondLabel = "Second";
    this.halfLabel = "Half of the day";
    this.nowLabel = "Now";
    this.doneLabel = "Done";
  }

  override connectedCallback(): void {
    super.connectedCallback();
    for (const [, query] of this.#isWide) query.addEventListener("change", this.#resized);
  }
  override disconnectedCallback(): void {
    super.disconnectedCallback();
    for (const [, query] of this.#isWide) query.removeEventListener("change", this.#resized);
  }
  readonly #resized = (): void => this.requestUpdate();

  /** What is chosen, with seconds or without them, or an empty text. */
  get #chosen(): string {
    return inPrecision(this.value, this.seconds);
  }
  /** The first and the last one that are allowed, in the same form. */
  get #limits(): readonly [min: string, max: string] {
    return [inPrecision(this.min, this.seconds, true), inPrecision(this.max, this.seconds)];
  }
  /** The nearest one that is allowed. */
  #nearest(moment: string): string {
    return clampDay(moment, ...this.#limits);
  }
  #isAllowed(moment: string): boolean {
    return this.#nearest(moment) === moment;
  }
  /** The day that the lists are for: without a chosen one it is today, or the nearest. */
  get #day(): string {
    const midnight = timeOf(0, 0, this.seconds ? 0 : undefined);
    return dayOfMoment(this.#chosen || this.#nearest(momentOf(today(), midnight)));
  }

  protected override read(text: string): string | undefined {
    // Nobody changed it, and it can have seconds that are not shown.
    if (this.#chosen && text === this.write(this.value)) return this.value;
    return readMoment(text, this.language, this.seconds);
  }
  protected override write(value: string): string {
    const moment = inPrecision(value, this.seconds);
    return moment ? writeMoment(moment, this.language) : value;
  }
  protected override get pattern(): string {
    return momentPattern(this.language, this.seconds);
  }
  protected override updated(changed: ReadonlyMap<PropertyKey, unknown>): void {
    super.updated(changed);
    if (changed.has("seconds") && this.#chosen) this.text = this.write(this.value);
  }

  get #columns(): readonly TimeColumn[] {
    const { seconds } = this;
    const day = this.#day;
    const midnight = momentOf(day, timeOf(0, 0, seconds ? 0 : undefined));
    return timeColumns({
      value: timeOfMoment(this.#chosen),
      start: timeOfMoment(this.#nearest(midnight)),
      limits: this.#limits.filter((limit) => dayOfMoment(limit) === day).map(timeOfMoment),
      isAllowed: (time) => this.#isAllowed(momentOf(day, time)),
      locale: this.language,
      minuteStep: this.minuteStep,
      secondStep: seconds ? this.secondStep : undefined,
      names: {
        hour: this.hourLabel,
        minute: this.minuteLabel,
        second: this.secondLabel,
        half: this.halfLabel,
      },
    });
  }
  protected override picker(): unknown {
    const [min, max] = this.#limits;
    const columns = this.#columns;
    const isBeside = this.#isWide.some(
      ([lists, { matches }]) => lists === columns.length && matches,
    );
    return html`<div class="panel" ?data-beside=${isBeside}>
      ${this.days({
        value: dayOfMoment(this.#chosen),
        min: dayOfMoment(min),
        max: dayOfMoment(max),
        choose: this.#dayChosen,
      })}
      <div class="times">${this.#lists.render(columns)}</div>
      <div part="actions">
        ${
          this.#isAllowed(momentNow(this.seconds))
            ? html`<cuttle-button
                part="now"
                exportparts="base: now-base"
                size="small"
                variant="text"
                @click=${this.#nowPressed}
                ><slot name="now">${this.nowLabel}</slot></cuttle-button
              >`
            : nothing
        }
        <cuttle-button
          part="done"
          exportparts="base: done-base"
          size="small"
          @click=${() => this.closePicker(true)}
          ><slot name="done">${this.doneLabel}</slot></cuttle-button
        >
      </div>
    </div>`;
  }
  protected override focusPicker(): void {
    this.#lists.scroll();
    super.focusPicker();
  }

  #take(moment: string): void {
    this.choose(this.#nearest(moment));
  }
  /** The time can change with the day, and is shown then. */
  #takeAndShow(moment: string): void {
    this.#take(moment);
    void this.updateComplete.then(() => this.#lists.scroll());
  }
  readonly #dayChosen = (day: string): void => {
    const time = timeOfMoment(this.#chosen) || timeOf(0, 0, this.seconds ? 0 : undefined);
    this.#takeAndShow(momentOf(day, time));
  };
  readonly #nowPressed = (): void => {
    this.#takeAndShow(momentNow(this.seconds));
    this.calendar?.showValue();
  };
}
