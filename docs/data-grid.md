# The Data Grid

`<cuttle-data-grid>` shows many rows, and lets a reader sort, filter, choose and save them. It only draws the rows in view, so 100,000 are no problem. The [playground](https://jjwtay.github.io/cuttle-ui/demo/playground/index.html#data-grid) has live examples of everything on this page.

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

## What the reader changes

The order, the filters, the hidden columns, the widths and the size of a page are in `state`, as plain JSON. So one event saves a session, and one property brings it back:

```js
grid.state = JSON.parse(localStorage.getItem("people") ?? "{}");
grid.addEventListener("cuttle-state", ({ detail }) => {
  localStorage.setItem("people", JSON.stringify(detail.state));
});
```

The chosen rows are in `values`, with `change` for another choice.

## Rows from a server

With `server`, the grid does not sort or filter. It asks for the rows that come into view, and your server does the rest:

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

The filters are a query of MongoDB, and so is the order. A server with MongoDB can use both almost as they are:

```js
app.post("/orders/search", async (request, response) => {
  const { first, last, sort, filters } = request.body;
  // A reader can send anything. Only let through what you expect.
  const query = allowed(filters);
  const rows = await orders
    .find(query)
    .sort({ ...allowedSort(sort), _id: 1 })
    .collation({ locale: "en", numericOrdering: true })
    .skip(first)
    .limit(Math.min(last - first + 1, 200))
    .toArray();
  response.json({ rows, total: await orders.countDocuments(query) });
});
```

- **Check the filters on the server.** They come from a browser, and MongoDB has operators that run code, such as `$where`. Only let through the keys and the operators that you know.
- **Sort by a unique key last,** such as `_id`. Otherwise a row can come twice, or not at all.
- **Give the choices of a column in `schema`,** because the grid does not have all rows to find them in.
- **For an export, stop `cuttle-export`** and make the file on the server. The grid does not have all rows, and never saves only a part of them.
- **For more than 300,000 rows, set `pageSizes`.** A browser cannot scroll any further.

## Pages and the toolbar

```js
grid.pageSizes = [25, 50, 100];
grid.toolbar = ["count", "columns", "export", "filters"];
```

A page can put its own things at both ends of the toolbar, with the slots `toolbar-start` and `toolbar-end`.

## Another language

Numbers and dates follow the language of the page, or `locale`. The texts of the grid itself have an attribute, such as `empty-label`. Those of the menus, the toolbar, the export and the pages are in `labels`:

```js
grid.labels = { columns: "Kolonner", export: "Eksporter", apply: "Bruk" };
```
