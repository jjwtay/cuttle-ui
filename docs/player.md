# The Player

`<cuttle-player>` is a clock that goes through a period of data. The reader presses play, and the charts, maps and tables of your app follow. The [playground](https://jjwtay.github.io/cuttle-ui/demo/playground/index.html?component=player) has live examples of everything on this page.

```html
<cuttle-player label="Measurements" speed="3600"></cuttle-player>

<script type="module">
  import "cuttle-ui/player.js";

  const player = document.querySelector("cuttle-player");
  player.min = Date.parse("2026-12-29T00:00Z");
  player.max = Date.parse("2026-12-30T00:00Z");
  player.addEventListener("cuttle-time", ({ detail }) => {
    chart.show(detail.from, detail.time);
  });
</script>
```

- **All times are timestamps,** in milliseconds since 1970, as `Date.now()` gives them.
- **`min` and `max` are all the time that you have data for.** The reader chooses a period in it, which is `start` to `end`. You can set those too.
- **`cuttle-time` comes when the clock has moved,** by itself or by the reader. It does not come when your page sets `time`. So draw the first moment yourself, and what you set.
- **It never plays by itself.** Call `play()` for that, and `pause()` to stop it.
- **Your page says where it goes.** For the bottom of the window, use `position: sticky; bottom: 0`, or put it last in a flex column.

## A chart and a table that follow

Our own [chart](./charts.md#with-the-player) follows it with two lines of code. This is how to do it with a drawing of your own.

While it plays, `cuttle-time` comes once for each frame, about 60 times in a second. Do little then: draw the chart once, and only move what covers it.

```html
<svg viewBox="0 0 1440 100" preserveAspectRatio="none">
  <path class="all" d="…" />
  <path class="past" d="…" />
</svg>
<p>Now: <output></output></p>
<cuttle-player></cuttle-player>
```

```js
const past = document.querySelector(".past");
const now = document.querySelector("output");
const partOf = (time) => (100 * (time - player.min)) / (player.max - player.min);

const show = (from, time) => {
  // The line is drawn already. This only shows a part of it.
  past.style.clipPath = `inset(0 ${100 - partOf(time)}% 0 ${partOf(from)}%)`;
  now.textContent = valueAt(time).toFixed(1);
};
player.addEventListener("cuttle-time", ({ detail }) => show(detail.from, detail.time));
show(player.from, player.min);
```

A table that is long, or a map with many points, is too much for every frame. Then only draw it when there is something new to show:

```js
let last;
player.addEventListener("cuttle-time", ({ detail }) => {
  const minute = Math.floor(detail.time / 60_000);
  if (minute === last) return;
  last = minute;
  grid.rows = rowsUntil(detail.time);
});
```

When your page is slow, the clock skips something. It does not fall behind.

## The speed

`speed` is how much faster than real time it goes, so `3600` is one hour in a second. The reader sees it as "1 hr/s". `speeds` has the choices:

```js
player.speeds = [1, 60, 3600, 24 * 3600]; // Real time, and a minute, an hour and a day in a second
```

`step` is how far the arrow keys and the buttons for one step go, in milliseconds. It is also the shortest period. Without it, the player takes a round time that fits your data.

## When it is open

The reader opens it with the arrow at its end, or your page with `open`. Then it also has two fields for the period, and the timeline:

```js
// How much data there is, for equal parts of all the time
player.bars = [4, 9, 12, 7, 3];
// What happened. A press on one brings the clock there
player.marks = [
  { time: Date.parse("2026-12-29T05:12Z"), label: "Harbor: no signal" },
  { time: Date.parse("2026-12-29T11:36Z"), label: "Hill: over the limit", intent: "warning" },
];
// What the reader can choose to see: all from the start, or only the last hour or three hours
player.spans = [0, 3_600_000, 3 * 3_600_000];
```

With `spans`, `from` in `cuttle-time` says where what shows begins. Without them it is always the start of the period.

`cuttle-period` comes when the reader has chosen another period and let go, with its `start` and `end`. That is the moment to load data for it.

### Menus of your own

| Slot      | Where                                                | Shows     |
| --------- | ---------------------------------------------------- | --------- |
| `tools`   | At the end of the period: menus, buttons, a switch   | When open |
| `content` | A line of its own above the timeline, for anything   | When open |
| `end`     | In the bar, before the speed. A button gets its size | Always    |

```html
<cuttle-player open>
  <cuttle-menu slot="tools">
    <cuttle-button slot="trigger" variant="outline" size="small">Stations</cuttle-button>
    <cuttle-menu-item type="checkbox" checked value="harbor">Harbor</cuttle-menu-item>
    <cuttle-menu-item type="checkbox" checked value="hill">Hill</cuttle-menu-item>
  </cuttle-menu>
</cuttle-player>
```

They are your own elements, and have their own events. The player does nothing with them.

## Data that is still to come

Set `waiting` while you load. The clock stands still and shows that it loads, and it goes on by itself after that:

```js
player.addEventListener("cuttle-time", async ({ detail }) => {
  if (hasDataFor(detail.time) || player.waiting) return;
  player.waiting = true;
  await load(detail.time);
  player.waiting = false;
});
```

To load something before it plays at all, stop `cuttle-play` with `preventDefault()`, and call `play()` later.

The clock also rests while the tab of the reader is hidden, and goes on where it was.

## Skinny

`size="small"` makes it 32px high, with buttons of 24px. That is for a mouse, and not for a phone.

## Other languages

The times, the speeds and the fields follow the `locale`, or the language of the page. `time-zone` is for the times, such as `Europe/Oslo`. Without it, they are those of the reader. The other texts are in `labels`:

```js
player.labels = { play: "Spill av", from: "Fra", to: "Til", last: "Siste {length}" };
```

## Keyboard and screen readers

- **The clock and the two edges of the period are sliders.** The arrow keys go one step, Page up and Page down ten, and Home and End to the ends.
- **A screen reader does not hear the time while it plays,** because it would never be quiet. It hears it when the player stops.
- **No key works outside of the player.** For your own, such as the space bar, call `play()` and `pause()`.
