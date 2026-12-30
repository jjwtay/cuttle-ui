/** The examples of the player. */

/** The data of a day: a temperature for every ten minutes. */
const DATA = `  const HOUR = 3_600_000;
  const min = Date.parse("2026-12-29T00:00Z");
  const max = min + 24 * HOUR;
  const valueAt = (time, shift = 0) => {
    const hours = (time - min) / HOUR;
    return 9 + 6 * Math.sin(hours / 4 - 2 + shift) + Math.sin(hours * 2 + shift * 5);
  };
  // As a line in a drawing of 1440 by 100: one wide for a minute.
  const lineOf = (shift) =>
    "M" + Array.from({ length: 145 }, (_, index) =>
      index * 10 + " " + (100 - valueAt(min + index * HOUR / 6, shift) * 5)).join("L");`;
const CHART = `  svg { display: block; width: 100%; height: 160px; }
  path { fill: none; stroke: var(--color, var(--cuttle-color-primary-text)); stroke-width: 2; vector-effect: non-scaling-stroke; }
  .later { opacity: 0.25; }`;
/** Shows the part of the lines between two times, and all of them faintly. */
const FOLLOW = `  const past = document.querySelector(".past");
  const partOf = (time) => (100 * (time - min)) / (max - min);
  const show = (from, time) => {
    past.style.clipPath = \`inset(0 \${100 - partOf(time)}% 0 \${partOf(from)}%)\`;`;

export const player = {
  name: "player",
  title: "Player",
  category: "Data",
  text: "A clock that goes through a period, for the charts, maps and tables of an app. It is not for video.",
  examples: [
    {
      title: "Basic",
      text: "Press play. The player says the time in each frame, and your page shows what belongs to it. Drag the handle, or go with the arrow keys.",
      height: 300,
      code: `<style>
${CHART}
  output { display: block; padding: 8px 0; font: 600 20px var(--cuttle-font-family); }
</style>

<output></output>
<svg viewBox="0 0 1440 100" preserveAspectRatio="none" role="img" aria-label="Temperature in one day">
  <path class="later" /><g class="past"><path /></g>
</svg>
<cuttle-player time-zone="UTC" speed="3600"></cuttle-player>

<script type="module">
${DATA}
  for (const path of document.querySelectorAll("path")) path.setAttribute("d", lineOf(0));

${FOLLOW}
    document.querySelector("output").textContent = valueAt(time).toFixed(1) + " °C";
  };
  const player = document.querySelector("cuttle-player");
  Object.assign(player, { min, max });
  player.addEventListener("cuttle-time", ({ detail }) => show(detail.from, detail.time));
  show(min, min);
</script>`,
    },
    {
      title: "Open, with the menus of your app",
      text: "The period has two fields, and two edges to drag. Your menus go in the slot tools. Your page also says what is on the timeline: how much data there is, and what happened. The chart and the table follow.",
      height: 640,
      code: `<style>
${CHART}
  body { display: grid; gap: 12px; }
  [data-station="harbor"] { --color: var(--cuttle-color-primary-text); }
  [data-station="hill"] { --color: var(--cuttle-color-danger-text); }
  th i { display: inline-block; width: 16px; margin-inline-end: 8px; border-top: 3px solid var(--color); vertical-align: middle; }
</style>

<svg viewBox="0 0 1440 100" preserveAspectRatio="none" role="img" aria-label="Temperature of two stations in one day">
  <g class="later"><path data-station="harbor" /><path data-station="hill" /></g>
  <g class="past"><path data-station="harbor" /><path data-station="hill" /></g>
</svg>
<cuttle-table>
  <table>
    <thead><tr><th>Station</th><th>Now</th><th>Highest until now</th></tr></thead>
    <tbody>
      <tr data-station="harbor"><th scope="row"><i></i>Harbor</th><td></td><td></td></tr>
      <tr data-station="hill"><th scope="row"><i></i>Hill</th><td></td><td></td></tr>
    </tbody>
  </table>
</cuttle-table>
<cuttle-player open loop time-zone="UTC" speed="1800">
  <cuttle-menu slot="tools" id="stations">
    <cuttle-button slot="trigger" variant="outline" size="small">Stations</cuttle-button>
    <cuttle-menu-item type="checkbox" checked value="harbor">Harbor</cuttle-menu-item>
    <cuttle-menu-item type="checkbox" checked value="hill">Hill</cuttle-menu-item>
  </cuttle-menu>
  <cuttle-menu slot="tools" id="alerts" align="end">
    <cuttle-button slot="trigger" variant="outline" size="small">Go to an alert</cuttle-button>
  </cuttle-menu>
</cuttle-player>

<script type="module">
${DATA}
  const SHIFTS = { harbor: 0, hill: 1.2 };
  for (const path of document.querySelectorAll("path"))
    path.setAttribute("d", lineOf(SHIFTS[path.dataset.station]));

${FOLLOW}
    for (const row of document.querySelectorAll("tbody tr")) {
      const shift = SHIFTS[row.dataset.station];
      let highest = valueAt(time, shift);
      for (let at = from; at <= time; at += HOUR / 6) highest = Math.max(highest, valueAt(at, shift));
      const [now, high] = row.querySelectorAll("td");
      now.textContent = valueAt(time, shift).toFixed(1) + " °C";
      high.textContent = highest.toFixed(1) + " °C";
    }
  };
  const player = document.querySelector("cuttle-player");
  const [start, end, time] = [4, 20, 9.5].map((hours) => min + hours * HOUR);
  Object.assign(player, {
    ...{ min, max, start, end, time },
    // How much shows: all until now, or only the last hours.
    spans: [0, HOUR, 3 * HOUR],
    bars: Array.from({ length: 96 }, (_, index) => valueAt(min + index * HOUR / 4) + 4),
    marks: [
      { time: min + 5.2 * HOUR, label: "Harbor: no signal" },
      { time: min + 11.6 * HOUR, label: "Hill: over the limit", intent: "warning" },
    ],
  });
  player.addEventListener("cuttle-time", ({ detail }) => show(detail.from, detail.time));
  show(start, time);

  // The menus of the app.
  const alerts = document.querySelector("#alerts");
  for (const { time, label } of player.marks) {
    const item = document.createElement("cuttle-menu-item");
    alerts.append(Object.assign(item, { value: String(time), textContent: label }));
  }
  alerts.addEventListener("cuttle-select", ({ detail }) => {
    player.time = Number(detail.value);
    show(player.from, player.time);
  });
  document.querySelector("#stations").addEventListener("cuttle-select", ({ detail }) => {
    for (const one of document.querySelectorAll(\`[data-station="\${detail.value}"]\`))
      one.style.display = detail.checked ? "" : "none";
  });
</script>`,
    },
    {
      title: "Skinny",
      text: "With the size small it is 32px high. What is in the slot end is in the bar, and gets the size of the other buttons. Your page says where the player is, such as at the bottom.",
      height: 260,
      code: `<style>
  body { display: flex; flex-direction: column; height: 220px; margin: 0; }
  main { flex: 1; padding: 16px; }
</style>

<main>The page of the app</main>
<cuttle-player size="small" time-zone="UTC" speed="3600">
  <cuttle-button slot="end" variant="text">Report</cuttle-button>
</cuttle-player>

<script type="module">
  const player = document.querySelector("cuttle-player");
  player.min = Date.parse("2026-12-29T00:00Z");
  player.max = Date.parse("2026-12-30T00:00Z");
</script>`,
    },
    {
      title: "Waiting for data",
      text: "Set waiting while your page loads what comes next. The clock stands still, and goes on by itself. Here every six hours take a second and a half to load.",
      code: `<cuttle-player time-zone="UTC" speed="7200"></cuttle-player>

<script type="module">
  const HOUR = 3_600_000;
  const player = document.querySelector("cuttle-player");
  player.min = Date.parse("2026-12-29T00:00Z");
  player.max = player.min + 24 * HOUR;

  const loaded = new Set([0]);
  player.addEventListener("cuttle-time", async ({ detail }) => {
    const part = Math.floor((detail.time - player.min) / (6 * HOUR));
    if (loaded.has(part)) return;
    loaded.add(part);
    player.waiting = true;
    await new Promise((done) => setTimeout(done, 1500)); // In an app: await fetch(…)
    player.waiting = false;
  });
</script>`,
    },
    {
      title: "Another language",
      text: "The times, the speeds and the fields follow the language. The other texts are in labels.",
      height: 460,
      code: `<cuttle-player open locale="nb" time-zone="Europe/Oslo" speed="1800" label="Avspiller"></cuttle-player>

<script type="module">
  const player = document.querySelector("cuttle-player");
  player.min = Date.parse("2026-12-28T23:00Z");
  player.max = Date.parse("2026-12-30T23:00Z");
  player.spans = [0, 3_600_000];
  player.labels = {
    play: "Spill av",
    pause: "Pause",
    toStart: "Til starten",
    toEnd: "Til slutten",
    back: "Ett steg tilbake",
    forward: "Ett steg frem",
    loop: "Start på nytt ved slutten",
    speed: "Hastighet",
    realTime: "Sanntid",
    from: "Fra",
    to: "Til",
    all: "Alt frem til nå",
    last: "Siste {length}",
  };
</script>`,
    },
  ],
};
