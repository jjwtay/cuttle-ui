/** The player: a clock that goes through a period, for the charts, maps and tables of an app. */
import { barChanged } from "../bar.js";
import type { BarSize } from "../bar.js";
import type { CuttleDateTimePicker } from "../date-time-picker/date-time-picker.js";
import { CuttleElement } from "../element.js";
import { icon } from "../icon.js";
import { html, live, nothing } from "../lit.js";
import type { PropertyOptions } from "../lit.js";
import { languageOf } from "../picker/language.js";
import { flagSlot } from "../slots.js";
import { momentIn, timeOfMomentIn } from "../time/moments-in.js";
import { timeZoneOf } from "../time/time-zone.js";
import { barsPath } from "./bars.js";
import { Clock } from "./clock.js";
import { LABELS } from "./labels.js";
import type { PlayerLabels } from "./labels.js";
import { LineDrag } from "./line-drag.js";
import type { Handle } from "./line-drag.js";
import { latest } from "./latest.js";
import { fitPeriod, roundIn, stepFrom, within } from "./period.js";
import type { Period, PeriodLimits } from "./period.js";
import { base, forcedColors } from "./styles.js";
import { roundStep, ticksOf } from "./ticks.js";
import { partOf, timeline } from "./timeline.js";
import type { PlayerMark } from "./timeline.js";
import { needsSeconds, spanText, speedText, tickText, timeParts, timeText } from "./words.js";
import type { TimeWords } from "./words.js";

/** What `cuttle-time` says: the clock has moved. */
export interface PlayerTimeDetail {
  /** Where the clock is, as a timestamp. */
  readonly time: number;
  /** Where what shows begins. It ends at the clock. */
  readonly from: number;
}
/** What `cuttle-period` says: the reader has chosen another period. */
export interface PlayerPeriodDetail {
  readonly start: number;
  readonly end: number;
}

const ICONS = {
  play: "M7 4.5v15l12-7.5z",
  pause: "M8 5v14M16 5v14",
  "to-start": "M18 6l-8 6 8 6zM6 6v12",
  "to-end": "M6 6l8 6-8 6zM18 6v12",
  back: "M15 6l-6 6 6 6",
  forward: "M9 6l6 6-6 6",
  loop: "M5 11V9a3 3 0 0 1 3-3h11M16 3l3 3-3 3M19 13v2a3 3 0 0 1-3 3H5M8 21l-3-3 3-3",
  open: "M6 15l6-6 6 6",
  close: "M6 9l6 6 6-6",
} as const;

/** Without a step of the page, it takes about this many to go through all of the time. */
const STEPS = 300;
/** The room for one time under the timeline, in pixels. */
const TICK = 72;
const FIELD_PARTS =
  "label: field-label, control: field-control, input: field-input, toggle: field-toggle, popup: field-popup";

const given = (value: number | null | undefined): number | undefined =>
  typeof value === "number" && Number.isFinite(value) ? value : undefined;

/**
 * A player for data. Set `min` and `max`, and show what belongs to the time that `cuttle-time` says.
 * All times are timestamps.
 *
 * Events: `cuttle-time` when the clock has moved, by itself or by the reader. `cuttle-period` when the
 * reader has chosen another period, and let go. `cuttle-play` before it plays, which a page can stop
 * with `preventDefault()`, and `cuttle-pause` when it stops. `cuttle-open` and `cuttle-close`.
 *
 * Slots: `end`, in the bar. When it is open: `tools` for menus and controls of the app, and `content`
 * for a line of its own. Each icon has one too, such as `play-icon`.
 *
 * Parts: `base` and `bar`. In the bar: `buttons`, `button`, `play`, `to-start`, `to-end`, `back`,
 * `forward`, `loop`, `span`, `speed`, `toggle`, `loading`, `time`, `line`, `track`, `fill` and
 * `thumb`. When it is open: `form`, `period`, `fields`, `field`, `field-start`, `field-end`, `tools`,
 * `timeline`, `plot`, `bars`, `bars-chosen`, `chosen`, `shown`, `mark`, `tick`, `edge`, `edge-start`,
 * `edge-end` and `head`. In those are `button-base`, `play-base`, `menu`, `menu-item`, and
 * `field-label`, `field-control`, `field-input`, `field-toggle` and `field-popup`. Icons have the
 * name of their slot.
 */
export class CuttlePlayer extends CuttleElement {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    min: { type: Number },
    max: { type: Number },
    start: { type: Number },
    end: { type: Number },
    time: { type: Number },
    speed: { type: Number },
    speeds: { attribute: false },
    step: { type: Number },
    span: { type: Number },
    spans: { attribute: false },
    waiting: { type: Boolean, reflect: true },
    loop: { type: Boolean, reflect: true },
    open: { type: Boolean, reflect: true },
    size: { reflect: true, useDefault: true },
    bars: { attribute: false },
    marks: { attribute: false },
    timeZone: { attribute: "time-zone" },
    locale: {},
    label: {},
    labels: { attribute: false },
    room: { state: true },
    isReady: { state: true },
  };

  /** The first moment that there is data for. */
  declare min: number | undefined;
  /** The last one. */
  declare max: number | undefined;
  /** Where the period starts. Default: `min`. */
  declare start: number | undefined;
  /** Where the period ends. Default: `max`. */
  declare end: number | undefined;
  /** Where the clock is. Default: the start of the period. */
  declare time: number | undefined;
  /** How much faster than real time it plays: `3600` is one hour in a second. Default: 60. */
  declare speed: number;
  /** The speeds to choose from. Default: real time, and 1, 10, 30 and 60 minutes in a second. */
  declare speeds: readonly number[];
  /**
   * How far one step goes, in milliseconds, and the shortest period. Default: a round time that is
   * about a 300th of all the time.
   */
  declare step: number | undefined;
  /** How much before the clock shows, in milliseconds. Default: 0, for all from the start. */
  declare span: number;
  /** The spans to choose from. With less than two there is no menu for them. */
  declare spans: readonly number[];
  /** Whether the page still loads data. The clock stands still until it is off again. */
  declare waiting: boolean;
  /** Whether it starts again at the end. */
  declare loop: boolean;
  /** Whether it shows the period and the timeline. */
  declare open: boolean;
  /** Default: `medium`. `small` is a skinny one of 32px. */
  declare size: BarSize;
  /** How much data there is, as numbers for equal parts of all the time. The highest is the most. */
  declare bars: readonly number[];
  /** What happened, for on the timeline. */
  declare marks: readonly PlayerMark[];
  /** The time zone, such as `Europe/Oslo`. Default: that of the reader. */
  declare timeZone: string;
  /** The language of the times. Default: that of the page. */
  declare locale: string;
  /** Its accessible name. Default: `Player`. */
  declare label: string;
  /** Other texts, for another language. */
  declare labels: Partial<PlayerLabels>;
  /** How wide the timeline is, in pixels. */
  declare protected room: number;
  /** Whether the two fields have loaded. */
  declare protected isReady: boolean;

  protected override readonly component = "player";
  protected override readonly componentStyles = { base, forcedColors };

  #playing = false;
  /** What a screen reader gets: not the time while it plays, because that would never be quiet. */
  #spoken = Number.NaN;
  #status = "";
  /** The period before the reader took one of its edges. */
  #before: Period | undefined;
  readonly #clock = new Clock({
    read: () => ({
      ...this.#period,
      time: this.#time,
      speed: Math.max(0, given(this.speed) ?? 0),
      loop: this.loop,
      isHeld: this.waiting || this.#drag.handle === "time",
    }),
    move: (time) => this.#change(() => (this.time = time)),
    over: () => this.#stop(),
    frame: (callback) => requestAnimationFrame(callback),
    cancel: (frame) => cancelAnimationFrame(frame),
  });
  readonly #drag = new LineDrag({
    timeOf: (handle) => this.#timeOf(handle),
    move: (handle, time) =>
      this.#set(handle, handle === "time" ? time : roundIn(time, this.#zone, this.#limits)),
    done: () => this.#periodChosen(),
  });
  readonly #observer = new ResizeObserver(([entry]) => {
    this.room = Math.round(entry?.contentRect.width ?? 0);
  });
  #observed: Element | undefined;
  readonly #path = latest(barsPath);
  readonly #ticks = latest(ticksOf);

  constructor() {
    super();
    this.speed = 60;
    this.speeds = [1, 60, 600, 1800, 3600];
    this.span = 0;
    this.spans = [];
    this.waiting = false;
    this.loop = false;
    this.open = false;
    this.size = "medium";
    this.bars = [];
    this.marks = [];
    this.timeZone = "";
    this.locale = "";
    this.label = "Player";
    this.labels = {};
    this.room = 0;
    this.isReady = false;
  }

  /** Whether it plays. It also does while it waits for data. */
  get playing(): boolean {
    return this.#playing;
  }

  /**
   * Where what shows begins, such as one hour before the clock. The same as in `cuttle-time`, for a
   * page that has moved the clock itself.
   */
  get from(): number {
    return this.#from;
  }

  /** Plays, from the start of the period when it is at the end. */
  play(): void {
    if (this.#playing || this.#isEmpty) return;
    if (!this.dispatchEvent(new CustomEvent("cuttle-play", { cancelable: true }))) return;
    this.#playing = true;
    this.#status = "";
    this.requestUpdate();
    const { start, end } = this.#period;
    if (this.#time >= end) this.#change(() => (this.time = start));
    if (this.isConnected) this.#clock.start();
  }
  /** Stops, where it is. */
  pause(): void {
    if (this.#playing) this.#stop();
  }
  #stop(): void {
    this.#clock.stop();
    this.#playing = false;
    this.#status = this.#text(this.#time);
    this.requestUpdate();
    this.dispatchEvent(new CustomEvent("cuttle-pause"));
  }

  override connectedCallback(): void {
    super.connectedCallback();
    document.addEventListener("visibilitychange", this.#rested);
    if (this.#playing) this.#clock.start();
  }
  override disconnectedCallback(): void {
    super.disconnectedCallback();
    document.removeEventListener("visibilitychange", this.#rested);
    this.#clock.stop();
  }
  readonly #rested = (): void => this.#clock.rest();

  /** All the time that there is, and one step. */
  get #limits(): PeriodLimits {
    const min = given(this.min) ?? 0;
    const max = Math.max(min, given(this.max) ?? min);
    const step = given(this.step) ?? 0;
    return { min, max, step: step > 0 ? step : roundStep((max - min) / STEPS) };
  }
  get #isEmpty(): boolean {
    const { start, end } = this.#period;
    return !(end > start);
  }
  get #period(): Period {
    const { min, max } = this.#limits;
    const start = within(given(this.start) ?? min, min, max);
    return { start, end: within(given(this.end) ?? max, start, max) };
  }
  get #time(): number {
    const { start, end } = this.#period;
    return within(given(this.time) ?? start, start, end);
  }
  /** Where what shows begins. */
  get #from(): number {
    const span = given(this.span) ?? 0;
    const { start } = this.#period;
    return span > 0 ? Math.max(start, this.#time - span) : start;
  }
  get #zone(): string {
    return timeZoneOf(this.timeZone).zone;
  }
  get #language(): string {
    return languageOf(this, this.locale);
  }
  get #hasSeconds(): boolean {
    return needsSeconds({ step: this.#limits.step, speed: given(this.speed) ?? 0 });
  }
  get #words(): TimeWords {
    return { language: this.#language, zone: this.#zone, seconds: this.#hasSeconds };
  }
  #text(time: number): string {
    return timeText(time, this.#words);
  }
  #timeOf(handle: Handle): number {
    return handle === "time" ? this.#time : this.#period[handle];
  }

  /** Changes something, and tells the page when what shows is different after it. */
  #change(change: () => void): void {
    const [time, from] = [this.#time, this.#from];
    change();
    const detail: PlayerTimeDetail = { time: this.#time, from: this.#from };
    if (detail.time !== time || detail.from !== from)
      this.dispatchEvent(new CustomEvent("cuttle-time", { detail }));
  }
  /** The reader moves the clock or an edge. */
  #set(handle: Handle, time: number, isWhole = false): void {
    if (this.#isEmpty) return;
    this.#change(() => {
      const period = this.#period;
      if (handle === "time") this.time = Math.round(within(time, period.start, period.end));
      else {
        this.#before ??= period;
        const next = fitPeriod(period, { [handle]: time }, { ...this.#limits, isWhole });
        [this.start, this.end] = [next.start, next.end];
        // So that it does not go back by itself when the period becomes longer again.
        this.time = this.#time;
      }
    });
    this.#spoken = this.#time;
    this.#status = "";
  }
  /** The reader has let go of an edge, or is done in another way. */
  #periodChosen(): void {
    const [before, detail] = [this.#before, this.#period satisfies PlayerPeriodDetail];
    this.#before = undefined;
    if (before && (before.start !== detail.start || before.end !== detail.end))
      this.dispatchEvent(new CustomEvent("cuttle-period", { detail }));
  }

  protected override willUpdate(changed: ReadonlyMap<PropertyKey, unknown>): void {
    super.willUpdate(changed);
    if (!this.#playing || Number.isNaN(this.#spoken)) this.#spoken = this.#time;
    if (this.open && !this.isReady) void this.#load();
  }
  protected override updated(changed: ReadonlyMap<PropertyKey, unknown>): void {
    super.updated(changed);
    if (changed.has("size")) barChanged(this);
    const line = this.shadowRoot?.querySelector('[part="timeline"]') ?? undefined;
    if (line === this.#observed) return;
    this.#observer.disconnect();
    this.#observed = line;
    if (!line) return;
    this.room = Math.round(line.getBoundingClientRect().width);
    this.#observer.observe(line);
  }
  /** What only an open player needs. Without it the timeline still works. */
  async #load(): Promise<void> {
    try {
      await import("../../date-time-picker.js");
    } catch (error) {
      console.warn(`<cuttle-player>: The fields for the period did not load: ${String(error)}`);
    }
    this.isReady = true;
  }

  protected override render(): unknown {
    const label = this.#label;
    const isOpen = this.open && this.isReady;
    const { start, end } = this.#period;
    return html`<div
      part="base"
      role="group"
      aria-label=${this.label || nothing}
      data-size=${this.size}
      ?data-playing=${this.#playing}
      ?data-waiting=${this.waiting}
      ?data-open=${isOpen}
      ?data-empty=${this.#isEmpty}
      ?data-seconds=${this.#hasSeconds}
      @slotchange=${this.#slotChanged}
    >
      ${isOpen ? this.#form() : nothing}
      <div part="bar">
        <div part="buttons">
          ${this.#button("to-start", label.toStart, () => this.#set("time", start), "optional")}
          ${this.#button("back", label.back, () => this.#step(-1), "optional")} ${this.#play()}
          ${this.#button("forward", label.forward, () => this.#step(1), "optional")}
          ${this.#button("to-end", label.toEnd, () => this.#set("time", end), "optional")}
          ${isOpen ? this.#loopButton() : nothing}
        </div>
        <span part="time"
          >${
            this.#isEmpty
              ? nothing
              : timeParts(this.#time, this.#words).map((part) => html`<span>${part}</span>`)
          }</span
        >
        ${isOpen ? html`<span class="rest"></span>` : this.#line()}
        <slot name="end"></slot>
        ${isOpen && this.spans.length > 1 ? this.#spanMenu() : nothing} ${this.#speedMenu()}
        <cuttle-button
          part="button toggle"
          exportparts="base: button-base"
          variant="text"
          size=${this.#buttonSize}
          icon-only
          aria-label=${label.more}
          title=${label.more}
          aria-expanded=${String(this.open)}
          @click=${this.#toggled}
          >${this.#icon(this.open ? "close" : "open")}</cuttle-button
        >
      </div>
      <span class="said" role="status">${this.waiting ? label.waiting : this.#status}</span>
    </div>`;
  }
  get #label(): PlayerLabels {
    return { ...LABELS, ...this.labels };
  }
  get #buttonSize(): "small" | "extra-small" {
    return this.size === "small" ? "extra-small" : "small";
  }
  #icon(name: keyof typeof ICONS): unknown {
    return icon(`${name}-icon`, ICONS[name]);
  }
  #button(
    name: "to-start" | "to-end" | "back" | "forward",
    label: string,
    press: () => void,
    className: string,
  ): unknown {
    return html`<cuttle-button
      part="button ${name}"
      class=${className}
      exportparts="base: button-base"
      variant="text"
      size=${this.#buttonSize}
      icon-only
      aria-label=${label}
      title=${label}
      ?disabled=${this.#isEmpty}
      @click=${press}
      >${this.#icon(name)}</cuttle-button
    >`;
  }
  #play(): unknown {
    const name = this.#playing ? "pause" : "play";
    const label = this.#label[name];
    return html`<cuttle-button
      part="play"
      exportparts="base: play-base"
      intent="primary"
      size=${this.#buttonSize}
      icon-only
      aria-label=${label}
      title=${label}
      ?disabled=${this.#isEmpty}
      @click=${() => (this.#playing ? this.pause() : this.play())}
      >${
        this.waiting
          ? html`<cuttle-progress
              part="loading"
              shape="circle"
              size="small"
              intent="primary"
              aria-hidden="true"
            ></cuttle-progress>`
          : this.#icon(name)
      }</cuttle-button
    >`;
  }
  #loopButton(): unknown {
    const { loop } = this.#label;
    return html`<cuttle-button
      part="button loop"
      exportparts="base: button-base"
      variant="text"
      size=${this.#buttonSize}
      icon-only
      aria-label=${loop}
      title=${loop}
      aria-pressed=${String(this.loop)}
      ?active=${this.loop}
      @click=${() => (this.loop = !this.loop)}
      >${this.#icon("loop")}</cuttle-button
    >`;
  }
  #speedMenu(): unknown {
    const { speed: label, realTime } = this.#label;
    const text = (speed: number, display: "long" | "short"): string =>
      speed === 1 ? realTime : speedText(speed, this.#language, display);
    const choices = this.speeds.filter((speed) => speed > 0);
    const speed = given(this.speed) ?? 0;
    return this.#menu({
      name: "speed",
      label,
      shown: text(speed, "short"),
      description: text(speed, "long"),
      choices: choices.map((one) => [one, text(one, "long")]),
      chosen: speed,
      choose: (one) => (this.speed = one),
    });
  }
  #spanMenu(): unknown {
    const { span: label, all, last } = this.#label;
    const text = (span: number): string =>
      span > 0 ? last.replace("{length}", spanText(span, this.#language)) : all;
    const span = given(this.span) ?? 0;
    return this.#menu({
      name: "span",
      label,
      shown: text(span),
      description: undefined,
      choices: this.spans.map((one) => [one, text(one)]),
      chosen: span,
      choose: (one) => this.#change(() => (this.span = one)),
    });
  }
  #menu({
    name,
    label,
    shown,
    description,
    choices,
    chosen,
    choose,
  }: {
    readonly name: "speed" | "span";
    readonly label: string;
    readonly shown: string;
    readonly description: string | undefined;
    readonly choices: readonly (readonly [value: number, text: string])[];
    readonly chosen: number;
    readonly choose: (value: number) => void;
  }): unknown {
    return html`<cuttle-menu
      class=${name === "span" ? "optional" : nothing}
      align="end"
      label=${label}
      exportparts="popup: menu"
      @cuttle-select=${({ detail }: CustomEvent<{ readonly value: string }>) =>
        choose(Number(detail.value))}
      ><cuttle-button
        slot="trigger"
        part="button ${name}"
        exportparts="base: button-base"
        variant="text"
        size=${this.#buttonSize}
        aria-label="${label}: ${shown}"
        aria-description=${description ?? nothing}
        title=${description ?? label}
        >${shown}</cuttle-button
      >${choices.map(
        ([value, text]) =>
          html`<cuttle-menu-item
            part="menu-item"
            type="radio"
            value=${value}
            .checked=${live(value === chosen)}
            >${text}</cuttle-menu-item
          >`,
      )}</cuttle-menu
    >`;
  }

  /** The slider of the clock, or of an edge. */
  #slider(handle: Handle, { start, end }: Period): unknown {
    const isTime = handle === "time";
    const time = isTime ? this.#spoken : this.#timeOf(handle);
    const mark = isTime
      ? this.marks.find((one) => one.label && one.time === this.#spoken)?.label
      : undefined;
    return html`<input
      type="range"
      min=${start}
      max=${end}
      step=${this.#limits.step}
      .value=${live(String(time))}
      aria-label=${this.#label[handle]}
      aria-valuetext=${this.#isEmpty ? nothing : [this.#text(time), mark].filter(Boolean).join(", ")}
      ?disabled=${this.#isEmpty}
    />`;
  }
  #line(): unknown {
    const period = this.#period;
    return html`<div
      part="line"
      style="--_at: ${partOf(this.#time, period)}"
      @pointerdown=${(event: PointerEvent) => this.#pressed(event, period)}
      @pointermove=${this.#drag.moved}
      @pointerup=${this.#drag.ended}
      @pointercancel=${this.#drag.ended}
      @keydown=${this.#keyPressed}
      @input=${this.#slid}
    >
      <span part="track"></span>
      <span part="fill"></span>
      <span part="thumb" data-handle="time">${this.#slider("time", period)}</span>
    </div>`;
  }
  #form(): unknown {
    const { min, max } = this.#limits;
    const [all, period, time, zone] = [
      { start: min, end: max },
      this.#period,
      this.#time,
      this.#zone,
    ];
    const at = (handle: Handle): string => `--_at: ${partOf(this.#timeOf(handle), all)}`;
    const edge = (handle: "start" | "end"): unknown =>
      html`<span part="edge edge-${handle}" data-handle=${handle} style=${at(handle)}
        >${this.#slider(handle, all)}</span
      >`;
    const marks = this.marks.filter((mark) => mark.time >= min && mark.time <= max);
    const language = this.#language;
    const { times, step } = this.#ticks({ min, max, most: Math.floor(this.room / TICK), zone });
    const isReady = this.room > 0;
    return html`<div part="form">
      <div part="period">
        <div part="fields" ?data-seconds=${this.#limits.step % 60_000 !== 0}>
          ${this.#field("start")}${this.#field("end")}
        </div>
        <div part="tools"><slot name="tools"></slot></div>
      </div>
      <slot name="content"></slot>
      <div
        part="timeline"
        @pointerdown=${(event: PointerEvent) => this.#pressed(event, all)}
        @pointermove=${this.#drag.moved}
        @pointerup=${this.#drag.ended}
        @pointercancel=${this.#drag.ended}
        @keydown=${this.#keyPressed}
        @input=${this.#slid}
      >
        ${timeline({
          all,
          period,
          time,
          from: this.#from,
          bars: this.#path(this.bars),
          count: this.bars.length,
          marks,
          ticks: isReady
            ? times.map((tick) => ({ time: tick, text: tickText(tick, { language, zone, step }) }))
            : [],
          start: edge("start"),
          end: edge("end"),
          head: html`<span part="head" data-handle="time" style=${at("time")}
            >${this.#slider("time", period)}</span
          >`,
        })}
      </div>
      ${this.#markList(marks)}
    </div>`;
  }
  /** What the marks are, for who does not see them. */
  #markList(marks: readonly PlayerMark[]): unknown {
    const named = marks.filter(({ label }) => label);
    if (named.length === 0) return nothing;
    return html`<ul class="said" aria-label=${this.#label.marks}>
      ${named.map(({ time, label }) => html`<li>${this.#text(time)}, ${label}</li>`)}
    </ul>`;
  }
  #field(handle: "start" | "end"): unknown {
    const [zone, { min, max, step }, label] = [this.#zone, this.#limits, this.#label];
    const seconds = step % 60_000 !== 0;
    const moment = (time: number): string => (this.#isEmpty ? "" : momentIn(time, zone, seconds));
    return html`<cuttle-date-time-picker
      part="field field-${handle}"
      exportparts=${FIELD_PARTS}
      size="small"
      label=${handle === "start" ? label.from : label.to}
      .value=${moment(this.#period[handle])}
      .min=${moment(min)}
      .max=${moment(max)}
      .locale=${this.#language}
      .seconds=${seconds}
      ?disabled=${this.#isEmpty}
      @input=${(event: Event) => event.stopPropagation()}
      @change=${(event: Event) => this.#written(event, handle)}
    ></cuttle-date-time-picker>`;
  }

  readonly #slotChanged = (event: Event): void =>
    flagSlot(event, event.currentTarget as HTMLElement);
  readonly #toggled = (): void => {
    this.open = !this.open;
    this.dispatchEvent(new CustomEvent(this.open ? "cuttle-open" : "cuttle-close"));
  };
  #step(count: number): void {
    this.#set("time", this.#time + count * this.#limits.step);
  }
  #pressed(event: PointerEvent, { start, end }: Period): void {
    if (!this.#isEmpty) this.#drag.begin(event, { from: start, to: end });
  }
  readonly #keyPressed = (event: KeyboardEvent): void => {
    const handle = handleOf(event);
    if (!handle || event.altKey || event.ctrlKey || event.metaKey) return;
    const { min, max, step } = this.#limits;
    const { start, end } = this.#period;
    const limits = {
      time: { min: start, max: end, step },
      start: { min, max: end - step, step },
      end: { min: start + step, max, step },
    }[handle];
    const isRtl = getComputedStyle(this).direction === "rtl";
    const key = isRtl ? (TURNED[event.key] ?? event.key) : event.key;
    const time = stepFrom(key, this.#timeOf(handle), limits);
    if (time === undefined) return;
    event.preventDefault();
    this.#set(handle, time);
    this.#periodChosen();
  };
  /** A screen reader on a phone moves a slider without keys. */
  readonly #slid = (event: Event): void => {
    event.stopPropagation();
    const handle = handleOf(event);
    if (!handle) return;
    const shown = handle === "time" ? this.#spoken : this.#timeOf(handle);
    const { valueAsNumber } = event.target as HTMLInputElement;
    this.#set(handle, this.#timeOf(handle) + valueAsNumber - shown);
    this.#periodChosen();
  };
  /** The reader has written another time in a field, or has chosen one. */
  #written(event: Event, handle: "start" | "end"): void {
    event.stopPropagation();
    const field = event.currentTarget as CuttleDateTimePicker;
    const zone = this.#zone;
    // What is wrong stays, with a message. Without anything it is what it was.
    if (!field.validity.valid) return;
    if (field.value) {
      this.#set(handle, timeOfMomentIn(field.value, zone), true);
      this.#periodChosen();
    }
    field.value = momentIn(this.#period[handle], zone, field.seconds);
  }
}

const TURNED: Readonly<Record<string, string>> = {
  ArrowLeft: "ArrowRight",
  ArrowRight: "ArrowLeft",
};
const handleOf = ({ target }: Event): Handle | undefined =>
  (target as Element).closest<HTMLElement>("[data-handle]")?.dataset["handle"] as
    | Handle
    | undefined;
