<h1 align="center">
  <!-- One image with its own background: GitHub picks <picture> sources by the
       color scheme of the system, which can differ from the GitHub theme. -->
  <img src="docs/public/logo-banner.svg" alt="Cuttle" height="120">
</h1>

**For AI:** read `node_modules/cuttle-ui/ai/index.md` instead of this file, or [the same online](https://jjwtay.github.io/cuttle-ui/llms.txt). It is short, and leads to a page for each component with examples and everything that it has.

Web components that take on the look of different UI frameworks. They work in plain HTML and in any framework, with an import map and no build step, or in a bundler.

The [documentation](https://jjwtay.github.io/cuttle-ui/) has the guides, and the [playground](https://jjwtay.github.io/cuttle-ui/demo/playground/index.html) shows every component live, with code that you can edit.

**This is an early version.** Until version 1.0, names and looks can still change in a new minor version. The [changelog](https://github.com/jjwtay/cuttle-ui/blob/main/CHANGELOG.md) says what is in each version, and [PLAN.md](https://github.com/jjwtay/cuttle-ui/blob/main/PLAN.md) what comes next.

- **Themes:** Material 2 (Material UI), Material 3, Bootstrap, Tailwind (shadcn/ui), Fluent and iOS. Each has the color themes light, dark and vibrant, and you can [make your own](https://jjwtay.github.io/cuttle-ui/custom-theme).
- **Actions:** button, button group
- **Forms:** text field, textarea, select, combobox, checkbox, radio group, switch, toggle group, slider, file field, calendar, date picker, date range picker, time picker, date and time picker, color picker, color panel
- **Navigation:** app bar, toolbar, ribbon, navigation, tab bar, breadcrumb, pagination, tabs, tree view
- **Popups:** dialog, drawer, popover, menu, tooltip
- **Touch:** swipe actions, pull to refresh, bottom sheet, carousel
- **Feedback:** alert, toast, progress, skeleton
- **Content:** accordion, avatar, badge, card, chip, divider, list, table
- **Data:** data grid, data tree, player
- **Charts:** sparkline, meter, chart, donut

## Try it

The [playground](https://jjwtay.github.io/cuttle-ui/demo/playground/index.html) is online. To help, see [Reviewing the Themes](https://jjwtay.github.io/cuttle-ui/review). To run it on your own computer, with Node.js 24 or newer:

```sh
npm ci
npm run build:originals # Once, for "Show original"
npm run playground
```

Open <http://localhost:4173/>. Every example is a live component with code that you can edit, and every page ends with the attributes, events, slots, parts and states of its component. The dropdowns change the theme of everything.

## Accessibility

The goal is WCAG 2.2 AA, with a keyboard, a screen reader and in Windows high contrast mode. Some widgets cannot do everything for every reader. [Accessibility](https://jjwtay.github.io/cuttle-ui/accessibility) says which ones, and what to do instead. The page of a component in the playground says it too.

## Use it

```sh
npm install cuttle-ui
```

In a page without a build step:

```html
<script type="importmap">
  { "imports": { "cuttle-ui/": "/node_modules/cuttle-ui/dist/" } }
</script>
<script type="module">
  import { setStyleTheme } from "cuttle-ui/theme.js";
  import { material2 } from "cuttle-ui/themes/material-2.js";
  import "cuttle-ui/button.js";

  setStyleTheme(material2);
</script>

<cuttle-button intent="primary">Save</cuttle-button>
```

- **Color themes:** put `data-cuttle-color="dark"` on `<html>`, or on any element for a dark section.
- **Your own colors and look:** see [Making a Theme](https://jjwtay.github.io/cuttle-ui/custom-theme).
- **React:** see [below](#use-it-in-react-19).
- **Angular, Vue and Svelte:** see [Using Cuttle in Your App](https://jjwtay.github.io/cuttle-ui/frameworks).
- **Fonts:** Material 2 and Material 3 use Roboto, which the page loads itself.

### Widgets that need another package

Only these need more than Cuttle, and everything else works without it. They are also marked in the playground:

| Widget           | Install                         |
| ---------------- | ------------------------------- |
| `<cuttle-chart>` | `npm install d3-shape d3-array` |
| `<cuttle-donut>` | `npm install d3-shape`          |

In a page without a build step, also add it to the import map. `d3-path` comes with `d3-shape`, and only the chart needs `d3-array`:

```html
<script type="importmap">
  {
    "imports": {
      "cuttle-ui/": "/node_modules/cuttle-ui/dist/",
      "d3-shape": "/node_modules/d3-shape/dist/d3-shape.mjs",
      "d3-path": "/node_modules/d3-path/dist/d3-path.mjs",
      "d3-array": "/node_modules/d3-array/dist/d3-array.mjs"
    }
  }
</script>
```

## Events

**Regular events** work as on any HTML element: `click`, `focus`, `keydown` and so on. Controls with a value also send `input` and `change`, as an `<input>` does.

Those of `<cuttle-data-tree>` also have a `detail`, because the data is in your app: the `row`, its `parents` and `index`, its new `state`, the `changes` with every row that changes by it, and the lists `checked` and `unchecked`.

**Custom events** say what only our components do. Their names start with `cuttle-`:

- **`cuttle-open`**
  - `<cuttle-dialog>`, `<cuttle-drawer>`, `<cuttle-sheet>`, `<cuttle-popover>`, `<cuttle-ribbon-group>`, `<cuttle-menu>`, `<cuttle-select>`, `<cuttle-combobox>`, `<cuttle-date-picker>`, `<cuttle-date-range-picker>`, `<cuttle-time-picker>`, `<cuttle-date-time-picker>`, `<cuttle-color-picker>`, `<cuttle-accordion-item>`, `<cuttle-nav-group>`, `<cuttle-player>`: It opens.
  - `<cuttle-tree>`: The reader opens a row. `detail.item` is the row.
  - `<cuttle-data-tree>`: The reader opens a row. `detail` has the `row`, which is your object, the `parents` around it from the top, and its `index` in the last one.
- **`cuttle-close`**
  - `<cuttle-popover>`, `<cuttle-ribbon-group>`, `<cuttle-menu>`, `<cuttle-select>`, `<cuttle-combobox>`, `<cuttle-date-picker>`, `<cuttle-date-range-picker>`, `<cuttle-time-picker>`, `<cuttle-date-time-picker>`, `<cuttle-color-picker>`, `<cuttle-accordion-item>`, `<cuttle-nav-group>`, `<cuttle-player>`, `<cuttle-toast>`: It closes.
  - `<cuttle-dialog>`, `<cuttle-drawer>`: The reader wants to close it. `detail.reason` is `escape`, `button` or `backdrop`. Can be stopped.
  - `<cuttle-sheet>`: The reader wants to close it. `detail.reason` is `drag`, `escape` or `button`. Can be stopped.
  - `<cuttle-alert>`: The reader wants to close it. Can be stopped.
  - `<cuttle-tree>`: The reader closes a row. `detail.item` is the row.
  - `<cuttle-data-tree>`: The reader closes a row. `detail` is the same as in `cuttle-open`.
- **`cuttle-closed`**
  - `<cuttle-dialog>`, `<cuttle-drawer>`, `<cuttle-sheet>`: It is gone, after its animation.
  - `<cuttle-swipe>`: A button with `removes` has taken the row away. `detail.value` says which. Set `hidden` to false to put it back.
- **`cuttle-load`**
  - `<cuttle-tree>`: A `lazy` row needs the rows in it. `detail.item` is the row.
  - `<cuttle-data-tree>`: Rows on the page are missing. `detail` has the `row` that they are in, with its `parents` and `index`, and the place of the `first` and the `last`, from 0. At the top there is no `row`.
  - `<cuttle-data-grid>`: With `server`, rows are needed. `detail` has the `first` and the `last`, the `sort`, the `filters`, a `signal` for `fetch`, and `show(rows, total)` to give them.
- **`cuttle-select`**
  - `<cuttle-menu>`: An item is chosen. `detail` has its `value`, and `checked` when it can be checked. Can be stopped, and the menu stays open.
  - `<cuttle-data-tree>`: An item that your app has added to the menu of a row is chosen. `detail` has its `value` and `checked`, and the `row`, its `parents` and `index`. Can be stopped, and the menu stays open.
  - `<cuttle-swipe>`, `<cuttle-swipe-action>`: A button behind the row is chosen, also from its menu. `detail` has its `value`. Can be stopped, and the row stays as it is.
- **`cuttle-refresh`**
  - `<cuttle-refresh>`: The reader wants to load again. Set `loading` to false when that is done.
- **`cuttle-remove`**
  - `<cuttle-chip>`: Its cross is pressed. Can be stopped.
- **`cuttle-reject`**
  - `<cuttle-file-field>`: Dropped files are of another type, or too many. `detail.files` has them.
- **`cuttle-search`**
  - `<cuttle-combobox>`: The reader has typed another text to search for, and has paused. `detail.text` has it. Empty when the reader stops searching.
- **`cuttle-click`**
  - `<cuttle-data-grid>`: The reader presses a cell or a header, also with Enter. `detail` has the `area`, the `row`, the `key`, the `value`, the `text` and the `event` of the browser. Can be stopped, and nothing is sorted or chosen.
  - `<cuttle-data-tree>`: The reader presses a row, also with Enter. `detail` has the `row`, its `parents` and `index`, and the `event` of the browser. Can be stopped, and the row is not chosen or checked.
  - `<cuttle-chart>`: The reader presses a row, also with Enter. `detail` has the `row`, and the `key` and the `value` when a series is there.
  - `<cuttle-donut>`: The reader presses a part, also with Enter. `detail.segments` has it, or several when small ones are together.
- **`cuttle-dblclick`**
  - `<cuttle-data-grid>`: The same for a double click, after two of `cuttle-click`.
- **`cuttle-export`**
  - `<cuttle-data-grid>`: The reader exports the data. `detail` has the `format`, `headers`, `rows`, `columns` and `values`. Stop it to make the file yourself.
- **`cuttle-filter`**
  - `<cuttle-data-grid>`: The reader filters. `detail.filters` has the filter of each key, such as `{ age: { $gte: 30 } }`. Can be stopped.
- **`cuttle-page`**
  - `<cuttle-data-grid>`: The reader goes to another page. `detail` has the `page` and the `pageSize`.
  - `<cuttle-data-tree>`: The same for the rows in one parent. `detail` also has the `row` that they are in, with its `parents` and `index`.
- **`cuttle-move`**
  - `<cuttle-data-tree>`: The reader wants a row somewhere else. `detail.items` has the `row`, with the `parents` and the `index` where it is. Its new place is in `parents` and `index`, and the rows beside that are `before` and `after`. With `multiple`, `checked`, `unchecked` and `changes` say what follows from it. Your app moves it, and hands in new `data`. Can be stopped.
- **`cuttle-reorder`**
  - `<cuttle-data-grid>`: The reader has put the columns in another order. `detail.columnOrder` has all keys. Set `columnOrder` to undo it, or to have another order.
- **`cuttle-resize`**
  - `<cuttle-data-grid>`: The reader changes the width of a column. `detail` has its `key` and its `width`. Can be stopped.
- **`cuttle-sort`**
  - `<cuttle-data-grid>`: The reader sorts. `detail.sort` is the new order, such as `{ team: 1, age: -1 }`. Can be stopped.
- **`cuttle-state`**
  - `<cuttle-data-grid>`: The reader has changed something in `state`. `detail.state` has all of it, to save.
- **`cuttle-play`**
  - `<cuttle-player>`: It is about to play. Can be stopped.
- **`cuttle-pause`**
  - `<cuttle-player>`: It stops, also at the end.
- **`cuttle-time`**
  - `<cuttle-player>`: The clock has moved, by itself or by the reader. `detail` has the `time`, and `from`, where what shows begins.
- **`cuttle-period`**
  - `<cuttle-player>`: The reader has chosen another period, and let go. `detail` has its `start` and its `end`.
- **`cuttle-tab`**
  - `<cuttle-ribbon>`: The reader has chosen another tab. It is not `change`, because that also comes from the fields in the ribbon. `detail.value` says which.
- **`cuttle-layout`**
  - `<cuttle-ribbon>`: The reader has made it smaller or larger, for your app to save. `detail.layout` has it.
- **`cuttle-more`**
  - `<cuttle-ribbon-group>`: A press on the button in its corner.

```js
const dialog = document.querySelector("cuttle-dialog");

dialog.addEventListener("cuttle-close", (event) => {
  // "Can be stopped" means that this keeps it as it is
  if (event.detail.reason === "backdrop") event.preventDefault();
});
```

They do not bubble, so that a menu that closes in a dialog does not look like the dialog closing. Listen on the component itself. Only `cuttle-select` bubbles: it comes from the item of the menu, or from the button behind a row. The [playground](https://jjwtay.github.io/cuttle-ui/demo/playground/index.html) lists all events of a component under its examples.

## Use it in React 19

React 19 sets properties and listens to events of custom elements by itself, so there is nothing to wrap: every event is a prop. **This needs React 19.** Older versions turn every prop into text, and ignore the events.

Import the components that you use, and once, as a type, `cuttle-ui/react` for the types of the tags and events:

```tsx
import "cuttle-ui/chip.js";
import "cuttle-ui/dialog.js";
import "cuttle-ui/text-field.js";
import type * as _types from "cuttle-ui/react";
```

### Regular events as props

They have the names that you know from React, such as `onClick`, `onInput`, `onChange`, `onFocus` and `onKeyDown`:

```tsx
const [name, setName] = useState("");

<cuttle-text-field
  label="Name"
  value={name}
  onInput={(event) => setName(event.currentTarget.value)}
/>
<cuttle-button onClick={() => save(name)}>Save</cuttle-button>
```

`onChange` runs when a change is complete, as in the browser, and not on every key as on an `<input>` in React. For every key, use `onInput`.

### Custom events as props

Put `on` before the name of the event, and change nothing else: `cuttle-close` is `oncuttle-close`. It is not `onCuttleClose`. What the event says is in `event.detail`, with its type:

```tsx
const [open, setOpen] = useState(false);

<cuttle-dialog
  open={open}
  closable
  oncuttle-close={(event) => {
    // Keeps it open when the reader clicks beside it
    if (event.detail.reason === "backdrop") event.preventDefault();
    else setOpen(false);
  }}
  oncuttle-closed={() => console.log("It is gone")}
>
  <span slot="title">Title</span>
</cuttle-dialog>;
```

With `preventDefault()`, React can also decide by itself what is on the page:

```tsx
{
  tags.map((tag) => (
    <cuttle-chip
      key={tag}
      removable
      oncuttle-remove={(event) => {
        event.preventDefault();
        setTags(tags.filter((one) => one !== tag));
      }}
    >
      {tag}
    </cuttle-chip>
  ));
}
```

## License

[MIT](LICENSE). It contains Lit and mingo, see [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
