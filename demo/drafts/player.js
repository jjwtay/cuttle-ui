/** Draws a player for data: a clock that goes through a period, and what follows it. */
import { choice, icon, make } from "./icons.js";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = [new Date(2026, 11, 29).getTime(), new Date(2026, 11, 30).getTime()];
const COUNT = 288;
const STATIONS = [
  ["Harbor", "var(--cuttle-color-primary)", 0],
  ["Hill", "var(--cuttle-color-success)", 1.7],
  ["Airport", "var(--cuttle-color-danger)", 3.1],
];
/** Data that always is the same: a value between 0 and 1 for each five minutes. */
const valueAt = (index, shift) =>
  0.5 +
  0.24 * Math.sin(index / 38 + shift) +
  0.1 * Math.sin(index / 9 + shift * 5) +
  0.05 * Math.sin(index / 2.3 + shift * 11);
const ALERTS = [
  [5.2, "Harbor: no signal"],
  [11.6, "Hill: over the limit"],
  [18.3, "Airport: over the limit"],
].map(([hour, text]) => ({ time: DAY[0] + hour * HOUR, text }));
/** How much time of the data goes by in one second. */
const SPEEDS = {
  1000: ["Real time", "1 s/s"],
  60000: ["1 minute per second", "1 min/s"],
  600000: ["10 minutes per second", "10 min/s"],
  1800000: ["30 minutes per second", "30 min/s"],
  3600000: ["1 hour per second", "1 h/s"],
};
/** A time as our field for a day and a time has it. */
const two = (number) => String(number).padStart(2, "0");
const momentOf = (time) => {
  const date = new Date(time);
  const day = [date.getFullYear(), two(date.getMonth() + 1), two(date.getDate())].join("-");
  return `${day}T${two(date.getHours())}:${two(date.getMinutes())}`;
};
const clockOf = (time) =>
  new Date(time).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });
const shareOf = (time, [from, to] = DAY) => (time - from) / (to - from);
const percent = (share) => `${Math.min(1, Math.max(0, share)) * 100}%`;

const button = (name, label, extra = "") =>
  `<cuttle-button variant="text" intent="neutral" icon-only aria-label="${label}" title="${label}" ${extra}>${icon(name)}</cuttle-button>`;

/** The app: a chart and the numbers of the moment. */
const app = () => {
  const line = (shift, className) =>
    `<path class="${className}" stroke="${STATIONS.find(([, , one]) => one === shift)[1]}" d="M${Array.from(
      { length: COUNT + 1 },
      (_, index) => `${(index / COUNT) * 1000} ${(1 - valueAt(index, shift)) * 300}`,
    ).join("L")}"/>`;
  const lines = (className) => STATIONS.map(([, , shift]) => line(shift, className)).join("");
  const page = make(`<div class="page">
    <div class="readings">${STATIONS.map(([name, color]) => `<span data-station="${name}"><i style="background:${color}"></i>${name} <b></b></span>`).join("")}</div>
    <svg class="chart" viewBox="0 0 1000 300" preserveAspectRatio="none" role="img" aria-label="Temperature of three stations">
      <defs><clipPath id="past"><rect y="0" height="300"/></clipPath></defs>
      ${lines("later")}<g clip-path="url(#past)">${lines("")}</g><line y1="0" y2="300"/>
    </svg>
  </div>`);
  const past = page.querySelector("rect");
  const now = page.querySelector("line");
  const numbers = page.querySelectorAll("b");
  return {
    page,
    follow(time, start, length) {
      const at = shareOf(time);
      const from = Math.max(shareOf(start), length ? at - length / (DAY[1] - DAY[0]) : 0);
      past.setAttribute("x", from * 1000);
      past.setAttribute("width", Math.max(0, at - from) * 1000);
      now.setAttribute("x1", at * 1000);
      now.setAttribute("x2", at * 1000);
      for (const [index, [, , shift]] of STATIONS.entries())
        numbers[index].textContent = `${(valueAt(at * COUNT, shift) * 30 - 5).toFixed(1)} °C`;
    },
  };
};

export const draw = (stage, options, query) => {
  const { page, follow } = app();
  const bars = Array.from({ length: 96 }, (_, index) => 20 + 75 * valueAt(index * 3, 0.6));
  const player = make(`<div class="player" role="group" aria-label="Player">
    <div class="rows">
      <div class="period">
        <div class="fields"></div>
        <div class="own">
          <cuttle-menu>
            <cuttle-button slot="trigger" variant="outline" size="small">${icon("layers", "start")}Stations</cuttle-button>
            ${STATIONS.map(([name]) => `<cuttle-menu-item type="checkbox" checked value="${name}">${name}</cuttle-menu-item>`).join("")}
          </cuttle-menu>
          <cuttle-menu align="end">
            <cuttle-button slot="trigger" variant="outline" size="small">${icon("bell", "start")}Go to an alert</cuttle-button>
            ${ALERTS.map(({ time, text }) => `<cuttle-menu-item value="${time}">${text}<span slot="end">${new Date(time).toLocaleTimeString("en-GB", { timeStyle: "short" })}</span></cuttle-menu-item>`).join("")}
          </cuttle-menu>
        </div>
      </div>
      <div><div class="timeline big">
        <div class="plot">${bars.map((height) => `<i style="height:${height}%"></i>`).join("")}</div>
        <div class="window-length"></div>
        <div class="range"></div>
        ${ALERTS.map(({ time }) => `<span class="mark" style="--at:${percent(shareOf(time))}"></span>`).join("")}
        ${[3, 6, 9, 12, 15, 18, 21].map((hour) => `<time style="--at:${(hour / 24) * 100}%">${String(hour).padStart(2, "0")}:00</time>`).join("")}
        <div class="edge" role="slider" tabindex="0" aria-label="Start of the period" data-drag="start"></div>
        <div class="edge" role="slider" tabindex="0" aria-label="End of the period" data-drag="end"></div>
        <div class="head" role="slider" tabindex="0" aria-label="Time" data-drag="time"></div>
      </div></div>
    </div>
    <div class="bar">
      <div class="buttons">
        ${button("back", "To the start", 'class="optional" data-go="start"')}
        ${button("stepBack", "One step back", 'class="optional" data-step="-1"')}
        <cuttle-button intent="primary" icon-only data-play></cuttle-button>
        ${button("stepForward", "One step on", 'class="optional" data-step="1"')}
        ${button("forward", "To the end", 'class="optional" data-go="end"')}
        ${button("loop", "Start again at the end", 'class="only-open" data-loop')}
      </div>
      <span class="clock"></span>
      <div class="timeline"><div class="track"><div class="done"></div></div>
        <div class="head" role="slider" tabindex="0" aria-label="Time" data-drag="time"></div></div>
      <span class="space"></span>
      <cuttle-menu class="only-open" align="end">
        <cuttle-button slot="trigger" variant="text" intent="neutral" data-shown></cuttle-button>
        ${[
          [0, "All until now"],
          [1, "The last hour"],
          [3, "The last 3 hours"],
        ]
          .map(
            ([hours, text]) =>
              `<cuttle-menu-item type="radio" value="${hours}" ${hours ? "" : "checked"}>${text}</cuttle-menu-item>`,
          )
          .join("")}
      </cuttle-menu>
      <cuttle-menu align="end" data-speeds>
        <cuttle-button slot="trigger" variant="text" intent="neutral" data-speed></cuttle-button>
        ${Object.entries(SPEEDS)
          .map(
            ([speed, [text]]) =>
              `<cuttle-menu-item type="radio" value="${speed}">${text}</cuttle-menu-item>`,
          )
          .join("")}
      </cuttle-menu>
      ${button("up", "Open the player", "data-open-player")}
    </div>
  </div>`);
  const box = make('<div class="window"></div>');
  box.append(page, player);
  stage.append(box);
  const find = (selector) => player.querySelector(selector);

  const state = {
    start: DAY[0] + 4 * HOUR,
    end: DAY[0] + 20 * HOUR,
    time: DAY[0] + 9.5 * HOUR,
    speed: 1_800_000,
    playing: false,
    loop: false,
    hours: 0,
  };
  const fields = {};
  const show = () => {
    const { start, end, time, playing, hours } = state;
    follow(time, start, hours * HOUR);
    find(".clock").textContent = clockOf(time);
    find(".done").style.width = percent(shareOf(time, [start, end]));
    find(".bar .head").style.setProperty("--at", percent(shareOf(time, [start, end])));
    find(".big .head").style.setProperty("--at", percent(shareOf(time)));
    const [first, last] = player.querySelectorAll(".edge");
    first.style.setProperty("--at", percent(shareOf(start)));
    last.style.setProperty("--at", percent(shareOf(end)));
    const big = find(".big");
    big.style.setProperty("--from", percent(shareOf(start)));
    big.style.setProperty("--to", percent(shareOf(end)));
    for (const [index, bar] of [...find(".plot").children].entries()) {
      const at = DAY[0] + (index / 96) * 24 * HOUR;
      bar.toggleAttribute("data-in", at >= start && at < end);
    }
    const shown = find(".window-length");
    const from = hours ? Math.max(start, time - hours * HOUR) : start;
    shown.style.left = percent(shareOf(from));
    shown.style.width = percent(shareOf(time) - shareOf(from));
    const text = [
      [first, start],
      [last, end],
      [find(".big .head"), time],
      [find(".bar .head"), time],
    ];
    for (const [slider, value] of text) {
      slider.ariaValueMin = String(slider.dataset.drag === "time" ? start : DAY[0]);
      slider.ariaValueMax = String(slider.dataset.drag === "time" ? end : DAY[1]);
      slider.ariaValueNow = String(Math.round(value));
      slider.ariaValueText = clockOf(value);
    }
    if (player.dataset.playing !== String(playing)) {
      player.dataset.playing = String(playing);
      const play = find("[data-play]");
      play.innerHTML = icon(playing ? "pause" : "play");
      play.setAttribute("aria-label", playing ? "Pause" : "Play");
    }
  };
  const limit = (time) => Math.min(state.end, Math.max(state.start, time));
  const set = (name, value) => {
    const [start, end] = DAY;
    if (name === "start") state.start = Math.min(state.end - 15 * MINUTE, Math.max(start, value));
    else if (name === "end") state.end = Math.max(state.start + 15 * MINUTE, Math.min(end, value));
    else state.time = value;
    state.time = limit(state.time);
    if (name !== "time") fields[name].value = momentOf(state[name]);
    show();
  };
  for (const [name, label] of [
    ["start", "From"],
    ["end", "To"],
  ]) {
    const field = make(
      `<cuttle-date-time-picker label="${label}" size="small" value="${momentOf(state[name])}" min="${momentOf(DAY[0])}" max="${momentOf(DAY[1])}"></cuttle-date-time-picker>`,
    );
    field.addEventListener("change", () => {
      if (field.value && field.validity.valid) set(name, new Date(field.value).getTime());
    });
    fields[name] = field;
    find(".fields").append(fields[name]);
  }

  // The clock. It counts the time that has gone by, so a slow computer skips and does not lag. A tab
  // that was hidden goes on where it was, and does not jump.
  let last = 0;
  const tick = (now) => {
    if (!state.playing) return;
    const next = state.time + (Math.min(now - last, 250) / 1000) * state.speed;
    last = now;
    if (next < state.end) state.time = next;
    else if (state.loop) state.time = state.start;
    else {
      state.time = state.end;
      state.playing = false;
    }
    show();
    requestAnimationFrame(tick);
  };
  const play = (on) => {
    if (on && state.time >= state.end) state.time = state.start;
    state.playing = on;
    last = performance.now();
    show();
    if (on) requestAnimationFrame(tick);
  };

  find("[data-play]").addEventListener("click", () => play(!state.playing));
  const loop = find("[data-loop]");
  loop.addEventListener("click", () => {
    state.loop = !state.loop;
    loop.active = state.loop;
  });
  const opener = find("[data-open-player]");
  const open = (on) => {
    player.toggleAttribute("data-open", on);
    opener.innerHTML = icon(on ? "down" : "up");
    opener.setAttribute("aria-expanded", String(on));
  };
  opener.addEventListener("click", () => open(!player.hasAttribute("data-open")));
  for (const one of player.querySelectorAll("[data-go]"))
    one.addEventListener("click", () => set("time", state[one.dataset.go]));
  for (const one of player.querySelectorAll("[data-step]"))
    one.addEventListener("click", () =>
      set("time", state.time + Number(one.dataset.step) * 5 * MINUTE),
    );

  for (const line of player.querySelectorAll(".timeline")) {
    const timeOf = ({ clientX }) => {
      const { left, width } = line.getBoundingClientRect();
      const [from, to] = line.matches(".big") ? DAY : [state.start, state.end];
      return from + Math.min(1, Math.max(0, (clientX - left) / width)) * (to - from);
    };
    line.addEventListener("pointerdown", (event) => {
      const name = event.target.dataset.drag ?? "time";
      line.setPointerCapture(event.pointerId);
      const move = (moved) => set(name, timeOf(moved));
      if (!event.target.dataset.drag) move(event);
      line.addEventListener("pointermove", move);
      line.addEventListener("lostpointercapture", () =>
        line.removeEventListener("pointermove", move),
      );
    });
    line.addEventListener("keydown", (event) => {
      const name = event.target.dataset.drag;
      const step = { ArrowLeft: -5, ArrowRight: 5, PageDown: -60, PageUp: 60 }[event.key];
      if (!name || !step) return;
      event.preventDefault();
      set(name, state[name] + step * MINUTE);
    });
  }

  const speeds = find("[data-speeds]");
  const chooseSpeed = (speed) => {
    state.speed = Number(speed);
    const [long, short] = SPEEDS[speed];
    find("[data-speed]").textContent = speed === "1000" ? long : short;
    find("[data-speed]").title = long;
    for (const item of speeds.querySelectorAll("cuttle-menu-item"))
      item.checked = item.value === String(speed);
  };
  speeds.addEventListener("cuttle-select", ({ detail }) => chooseSpeed(detail.value));
  chooseSpeed(String(state.speed));
  const shown = find("[data-shown]").parentElement;
  const chooseShown = (hours) => {
    state.hours = Number(hours);
    for (const item of shown.querySelectorAll("cuttle-menu-item")) {
      item.checked = item.value === String(hours);
      if (item.checked) find("[data-shown]").textContent = item.textContent;
    }
    show();
  };
  shown.addEventListener("cuttle-select", ({ detail }) => chooseShown(detail.value));
  chooseShown(0);

  // The menus of the app.
  const [stations, alerts] = player.querySelectorAll(".own cuttle-menu");
  stations.addEventListener("cuttle-select", () =>
    requestAnimationFrame(() => {
      for (const item of stations.querySelectorAll("cuttle-menu-item")) {
        const index = STATIONS.findIndex(([name]) => name === item.value);
        const [, color] = STATIONS[index];
        for (const path of page.querySelectorAll(`path[stroke="${color}"]`))
          path.style.display = item.checked ? "" : "none";
        page.querySelector(`[data-station="${item.value}"]`).hidden = !item.checked;
      }
    }),
  );
  alerts.addEventListener("cuttle-select", ({ detail }) => set("time", Number(detail.value)));

  options.append(
    choice("Form", { closed: "Closed", open: "Open" }, query.get("form") ?? "open", (form) =>
      open(form === "open"),
    ),
    choice(
      "Size",
      { medium: "Normal", skinny: "Skinny" },
      query.get("size") ?? "medium",
      (size) => {
        const skinny = size === "skinny";
        player.toggleAttribute("data-skinny", skinny);
        for (const one of player.querySelectorAll(".bar cuttle-button")) {
          one.size = skinny ? "extra-small" : "small";
        }
      },
    ),
  );
  const marked = make("<cuttle-switch>Show what the app adds</cuttle-switch>");
  marked.addEventListener("change", () => player.toggleAttribute("data-marked", marked.checked));
  options.append(marked);
  show();
};
