/** The player: its clock, its bar, and what it shows when it is open. */
import { page, userEvent } from "vitest/browser";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { CuttleButton } from "../src/button.js";
import type { CuttleDateTimePicker } from "../src/date-time-picker.js";
import type { CuttlePlayer } from "../src/player.js";
import "../src/player.js";
import "../src/switch.js";
import { setStyleTheme } from "../src/theme.js";
import { material2 } from "../src/themes/material-2.js";
import { inside, mount, rendered } from "./helpers.js";
import { THEMES } from "./themes.js";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const MIN = Date.parse("2026-12-29T00:00Z");
const MAX = MIN + DAY;

/** The frames of the browser, which only come when a test says so. */
let waiting = new Map<number, FrameRequestCallback>();
let now = 0;
/** Lets some milliseconds go by, and draws a frame. */
const frame = async (gone: number): Promise<void> => {
  now += gone;
  const callbacks = [...waiting.values()];
  waiting = new Map();
  for (const callback of callbacks) callback(now);
  await Promise.resolve();
};

beforeEach(() => {
  setStyleTheme(material2);
  let last = 0;
  waiting = new Map();
  now = 0;
  vi.spyOn(window, "requestAnimationFrame").mockImplementation((callback) => {
    waiting.set((last += 1), callback);
    return last;
  });
  vi.spyOn(window, "cancelAnimationFrame").mockImplementation((id) => void waiting.delete(id));
});
afterEach(() => {
  document.body.innerHTML = "";
  document.documentElement.removeAttribute("dir");
  vi.restoreAllMocks();
});

const player = async (more = "", content = ""): Promise<CuttlePlayer> =>
  mount<CuttlePlayer>(
    `<div style="width: 900px"><cuttle-player min="${MIN}" max="${MAX}" time-zone="UTC" locale="en-GB" speed="3600" ${more}>${content}</cuttle-player></div>`,
    "cuttle-player",
  );
/** One that is open, with everything in it. */
const opened = async (more = "", content = ""): Promise<CuttlePlayer> => {
  const one = await player(`open ${more}`, content);
  await vi.waitFor(() => inside(one, '[part~="timeline"]'));
  await rendered(one);
  return one;
};
/** In hours, to compare. */
const inHours = (value: number): string => String((value - MIN) / HOUR);
const stop = (event: Event): void => event.preventDefault();
/** What it said, in order. */
const heard = (one: Element): string[] => {
  const events: string[] = [];
  one.addEventListener("cuttle-time", (event) => {
    const { detail } = event as CustomEvent<{ readonly time: number; readonly from: number }>;
    events.push(`${inHours(detail.time)} from ${inHours(detail.from)}`);
  });
  one.addEventListener("cuttle-period", (event) => {
    const { detail } = event as CustomEvent<{ readonly start: number; readonly end: number }>;
    events.push(`${inHours(detail.start)} to ${inHours(detail.end)}`);
  });
  for (const type of ["play", "pause", "open", "close"])
    one.addEventListener(`cuttle-${type}`, () => events.push(type));
  return events;
};
const press = async (one: CuttlePlayer, part: string): Promise<void> => {
  inside<CuttleButton>(one, `[part~="${part}"]`).click();
  await rendered(one);
};
/** What can be chosen in a menu, with a mark at what is chosen now. */
const choices = (one: CuttlePlayer, part: string): string[] =>
  [
    ...(inside(one, `[part~="${part}"]`).parentElement?.querySelectorAll("cuttle-menu-item") ?? []),
  ].map(({ checked, label }) => (checked ? `✓ ${label}` : label));
const slider = (one: CuttlePlayer, handle: string): HTMLInputElement =>
  inside<HTMLInputElement>(one, `[data-handle="${handle}"] input`);
const spoken = (one: CuttlePlayer, handle = "time"): string | null =>
  slider(one, handle).getAttribute("aria-valuetext");
const said = (one: CuttlePlayer): string => inside(one, '[role="status"]').textContent.trim();
const shown = (one: CuttlePlayer): string => inside(one, '[part="time"]').textContent.trim();
/** Sends the events of a mouse to an element, at a part of the width of the line. */
const pointer = (line: Element, target: Element, type: string, part: number): void => {
  const { left, top, width } = line.getBoundingClientRect();
  target.dispatchEvent(
    new PointerEvent(`pointer${type}`, {
      clientX: left + part * width,
      clientY: top + 4,
      bubbles: true,
      cancelable: true,
      composed: true,
      pointerId: 1,
    }),
  );
};
/** The browser only knows real pointers. */
const noCapture = (line: HTMLElement): void => {
  line.setPointerCapture = () => undefined;
};

describe("the clock", () => {
  it("shows where it is, in words too", async () => {
    const one = await player();
    await expect.element(page.getByRole("group", { name: "Player" })).toBeInTheDocument();
    expect(shown(one)).toBe("29 Dec 2026, 00:00");
    expect(slider(one, "time").getAttribute("aria-label")).toBe("Time");
    expect(spoken(one)).toBe("29 Dec 2026, 00:00");
    expect([slider(one, "time").min, slider(one, "time").max]).toEqual([String(MIN), String(MAX)]);
    expect([one.playing, one.time]).toEqual([false, undefined]);
  });

  it("plays, and says each moment to the page", async () => {
    const one = await player(`start="${MIN + HOUR}"`);
    const events = heard(one);
    await press(one, "play");
    expect(one.playing).toBe(true);
    expect(one.matches(":state(playing)")).toBe(true);
    await expect.element(page.getByRole("button", { name: "Pause" })).toBeInTheDocument();
    await frame(0);
    await frame(500);
    await frame(1000);
    expect(events).toEqual(["play", "1.5 from 1", "2.5 from 1"]);
    await rendered(one);
    expect(shown(one)).toBe("29 Dec 2026, 02:30");
    await press(one, "play");
    expect(events.at(-1)).toBe("pause");
    await frame(1000);
    expect(one.time).toBe(MIN + 2.5 * HOUR);
  });

  it("is quiet for a screen reader until it pauses", async () => {
    const one = await player();
    expect(said(one)).toBe("");
    one.play();
    await frame(0);
    await frame(1000);
    await rendered(one);
    expect([spoken(one), said(one)]).toEqual(["29 Dec 2026, 00:00", ""]);
    one.pause();
    await rendered(one);
    expect([spoken(one), said(one)]).toEqual(["29 Dec 2026, 01:00", "29 Dec 2026, 01:00"]);
  });

  it("does not play when the page stops it", async () => {
    const one = await player();
    one.addEventListener("cuttle-play", stop);
    await press(one, "play");
    expect(one.playing).toBe(false);
    one.removeEventListener("cuttle-play", stop);
    await press(one, "play");
    expect(one.playing).toBe(true);
  });

  it("stops at the end, and starts again from there", async () => {
    const one = await player(`time="${MAX - HOUR / 2}"`);
    const events = heard(one);
    one.play();
    await frame(0);
    await frame(1000);
    expect(events).toEqual(["play", "24 from 0", "pause"]);
    one.play();
    expect(events.slice(3)).toEqual(["play", "0 from 0"]);
    expect(one.playing).toBe(true);
  });

  it("goes round and round", async () => {
    const one = await player(`time="${MAX - HOUR / 2}" loop`);
    const events = heard(one);
    one.play();
    for (const gone of [0, 1000, 10, 1000]) await frame(gone);
    expect(events).toEqual(["play", "24 from 0", "0 from 0", "1 from 0"]);
  });

  it("stands still while the page waits for data, and goes on by itself", async () => {
    const one = await player();
    one.play();
    await frame(0);
    one.waiting = true;
    await rendered(one);
    expect(one.matches(":state(waiting)")).toBe(true);
    expect(said(one)).toBe("Loading");
    await frame(1000);
    expect(one.time).toBe(undefined);
    one.waiting = false;
    await rendered(one);
    expect(said(one)).toBe("");
    await frame(1000);
    expect(one.time).toBe(MIN + HOUR);
  });

  it("rests while its tab is hidden, and does not jump", async () => {
    const one = await player();
    one.play();
    await frame(0);
    document.dispatchEvent(new Event("visibilitychange"));
    await frame(900);
    expect(one.time).toBe(undefined);
    await frame(100);
    expect(one.time).toBe(MIN + HOUR / 10);
  });

  it("stops when it is taken out of the page, and goes on when it comes back", async () => {
    const one = await player();
    const parent = one.parentElement as HTMLElement;
    one.play();
    await frame(0);
    one.remove();
    expect(waiting.size).toBe(0);
    parent.append(one);
    await frame(1000);
    await frame(1000);
    expect(one.time).toBe(MIN + HOUR);
  });

  it("takes a time from the page without saying so, and stays in the period", async () => {
    const one = await player(`start="${MIN + HOUR}" end="${MAX - HOUR}"`);
    const events = heard(one);
    one.time = MIN + 2 * HOUR;
    await rendered(one);
    expect(shown(one)).toBe("29 Dec 2026, 02:00");
    one.time = MAX;
    await rendered(one);
    expect(shown(one)).toBe("29 Dec 2026, 23:00");
    expect(events).toEqual([]);
  });

  it("does nothing without a period", async () => {
    const one = await mount<CuttlePlayer>("<cuttle-player></cuttle-player>");
    const events = heard(one);
    one.play();
    expect([one.playing, events]).toEqual([false, []]);
    expect(inside<CuttleButton>(one, '[part~="play"]').disabled).toBe(true);
    expect(slider(one, "time").disabled).toBe(true);
    expect(shown(one)).toBe("");
  });
});

describe("the bar", () => {
  it("goes in steps", async () => {
    const one = await player(`step="${HOUR}"`);
    const events = heard(one);
    for (const part of ["forward", "forward", "back", "to-end", "to-start"]) await press(one, part);
    expect(events.map((event) => event.split(" ")[0])).toEqual(["1", "2", "1", "24", "0"]);
  });

  it("has a step that fits, when the page gives none", async () => {
    const one = await player();
    await press(one, "forward");
    expect(one.time).toBe(MIN + 5 * MINUTE);
  });

  it("goes with the keyboard", async () => {
    const one = await player(`step="${HOUR}"`);
    const events = heard(one);
    slider(one, "time").focus();
    for (const key of ["ArrowRight", "PageUp", "ArrowLeft", "End", "Home"])
      await userEvent.keyboard(`{${key}}`);
    expect(events.map((event) => event.split(" ")[0])).toEqual(["1", "11", "10", "24", "0"]);
    await rendered(one);
    expect(spoken(one)).toBe("29 Dec 2026, 00:00");
  });

  it("goes the other way when the text does", async () => {
    document.documentElement.dir = "rtl";
    const one = await player(`step="${HOUR}"`);
    slider(one, "time").focus();
    await userEvent.keyboard("{ArrowLeft}");
    expect(one.time).toBe(MIN + HOUR);
    const line = inside(one, '[part="line"]');
    noCapture(line);
    pointer(line, line, "down", 0.25);
    expect(one.time).toBe(MIN + 18 * HOUR);
  });

  it("goes where the reader drags it, and holds the clock meanwhile", async () => {
    const one = await player();
    const line = inside(one, '[part="line"]');
    noCapture(line);
    one.play();
    await frame(0);
    pointer(line, line, "down", 0.5);
    expect(one.time).toBe(MIN + 12 * HOUR);
    await frame(1000);
    expect(one.time).toBe(MIN + 12 * HOUR);
    pointer(line, line, "move", 0.25);
    expect(one.time).toBe(MIN + 6 * HOUR);
    pointer(line, line, "up", 0.25);
    await frame(1000);
    expect(one.time).toBe(MIN + 7 * HOUR);
  });

  it("lets the reader choose how fast it goes", async () => {
    const one = await player();
    const button = inside(one, '[part~="speed"]');
    expect(button.textContent.trim()).toBe("1 hr/s");
    expect(button.getAttribute("aria-label")).toBe("Speed: 1 hr/s");
    expect(button.getAttribute("aria-description")).toBe("1 hour per second");
    button.click();
    expect(choices(one, "speed")).toEqual([
      "Real time",
      "1 minute per second",
      "10 minutes per second",
      "30 minutes per second",
      "✓ 1 hour per second",
    ]);
    await page.getByText("Real time").click();
    await rendered(one);
    expect(one.speed).toBe(1);
    expect(inside(one, '[part~="speed"]').textContent.trim()).toBe("Real time");
    // It would seem to stand still.
    expect(shown(one)).toBe("29 Dec 2026, 00:00:00");
  });

  it.each(Object.entries(THEMES))("is 32px high when it is skinny, in %s", async (_, theme) => {
    setStyleTheme(theme);
    const one = await player(
      'size="small"',
      '<cuttle-button slot="end" id="mine">A</cuttle-button>',
    );
    expect(inside(one, '[part="base"]').getBoundingClientRect().height).toBe(32);
    const mine = one.querySelector("#mine") as CuttleButton;
    for (const button of [mine, inside(one, '[part~="play"]')])
      expect(button.getBoundingClientRect().height).toBe(24);
    one.size = "medium";
    await rendered(one);
    await rendered(mine);
    // As our own ones, also when the text of the page is of another size.
    const own = inside(one, '[part~="speed"]').getBoundingClientRect().height;
    expect(mine.getBoundingClientRect().height).toBe(own);
  });

  it.each(Object.entries(THEMES))("keeps what is needed on a phone, in %s", async (_, theme) => {
    setStyleTheme(theme);
    const one = await player("", '<cuttle-button slot="end" variant="text">Mine</cuttle-button>');
    const box = one.parentElement as HTMLElement;
    const parts = (): string[] =>
      ["to-start", "back", "play", "forward", "to-end", "speed", "toggle"].filter(
        (part) => inside(one, `[part~="${part}"]`).getBoundingClientRect().width > 0,
      );
    const bar = inside(one, '[part="bar"]');
    const fits = (): void => expect(bar.scrollWidth).toBeLessThanOrEqual(bar.clientWidth);
    expect(parts().length).toBe(7);
    box.style.width = "375px";
    expect(parts()).toEqual(["play", "speed", "toggle"]);
    fits();
    expect(inside(one, '[part="line"]').getBoundingClientRect().width).toBeGreaterThanOrEqual(24);
    one.size = "small";
    await rendered(one);
    fits();
    expect(inside(one, '[part="base"]').getBoundingClientRect().height).toBe(32);
    // The narrowest that a page has to work on.
    one.replaceChildren();
    box.style.width = "320px";
    fits();
    one.size = "medium";
    await rendered(one);
    fits();
  });
});

describe("the open form", () => {
  it("opens and closes, and says so", async () => {
    const one = await player("", '<p slot="content">Mine</p>');
    const events = heard(one);
    const mine = one.querySelector("p") as HTMLElement;
    expect(mine.getBoundingClientRect().height).toBe(0);
    await press(one, "toggle");
    await vi.waitFor(() => inside(one, '[part~="timeline"]'));
    expect(mine.getBoundingClientRect().height).toBeGreaterThan(0);
    expect(inside(one, '[part~="toggle"]').getAttribute("aria-expanded")).toBe("true");
    expect(one.matches(":state(open)")).toBe(true);
    await press(one, "toggle");
    expect([one.open, one.shadowRoot?.querySelector('[part~="timeline"]')]).toEqual([false, null]);
    expect(events).toEqual(["open", "close"]);
  });

  it("changes the period with the edges, and says so when they are let go", async () => {
    const one = await opened(`time="${MIN + 2 * HOUR}"`);
    const events = heard(one);
    const line = inside(one, '[part~="timeline"]');
    noCapture(line);
    const edge = inside(one, '[data-handle="start"]');
    pointer(line, edge, "down", 0);
    pointer(line, line, "move", 0.25);
    pointer(line, line, "move", 0.5);
    // The clock stays in the period.
    expect(events).toEqual(["6 from 6", "12 from 12"]);
    pointer(line, line, "up", 0.5);
    expect(events.slice(2)).toEqual(["12 to 24"]);
    expect([one.start, one.end]).toEqual([MIN + 12 * HOUR, MAX]);
    await rendered(one);
    expect(spoken(one, "start")).toBe("29 Dec 2026, 12:00");
    // Pressing without moving is no change.
    pointer(line, edge, "down", 0.5);
    pointer(line, line, "up", 0.5);
    expect(events.length).toBe(3);
  });

  it("changes the period with the keyboard, and keeps one step", async () => {
    const one = await opened(`step="${HOUR}" start="${MAX - 3 * HOUR}"`);
    const events = heard(one);
    await expect.element(page.getByRole("slider", { name: "Start of the period" })).toBeVisible();
    slider(one, "start").focus();
    await userEvent.keyboard("{ArrowRight}{End}{Home}");
    expect(events.filter((event) => event.includes("to"))).toEqual([
      "22 to 24",
      "23 to 24",
      "0 to 24",
    ]);
  });

  it("changes the period with the two fields, in the time zone", async () => {
    const one = await opened();
    one.timeZone = "Asia/Kolkata";
    await rendered(one);
    const events = heard(one);
    const [from, to] = ["start", "end"].map((part) =>
      inside<CuttleDateTimePicker>(one, `[part~="field-${part}"]`),
    ) as [CuttleDateTimePicker, CuttleDateTimePicker];
    expect([from.value, to.value]).toEqual(["2026-12-29T05:30", "2026-12-30T05:30"]);
    const write = async (field: CuttleDateTimePicker, text: string): Promise<void> => {
      await userEvent.fill(inside(field, "#input"), text);
      await userEvent.tab();
      await rendered(one);
      await rendered(field);
    };
    await write(from, "29/12/2026 06:30");
    expect(events.at(-1)).toBe("1 to 24");
    await write(to, "");
    expect([one.end, to.value]).toEqual([MAX, "2026-12-30T05:30"]);
    await write(to, "29/12/2026 08:30");
    expect([one.end, to.value]).toEqual([MIN + 3 * HOUR, "2026-12-29T08:30"]);
    // Past the other one, so both move.
    await write(from, "29/12/2026 10:30");
    expect([from.value, to.value]).toEqual(["2026-12-29T10:30", "2026-12-29T12:30"]);
  });

  it("shows less than all of it, when the page has that", async () => {
    const one = await opened(`time="${MIN + 5 * HOUR}"`);
    expect(one.shadowRoot?.querySelector('[part~="span"]')).toBe(null);
    one.spans = [0, HOUR, 3 * HOUR];
    await rendered(one);
    const events = heard(one);
    const button = inside(one, '[part~="span"]');
    expect(button.textContent.trim()).toBe("All until now");
    button.click();
    expect(choices(one, "span")).toEqual(["✓ All until now", "Last 1 hour", "Last 3 hours"]);
    await page.getByText("Last 3 hours").click();
    expect([one.span, one.from, events]).toEqual([3 * HOUR, MIN + 2 * HOUR, ["5 from 2"]]);
    one.time = MIN + HOUR;
    await press(one, "forward");
    expect(events.at(-1)?.split(" ").at(-1)).toBe("0");
  });

  it("draws bars and marks, and goes to a mark that is pressed", async () => {
    const one = await opened();
    one.bars = [1, 2];
    one.marks = [{ time: MIN + 6 * HOUR, label: "No signal", intent: "warning" }, { time: 0 }];
    await rendered(one);
    expect(inside(one, '[part~="bars"] path').getAttribute("d")).toBe(
      "M0 100V50H1V100ZM1 100V0H2V100Z",
    );
    // The other one is not in the time that there is.
    expect(one.shadowRoot?.querySelectorAll('[part~="mark"]').length).toBe(1);
    const mark = inside(one, '[part~="mark"]');
    expect(mark.title).toBe("No signal");
    const line = inside(one, '[part~="timeline"]');
    noCapture(line);
    pointer(line, mark, "down", 0.251);
    pointer(line, line, "up", 0.251);
    expect(one.time).toBe(MIN + 6 * HOUR);
    await rendered(one);
    expect(spoken(one)).toBe("29 Dec 2026, 06:00, No signal");
  });

  it("stays at a mark when the finger trembles, and leaves it when it is dragged", async () => {
    const one = await opened();
    one.marks = [{ time: MIN + 6 * HOUR }];
    await rendered(one);
    const line = inside(one, '[part~="timeline"]');
    noCapture(line);
    const pixel = 1 / line.getBoundingClientRect().width;
    pointer(line, inside(one, '[part~="mark"]'), "down", 0.25 + pixel);
    pointer(line, line, "move", 0.25 + 3 * pixel);
    expect(one.time).toBe(MIN + 6 * HOUR);
    pointer(line, line, "move", 0.5);
    expect(one.time).toBe(MIN + 12 * HOUR);
    // It is a drag now, so it can come back too.
    pointer(line, line, "move", 0.25 + 2 * pixel);
    expect(one.time).toBeGreaterThan(MIN + 6 * HOUR);
    pointer(line, line, "up", 0.25 + 2 * pixel);
  });

  it("has times under it, as many as there is room for", async () => {
    const one = await opened();
    const ticks = (): string[] =>
      [...(one.shadowRoot?.querySelectorAll('[part="tick"]') ?? [])].map(
        ({ textContent }) => textContent,
      );
    await vi.waitFor(() => expect(ticks()).toContain("02:00"));
    (one.parentElement as HTMLElement).style.width = "360px";
    await vi.waitFor(() => expect(ticks()).toEqual(["06:00", "12:00", "18:00"]));
  });

  it("does not mistake what the page put in it for its own", async () => {
    const one = await opened(
      "",
      '<cuttle-menu slot="tools"><cuttle-button slot="trigger">A</cuttle-button><cuttle-menu-item type="checkbox" id="b">B</cuttle-menu-item></cuttle-menu><cuttle-switch slot="tools">C</cuttle-switch>',
    );
    const events = heard(one);
    const speed = one.speed;
    one.querySelector("cuttle-button")?.click();
    one.querySelector<HTMLElement>("#b")?.click();
    one.querySelector<HTMLElement>("cuttle-switch")?.click();
    await rendered(one);
    expect([events, one.speed]).toEqual([[], speed]);
  });

  it("starts again at the end, when the reader wants", async () => {
    const one = await opened();
    const loop = inside<CuttleButton>(one, '[part~="loop"]');
    expect(inside(loop, "button").getAttribute("aria-pressed")).toBe("false");
    await press(one, "loop");
    await rendered(loop);
    expect(one.loop).toBe(true);
    expect(inside(loop, "button").getAttribute("aria-pressed")).toBe("true");
  });
});

it.each(THEMES)("has a spinner in the color of the button in $name", async (theme) => {
  setStyleTheme(theme);
  const one = await player("waiting");
  await rendered(one);
  const spinner = inside(one, '[part="loading"]');
  const circle = inside(spinner, '[part="base"]');
  const around = getComputedStyle(spinner).color;
  circle.style.color = "var(--cuttle-intent-text)";
  expect(getComputedStyle(circle).color).toBe(around);
});

it("makes room in the fields for seconds, when a step is less than a minute", async () => {
  const usual = inside(await opened(), '[part~="field"]').offsetWidth;
  const withSeconds = inside(await opened('step="1000"'), '[part~="field"]').offsetWidth;
  expect(usual).toBeGreaterThan(0);
  expect(withSeconds).toBeGreaterThan(usual);
});

describe.each(THEMES)("the fields for the period in $name", (theme) => {
  it.each(["60000", "1000"])("show all of their text, with a step of %s", async (step) => {
    setStyleTheme(theme);
    const one = await opened(`step="${step}"`);
    one.locale = "en-US";
    await rendered(one);
    const field = inside<CuttleDateTimePicker>(one, '[part~="field"]');
    await rendered(field);
    const input = inside<HTMLInputElement>(field, "input");
    expect(input.value).toMatch(/AM$/);
    expect(input.scrollWidth - input.clientWidth).toBeLessThanOrEqual(0);
  });
});
