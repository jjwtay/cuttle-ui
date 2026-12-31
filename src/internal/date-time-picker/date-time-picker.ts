/** The date and time picker: a day with a time to type, or to choose from a calendar and beside it. */
import { clampDay, today } from "../calendar/dates.js";
import { space } from "../css.js";
import { html, live, nothing } from "../lit.js";
import type { PropertyOptions } from "../lit.js";
import { CalendarField, calendarFieldBase } from "../picker/calendar-field.js";
import { pickerForcedColors } from "../picker/popup-field.js";
import { TIME_PROPERTIES, TimePane } from "../time-picker/time-pane.js";
import type { TimeChoices } from "../time-picker/time-pane.js";
import { timeBase, timeForcedColors } from "../time-picker/time-styles.js";
import type { TimeView } from "../time-picker/time-view.js";
import { halvesOf, timeOf } from "../time-picker/times.js";
import type { CuttleToggleGroup } from "../toggle-group/toggle-group.js";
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

/**
 * How wide the window has to be, in pixels, for the time to be beside the days: with hours and
 * minutes, with seconds or halves of the day too, and with both.
 */
const WIDTHS: Readonly<Record<TimeView, readonly [number, number, number]>> = {
  arrows: [560, 660, 760],
  clock: [640, 640, 720],
  columns: [500, 580, 660],
  list: [540, 540, 540],
  tiles: [680, 680, 680],
  wheels: [570, 590, 660],
};

const base = `
  ${calendarFieldBase}
  ${timeBase}
  [part="popup"] { max-width: calc(100vw - 16px); }
  .panel { display: grid; justify-content: center; }
  cuttle-calendar { justify-self: center; }
  .times { display: grid; align-content: center; justify-content: center; }
  [data-beside] { grid-template-columns: auto auto; }
  [data-beside] .times { border-inline-start: 1px solid var(--cuttle-color-border); }
  /* One at a time, in the same place, so that the popup keeps its size. */
  [data-shows] > :is(cuttle-calendar, .times) { grid-area: 2 / 1; }
  [data-shows="day"] > .times, [data-shows="time"] > cuttle-calendar { visibility: hidden; }
  [part="tabs"] { justify-self: center; margin-block-start: ${space(12)}; }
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

const tab = (name: "day" | "time", text: string): unknown =>
  html`<cuttle-toggle part="tab" exportparts="base: tab-base" value=${name}
    ><slot name=${name}>${text}</slot></cuttle-toggle
  >`;

/**
 * A date and time picker. Its value is always such as `2026-12-30T14:30`, or `2026-12-30T14:30:15`
 * with `seconds`. It has no time zone, and shows the day and the time as people write them in their
 * language. Its popup stays open until the reader is done, and each choice counts at once. The time
 * is beside the days, or without the room for it they have a tab each.
 *
 * Slots: those of the date picker and of the time picker, `second`, `now` and `done` for the texts of
 * its buttons, and `day` and `time` for those of its tabs. Events: `input` and `change`, when there is
 * a day with a time, and `cuttle-open` and `cuttle-close` for its popup.
 * Parts: those of the date picker and of the time picker, `actions`, `now` and `done`, with
 * `now-base` and `done-base` in them, and `tabs` and `tab`, with `tabs-items` and `tab-base`.
 */
export class CuttleDateTimePicker extends CalendarField {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    ...TIME_PROPERTIES,
    seconds: { type: Boolean },
    secondStep: { type: Number, attribute: "second-step" },
    secondLabel: { attribute: "second-label" },
    dayLabel: { attribute: "day-label" },
    nowLabel: { attribute: "now-label" },
    doneLabel: { attribute: "done-label" },
    tab: { state: true },
  };

  /** Whether it shows seconds, and its value has them. */
  declare seconds: boolean;
  /** What a time is chosen from. Default: `auto`, which is tiles, and wheels on a phone. */
  declare timeView: TimeView | "auto";
  /** The minutes between two choices. Any minute can be typed. Default: 5. */
  declare minuteStep: number;
  /** The seconds between two choices. Any second can be typed. Default: 5. */
  declare secondStep: number;
  /** The minutes between two times in the design `list`. Default: 30. */
  declare listStep: number;
  /** The name of the hours. Default: `Hour`. */
  declare hourLabel: string;
  /** The name of the minutes. Default: `Minute`. */
  declare minuteLabel: string;
  /** The name of the seconds. Default: `Second`. */
  declare secondLabel: string;
  /** The name of the choice between AM and PM. Default: `Half of the day`. */
  declare halfLabel: string;
  /** The name of the arrows up, after that of the number. Default: `Later`. */
  declare laterLabel: string;
  /** The name of the arrows down. Default: `Earlier`. */
  declare earlierLabel: string;
  /** The tab with the calendar, where there is no room for all. Default: `Day`. */
  declare dayLabel: string;
  /** The other tab, and the name of the list with whole times. Default: `Time`. */
  declare timeLabel: string;
  /** The text of the button that chooses this moment. Default: `Now`. */
  declare nowLabel: string;
  /** The text of the button that closes the popup. Default: `Done`. */
  declare doneLabel: string;
  /** The tab that shows. */
  declare protected tab: "day" | "time";

  protected override readonly component = "date-time-picker";
  protected override readonly componentStyles = {
    base,
    forcedColors: pickerForcedColors + timeForcedColors,
  };
  protected override readonly nativeType = "datetime-local";
  readonly #pane = new TimePane({
    host: this,
    choices: () => this.#choices,
    choose: (time, isComplete) => {
      if (time === "") this.choose(this.value, isComplete);
      else this.#take(momentOf(this.#day, time), isComplete);
    },
    close: () => this.closePicker(true),
    closesWithList: false,
  });

  constructor() {
    super();
    this.openLabel = "Choose a date and time";
    this.formatError = "Write a date and time like this";
    this.seconds = false;
    this.timeView = "auto";
    this.minuteStep = 5;
    this.secondStep = 5;
    this.listStep = 30;
    this.hourLabel = "Hour";
    this.minuteLabel = "Minute";
    this.secondLabel = "Second";
    this.halfLabel = "Half of the day";
    this.laterLabel = "Later";
    this.earlierLabel = "Earlier";
    this.dayLabel = "Day";
    this.timeLabel = "Time";
    this.nowLabel = "Now";
    this.doneLabel = "Done";
    this.tab = "day";
  }

  override connectedCallback(): void {
    super.connectedCallback();
    addEventListener("resize", this.#resized);
  }
  override disconnectedCallback(): void {
    super.disconnectedCallback();
    removeEventListener("resize", this.#resized);
  }
  readonly #resized = (): void => {
    if (this.open) this.requestUpdate();
  };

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
  /** The day that the time is for: without a chosen one it is today, or the nearest. */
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
  protected override willUpdate(changed: ReadonlyMap<PropertyKey, unknown>): void {
    super.willUpdate(changed);
    if (changed.has("open")) this.tab = "day";
  }
  protected override updated(changed: ReadonlyMap<PropertyKey, unknown>): void {
    super.updated(changed);
    this.#pane.updated(this.open);
    if (changed.has("seconds") && this.#chosen) this.text = this.write(this.value);
  }

  get #choices(): TimeChoices {
    const { seconds } = this;
    const day = this.#day;
    const midnight = momentOf(day, timeOf(0, 0, seconds ? 0 : undefined));
    return {
      view: this.timeView,
      value: timeOfMoment(this.#chosen),
      start: timeOfMoment(this.#nearest(midnight)),
      limits: this.#limits.filter((limit) => dayOfMoment(limit) === day).map(timeOfMoment),
      isAllowed: (time) => this.#isAllowed(momentOf(day, time)),
      locale: this.language,
      minuteStep: this.minuteStep,
      secondStep: seconds ? this.secondStep : undefined,
      listStep: this.listStep,
      names: {
        hour: this.hourLabel,
        minute: this.minuteLabel,
        second: this.secondLabel,
        half: this.halfLabel,
        time: this.slotText.read("time", this.timeLabel),
        later: this.laterLabel,
        earlier: this.earlierLabel,
      },
    };
  }
  /** Not in the styles: WebKit can use the width that the window had before. */
  get #isBeside(): boolean {
    const more = Number(this.seconds) + Number(halvesOf(this.language) !== undefined);
    return matchMedia(`(min-width: ${WIDTHS[this.#pane.view][more]}px)`).matches;
  }
  get #tabs(): unknown {
    const chosen = (event: Event): void => {
      event.stopPropagation();
      this.tab = (event.currentTarget as CuttleToggleGroup).value === "time" ? "time" : "day";
    };
    return html`<cuttle-toggle-group
      part="tabs"
      exportparts="items: tabs-items"
      size="small"
      required
      aria-label=${this.openLabel}
      .value=${live(this.tab)}
      @input=${(event: Event) => event.stopPropagation()}
      @change=${chosen}
      >${tab("day", this.dayLabel)}${tab("time", this.timeLabel)}</cuttle-toggle-group
    >`;
  }
  protected override picker(): unknown {
    const [min, max] = this.#limits;
    const isBeside = this.#isBeside;
    return html`<div
      class="panel"
      ?data-beside=${isBeside}
      data-shows=${isBeside ? nothing : this.tab}
    >
      ${isBeside ? nothing : this.#tabs}
      ${this.days({
        value: dayOfMoment(this.#chosen),
        min: dayOfMoment(min),
        max: dayOfMoment(max),
        choose: this.#dayChosen,
      })}
      <div class="times">${this.#pane.render()}</div>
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

  #take(moment: string, isComplete = true): void {
    this.choose(this.#nearest(moment), isComplete);
  }
  readonly #dayChosen = (day: string): void => {
    const time = timeOfMoment(this.#chosen) || timeOf(0, 0, this.seconds ? 0 : undefined);
    this.#take(momentOf(day, time));
  };
  readonly #nowPressed = (): void => {
    this.#take(momentNow(this.seconds));
    this.calendar?.showValue();
  };
}
