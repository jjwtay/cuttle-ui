/** The clock of the player. Has no DOM, so that it can be tested by itself. */

/** What the clock goes by. It asks for this again in every frame, because all of it can change. */
export interface ClockState {
  readonly time: number;
  readonly start: number;
  readonly end: number;
  /** How much faster than real time it goes. */
  readonly speed: number;
  readonly loop: boolean;
  /** Whether it stands still, and goes on by itself after that. */
  readonly isHeld: boolean;
}
/** What the clock needs from its player. */
export interface ClockHost {
  readonly read: () => ClockState;
  /** Called with every new time. */
  readonly move: (time: number) => void;
  /** Called when it has stopped at the end. */
  readonly over: () => void;
  readonly frame: (callback: FrameRequestCallback) => number;
  readonly cancel: (frame: number) => void;
}

/** Longer between two frames is a rest, such as when the computer slept. */
const LONGEST = 1000;

/**
 * Moves the time with each frame. It counts the time that has gone by, so it is as fast on every
 * screen, and skips something when the page is slow.
 */
export class Clock {
  readonly #host: ClockHost;
  #frame: number | undefined;
  /** When the last frame was, unless it has just started or rested. */
  #last: number | undefined;
  /** The time with its fraction, which gets lost when it is slow, and what was sent of it. */
  #exact = 0;
  #sent: number | undefined;

  constructor(host: ClockHost) {
    this.#host = host;
  }

  get isRunning(): boolean {
    return this.#frame !== undefined;
  }
  /** Starts, from the time that it is. */
  start(): void {
    if (this.isRunning) return;
    this.rest();
    this.#next();
  }
  /** Stops. */
  stop(): void {
    if (this.#frame !== undefined) this.#host.cancel(this.#frame);
    this.#frame = undefined;
  }
  /** The time until the next frame does not count. */
  rest(): void {
    this.#last = undefined;
    this.#sent = undefined;
  }

  #next(): void {
    this.#frame = this.#host.frame(this.#tick);
  }
  readonly #tick = (now: number): void => {
    const state = this.#host.read();
    const gone = this.#last === undefined ? 0 : Math.min(now - this.#last, LONGEST);
    this.#last = now;
    // Before it moves, because who hears of it can stop it.
    this.#next();
    if (gone > 0 && !state.isHeld) this.#move(state, gone);
  };
  #move({ time, start, end, speed, loop }: ClockState, gone: number): void {
    if (time >= end) {
      // The last moment was there for one frame.
      if (loop && start < end) this.#send(start);
      else this.#finish();
      return;
    }
    // Someone else can have moved it.
    if (time !== this.#sent) this.#exact = time;
    const next = Math.min(end, this.#exact + gone * speed);
    this.#send(next);
    if (next >= end && !loop) this.#finish();
  }
  #send(time: number): void {
    this.#exact = time;
    const whole = Math.round(time);
    if (whole === this.#sent) return;
    this.#sent = whole;
    this.#host.move(whole);
  }
  #finish(): void {
    this.stop();
    this.#host.over();
  }
}
