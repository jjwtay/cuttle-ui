# cuttle-ui

## 0.5.0

**Docs for AI, in the package.** Of the components only the carousel has changed, with two corrections, so there is nothing to do when you update.

### New

- **A start page for AI,** `node_modules/cuttle-ui/ai/index.md`: how to load the library, what is the same in every component, forms, and which component is for what. An AI that builds with cuttle-ui no longer has to look for that in the types and in our code.
- **A short page for each component,** with examples, and with all its attributes, properties, events, slots, parts and states. The guides are beside them.
- **The same online,** in [llms.txt](https://jjwtay.github.io/cuttle-ui/llms.txt).

To use them, tell your AI: "Read `node_modules/cuttle-ui/ai/index.md` before you use cuttle-ui." [More about that](https://jjwtay.github.io/cuttle-ui/getting-started#with-an-ai)

In a small test, an AI needed 28% fewer tokens for a page than with 0.4.0. It was one try for each of five pages, so take it as a direction and not as a promise.

### Better

- **The README is less than half as long.** The events are a list instead of a wide table, which left out what three events of the ribbon say.
- **The links in the README also work** in the package and on npm.

### Fixed

- **A carousel goes on when its size changes on the way.** In Firefox it could jump back to where it was, also when only its height changed.
- **A carousel no longer causes an error on a page that watches its own size,** such as one in a frame that reports its height: "ResizeObserver loop completed with undelivered notifications".

## 0.4.0

**Charts, that look like the rest of your theme.** There are 55 components now. Nothing looks different after the update, until you use something new.

### New

- **Sparkline,** `<cuttle-sparkline>`: where a number is going, as a line, an area or bars in the size of a word. It is for in a card, a text or a table, and it can be the component of a cell in the data grid.
- **Meter,** `<cuttle-meter>`: a value in a range, such as how full a disk is, as a bar or as an arc. Its `limits` change the color and say in words what that means. With `segments` it is a bar with several parts and a legend.
- **Chart,** `<cuttle-chart>`: lines, areas, bars and dots, also together, beside or on each other. The reader hides series in the legend, sees the values with the mouse, a finger or the arrow keys, and gets a table of everything. It can follow the player.
- **Donut,** `<cuttle-donut>`: the parts of a whole, as a donut or as a pie, with a legend that has every value and its share. With `other-below` small parts go together.
- **Eight colors for the series in a chart,** `--cuttle-color-series-1` to `--cuttle-color-series-8`, in every color theme. Neighbors look different, also to somebody who does not see red or green. A color theme of your own can set them with `series`, and gets those of the library without it.
- **[A guide for charts](https://jjwtay.github.io/cuttle-ui/charts),** with examples to copy.

### The chart and the donut need another package

They use [d3](https://d3js.org), which is not in our package. Only an app that shows one of these two installs it:

| Widget           | Install                         |
| ---------------- | ------------------------------- |
| `<cuttle-chart>` | `npm install d3-shape d3-array` |
| `<cuttle-donut>` | `npm install d3-shape`          |

Without a build step it also goes in the import map. [The guide](https://jjwtay.github.io/cuttle-ui/charts#what-the-chart-and-the-donut-need) has the lines to copy. Everything else works without d3.

The charts work with a keyboard and have texts for a screen reader, but nobody has tried them with a real screen reader yet.

## 0.3.0

**Widgets for a finger, that also work with a mouse, a keyboard and a screen reader.** There are 51 components now. Nothing looks different after the update, until you use something new.

### New

- **Swipe actions,** `<cuttle-swipe>`: a row with buttons behind it, for a finger that goes to the side. A menu with three dots has the same buttons for everybody else. With `full-swipe` one of them happens at once when the row goes all the way, and with `removes` the row then closes.
- **Pull to refresh,** `<cuttle-refresh>`: pull a list down to load it again. The page listens to `cuttle-refresh`, and sets `loading` to false when it is done.
- **Bottom sheet,** `<cuttle-sheet>`: a sheet at the bottom of a page that stops at some heights, while the page beside it stays usable.
- **Carousel,** `<cuttle-carousel>`: pictures or cards beside each other, one at a time or several. It never moves by itself.
- **A menu can come from the bottom of the window,** with `from-bottom="phone"` or `from-bottom="always"`. With `hold-for` it opens when a reader holds something down.
- **A guide for motion [from page to page](https://jjwtay.github.io/cuttle-ui/page-transitions),** with CSS to copy. Browsers do this themselves, so there is no component for it.

A mouse only swipes a row or pulls a list with the attribute `mouse`, because a reader could not select a text then. These widgets were tried with real touches in a browser, and not on a phone yet.

### Fixed

- **The Back button in a menu shows that it is pressed,** as everything else does.

## 0.2.0

**Color pickers, and six designs to choose a time from.** There are 47 components now.

### What looks different after the update

- **The time picker and the date and time picker show tiles,** with all hours and minutes at once, and wheels on a phone. To keep the lists of version 0.1.0, write `time-view="columns"`.
- **The date and time picker has the tabs Day and Time** where there is no room for both beside each other. Before, the time was under the days, and a low window could cut it off.
- **Hours with AM and PM have no zero in front** where they are chosen: 9 AM, and not 09 AM. In the field it stays.

### New

- **Color picker,** `<cuttle-color-picker>`: a field with a color, to type or to choose. Its value is always a code such as `#2885fd`, and it takes part in forms. A page chooses one of six designs with `color-view`:
  - `area` has every color, with a slider for the hue. This is the standard.
  - `swatches` are a few ready colors, or your own.
  - `shades` are families of colors, each from light to dark.
  - `grid` has many colors at once.
  - `wheel` has all hues in a circle.
  - `sliders` are for red, green and blue, with their numbers.

  With `alpha` a color can let something through, and with `swatches` a page gives its own colors. In Chrome and Edge a reader can take a color from the screen.

- **Color panel,** `<cuttle-color-panel>`: the same designs without the field. It stays open on a page, or goes in a popover for a small button in a toolbar.
- **Six designs to choose a time from,** with `time-view`:
  - `tiles` has all hours and minutes at once.
  - `wheels` turn.
  - `clock` is a round one: first the hour, then the minute.
  - `list` has whole times, every half hour or another `list-step`. In the time picker one press is enough.
  - `arrows` are large numbers to type in, with arrows up and down.
  - `columns` are the lists of hours and minutes.

  They have the new attributes `time-view`, `list-step`, `time-label`, `later-label` and `earlier-label`, and `day-label` in the date and time picker. New slots are `hour` and `minute`, and in the date and time picker also `second`, `day` and `time`. The parts of the lists keep their names, and each design has some new ones, which the reference in the playground lists.

### Fixed

- **In high contrast mode, what is chosen can be read again,** in every theme. The colors of a theme could win from those of the system: on a chosen day, time, page, chip, toggle or date shortcut, on a checked radio button, and in the navigation on the page where we are. In some themes that was white on white.
- **Also in high contrast mode:** icons have the color of the text around them. The second line of a chosen row can be read, and a badge or a chip in it too. The circle in the play button of a player that waits for its data can be seen.
- **A theme of your own cannot get in the way of high contrast mode any more,** whatever selectors it has. Without that mode, nothing looks different.
- **The date picker, the time picker and the date and time picker can be emptied with `null`,** as some frameworks do. Before, their value stayed `null`, and typing in them could stop with an error.

## 0.1.0

The first version: 45 web components that take on the look of different UI frameworks. They work in plain HTML and in any framework, with an import map and no build step, or in a bundler.

Until version 1.0, names and looks can still change in a new minor version.

### Themes

- **Six looks:** Material 2, Material 3, Bootstrap, Tailwind (shadcn/ui), Fluent and iOS 26, each in light, dark and vibrant. The theme for iOS was only tried on a computer, and not on an iPhone yet.
- **Your own colors and look,** with variables, also for the spacing. The playground has an editor for them.
- **Everything that can be pressed looks pressed,** in every theme.

### Components

- **For every app:** buttons, fields to fill in, menus, dialogs, tabs, cards, alerts and more. The [guide](https://jjwtay.github.io/cuttle-ui/getting-started) lists all of them.
- **Data grid,** `<cuttle-data-grid>`: a table for many rows, of which only those in view are drawn. The reader sorts, filters, chooses rows, and moves, resizes, pins and hides columns. The rows can be on pages, or come from a server in parts.
- **Player,** `<cuttle-player>`: a clock that goes through a period, for the charts, maps and tables of an app.
- **Ribbon,** `<cuttle-ribbon>`: tabs with groups of commands, that get smaller by themselves in a narrow window.
- **Toolbar,** `<cuttle-toolbar>`: tools at any side of a page.
- **Tab bar,** `<cuttle-tab-bar>`: the main pages of an app at the bottom of a phone.
- **Tree view,** `<cuttle-tree>`: rows in rows that open and close, also from a server.
- **Combobox,** `<cuttle-combobox>`: a field to type in that finds one choice or several.
- **Dates and times:** a calendar, and fields for a day, a period, a time, and a day with a time.
- **For apps with little room:** extra small buttons and fields of 24px, and skinny bars of 32px.
- **For apps on a phone:** bars and popups keep away from the edges that the phone needs for itself.

### Changing them from a page

- **Parts, slots and states** for every icon, text and condition, such as `::part(label)` and `:state(open)`. What a page sets with `::part()` wins from the theme.
- **Custom events** that say what only our components do, such as `cuttle-close`. Many can be stopped.
- **Types for React 19,** in `cuttle-ui/react`, and a file for Angular forms to copy into an app.
