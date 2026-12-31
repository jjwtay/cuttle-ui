# The Data Grid

`<cuttle-data-grid>` shows many rows, and lets a reader sort, filter, choose and save them. It only draws the rows in view, so 100,000 are no problem. The [playground](https://jjwtay.github.io/cuttle-ui/demo/playground/index.html?component=data-grid) has live examples of everything on this page.

```html
<cuttle-data-grid label="People" style="height: 480px"></cuttle-data-grid>

<script type="module">
  import "cuttle-ui/data-grid.js";

  document.querySelector("cuttle-data-grid").rows = [
    { id: 1, name: "Ada", team: "Design", hours: 36 },
    { id: 2, name: "Bo", team: "Sales", hours: 40 },
  ];
</script>
```

- **Give it a height** with CSS. Without one it is 400 pixels high.
- **Give each row an `id`,** or say with `row-key` which key tells the rows apart. Choosing rows needs it.
- **Set another list to change the rows.** The grid does not see a change inside the list.
- **Every key in the data becomes a column,** so a server should only send what a reader may see. `hide` only hides.

## The columns

`uiSchema` has the settings for each key. All of them can be left out:

```js
grid.uiSchema = {
  id: { hide: true },
  name: { rowHeader: true, pinned: "start", width: 160 },
  hours: { title: "Hours per week", format: "hours" },
  seen: { type: "timestamp", format: "relative" },
  "address.city": {},
  fullAddress: { derived: true, format: "address" },
};
```

It is plain JSON, so it can come from a file or a server. Where code is needed, it has a name, and the code is in a property of the grid:

| Property         | What it has                                                       | Used by                |
| ---------------- | ----------------------------------------------------------------- | ---------------------- |
| `formatters`     | Functions that make a text of the value and the row               | `format`               |
| `cellWidgets`    | Tag names of web components. They get the property `cell`         | `cell`                 |
| `headerWidgets`  | The same for a header. They get the property `header`             | `header`               |
| `sortTypes`      | Functions that compare two values                                 | `sort`, or the type    |
| `filterTypes`    | The conditions of a filter                                        | `filter`, or the type  |
| `filterMenus`    | Tag names of web components. They get the property `filter`       | `filterMenu`, the type |
| `toolbarWidgets` | Tag names of web components. They get the grid in property `grid` | `toolbar`              |

`schema` takes a JSON Schema of one row, for titles, types and choices. `uiSchema` wins over it.

### A header of your own

The header of every column is a `<cuttle-grid-header>`, with a slot for each of its pieces: `start` for the arrow of the order, the default slot for the title, and `end` for the button of the filter. To change one of them, make a component with it, and say with `default-header` that every column uses that:

```html
<cuttle-data-grid default-header="star-header" label="People"></cuttle-data-grid>
```

```js
class StarHeader extends HTMLElement {
  set header(header) {
    // The grid sets this often, so only make it once.
    if (!this.firstChild)
      this.innerHTML = `<cuttle-grid-header><span slot="start">★</span></cuttle-grid-header>`;
    this.firstChild.header = header;
  }
}
customElements.define("star-header", StarHeader);
```

- Pressing it still sorts, because our header is in it. A component without our header gets the same `header`, with the title, the order, the filter and functions to change them.
- A column that names its own with `header` in `uiSchema` keeps that one.
- **`default-cell`** does the same for the cells. The component gets the property `cell`, with the value, the text and the row.

## The look of one table

A data grid has lines around it and between all cells. `borders="rows"` only leaves those between the rows, and `borders="none"` takes all away.

Every piece of the grid is a `part`, so the CSS of a page can change it, on top of any theme. Give the table an `id` or a class to change only that one:

```css
#orders::part(header-row) {
  background: #1f3a5f;
  color: white;
}
#orders::part(cell) {
  border-right: 1px dotted #b8c4d0;
  font-size: 13px;
}
#orders::part(cell-even) {
  background: #f3f6fa;
}
#orders::part(column-price) {
  font-family: monospace;
}
```

| Part                                         | What it is                                             |
| -------------------------------------------- | ------------------------------------------------------ |
| `toolbar`, `header-row`, `pages`             | The bars above and below, and the row with the headers |
| `header`, `cell`                             | Every header, and every cell                           |
| `cell-odd`, `cell-even`, `cell-selected`     | The cells of every other row, and of the chosen rows   |
| `row`, `row-odd`, `row-even`, `row-selected` | The same for a whole row, also beside the last column  |
| `column-` and a key, such as `column-price`  | The header and the cells of one column                 |
| `header-moving`, `cell-moving`               | The header and the cells of a column that is dragged   |
| `moving-frame`                               | The frame around that column, with its shadow          |

The sizes are variables, because the grid has to know how high a row is:

```css
#orders {
  --cuttle-grid-row-height: 32px;
  --cuttle-grid-header-height: 40px;
  --cuttle-grid-cell-padding: 6px;
}
```

They win over `size`. All rows have the same height, so choose one that fits your text.

- **Two names together are one column in one kind of cell:** `::part(cell column-price)` leaves its header alone.
- **In a key, everything but letters, digits, `-` and `_` becomes a `-`.** So the column `address.city` has the part `column-address-city`.
- **Hovered and chosen rows** show their own color over the background that you give.
- **Use opaque colors for a row when columns stay in view.** Otherwise the other columns show through while they scroll under them.
- **Check the contrast** between your texts and backgrounds, also in a dark theme. A table that is always light can have `data-cuttle-color="light"`, so that its icons and its focus fit your colors.

## What the reader changes

The order, the filters, the hidden and the pinned columns, the widths and the size of a page are in `state`, as plain JSON. So one event saves a session, and one property brings it back:

```js
grid.state = JSON.parse(localStorage.getItem("people") ?? "{}");
grid.addEventListener("cuttle-state", ({ detail }) => {
  localStorage.setItem("people", JSON.stringify(detail.state));
});
```

### The order of the columns

The reader moves a column in one of these ways:

- **By dragging its header.** With a finger, by holding it for a moment first, because moving at once scrolls. Escape puts it back.
- **With the keyboard:** Alt, Shift and an arrow to the left or right on the header.
- **In the menu with the columns,** by dragging its row, or with the arrows in it. Have `columns` in `toolbar`: not everybody can drag, and this is the way for them to move a column with single presses.

A reader who has asked for less motion only sees a line where the column goes. `cuttle-reorder` then has the keys of all columns in their new order, also of those that are hidden:

```js
let order = ["id", "name", "team"];
grid.columnOrder = order;
grid.addEventListener("cuttle-reorder", ({ detail }) => {
  if (detail.columnOrder[0] === "id") order = detail.columnOrder;
  else grid.columnOrder = order; // Undo it: here id always comes first
});
```

- **The last one wins.** When your app sets `columnOrder`, the grid uses that at once, and forgets where the reader has moved columns. Setting it sends no event. The same list again also counts, so that your app can undo a move.
- **In `state` it is the same.** `state.columnOrder` is there while the order of the reader counts. Set `columnOrder` and a saved `state` together, one right after the other, and the saved order counts. When `columnOrder` comes later, such as from a server, it replaces the saved order.
- **You do not have to set it back** after the event. When you do, it is your order from then on, and "Back to default" goes to that one.
- **In React, keep the list out of the component, or in its state.** A new list at every render undoes every move.
- **It comes after the change,** so it cannot be stopped, and before `cuttle-state`. It also comes when the reader goes back to default.
- **Pinned columns still show at their edge,** wherever they are in the list. The reader moves them among those at the same edge.

### Columns that stay in view

A column with `pinned: "start"` or `pinned: "end"` in `uiSchema` stays at that edge while the others scroll sideways. The reader changes it in the menu of the toolbar, with the pin beside each column: the start, the end, and not at all. What the reader has chosen is `pinned` in `state`.

- **`pinnable: false`** in `uiSchema` takes that button away for a column.
- **In a narrow grid only as many stay as there is room for,** so that 100 pixels are left for the others. What the reader has pinned goes first.

## Choosing rows

`choose` is `none`, `one` or `several`. The chosen rows are in `values`, with `change` for another choice. With `several` there is a column with checkboxes, which has the key `$choose` in `uiSchema`:

```js
grid.uiSchema = { $choose: { pinned: "end", width: 64, cell: "star", header: "star" } };
grid.cellWidgets = { star: "my-star" };
grid.headerWidgets = { star: "my-star" };
```

- **It takes `pinned`, `width`, `hide`, `cell` and `header`,** and `columnOrder` can have it between other columns. Without any of that it is the first column.
- **`hide: true`** leaves only the rows themselves to press, and the keyboard.
- **A component of yours only shows the choice.** It gets the property `choice`, with `checked`, `isDisabled`, `label` and `row`. In the header, `checked` can be `"mixed"`, and there is no `row`. The grid itself chooses, and has the focus and the name for a screen reader. So do not put a button in it.
- **Its part is `column-choose`.**

## When the reader presses something

`cuttle-click` says which cell or header it was, and `cuttle-dblclick` the same for a double click:

```js
grid.addEventListener("cuttle-click", ({ detail }) => {
  if (detail.area === "header") return;
  openOrder(detail.row);
});
```

- **One event is for cells and for rows.** `detail.row` is the entire row. `detail.key`, `detail.value` and `detail.text` are about the cell in it.
- **Without a `key`** it was on a checkbox, or beside the last column.
- **Enter in a cell counts as a press,** so what you do works with a keyboard. In a cell with a link or a button, Enter goes to that instead. Space chooses the row.
- **`preventDefault()` stops what the grid does:** sorting, or choosing a row.
- **It comes with every `choose`.** With `none` the grid does nothing with a press on a row, so it is all yours. With `one` and `several` the press also chooses the row, and `input` and `change` come after it, when the choice is another one.
- **To open a row and choose with the checkbox,** stop the event when it has a `key`.
- **Dragging over text** selects it, and is not a press.
- **A button or a link in a cell** does its own thing, and the grid says nothing.
- **`detail.event`** is the event of the browser, such as for `ctrlKey`.

## Loading rows as you scroll

A page normally gives the grid all its rows. That stops working when there are too many to load at once, such as all orders of ten years. With `server`, the grid only asks for the rows that come into view, and shows gray shapes until they are there. Your server then has to sort and filter, because the grid does not have all rows:

```html
<cuttle-data-grid server label="Orders" style="height: 480px"></cuttle-data-grid>
```

```js
grid.addEventListener("cuttle-load", async ({ detail }) => {
  const { first, last, sort, filters, signal } = detail;
  try {
    const response = await fetch("/orders/search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ first, last, sort, filters }),
      signal,
    });
    if (!response.ok) throw new Error("The orders could not be loaded");
    const { rows, total } = await response.json();
    detail.show(rows, total);
  } catch (error) {
    if (!signal.aborted) grid.error = error.message;
  }
});
```

- **`first` and `last` count from 0,** and both are included. `total` is how many rows match the filters.
- **Pass on `signal`.** The grid uses it to stop what the reader has scrolled past.
- **`error` shows a text and a button** that asks again.
- **`grid.reload()`** asks for everything again, such as after a change.

`sort` has a `1` for up and a `-1` for down, by key, with the most important one first: `{ team: 1, seen: -1 }`. `filters` says for each key what the reader has chosen:

| Filter                                     | What it means                                   |
| ------------------------------------------ | ----------------------------------------------- |
| `{ $eq: 5 }`, `{ $ne: 5 }`                 | Is, or is not                                   |
| `{ $gt: 5 }`, `{ $gte: 5 }`                | More than, or at least                          |
| `{ $lt: 5 }`, `{ $lte: 5 }`                | Less than, or at most                           |
| `{ $in: ["a", "b"] }`, `{ $nin: ["a"] }`   | One of these, or none of these                  |
| `{ $all: ["a", "b"] }`                     | A list that has all of these                    |
| `{ $regex: "^ada", $options: "i" }`        | A text that matches, in upper or lower case     |
| `{ $not: { … } }`, `{ $elemMatch: { … } }` | Not this, or a list with something that matches |

- **Check what you get on the server.** It comes from a browser, so anyone can send something else. Only let through the keys and the filters that you know.
- **Sort by a unique key last,** such as `_id`. Otherwise a row can come twice, or not at all.
- **Give the choices of a column in `schema`,** because the grid does not have all rows to find them in.
- **For an export, stop `cuttle-export`** and make the file on the server. The grid does not have all rows, and never saves only a part of them.
- **For more than 300,000 rows, set `pageSizes`.** A browser cannot scroll any further.

## Pages and the toolbar

```js
grid.pageSizes = [25, 50, 100];
grid.toolbar = ["count", "columns", "export", "filters"];
```

A page can put its own things at both ends of the toolbar, with the slots `toolbar-start` and `toolbar-end`. The free room is between what is in it. CSS changes that, also for the bar with the pages:

```css
cuttle-data-grid::part(toolbar-content) {
  justify-content: flex-start;
}
cuttle-data-grid::part(pages-content) {
  justify-content: center;
}
```

## Another language

Numbers and dates follow the language of the page, or `locale`. The texts of the grid itself have an attribute, such as `empty-label`. Those of the menus, the toolbar, the export and the pages are in `labels`:

```js
grid.labels = { columns: "Kolonner", export: "Eksporter", apply: "Bruk" };
```
