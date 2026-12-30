# Plan: a player for data

Status: **proposed, and waits for the maintainer.** A working draft is in `demo/drafts/`, under "Player".

A clock that goes through a period, and the charts, maps and tables of an app follow it. The reader chooses the start and the end, presses play, and sees how the data changes. It is not for video.

## What others do

Read in their documentation and source in December 2026.

|                          | CesiumJS               | ArcGIS Time Bar               | kepler.gl                       | Leaflet.TimeDimension | Rerun                  |
| ------------------------ | ---------------------- | ----------------------------- | ------------------------------- | --------------------- | ---------------------- |
| License                  | Apache 2.0             | Not open source               | MIT                             | MIT                   | MIT or Apache 2.0      |
| What it shows            | One moment             | A moment, or a growing period | A moving or a growing period    | Steps                 | A moment, and a period |
| Speed                    | Times real time        | Milliseconds for a step       | Times one trip through it all   | Steps in a second     | Times real time        |
| Waits for data           | Yes                    | Yes                           | Not found                       | Yes                   | Yes                    |
| The data on the timeline | Lines, and it can zoom | Own marks                     | Bars or a line, and it can zoom | No                    | How much there is      |
| An app adds its own      | Not found              | Slots                         | Not documented                  | Not found             | Not found              |

**What we learn from them:**

- **None shows the speed as time per second.** "1 hour per second" says at once how long a day takes. "3600×" does not.
- **Pressing play is not the same as moving on.** Cesium keeps them apart, so that a player that waits for data still plays, and goes on by itself.
- **A tab in the background** gets no frames. Readers of Cesium report that the clock [has jumped ahead](https://community.cesium.com/t/cesium-entity-animation-did-not-pause-as-expected-when-the-browser-tab-was-covered-by-other-active-tabs/18041) when they come back.
- **The keyboard** [does not work](https://github.com/socib/Leaflet.TimeDimension/issues/211) on the timeline of Leaflet.TimeDimension.

## What it looks like in a page

```html
<cuttle-player label="Measurements" speed="1800" loop>
  <cuttle-menu slot="tools">
    <cuttle-button slot="trigger" variant="outline" size="small">Stations</cuttle-button>
    <cuttle-menu-item type="checkbox" checked>Harbor</cuttle-menu-item>
  </cuttle-menu>
</cuttle-player>

<script type="module">
  const player = document.querySelector("cuttle-player");
  player.min = Date.parse("2026-12-29T00:00Z");
  player.max = Date.parse("2026-12-30T00:00Z");
  player.addEventListener("cuttle-time", ({ detail }) => {
    chart.showUntil(detail.time);
  });
</script>
```

## What it does

**Closed,** it is one bar: play, the time, a line to drag, and the speed. Skinny, it is 32px high.

**Open,** it has more, above that bar:

- **From and to:** two fields for a date and a time
- **The timeline:** all the time that there is data for, with the period in it. The reader drags its two edges, and the clock. An app can give it **bars** that show how much there is, and **marks** for what happened
- **Buttons** for the start, the end, one step back or on, and starting again at the end
- **What shows:** all from the start until now, or only the last hour, for example
- **What the app adds**

### What an app adds

An app puts its own menus and controls in three slots:

| Slot      | Where                                                | Shows     |
| --------- | ---------------------------------------------------- | --------- |
| `tools`   | At the right of the period: menus, buttons, a switch | When open |
| `content` | A line of its own above the timeline, for anything   | When open |
| `end`     | In the bar, before the speed                         | Always    |

What is in `tools` goes on to the next line when there is no room.

### The clock

- **`speed`** is how much faster than real time it goes: `3600` is one hour in a second. The player writes it as "1 h/s", and in full in its menu. `speeds` is the list to choose from.
- **It counts the time that has gone by,** and not the frames. So it is as fast on every screen, and a slow app skips something and does not fall behind.
- **It rests while its tab is hidden,** and goes on where it was.
- **It waits for data:** while the app sets `waiting`, the clock stands still and shows that it loads. It goes on by itself.
- **It never starts by itself.** An app can call `play()`.
- **The last moment is always sent,** also when a frame would skip it.

## API

| Property               | What it is                                                                     |
| ---------------------- | ------------------------------------------------------------------------------ |
| `min`, `max`           | All the time that there is data for. Times are timestamps, as in the data grid |
| `start`, `end`         | The period. Without them, all of it                                            |
| `time`                 | The clock. An app can set it, also while it plays                              |
| `speed`, `speeds`      | See above                                                                      |
| `step`                 | How far one step goes, and an arrow key                                        |
| `span`, `spans`        | How much before the clock shows: `0` for all of it, or a time such as one hour |
| `playing`, `waiting`   | Whether it plays, and whether it waits for data                                |
| `loop`, `open`, `size` | Whether it starts again, whether it is open, and `small` for skinny            |
| `bars`, `marks`        | What to draw on the timeline                                                   |
| `time-zone`, `locale`  | As in the data grid                                                            |

| Event                         | When                                                                                                                                    |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `cuttle-time`                 | The clock has moved, by playing or by the reader. Once for a frame at most. `detail` has `time`, and `from` for where what shows begins |
| `change`                      | The reader has chosen another period, and let go                                                                                        |
| `cuttle-play`, `cuttle-pause` | It starts or stops. An app can stop `cuttle-play`, for example to load something first                                                  |
| `cuttle-open`, `cuttle-close` | It opens or closes                                                                                                                      |

Methods: `play()` and `pause()`. Every text can be another one, for other languages.

## Keyboard and screen reader

- The clock and the two edges are sliders. Arrows go one step, Page up and Page down a larger one, and Home and End to the ends.
- **A slider says its time in words,** as in the [example of the W3C](https://www.w3.org/WAI/ARIA/apg/patterns/slider/examples/slider-seek/).
- **A screen reader does not hear the clock while it plays,** because it would never be quiet. It hears the time when it pauses.
- Sliders are [hard to use](https://www.w3.org/WAI/ARIA/apg/patterns/slider/) with a screen reader on some touch screens. The buttons for one step and the two fields do the same without dragging.
- No key works outside of the player, so that it never takes one from the app.

## The look

No framework has one, so it is made from the parts of each: its buttons, fields, menus and slider. In Material 3 and iOS it is a card that floats at the bottom, and in the others a bar that is attached to it. The page decides where it goes.

## Steps

1. **The clock and the bar:** playing, the speed, the line, skinny, and waiting for data
2. **The open form:** the timeline with its edges, the fields and the slots for the app. It loads when it is opened for the first time
3. **Bars and marks on the timeline,** and what shows
4. **The playground, a guide with a chart and a table that follow, the types for React and a changeset.** The draft goes away

It needs [the date and time field](date-time-picker.md) and [the extra small buttons](bars.md) first.

## Not in this plan

- **Live data,** that goes on while new data comes in. It only adds to the API, as another end for the period
- **Zooming in on the timeline**
- **Playing backwards**
- **The charts and maps themselves**

## For the maintainer to decide

1. **Where the menus of an app go:** in the open form, at the right of the period. The switch in the draft shows the place.
2. **"Users who add their own menus"** are the developers who make an app with it. A reader who puts together their own menu while using the app would be something else, and much larger.
3. **What shows** is everything since the start, unless the reader chooses otherwise.
4. **Live data** comes later.
