/** What a time is chosen from: draws the design that the page wants, and moves through it. */
import { html } from "../lit.js";
import type { PropertyOptions } from "../lit.js";
import { isCalm, isPhone, isTouched } from "../media.js";
import { SlotText } from "../slot-text.js";
import { arrowsOf } from "./arrows.js";
import { CELL, headingOf, LIST, listOf, REACHABLE } from "./cells.js";
import { clockOf, digitsOf, pointedAt } from "./clock.js";
import { halvesOfDay } from "./halves.js";
import { nextTime, timeWith } from "./next-time.js";
import type { NumberUnit } from "./next-time.js";
import { timeColumns } from "./time-columns.js";
import type { TimeColumn, TimeColumnOptions, TimeNames } from "./time-columns.js";
import { cellAfter } from "./time-keys.js";
import { timeList } from "./time-list.js";
import { shownView } from "./time-view.js";
import type { TimeView } from "./time-view.js";
import { numbersOf } from "./times.js";
import { Wheels } from "./wheels.js";

/** The attributes that every field with a time has for it. */
export const TIME_PROPERTIES: Readonly<Record<string, PropertyOptions>> = {
  timeView: { attribute: "time-view" },
  minuteStep: { type: Number, attribute: "minute-step" },
  listStep: { type: Number, attribute: "list-step" },
  hourLabel: { attribute: "hour-label" },
  minuteLabel: { attribute: "minute-label" },
  halfLabel: { attribute: "half-label" },
  timeLabel: { attribute: "time-label" },
  laterLabel: { attribute: "later-label" },
  earlierLabel: { attribute: "earlier-label" },
};

/** What there is to choose, and how. */
export interface TimeChoices extends Omit<TimeColumnOptions, "names"> {
  /** What the page wants, such as `clock` or `auto`. */
  readonly view: string;
  /** The minutes between two whole times. */
  readonly listStep: number;
  readonly names: TimeNames & {
    /** Of the list with whole times. */
    readonly time: string;
    readonly later: string;
    readonly earlier: string;
  };
}
/** What the component does with it. */
export interface TimePaneOptions {
  readonly host: HTMLElement & {
    readonly requestUpdate: () => void;
    readonly updateComplete: Promise<boolean>;
  };
  readonly choices: () => TimeChoices;
  /**
   * `isComplete` is false while the reader still turns the hand of the clock. The time is empty when
   * they let it go where nothing can be chosen, so what they chose on the way stays.
   */
  readonly choose: (time: string, isComplete: boolean) => void;
  /** The reader is ready: Enter also closes it. */
  readonly close: () => void;
  /** Whether a press on a whole time is all that there is to do. */
  readonly closesWithList: boolean;
}

/** The hand of the clock stays for a moment where it was put, before the minutes come. */
const PAUSE_MS = 180;

const cellsIn = (list: Element): readonly HTMLElement[] => [
  ...list.querySelectorAll<HTMLElement>(CELL),
];
const isUsable = (cell: Element): boolean => cell.ariaDisabled !== "true";

/** See `TimePaneOptions`. */
export class TimePane {
  readonly #options: TimePaneOptions;
  readonly #texts: SlotText;
  readonly #wheels = new Wheels((cell) => this.#take(cell, { focus: "inside" }));
  /** What each list has in view. */
  readonly #shown = new WeakMap<Element, Element>();
  /** What the dial of the clock is for. */
  #unit: NumberUnit = "hour";

  constructor(options: TimePaneOptions) {
    this.#options = options;
    this.#texts = new SlotText(options.host, ["hour", "minute", "second"]);
  }

  /** The design that shows. */
  get view(): TimeView {
    return shownView(this.#options.choices().view, isPhone());
  }
  #find<T extends HTMLElement>(selector: string): T | null {
    return this.#options.host.shadowRoot?.querySelector<T>(selector) ?? null;
  }
  /** The lists, with the names that the page gives them. */
  #columns({ names, ...choices }: TimeChoices): readonly TimeColumn[] {
    const { hour, minute, second } = names;
    const texts = this.#texts;
    return timeColumns({
      ...choices,
      names: {
        ...names,
        hour: texts.read("hour", hour),
        minute: texts.read("minute", minute),
        second: texts.read("second", second),
      },
    });
  }

  /** The design. */
  render(): unknown {
    const choices = this.#options.choices();
    const view = this.view;
    return html`<div part="time" data-view=${view} ?data-empty=${choices.value === ""}>
      ${this.#draw(view, choices)}
    </div>`;
  }
  #draw(view: TimeView, choices: TimeChoices): unknown {
    const events = { pressed: this.#pressed, keyPressed: this.#keyPressed };
    if (view === "list")
      return listOf(
        timeList({ ...choices, step: choices.listStep, name: choices.names.time }),
        events,
      );
    const columns = this.#columns(choices);
    const choose = this.#choose;
    const { value, names } = choices;
    if (view === "clock")
      return clockOf({
        columns,
        value,
        unit: this.#unit,
        events,
        choose,
        turnTo: (unit) => this.#turnTo(unit),
        pointed: this.#pointed,
      });
    if (view === "arrows")
      return arrowsOf({
        columns,
        value,
        names,
        choose,
        step: (unit, by) => this.#step(unit, by),
        write: (unit, text) => this.#write(unit, text),
        close: this.#options.close,
      });
    if (view === "wheels")
      return html`<div part="band"></div>
        ${columns.map((column) => listOf(column, events, this.#wheels))}`;
    if (view === "columns")
      return columns.map(
        (column) =>
          html`<div class="list">${headingOf(column, this.#texts)} ${listOf(column, events)}</div>`,
      );
    return columns
      .filter(({ unit }) => unit !== "half")
      .map(
        (column) =>
          html`<div>
            <div class="head">
              ${headingOf(column, this.#texts)}
              ${column.unit === "hour" ? halvesOfDay(columns, choose) : ""}
            </div>
            ${listOf(column, events)}
          </div>`,
      );
  }

  /** After each time that the component has rendered. Keeps what is chosen in view. */
  updated(isOpen: boolean): void {
    if (!isOpen) {
      this.#unit = "hour";
      return;
    }
    const lists = this.#options.host.shadowRoot?.querySelectorAll<HTMLElement>('[part="column"]');
    for (const list of lists ?? []) {
      const cell = list.querySelector<HTMLElement>(REACHABLE);
      // It can have other choices than before.
      if (this.view === "wheels") this.#wheels.bend(list);
      const before = this.#shown.get(list);
      if (!cell || before === cell) continue;
      this.#shown.set(list, cell);
      this.#show(list, cell, before === undefined);
    }
  }
  /** Goes to the first thing in it. */
  focus(): void {
    // A field to type in would open the keyboard of a phone over it.
    const first = isTouched() ? '[part~="step"]' : 'input[part="number"]';
    this.#find(this.view === "arrows" ? first : REACHABLE)?.focus({ preventScroll: true });
  }

  /** Puts one in the middle. */
  #show(list: HTMLElement, cell: HTMLElement, atOnce = false): void {
    const view = this.view;
    const { offsetTop: top, offsetHeight: height } = cell;
    const { scrollTop, clientHeight } = list;
    const isInView = top >= scrollTop && top + height <= scrollTop + clientHeight;
    // Tiles stay where they are, under the pointer.
    if (view === "tiles" && isInView) return;
    list.scrollTo({
      top: top - (clientHeight - height) / 2,
      behavior: atOnce || isCalm() ? "instant" : "smooth",
    });
    if (view === "wheels") this.#wheels.goes(list, cell);
  }

  readonly #choose = (time: string, isComplete = true): void => {
    if (time !== "") this.#options.choose(time, isComplete);
    // What is refused goes back to what it was.
    this.#options.host.requestUpdate();
  };
  /** Chooses one. A wheel only moves the focus when that is in it already. */
  #take(cell: HTMLElement, { focus = "always" }: { focus?: "always" | "inside" } = {}): void {
    if (isUsable(cell)) this.#choose(cell.dataset["time"] ?? "");
    const isInside = cell
      .closest(LIST)
      ?.contains(this.#options.host.shadowRoot?.activeElement ?? null);
    if (focus === "always" || isInside) cell.focus({ preventScroll: true });
  }
  readonly #pressed = (event: Event): void => {
    const cell = event.currentTarget as HTMLElement;
    this.#take(cell);
    if (!isUsable(cell)) return;
    if (this.view === "clock") this.#goOn();
    else if (this.view === "list" && this.#options.closesWithList) this.#options.close();
  };

  /** What comes after the hour, or after the minute. */
  get #following(): NumberUnit | undefined {
    if (this.#unit === "hour") return "minute";
    const hasSeconds = this.#options.choices().secondStep !== undefined;
    return this.#unit === "minute" && hasSeconds ? "second" : undefined;
  }
  #turnTo(unit: NumberUnit): void {
    this.#unit = unit;
    this.#options.host.requestUpdate();
  }
  /** The dial is for the next number, and keeps the focus. */
  #goOn(pause = PAUSE_MS): void {
    const from = this.#unit;
    setTimeout(() => {
      const following = this.#following;
      // The reader can have closed it, or gone on already.
      if (!following || this.#unit !== from || !this.#find('[part="dial"]')) return;
      this.#turnTo(following);
      void this.#options.host.updateComplete.then(() => this.focus());
    }, pause);
  }
  readonly #pointed = (event: PointerEvent): void => {
    const dial = event.currentTarget as HTMLElement;
    if (event.type === "pointerdown") {
      if (event.button !== 0) return;
      dial.setPointerCapture(event.pointerId);
    } else if (!dial.hasPointerCapture(event.pointerId)) return;
    const isComplete = event.type === "pointerup" || event.type === "pointercancel";
    const columns = this.#columns(this.#options.choices());
    const column = columns.find(({ unit }) => unit === this.#unit);
    const time = column?.cells[pointedAt(dial, column, event)]?.time ?? "";
    if (time !== "" || isComplete) this.#options.choose(time, isComplete);
    if (event.type === "pointerup" && time !== "") this.#goOn();
  };

  /** Goes up or down. What is typed next replaces the number. */
  #step(unit: NumberUnit, by: 1 | -1): void {
    this.#choose(nextTime(this.#options.choices(), unit, by));
    void this.#options.host.updateComplete.then(() =>
      this.#find<HTMLInputElement>('input[part="number"]:focus')?.select(),
    );
  }
  /** Takes a number that is typed. */
  #write(unit: NumberUnit, text: string): void {
    const choices = this.#options.choices();
    const columns = this.#columns(choices);
    const index = columns.findIndex((column) => column.unit === unit);
    const typed = text.trim();
    if (typed === digitsOf(columns, choices.value)[index]) return;
    const number = /^\d{1,2}$/.test(typed) ? Number(typed) : Number.NaN;
    const isHalved = columns.some((column) => column.unit === "half");
    const [hour] = numbersOf(choices.value || choices.start);
    // 2 is in the half of the day that shows, and 14 is always 14.
    const inHalf = (number % 12) + (hour >= 12 ? 12 : 0);
    const isInHalf = unit === "hour" && isHalved && number >= 1 && number <= 12;
    this.#choose(timeWith(choices, unit, isInHalf ? inHalf : number));
  }

  readonly #keyPressed = (event: KeyboardEvent): void => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const { host, close } = this.#options;
    const { key } = event;
    const view = this.view;
    const list = event.currentTarget as HTMLElement;
    const cells = cellsIn(list);
    const cell =
      (event.target as HTMLElement).closest<HTMLElement>(CELL) ??
      list.querySelector<HTMLElement>(REACHABLE);
    if (!cell) return;
    const rtl = getComputedStyle(host).direction === "rtl";
    const next =
      cells[
        cellAfter(key, { view, current: cells.indexOf(cell), usable: cells.map(isUsable), rtl }) ??
          -1
      ];
    const isLast = view !== "clock" || !this.#following;
    if (next && (view === "wheels" || view === "clock")) this.#take(next);
    else if (next) {
      next.focus({ preventScroll: view !== "tiles" });
      if (view !== "tiles") this.#show(list, next);
    } else if (key === "ArrowLeft" || key === "ArrowRight")
      this.#beside(list, (key === "ArrowRight") === rtl ? -1 : 1);
    else if (key === " " || key === "Enter") {
      this.#take(cell);
      if (!isLast) this.#goOn(0);
      else if (key === "Enter") close();
    } else if (!key.startsWith("Arrow")) return;
    event.preventDefault();
  };
  /** Goes to the list beside this one. */
  #beside(list: HTMLElement, by: 1 | -1): void {
    if (this.view === "tiles") return;
    const lists = [...(this.#options.host.shadowRoot?.querySelectorAll<HTMLElement>(LIST) ?? [])];
    lists[lists.indexOf(list) + by]
      ?.querySelector<HTMLElement>(REACHABLE)
      ?.focus({ preventScroll: true });
  }
}
