# Plan: data grid

Status: **decided**, and all six steps are built. The decisions are at the end.

Many rows of data in columns, to sort, filter, choose from and go through with the keyboard. The rows are data, and not elements. A short table that is only read still goes in `<cuttle-table>`, which stays as it is.

## What others do

Read in the published packages in December 2026, unless it says otherwise. "No" means that we did not find it there. Sizes are what a page downloads, zipped, for the smallest useful part that we could build. Lit is not counted.

### Web components

|                               | Vaadin 25.4                    | UI5 2.29           | Carbon 2.70         | Ignite UI Grid Lite 0.12 |
| ----------------------------- | ------------------------------ | ------------------ | ------------------- | ------------------------ |
| Rows                          | Data                           | Elements           | Elements            | Data                     |
| Columns                       | Elements                       | Elements           | Elements            | Elements                 |
| Only draws the rows in view   | Yes                            | Yes, with the page | No                  | Yes                      |
| Sorts                         | Yes, by several columns        | The page does it   | Yes, by one column  | Yes                      |
| Filters                       | Yes, by text                   | No                 | Yes, in all columns | Yes, with conditions     |
| Choosing rows                 | Yes                            | Yes                | Yes                 | No                       |
| Columns that stay in view     | Yes, on both sides             | No                 | No                  | No                       |
| Changing the width of columns | Yes                            | No                 | No                  | Not looked at            |
| Rows from a server            | Yes                            | The page does it   | The page does it    | The page does it         |
| Editing cells                 | In Grid Pro, which is **paid** | The page does it   | No                  | No                       |
| Role for a screen reader      | `treegrid`                     | `grid`             | `table`             | Parts of `grid`          |
| Size                          | 52 KB                          | Not measured       | Not measured        | 107 KB                   |

Web Awesome has no grid or table in its free package.

### Engines and other grids

|                       | What it is                                                                          | License | Size                                                           | What the free one leaves out                                                                                                                                                      |
| --------------------- | ----------------------------------------------------------------------------------- | ------- | -------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AG Grid Community 37  | A complete grid, with its own look                                                  | MIT     | 220 KB, or 372 KB with all of it                               | Grouping rows, choosing a range of cells, copying, its model for servers, Excel. [Its list](https://www.ag-grid.com/javascript-data-grid/community-vs-enterprise/)                |
| MUI X Data Grid 9.20  | A complete grid, for React                                                          | MIT     | Not measured                                                   | Sorting and filtering by several columns, pages of more than 100 rows, columns that stay in view, grouping rows, Excel. [Its licenses](https://mui.com/x/introduction/licensing/) |
| Tabulator 6.7         | A complete grid, with its own look                                                  | MIT     | 106 KB                                                         | Nothing                                                                                                                                                                           |
| RevoGrid 4.35         | A complete grid, as a web component                                                 | MIT     | 113 KB                                                         | Not looked at                                                                                                                                                                     |
| TanStack Table 9.3    | Only the logic. [It draws nothing](https://tanstack.com/table/latest/docs/overview) | MIT     | 14 KB for sorting, filtering and choosing. 33 KB for all of it | Nothing                                                                                                                                                                           |
| TanStack Virtual 3.22 | Which rows are in view                                                              | MIT     | 12 KB                                                          | Nothing                                                                                                                                                                           |

For comparison: our largest component, the date range picker, is 19 KB.

## An engine, or our own

`PLAN.md` says that a proven engine _may_ be wrapped. **It is our own grid, without an engine.** Filtering and sorting go through mingo, which is described below.

- **A complete grid brings its own look and its own parts.** The check boxes, menus and fields inside it are not ours. We would write five themes against the markup of somebody else, and again when that changes. It would also be 10 to 20 times as large as our other components, and what is left out of the free version would have to be bought by every app.
- **TanStack Table solves the easy half.** Sorting, filtering and keeping what is chosen is little code. Drawing, scrolling, the keyboard, columns that stay in view and the screen reader are the hard half, and those would still be ours. Its files also use `process.env`, so we would have to bundle it, and its types would shape our API.
- **The hard half works in a trial.** 100,000 rows of 10 columns, with only the rows in view drawn by Lit, without styles, themes or columns that stay in view:

| In the trial                       | Chromium | Firefox | WebKit |
| ---------------------------------- | -------- | ------- | ------ |
| Showing it for the first time      | 16 ms    | 11 ms   | 16 ms  |
| Jumping to any place, at most      | 12 ms    | 12 ms   | 18 ms  |
| Sorting by a text, without mingo   | 0.45 s   | 0.42 s  | 0.38 s |
| Sorting by a number, without mingo | 19 ms    | 21 ms   | 20 ms  |

What speaks against it: we maintain it all, and grouping rows or a pivot table would be a lot of work. If those are wanted, try first what mingo can do, because it can group and count too. TanStack also has that logic. Either could go behind our API.

## What it looks like in a page

```html
<cuttle-data-grid label="People" choose="several" style="height: 480px"></cuttle-data-grid>

<script type="module">
  const grid = document.querySelector("cuttle-data-grid");
  const euro = new Intl.NumberFormat("en", { style: "currency", currency: "EUR" });

  grid.rows = [{ id: 1, first: "Ada", last: "Hill", status: 3, salary: 5200, seen: 1798564362000 }];

  // Code has a name here.
  grid.formatters = {
    euro: (value) => euro.format(value),
    fullName: (value, row) => `${row.first} ${row.last}`,
  };
  grid.cellWidgets = { status: "my-status-cell" };
  grid.headerWidgets = { money: "my-money-header" };

  // This is only data. It can come from a JSON file or a server.
  grid.uiSchema = {
    fullName: { derived: true, format: "fullName" },
    status: { cell: "status" },
    salary: { title: "Salary per month", header: "money", format: "euro", width: 160 },
    seen: { type: "timestamp" },
    id: { filter: false },
  };
</script>
```

## What it does

- **Shows data.** `rows` is a list of objects, and `uiSchema` says how each key of them becomes a column. Numbers and dates are written in the language of the page.
- **Stays quick.** Only the rows in view are drawn. All rows have the same height.
- **Sorts** when a header is pressed: up, down, and not at all. With shift, by several columns.
- **Filters** by column, with a button in the header that opens a form in our popover. The form fits the type of the data.
- **Chooses rows,** one or several (`choose`). Several have checkboxes, with one for all rows that match the filters. A row that is filtered out stays chosen, and the count says how many are. `values` has their keys, as in our other components.
- **Changes the width of columns** with the mouse and with the keyboard, and hides them.
- **Keeps columns in view** at either side while the rest scrolls.
- **Has a toolbar,** for the columns, an export and more, and pages when the app wants them.
- **Rows from a server:** the page says how many there are, and `cuttle-load` asks for the ones that come into view, with the order and the filters. Rows that are still to come show our skeleton. When it fails, the grid shows a text and a button to try again, as in the tree.
- **Says what is going on:** no rows, nothing found, loading, and an error.

## Not in the first version

- **Editing cells.** It is the largest part, and its own step after the first version. Until then, a cell widget can have a field, and the app passes in the changed rows. It has to settle when a change is saved, what happens when a server refuses it or somebody else changed the row, and that a row does not vanish while it is edited. The JSON Schema already says what is allowed, also `readOnly`. The keyboard leaves room for it: Enter and F2 go into a cell. It can follow the same pattern, with `editWidgets` and an `edit` in the `propertySchema`
- Grouping rows, rows in rows, totals and a pivot table
- Moving rows by dragging
- Choosing a range of cells, and copying it as in a spreadsheet
- Rows of different heights. A long text ends with "…"
- Drawing only the columns in view. The goal is 30 columns

## API

**The app is in control, and the grid responds.** Everything that decides what the grid shows is a property that the app can set at any time: the data, `uiSchema`, `columnOrder`, the maps, what the reader has changed, and the chosen rows. The grid never changes an object that the app gave it. A control for a setting, such as another way to write a position, is part of the app.

### The settings of the columns

`uiSchema` is an object. Its keys are the keys of the data, and each value is a `propertySchema`. **It is always plain JSON:** texts, numbers, `true` and `false`, lists and objects. What runs code is in a map on the grid, and the schema names it. So the settings can be saved and shared, and a file with settings can only use what the page allows. If this has to be broken later, allow a function in one setting at a time.

| In a `propertySchema` | What it does                                                                                                 | Default                           |
| --------------------- | ------------------------------------------------------------------------------------------------------------ | --------------------------------- |
| `title`               | The text of the header, shown exactly as it is written                                                       | Made from the key                 |
| `humanize`            | Whether a title that is made from the key is made readable: `firstName` and `first_name` become "First name" | `true`                            |
| `type`                | `string`, `number`, `integer`, `boolean`, `timestamp`, `enum`, `array`, or one of the app                    | From the JSON Schema, or the data |
| `unit`                | For a timestamp: `milliseconds` or `seconds`, as in Unix time                                                | `milliseconds`                    |
| `format`              | The name of a formatter                                                                                      | From the type                     |
| `cell`                | The name of a cell widget                                                                                    | The text                          |
| `header`              | The name of a header widget                                                                                  | Our own header                    |
| `filter`              | `false`, or a name in `filterTypes`                                                                          | Its type                          |
| `filterMenu`          | The name of the menu that opens for the filter                                                               | From the type                     |
| `sort`                | `false`, or a name in `sortTypes`                                                                            | From the type                     |
| `derived`             | Whether the column is not a key of the data. Without it, a key that is not there is a mistake                | `false`                           |
| `hide`                | Whether the column does not show. Its data is still there for widgets, formatters and functions              | `false`                           |
| `width`               | A number of pixels. The column stays that wide until the reader changes it                                   | It shares the free room           |
| `pinned`              | `start` or `end`: the column stays in view while the others scroll sideways                                  | Not pinned                        |
| `pinnable`            | `false`: the reader cannot change that                                                                       | `true`                            |
| `rowHeader`           | Whether the column is the name of the row for a screen reader, and for the checkbox of the row               | `false`                           |

Every key of the data shows, unless its `hide` is `true`. Columns in `columnOrder` come first, in that order. The others come after them, in the order of the data, and then the derived ones. So a new key in the data shows by itself: the documentation has to say that a server should only send what a reader may see.

**Data in data:** a key can be a path, such as `address.city`. It is a column like any other, with its own value, and its title comes from the last part. A part that is missing gives an empty cell.

| Column                                   | Shows by default?                        |
| ---------------------------------------- | ---------------------------------------- |
| A text, a number and so on               | Yes, until `hide` is `true`              |
| An object, such as `address`             | No, unless it has a `format` or a `cell` |
| A list, such as `tags`                   | Yes, with commas between                 |
| A path or a derived column in `uiSchema` | Yes, until `hide` is `true`              |

The grid does not hide what a formatter uses, because it cannot see that. A page hides `lat` and `lng` itself when it shows a `position`.

Columns without a `width` share the free room equally, down to a readable minimum. After that the grid scrolls sideways. They do not follow their longest text, because only the rows in view are drawn. A column that the reader has changed keeps that width. The grid does not write it in `uiSchema`: `cuttle-resize` says the key and the width, and it goes in `state`.

Pinned columns are always at their edge, and `columnOrder` orders those at the same edge. As many stay as fit, with 100 pixels left for the others, and those of the reader go first. Until December 2026 none of them stayed when they took more than half, which in a narrow grid looked as if pinning did not work.

`humanize` does not know abbreviations or other languages: `vatnr` becomes "Vatnr". Those need a `title`. More settings can be added without breaking a page.

### What the data is

`schema` is optional: a [JSON Schema](https://json-schema.org/) of one row. It says what the data is, and `uiSchema` how this grid shows it. What `uiSchema` says wins, then the JSON Schema, and then what the grid sees in the data.

| In the JSON Schema                              | In the grid                                                                         |
| ----------------------------------------------- | ----------------------------------------------------------------------------------- |
| `title`, `description`                          | The header, and an explanation that also the keyboard and a screen reader can reach |
| `type`, `format`                                | The operators of the filter, its field, and the formatter                           |
| `enum`, or `oneOf` with `const` and `title`     | A list to choose from. The reader sees the title, and the query has the value       |
| `minimum`, `maximum`, `multipleOf`, `maxLength` | Limits of the field in the filter                                                   |
| `pattern`                                       | Only a hint. Half of a code does not match it yet, so it cannot check a filter      |
| `null` as a type                                | A filter for what is empty                                                          |
| `$ref` in the same schema, `allOf`              | Followed, and put together                                                          |

A column that can have different types is looked up in the data. The grid does not check the data against the schema, so it needs no library for it.

**Our formats for times** are `datetime` (the default), `datetime-seconds`, `date`, `date-short`, `time`, `relative` and `utc`, in the language of the reader. `relative` keeps up while it shows. Any other format, such as `291712Z DEC 26`, is a formatter of the app, and one with the name `datetime` changes every timestamp. There is `number` and `percent` for numbers, and `text` for a number that is a name, such as a code. The `row-key` uses it by itself.

**Times are timestamps:** numbers, that a formatter shows. A number does not say that it is a time, so the JSON Schema or the `type` in `uiSchema` has to. The reader fills in dates in the filter, and the query has the numbers. "On January 8" is from the start of that day up to the next one, in the time zone that the grid shows.

**One time zone for the whole grid,** in `timeZone`, so that the cells, the filters and the export agree. Without it, it is the one of the reader.

- The best value is a name such as `Europe/Oslo`, because it knows about daylight saving time. `UTC` and a fixed `+03:00` work too, in all three browsers.
- Browsers refuse `UTC+3`, so the grid reads it as `+03:00`. The documentation has to warn for `Etc/GMT+3`, which is three hours behind UTC.
- With a name that does not exist, the console says so, and the grid uses UTC.
- When the app has set a zone, or that happens, the header says which one, such as "Seen (UTC)".
- It does not change the data or a saved query. The formatters and widgets of the app get it too.

With `unit: "seconds"`, the grid never changes the data: a row, a query and what a widget or a formatter of the page gets all stay in seconds. Only our own formatters and the fields of the filter count with it. When all times of a column would be in January 1970, the unit is probably wrong, and the console says so.

### What the reader has changed

`uiSchema` and `columnOrder` are what the app has set. What the reader changes is in one property, `state`. It is plain JSON, has only what is different, and the app can set it at any time:

```json
{
  "sort": { "team": 1, "seen": -1 },
  "filters": { "team": { "$eq": "Design" } },
  "visible": { "lat": true, "team": false },
  "columnOrder": ["team", "position", "seen"],
  "widths": { "team": 180 },
  "pageSize": 50
}
```

- `cuttle-state` says when the reader has changed it, with all of it in `detail.state`. So an app saves a session with one event, and passes it in the next time with one property. Setting it sends no event.
- What is in it wins over what the app has set. The rest follows the app, so a new column or another format also reaches a reader with a saved session.
- **For the order of the columns, the last one wins.** When the app sets `columnOrder` after the grid shows, `columnOrder` goes out of `state`. Set together with a saved `state`, the saved order counts. So an app that keeps the order itself can undo what the reader does.
- A key that no longer exists is ignored.
- An app that starts with an order or a filter sets that here too.
- The chosen rows are not in it.

### The maps

| Property         | A name stands for                                                                                                                                    |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `headerWidgets`  | The tag name of a web component that is in a header                                                                                                  |
| `cellWidgets`    | The tag name of a web component that is in a cell                                                                                                    |
| `toolbarWidgets` | The tag name of a web component that is in the toolbar                                                                                               |
| `formatters`     | A function that gets the value, the entire row and the settings of the column, and gives a text. Ours are such as `number` and `date`                |
| `filterTypes`    | Which conditions a type of data has, and which query each makes. See below                                                                           |
| `filterMenus`    | The tag name of a web component for the menu of a filter. The name is a type, for every column of it, or a new one that a `filterMenu` uses          |
| `sortTypes`      | How a type of data is sorted: a function that gets two values and their rows, and says which comes first, from low to high. The grid turns it around |

A name of the page wins over ours, so another `string` in `filterTypes` changes every column with texts. A name that does not exist gives a warning in the console, and the default is used.

- **A header widget** gets the property `header`, with the title, the key, the order and the filter, and functions to change those. It replaces everything in the header, also our arrow and our button for the filter. The grid keeps the cell around it: the width, the focus, and what a screen reader hears about the order.
- **A cell widget** gets the property `cell`, with `value`, `text` (what the formatter made of it), `row` (the entire data element) and `key`. It only reads from the row, because the grid cannot see a change in it.
- **Cell widgets are used again** for other rows while scrolling. So a widget draws everything from `cell` each time that changes, and keeps nothing about a row in itself.
- **The grid waits for a widget that loads late** before it gives it the property. Until then, the plain text shows.
- **Another formatter only changes the texts.** An app chooses how a position is written, and its reader can choose another way, such as degrees or decimals. After another `uiSchema` with only another `format`, the grid keeps its place, the chosen rows and the widths.
- **A derived column** has no value. It sorts by its text, unless its `sort` says otherwise. A total needs that, or "10" comes before "9". It has no filter, unless its `filter` names one. That one looks in the text, only works in the grid, and can find nothing after another format is chosen.

### Filtering and sorting

**A filter is a query of MongoDB,** and [mingo](https://www.npmjs.com/package/mingo) always decides what matches. So it means the same in the grid as on a server that uses it. `filters` in `state` has a query for each key, and is plain JSON:

```js
grid.state = { filters: { name: { $regex: "Hell", $options: "i" }, age: { $gte: 30 } } };
```

- The grid works on the data that it has, and says what the reader changes. An app saves that, and passes it in the next time.
- Each type has its own conditions, in `filterTypes`, where the app can replace a type or add one:

```js
import { escapePattern, filterTypes } from "cuttle-ui/data-grid.js"; // ours, to build on

grid.filterTypes = {
  string: {
    operators: {
      ...filterTypes.string.operators,
      domain: {
        label: "Has the domain",
        query: ([text]) => ({ $regex: `@${escapePattern(text)}$` }),
      },
    },
  },
};
```

- `query` makes a query of what the reader fills in. `read` is the way back, so that a saved query fills in the form again. Without `read`, or with a query that no operator knows, the filter still works, and its chip says "Custom filter".
- A type of the app replaces all of ours with that name, so it can also leave out an operator.
- What a reader types is not a pattern. The grid makes it safe before it goes in a `$regex`, because `C++` alone gives an error.
- The query is prepared once for all rows. For 100,000 rows that took 24 ms, and about a second when it was prepared for each row.
- mingo 7.2.8 has the MIT license, needs nothing else, and is 30 KB zipped. Only a page with the grid loads it.
- **It is in a file of our own, as Lit is,** with its license in it. Its published files import each other without `.js`, so no browser loads them from a static server: a trial failed in all three. The bundled file works in all three. An app that uses mingo too has a second copy, and `createFilter` can use the one of the app.

**The conditions that we include:**

| Type                | Conditions                                       | The field                                              |
| ------------------- | ------------------------------------------------ | ------------------------------------------------------ |
| `string`            | Contains, equals, starts with, ends with, is not | A text                                                 |
| `number`, `integer` | Equals, is not, more than, less than, between    | Numbers, with the limits of the JSON Schema            |
| `boolean`           | Is                                               | Yes or no                                              |
| `timestamp`         | On, before, after, between                       | Our date fields                                        |
| `enum`              | Is one of, is none of                            | A list with checkboxes                                 |
| `array`             | Has one of, has all of                           | A list when the values are known, and otherwise a text |
| What can be `null`  | Also is empty, is not empty                      | None                                                   |

An object has no filter, but its parts have, such as `address.city`. When the type is not clear, also not from the data, it is a `string`.

**The menu** opens in a popover under the header. Ours has the condition, its field, and buttons to clear and to apply. The app can have another one for a type, or for one column:

```js
grid.filterMenus = { timestamp: "my-date-menu", nearby: "my-position-menu" };
grid.uiSchema = { position: { derived: true, format: "position", filterMenu: "nearby" } };
```

- A column gets the menu of its `filterMenu`, then the one of the app for its type, and then ours.
- `filterTypes` decides what can be asked, and `filterMenus` how the menu looks and works. So an app can change one and keep the other.
- The menu gets the property `filter`, with the query, the conditions, the settings of the column with its JSON Schema, and functions to set, to clear and to close. It can set any query, also of other columns: one for a position sets `lat` and `lng`. A derived column with a `filterMenu` has the button for it.
- The grid opens and closes it, puts the focus back on the header, and keeps the chips and `state`. Escape closes it and changes nothing.

| To change                  | Where                                                |
| -------------------------- | ---------------------------------------------------- |
| One column                 | A name in its `propertySchema`                       |
| Every column of a type     | A map, with the name of one of ours                  |
| How the whole grid decides | `createFilter` and `sortRows`, functions on the grid |

```js
// Archived rows always stay. The rest works as usual. It is called once for each new filter.
grid.createFilter = (filters, usual) => {
  const matches = usual(filters);
  return (row) => row.archived || matches(row);
};
// Pinned rows come first, whatever the order of the reader is.
grid.sortRows = (rows, sort, usual) => {
  const sorted = usual(rows, sort);
  return [...sorted.filter((row) => row.pinned), ...sorted.filter((row) => !row.pinned)];
};
```

**mingo also sorts,** unless the app has its own order. `sort` in `state` is written as in MongoDB: `1` is up, and `-1` is down.

- Empty values are the lowest, as in MongoDB. So they come first going up, and last going down.
- Texts follow the language of the reader, with numbers in them read as numbers: "Item 9" comes before "Item 10". This is the `collation` of mingo. `collation` on the grid changes it, or turns it off for the plain order of MongoDB, where "Zoe" comes before "ada". A server that sorts too needs the same one.
- For 100,000 rows, sorting took 44 to 85 ms, and 0.3 seconds for texts in the order of a language.
- An object puts keys that look like numbers first. So a grid with such keys cannot sort by several of them in any order.

`usual` is what we do, with the settings of the columns. A function without it replaces all of that, also the direction, several columns and empty values.

- Filters and orders use the value, and not what the formatter shows. The field of the filter fits the type: dates for a time, and a list with "High" for a 3.
- With rows from a server, the server filters and sorts, and none of these functions is used.
- In React, a function and a map have to stay the same between renders, or the grid sorts everything again. The documentation has to say this.

### The grid

| Attribute | What it does                                                                                             |
| --------- | -------------------------------------------------------------------------------------------------------- |
| `label`   | Its name for a screen reader                                                                             |
| `row-key` | The key that tells rows apart. Default: `id`. Rows without one cannot be chosen, and the console says so |
| `choose`  | `none` (default), `one` or `several`                                                                     |
| `size`    | `small`, `medium` or `large`, for the height of the rows                                                 |
| `striped` | Whether every other row has a background, as in the table                                                |
| `loading` | Whether the page is getting rows                                                                         |
| `error`   | What went wrong while getting them                                                                       |
| `server`  | Whether the page sorts and filters, and the rows come in parts                                           |
| `…-label` | The texts, such as `empty-label` and `retry-label`                                                       |

| Property                                                                                                  | What it has                                                                               |
| --------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `rows`                                                                                                    | The data                                                                                  |
| `schema`                                                                                                  | A JSON Schema of one row                                                                  |
| `uiSchema`                                                                                                | The settings of the columns                                                               |
| `headerWidgets`, `cellWidgets`, `toolbarWidgets`, `formatters`, `filterTypes`, `filterMenus`, `sortTypes` | The maps                                                                                  |
| `createFilter`, `sortRows`                                                                                | How the whole grid filters and sorts, when the app decides that                           |
| `toolbar`                                                                                                 | Which widgets are in the toolbar                                                          |
| `columnOrder`                                                                                             | A list of keys, for the order of the columns. Also plain JSON                             |
| `total`                                                                                                   | With `server`: how many rows there are                                                    |
| `values`                                                                                                  | The keys of the chosen rows                                                               |
| `state`                                                                                                   | What the reader has changed, to read, to set and to save                                  |
| `pageSizes`, `page`                                                                                       | How many rows a page can have, and which page shows. Without `pageSizes` the grid scrolls |
| `timeZone`                                                                                                | The time zone for all times, such as `Europe/Oslo`. Default: the one of the reader        |
| `collation`                                                                                               | How texts are sorted, as in MongoDB. Default: in the language of the reader               |
| `view`                                                                                                    | The rows in the order and with the filters of the reader. Only to read                    |

| Event                          | When                                                                                                                                                      |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `input`, `change`              | The reader has chosen other rows                                                                                                                          |
| `cuttle-sort`, `cuttle-filter` | The reader sorts or filters. `detail` has the new order or filters. New, and can be canceled                                                              |
| `cuttle-resize`                | The reader has changed the width of a column. New, and can be canceled                                                                                    |
| `cuttle-reorder`               | The reader has put the columns in another order. `detail.columnOrder` has all keys. New                                                                   |
| `cuttle-state`                 | The reader has changed something in `state`. `detail.state` has all of it. New                                                                            |
| `cuttle-export`                | The reader exports. `detail` has the choices. New, and can be canceled                                                                                    |
| `cuttle-page`                  | The reader goes to another page. `detail` has the page and how many rows it has. New                                                                      |
| `cuttle-load`                  | Rows are needed. `detail` has the first, the last, the order, the filters, and a signal that says when they are no longer needed. The name exists already |

### The toolbar

A bar above the headers, for what is about the whole grid. Without `toolbar`, and without anything in its slots, there is none. `toolbar` is a list of names, which is plain JSON. It says what shows, and in which order, with the widgets of the app anywhere between ours:

```js
grid.toolbar = ["columns", "units", "export", "count"];
grid.toolbarWidgets = { units: "my-unit-switch" };
```

A widget of the app gets the property `grid`. So one that switches how a position is written can set another `uiSchema`. For something of one page there are two slots:

```html
<cuttle-data-grid>
  <h2 slot="toolbar-start">People</h2>
  <cuttle-button slot="toolbar-end">Add person</cuttle-button>
</cuttle-data-grid>
```

The chips of the filters are on a second line, and only when there are any. On a narrow screen the bar goes on to the next line.

| Ours      | What it does                                                                                                            |
| --------- | ----------------------------------------------------------------------------------------------------------------------- |
| `columns` | A menu with a field to search in, to turn each column on or off, or all of them, and to go back to what the app has set |
| `export`  | A form to save the data as CSV or JSON                                                                                  |
| `count`   | Such as "240 of 1,200 rows, 3 chosen"                                                                                   |
| `filters` | A chip for each filter, with a button to remove it, and one to remove all                                               |

**A filter stays on when its column is hidden,** because hiding is about room, and not about which rows show. The grid always says that it is there:

- The menu with the columns says it at the column, such as "still filtering: Design", with a button to clear it.
- There is a chip for it. A grid without a toolbar shows the chips too, as soon as a hidden column has a filter. An app that shows its filters itself can turn that off.

`hide` in `uiSchema` is only the start. The reader can turn on `lat` and `lng` to filter by them. So **a derived column has no filter** unless the app asks for one: a filter on the data still works after another format is chosen, and on a server.

**The menu with the columns:**

- The field to search in looks in the titles.
- "All columns" works on what was found, and is half checked when only some are on. At least one column stays on.
- `visible` in `state` has only the columns that the reader has turned on or off. It wins over `hide` in `uiSchema`, which the grid never changes. The grid tells the app, which can save it.
- "Back to default" takes the hidden columns, the pinned ones, the order and the widths out of `state`, so that those of the app show again. It leaves the filters and the sorting alone.

**The export** is a form in a popover, with our own radio buttons and button:

| Choice      | Options, with the first one as the default                                                                                       |
| ----------- | -------------------------------------------------------------------------------------------------------------------------------- |
| **Format**  | CSV with headers, CSV without headers, JSON                                                                                      |
| **Rows**    | Shown, all. Also chosen, while rows are chosen                                                                                   |
| **Columns** | Shown, all without the derived ones, all with them                                                                               |
| **Values**  | As shown, or raw. It starts as shown for CSV, for a spreadsheet, and raw for JSON, for another program. The reader can change it |

- The rows that are shown are all that match the filters, in the order of the reader, and not only those in view. All rows are in the order of the data.
- Rows and columns say how many they are, such as "Shown (240)".
- As shown, a column has its title as its name. Raw, it has its key. A derived column always has its text.
- A text that starts with `=`, or another sign that a spreadsheet reads as a formula, has to be made harmless in CSV.
- `cuttle-export` comes first, with the choices in `detail`. The app can stop it and make the file itself. With rows from a server it has to for all rows, because the grid does not have them.

### Pages

A grid scrolls through all its rows, unless the app sets `pageSizes`, such as `[25, 50, 100]`. The first one is the default. Then there is a bar under the table, with our pagination and a choice of how many rows a page has.

- `pageSize` in `state` has what the reader has chosen. The page itself is not in `state`, because it may not exist the next time. `page` on the grid has it, to read and to set.
- Another order or another filter goes back to the first page.
- With rows from a server, `cuttle-load` asks for the rows of the page.
- A page with many rows still scrolls, and the headers stay in view.
- Choosing all rows, the count and the export are about all pages, and not only the one that shows.

### What the trials showed

In Chromium, Firefox and WebKit, in small trials without themes:

- A component in a header or a cell gets the CSS of the page, and a screen reader gets a column header or a cell with its text.
- A component that gets its property before it is loaded stays empty. So the grid has to wait.
- With a badge in all 10 cells of 30 rows, scrolling took at most 4 ms with components that are used again, and 29 ms with new ones. A jump took at most 15 ms and 46 ms.
- What is left open in a component turns up in another row when it is used again.
- Formatting 100,000 values took 10 to 78 ms, in Node.js. `toLocaleString` took 145 ms for 10,000, so our examples use `Intl` once.
- TypeScript can refuse a key that is not in the data. It cannot check that a name exists, or that a formatter fits the type.

### What step 1 showed

- Safari starts over when Tab leaves from an element with `tabindex="-1"` in a shadow root. So the edge of the grid is a real stop while the focus passes it. Then the grid is one stop for Tab, also with buttons in its cells. In a cell, Tab goes through the buttons of that cell.
- Browsers do not scroll far enough for a cell beside a column that stays in view. The grid does that itself, and with such columns that worked in a trial in all three.
- Whether alt with an arrow is safe is still open. The browsers of our tests never go back with it, so somebody has to try it in a real one before step 3 uses it.
- Without a height from the page the grid is 400 pixels high, because it has to know what is in view. With `height: auto` it draws at most 200 rows, and the console says why.
- An empty value stays empty, and a formatter of the app is not asked for it, unless the column is derived.
- `Date` objects are not times, because JSON does not have them.

### What step 2 showed

- mingo leaves the list of the app alone, gives back the same rows, and keeps the order of equal ones. So a function of the app for one column works together with mingo for the others: the grid sorts by the last key first.
- The order is only calculated again when something that it depends on changes. So choosing a row does not sort 100,000 rows.
- The focus follows its row when the order changes.
- A checkbox has the focus itself, and not the cell around it. Then a screen reader says whether it is checked.
- A press anywhere on a row chooses it, and with `several` also lets it go again, as its checkbox does. Dragging over text only selects the text, and sends no `cuttle-click`, with every `choose`. A page that does something else with a press stops `cuttle-click` when it has a `key`, and then only the checkbox chooses. Until December 2026 a press on a row with a checkbox did nothing, which looked broken.
- **The checkboxes are a column with the key `$choose` in `uiSchema`,** so that an app can pin it, give it a width, hide it or put its own component there. The choosing stays in the grid, and is not a derived column of the app: a range with shift, all rows at once and what a screen reader hears are easy to get wrong. That is also why a component of the app only shows the choice, and gets no function to change it: it would be a button in a checkbox. It is not in the menu with the columns, because the reader has nothing to arrange there.
- A column that is hidden can still be sorted.

### What step 3 showed

- WCAG 2.2 asks for a way to change a width without dragging. So a press on the edge of a header takes hold of it, and the next press lets go. Escape puts it back.
- With `Alt` and an arrow, a width changes by 10 pixels. A column is at least 50 pixels wide.
- The columns without a width share what is left, also while the reader drags. So an edge moves less than the pointer when columns before it get narrower.
- The checkboxes stay in view when a column at the start does.
- A theme gives a row its background with `--_tint`. A page that changes the background of `::part(row)` does not change the columns that stay in view, which are opaque.
- The files of the grid are 25.8 KB zipped as we publish them, with their comments, so just over the limit of 25 KB. Bundled and minified by an app, they are 12.9 KB. Both are without mingo.
- The reader hides columns in the menu of the toolbar, in step 5. Until then an app does it with `visible` in `state`.

### What step 4 showed

- The menu loads when a reader opens the first filter, and the date field only for a column with times.
- mingo does not find an empty list with `$in: [null, []]`, and MongoDB does. So "Is empty" of an array asks for a list without any item, which both understand.
- A condition can say with `field` what the reader fills in, and with `fields: 2` that it needs two of them. `forEmpty` is for conditions that only show where a value can be missing. That comes from the JSON Schema or the data.
- "Contains", "starts with" and "ends with" ignore upper and lower case. "Equals" does not, because a server can use an index for it.
- "Is not" and "is none of" also find rows without a value, as in MongoDB.
- An `enum` without a list in the JSON Schema gets its choices from the data.
- With every field empty, Apply takes the filter away.
- The page translates the conditions by giving its own `filterTypes`, with other labels.
- A query that mingo refuses is left out, and the console says so.
- The files of the grid are 29 KB zipped as we publish them, each file by itself and without comments, so over the limit of 25 KB. Bundled and minified by an app it is 17 KB. The menu is 3 KB more, and loads later. All are without mingo.
- `setFilters` in a menu changes several columns at once, and `setFilter` only its own. A header widget gets `filter`, `setFilter` and `openFilter`.

### What step 5 showed

- **The texts of the menus, the toolbar, the export and the pages are in `labels`,** plain JSON, and not in an attribute each. There are about forty, and their defaults only load when they are used. What the grid itself says keeps its attributes.
- **`cuttle-page` is new.** It says that the reader goes to another page, because `state` does not have the page. An app can put it in the address.
- A chip says the condition with what was filled in, such as "Team: Is one of Design". So it is right in every language that has labels.
- `filter-chips="never"` turns off the chips that show by themselves for a hidden column.
- `visible` only keeps what is different from the settings of the app.
- The toolbar is a row of normal tab stops before the grid, and not one stop, because a page can put fields in it.
- CSV for a spreadsheet starts with a mark that Excel needs for letters such as "ø". Raw CSV does not have it. The values have a comma between them, also in a language where Excel expects a semicolon.
- A text in a CSV that a spreadsheet would run as a formula gets a `'` before it. A plain number such as -5 does not.
- The files of the grid are now 31 KB zipped, each file by itself, so further over the limit of 25 KB. The toolbar, the menus, the export and the pages are 12 KB more, and load later. After this step the published files are minified: the grid is 25 KB, and what loads later 10 KB. The source maps still lead to our TypeScript.
- With 100,000 rows, sorting by 100,000 different names takes 0.3 to 0.5 seconds, and another page about 20 ms.

### What step 6 showed

- **`detail.show(rows, total)` gives the rows.** The grid puts them at their place, and ignores them when the reader has gone on. An app that keeps its rows itself can set `rows` and `total`: each row is at its place in the list, and what is still to come is missing.
- **The grid asks for blocks of 50 rows,** or for a page, and waits 0.1 seconds until the reader has stopped scrolling. It does not ask twice for the same rows. A server that gives fewer than it says gets a warning in the console.
- Another order or filter shows skeletons at once, and starts at the top. The columns stay, also when nothing matches.
- `reload()` asks for all rows again, such as after a change, and the reader stays at the same place.
- **"Choose all" only works when all rows are there,** or all of the page. Otherwise a reader would think that all are chosen.
- **The grid never makes a file with only a part of the rows.** When the app does not stop `cuttle-export`, nothing is saved, and the console says why.
- A derived column cannot be sorted with a server, unless its `sort` has a name. The server gets the key of the column.
- The menu of a filter does not know which values the server has. A JSON Schema says it.
- The button to try again only shows with `server`. Without it, the grid does not know how to get the rows.
- Browsers cannot scroll through more than about 16 million pixels, which is 300,000 rows. The console says so. Pages do not have this limit.
- The files of the grid are 28 KB zipped and minified, each file by itself. What loads later is 10 KB. The limit was 25 KB, and is now 50 KB, because the grid does more than when we chose it. `data-grid.ts` has almost 1,500 lines, and stays one file: the maintainer has decided that.

### After the first version

- **The header is a component of its own,** `<cuttle-grid-header>`, with the slots `start`, the title and `end`. The grid uses it for its own headers, and a header component of an app can have it. It then sorts and filters as before.
- **`default-header` and `default-cell`** are the tags of components for every column that names none. A slot cannot do this, because it shows an element in one place only.
- The arrow is always before the title, and the filter after it, also over numbers. The arrow of a column without an order and the button of the filter only show under the mouse or with the focus, but their room is always there. So a title never moves: not when they show, not when the rows are sorted, and not with the number of an order, which is in the room between the arrow and the title. A title is therefore not exactly above its cells, except in a column that cannot be sorted, or over numbers that cannot be filtered.

- The edge of a header can be taken 8 pixels on both sides of its line, and shows that under the mouse.
- The menu with the columns always has its field to search in.
- The toolbar and the pages divide their room between what is in them. `toolbar-content` and `pages-content` are parts, so CSS can change it.
- The guide says what a filter looks like, and not which database it comes from: that does not matter to a reader of it.
- **A page can style even and odd rows, chosen rows and single columns,** because rows, cells and headers have more than one part name: `cell-even`, `row-selected`, `column-price`. The names of the columns come from their keys.
- The color of a hovered or chosen row is an inset shadow in each cell, over its background and behind its text. It is not a pseudo-element: with one, a reader could not select a text up to its end. So it also shows over the colors of a page. What stays in view inherits the background of its row.
- **A page sets the height of the rows and the headers, and the room in a cell, with variables:** `--cuttle-grid-row-height`, `--cuttle-grid-header-height` and `--cuttle-grid-cell-padding`. All rows keep the same height. Rows that grow with their text would make a long grid slower.
- **`cuttle-click` and `cuttle-dblclick`** say what the reader presses: a cell or a header, with its row, key and value. One event is for cells and rows, because both would always come together. `cuttle-click` comes before the grid sorts or chooses, and can stop that. Enter in a cell sends it too. What is in a cell and can have the focus keeps its own events.
- **The reader pins a column in the menu with the columns.** A button beside each goes from nowhere to the start, to the end, and back. A third control in the header would be too much there. `pinned` in `state` only has what is different from the settings of the app, with `none` for a column that the reader has let go.
- **A data grid has lines around it and between all cells,** so that a cell looks like one. `borders` is `all`, `rows` or `none`. This is on purpose not as in every original: the data grid of Material has no lines between its columns. `<cuttle-table>` has the same attribute, with `rows` as the default, as in all five frameworks.
- **The menu with the columns has the order of the grid,** with a line between the columns that stay in view and the others. Arrows move a column between its own lines. Only what is under the field to search in scrolls.
- **`cuttle-reorder` comes after the change, and cannot be stopped.** The app does not need to stop it, but to undo it, and to keep the list. An event before the change would let the grid write over the answer of the app. It comes for every way in which the reader changes the order, also for "Back to default".
- **A dragged column lifts and follows the pointer, and the others slide aside.** When it is dropped, the order changes at once, and the column goes to its place from where it was let go. The columns also slide after arrows, a pin, or an order set by the app. A reader who has asked for less motion only sees a line where the column goes.
- A press on a header sorts. It is a drag after 4 pixels, and with a finger after holding it for 350 milliseconds, because moving at once scrolls. The edge still changes the width, and what can have the focus in a header of the app never starts a drag. Escape puts the column back, and letting go after that does not sort.
- The grid scrolls along at its edge, as fast in every browser, because it counts the time and not the frames. A pinned column only moves among those at the same edge.
- **The columns move with one CSS rule each,** in a style sheet that is only there while something moves. So rows that are drawn on the way move too, and no cell has to change. The shadow is that of one frame beside the cells: the shadows of many cells do not become one, and made WebKit slow.
- WCAG 2.2 asks for a way without dragging. These are the arrows in the menu with the columns, and Alt, Shift and an arrow on a header. So an app should have `columns` in its toolbar.

## Keyboard

The grid is one stop for Tab, as the [grid pattern of the W3C](https://www.w3.org/WAI/ARIA/apg/patterns/grid/) describes.

| Key                                   | What it does                                                     |
| ------------------------------------- | ---------------------------------------------------------------- |
| Arrows                                | To the next cell, also in the header                             |
| Home, End                             | To the first or the last cell of the row. With Ctrl, of the grid |
| Page up, page down                    | As many rows as show                                             |
| Space                                 | Chooses the row. With shift, all rows from the last one          |
| Ctrl + A                              | Chooses all rows                                                 |
| Enter on a header                     | Sorts. With shift, by one more column                            |
| Alt + arrow down on a header          | Opens the filter                                                 |
| Alt + arrow left or right on a header | Changes the width. With shift, moves the column                  |
| Enter or F2 on a cell                 | Goes to what is in it, such as a link. Escape goes back          |
| Enter on a cell with only text        | Counts as a press: `cuttle-click`                                |

## Accessibility

- The role is `grid`, with `aria-rowcount` and `aria-rowindex`, because not all rows are there. `aria-sort` is on the header, and `aria-selected` on the row.
- **The cell with the focus always stays,** also when it is scrolled out of view. Otherwise the focus is lost.
- A screen reader hears the new order, how many rows a filter leaves, and when loading starts, is done or fails.
- Elements from a page have to get the CSS of the page, so they go outside the shadow root, in a slot of the cell. In a trial, all three browsers had the right cell with its text.
- What stays in view may not cover the cell with the focus.

## The look

| Theme      | Example                                                                                       |
| ---------- | --------------------------------------------------------------------------------------------- |
| Material 2 | [Data Grid of MUI X](https://mui.com/x/react-data-grid/). Only the part under the MIT license |
| Material 3 | None. Made from our table in that theme                                                       |
| shadcn/ui  | Its [data table](https://ui.shadcn.com/docs/components/data-table)                            |
| Fluent     | [DataGrid](https://react.fluentui.dev/?path=/docs/components-datagrid--docs)                  |
| Bootstrap  | None. Made from its table                                                                     |

## Steps

Each step ends with something that works, with tests.

1. Showing data: columns, drawing only what is in view, the keyboard and the screen reader, in all five themes. With `schema`, `uiSchema`, `formatters`, the time zone, and widgets in cells and headers. It starts with a trial of the keyboard with buttons in cells, and of columns that stay in view
2. Sorting and choosing rows: mingo in our package, `sortTypes`, `sortRows`, `collation`, and `state` with its event
3. Columns: width, hiding, and staying in view
4. Filters: `filterTypes`, `filterMenus` with our menus, and `createFilter`
5. The toolbar with the columns, the count and the chips, then the export, and pages
6. Rows from a server, then the examples, documentation and types. One example shows a position from `lat` and `lng`, with a control to write it in another way and its own order

After the first version, each as its own step: moving columns, which is built, and editing cells.

It is done when it passes the completion gate in `AGENTS.md`, and also:

- With 100,000 rows and 10 columns, a press on a key or a jump shows within 50 ms in Chromium on a normal computer, and sorting by a text takes less than a second
- The grid itself adds less than 100 KB to a page that has our other components, without the 30 KB of mingo. The toolbar, the export and the forms of the filters load when they are used
- It can be used on a screen of 320 pixels wide
- Every `uiSchema` in our examples is the same after it was saved as JSON and read again. A test checks this
- Somebody has tried it with a real screen reader

## Decided

1. **Columns are set up in `uiSchema`,** and not with elements. It is plain JSON for now.
2. **Code has a name in a map:** `headerWidgets`, `cellWidgets`, `toolbarWidgets`, `formatters`, `filterTypes`, `filterMenus` and `sortTypes`.
3. **A cell widget gets the entire row,** next to the value and the text.
4. **The page can replace how the whole grid filters and sorts,** with one function for each.
5. **Every key shows by default.** `hide` in a `propertySchema` hides a column, and `columnOrder` on the grid orders them.
6. **`width`, `pinned` and `rowHeader`** are in a `propertySchema` too. A column without a width grows by itself.
7. **Paths are keys,** such as `address.city`. An object only shows when a `format` or a `cell` says how.
8. **The app is in control, and the grid responds.** So the control to switch a format is part of the app.
9. **The grid sorts and filters its own data, and tells the app.** The app can stop it, and can set the order and the filters at any time.
10. **Filters are queries of MongoDB, and always go through mingo.** The maintainer has asked for this dependency.
11. **A JSON Schema can say what the data is,** in `schema`. `uiSchema` wins over it.
12. **Times are timestamps** in milliseconds, or in seconds with `unit`. A formatter shows them.
13. **A button in each header opens its filter,** because an operator and a field do not fit in a row under the headers.
14. **A toolbar** has widgets for the whole grid, from a list of names in `toolbar`, with `toolbarWidgets` for those of the app. The slots `toolbar-start` and `toolbar-end` are for one page.
15. **A filter stays on when its column is hidden,** and the menu and a chip say so.
16. **Filters look at the data.** A derived column has none, unless the app asks for one.
17. **The menu with the columns** hides and shows them, with `visible` in `state` for what the reader has chosen.
18. **Moving columns** by dragging, and with buttons in that menu, comes right after the first version.
19. **What the reader has changed is in `state`,** one property to save and to pass in, with the event `cuttle-state`.
20. **The export is a form** with four choices: format, rows, columns and values.
21. **A grid scrolls,** unless the app sets `pageSizes`. The pages are in a bar under the table.
22. **Filters belong to a type of data.** `filterTypes` has the conditions, which make a query and can read it back, and `filterMenus` the menus. The app can replace both and add its own, and a `propertySchema` can name one for a column.
23. **Our formats for times** are a short list, and `formatters` is the only place to add one.
24. **mingo also sorts,** in the language of the reader unless the app says otherwise. The app can replace it for a column, a type, or with `sortRows` for all rows.
25. **One time zone for each grid,** the one of the reader unless the app sets another.
26. **Editing cells** comes after the first version, as its own step.
27. **The name** is `<cuttle-data-grid>`, as in MUI and Fluent. `grid` alone is the layout of a page to many people.
28. **Our own grid, without an engine.** mingo filters and sorts, and is in our package as Lit is.
29. **The limit for its size is 100 KB for now,** and not 50 KB, because it is a very complex widget, and moving columns should look beautiful. It was 32 KB when this was decided. We look again when it needs more.
30. **The app has the last word on the order of the columns.** `cuttle-reorder` tells it, and setting `columnOrder` wins over what the reader has moved.

## Left for when it is built

- How a header shows the explanation of the JSON Schema on a touch screen
- Whether an app can stop the choice of a row, as it can stop sorting. `change` cannot be stopped
