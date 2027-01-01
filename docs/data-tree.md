# The Data Tree

`<cuttle-data-tree>` shows rows in rows from the data of your app, also when a folder has thousands of them. Each folder has pages of its own, your app draws the rows, and a reader can check and move them. The [playground](https://jjwtay.github.io/cuttle-ui/demo/playground/index.html?component=data-tree) has live examples that you can change. The last one is a small editor for a map, with everything together.

```html
<cuttle-data-tree label="Layers"></cuttle-data-tree>

<script type="module">
  import "cuttle-ui/data-tree.js";

  const tree = document.querySelector("cuttle-data-tree");
  tree.data = [
    {
      id: "north",
      name: "North",
      children: [
        { id: "pier", name: "Pier", color: "crimson" },
        { id: "beach", name: "Beach", color: "teal" },
      ],
    },
  ];
  tree.openRows = ["north"];
  tree.addEventListener("cuttle-click", ({ detail }) => console.log(detail.row.color));
</script>
```

- **Your app has the data, and the tree never changes it.** It says what the reader wants, and your app hands in other data. So it does not matter where the data comes from, or how you keep it.
- **Give each row an `id`** of its own in the entire tree, and a `name`. A screen reader hears the name, and typing goes to it, whatever draws the row.
- **`children`** has the rows in it. A row with an empty list is a folder too, and can get rows.
- **`kind`, `total` and `disabled`** also mean something, and everything else in a row is for your app.
- **Set another list to change the rows,** with other objects for what is new. The tree does not see a change inside the list. What stays the same object is not drawn again.
- **Give it a height** and `overflow: auto` with CSS, and it scrolls by itself. Otherwise the page does.

For a short tree that you write in HTML, such as a menu of pages, use [`<cuttle-tree>`](https://jjwtay.github.io/cuttle-ui/demo/playground/index.html?component=tree).

## What a row shows

Without anything else, a row shows its name. There are two ways to draw it, which also go together:

```js
// A web component for each kind of row
tree.rowWidgets = { folder: "my-folder-row", pin: "my-pin-row" };
// Or a function, that gives an element or a text
tree.renderRow = (row) => (row.children ? `${row.name} (${row.children.length})` : undefined);
```

- **A component** gets the data in its property `row`, and the state of the row in `info`. Both come again when they change, so it does not have to look for changes itself.
- **A function** gets the same two. Without an answer, the component or the name is used. Keep it the same function, because with a new one every row is drawn again.
- **The tree keeps the arrow, the checkbox, the focus and the keyboard.**
- **A component can fetch what it shows,** such as whether a camera is on. It cannot fetch the rows in it, because the tree has to count them.

`info` says how the row is now, and has two functions that do what the checkbox and the arrow do:

| In `info`                 | What it is                                                       |
| ------------------------- | ---------------------------------------------------------------- |
| `checked`                 | `true`, `false` or `"mixed"`. Without checkboxes it is not there |
| `isChosen`, `isDisabled`  | Whether it is the chosen row, and whether it can be one          |
| `isOpen`, `canOpen`       | Whether it is open, and whether there is something in it         |
| `level`, `index`, `count` | How deep it is, its place, and how many are beside it            |
| `language`                | The language of the tree, for your numbers                       |
| `choose()`, `toggle()`    | Checks or chooses it, and opens or closes it                     |

### A form under a row

`editWidgets` has a component for each kind too. It opens under the row, with its fields:

```js
tree.editWidgets = { area: "my-area-form" };
tree.addEventListener("my-edit", ({ detail: { id, changes } }) => {
  tree.data = changeRow(tree.data, id, changes);
});

/** Changes the row with this id, wherever it is. */
function changeRow(rows, id, changes) {
  return rows.map((row) => {
    if (row?.id === id) return { ...row, ...changes };
    return row?.children ? { ...row, children: changeRow(row.children, id, changes) } : row;
  });
}
```

- **Your form sends an event of its own,** such as `my-edit`, with `bubbles: true`. The `input` and `change` of a field do not leave the row, because those of the tree are about what is checked.
- **The form stays the same element while the row is open.** So the reader can go on with a slider while the data changes. Only set a field when its value is another one.
- **It goes away when the row closes,** so save what the reader does at once.
- **With the keyboard,** arrow right on an open row goes into the form, and Escape goes back.
- **Nobody has tried this with a screen reader yet.** See the [known gaps](#known-gaps).

## Pages

Each folder shows 25 rows at once, or those of `page-size`. Its pager is a row too, and stays in view while the rows do. So a folder with thousands of rows does not push away what is below it.

- **`page-size="0"`** shows all rows. Only do that for a few hundred.
- **Page Up and Page Down** turn the page from any row on it. A press on the number lets the reader type one.
- **The tree remembers the page** of each folder. `cuttle-page` says when the reader turns one, and your app does not have to do anything with it.

### Going to a row

Your app searches, because it knows its data. `showRow()` opens what is around a row, turns to its page, and puts it in view:

```js
const isThere = await tree.showRow("pier", { focus: true });
```

With `focus`, the row also gets the focus. The answer is `false` when the row is not in `data`. You can hand in data just before.

### Rows from a server

When you do not have all rows yet, say with `total` how many there are. The tree shows gray shapes for those that are missing on the page, and asks for them with `cuttle-load`:

```js
tree.data = [
  { id: "north", name: "North", total: 60 },
  { id: "south", name: "South", children: [] },
];
tree.addEventListener("cuttle-load", async ({ detail: { row, parents, first, last } }) => {
  const response = await fetch(`/layers/${row.id}?first=${first}&last=${last}`);
  const places = await response.json();
  tree.data = changeIn(tree.data, [...parents, row], (rows) => {
    const all = [...rows];
    places.forEach((place, at) => (all[first + at] = place));
    return all;
  });
});
```

`changeIn` is [below](#changing-the-rows-in-a-folder).

- **Put each row at its place in the list,** also when those before it are missing.
- **It comes once for each page.** When the reader leaves the page or closes the folder, and comes back, it comes again for what is still missing. So that is how they try again after an error, which your app shows.
- **At the top,** `total` is an attribute of the tree, and the event has no `row`.

## Changing your data

Every event about a row has the `row`, its `parents` from the top, and its `index` in the last one. These are your own objects, and not copies. So you do not have to search for a row, whatever your data looks like.

| Event                           | When                                              | What it also says                                                          |
| ------------------------------- | ------------------------------------------------- | -------------------------------------------------------------------------- |
| `cuttle-click`                  | The reader presses a row                          | The `event` of the browser. Can be stopped                                 |
| `cuttle-open`, `cuttle-close`   | They open or close one                            |                                                                            |
| `change`, and `input` before it | They check or choose one                          | `state`, `changes`, `checked` and `unchecked`                              |
| `cuttle-move`                   | They want a row somewhere else                    | See [another order](#another-order). Can be stopped                        |
| `cuttle-select`                 | They choose an item of yours in the menu of a row | `value` and `checked` of the item. Can be stopped, and the menu stays open |
| `cuttle-page`                   | They turn a page                                  | `page` and `pageSize`. `row` is the folder                                 |
| `cuttle-load`                   | Rows on a page are missing                        | `first` and `last`. `row` is the folder                                    |

### Changing the rows in a folder

When you have rows in rows, this is all you need for moving, adding and taking away. It copies what is around the change, and leaves the rest as it is:

```js
/** Changes the rows in the last one of these parents. Without any, those at the top. */
const changeIn = (rows, [parent, ...others], change) => {
  if (!parent) return change(rows);
  return rows.map((row) =>
    row?.id === parent.id
      ? { ...row, children: changeIn(row.children ?? [], others, change) }
      : row,
  );
};
```

Such as for an item "Delete" in the menu:

```js
tree.addEventListener("cuttle-select", ({ detail: { value, parents, index } }) => {
  if (value !== "delete") return;
  tree.data = changeIn(tree.data, parents, (rows) => rows.toSpliced(index, 1));
});
```

## Another order

With `movable`, a reader moves rows by dragging, with a menu and with the keyboard. `cuttle-move` says what they want, and **nothing moves until you hand in the new data**:

| In `detail`                       | What it is                                                                                                          |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `items`                           | The rows that move, each with its `row`, and the `parents` and `index` where it is now. For now there is always one |
| `parents`, `index`                | Where it goes. `index` is its place afterwards                                                                      |
| `before`, `after`                 | The rows above and below that place                                                                                 |
| `checked`, `unchecked`, `changes` | What follows for the checkboxes, with `multiple`                                                                    |

Use what fits your data.

### Rows in rows

```js
tree.data = [
  {
    id: "north",
    name: "North",
    children: [
      { id: "pier", name: "Pier" },
      { id: "beach", name: "Beach" },
      { id: "tower", name: "Tower" },
    ],
  },
  { id: "south", name: "South", children: [{ id: "mill", name: "Mill" }] },
];
tree.addEventListener("cuttle-move", ({ detail: { items, parents, index } }) => {
  const [from] = items;
  const without = changeIn(tree.data, from.parents, (rows) => rows.toSpliced(from.index, 1));
  tree.data = changeIn(without, parents, (rows) => rows.toSpliced(index, 0, from.row));
});
```

### A flat list

Each row has the `id` of its parent, and the order in the list is that in the tree. Put it in front of `after`:

```js
let list = [
  { id: "north", parent: null, isFolder: true, name: "North" },
  { id: "pier", parent: "north", name: "Pier" },
  { id: "beach", parent: "north", name: "Beach" },
  { id: "tower", parent: "north", name: "Tower" },
  { id: "south", parent: null, isFolder: true, name: "South" },
  { id: "mill", parent: "south", name: "Mill" },
];
const show = () => {
  const inside = Map.groupBy(list, ({ parent }) => parent);
  const rowsIn = (id) =>
    (inside.get(id) ?? []).map((row) =>
      row.isFolder ? { ...row, children: rowsIn(row.id) } : row,
    );
  tree.data = rowsIn(null);
};
show();
tree.addEventListener("cuttle-move", ({ detail: { items, parents, after } }) => {
  const { id } = items[0].row;
  const row = { ...list.find((one) => one.id === id), parent: parents.at(-1)?.id ?? null };
  const rest = list.filter((one) => one.id !== id);
  const place = after ? rest.findIndex((one) => one.id === after.id) : rest.length;
  list = rest.toSpliced(place, 0, row);
  show();
});
```

### A number for the order

A database often has a number in each row. Take one between those of `before` and `after`, so that only one row changes:

```js
let list = [
  { id: "mill", parent: "south", order: 1, name: "Mill" },
  { id: "tower", parent: "north", order: 3, name: "Tower" },
  { id: "south", parent: null, order: 2, isFolder: true, name: "South" },
  { id: "north", parent: null, order: 1, isFolder: true, name: "North" },
  { id: "pier", parent: "north", order: 1, name: "Pier" },
  { id: "beach", parent: "north", order: 2, name: "Beach" },
];
const show = () => {
  const sorted = list.toSorted((one, other) => one.order - other.order);
  const inside = Map.groupBy(sorted, ({ parent }) => parent);
  const rowsIn = (id) =>
    (inside.get(id) ?? []).map((row) =>
      row.isFolder ? { ...row, children: rowsIn(row.id) } : row,
    );
  tree.data = rowsIn(null);
};
show();
const between = (before, after) => {
  if (before && after) return (before.order + after.order) / 2;
  return before ? before.order + 1 : (after?.order ?? 1) - 1;
};
tree.addEventListener("cuttle-move", ({ detail: { items, parents, before, after } }) => {
  const { id } = items[0].row;
  const changes = { parent: parents.at(-1)?.id ?? null, order: between(before, after) };
  list = list.map((row) => (row.id === id ? { ...row, ...changes } : row));
  show();
});
```

### A server

Send which row moves, and where it goes. Your app can hand in the new data as late as it likes: the tree remembers what it has asked for, and a screen reader hears the new place when the row is there.

This server answers with the folders that have changed. When you have not loaded all rows in them, forget those that you have, and the tree asks for the page again with `cuttle-load`:

```js
tree.addEventListener("cuttle-move", async ({ detail: { items, parents, index } }) => {
  const response = await fetch(`/layers/${items[0].row.id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ parent: parents.at(-1)?.id ?? null, index }),
  });
  // Such as [{ id: "north", total: 60 }]
  for (const { id, total } of await response.json())
    tree.data = changeRow(tree.data, id, { children: [], total });
});

/** Changes the row with this id, wherever it is. */
function changeRow(rows, id, changes) {
  return rows.map((row) => {
    if (row?.id === id) return { ...row, ...changes };
    return row?.children ? { ...row, children: changeRow(row.children, id, changes) } : row;
  });
}
```

### Where a row can go

A row can only go into one with `children` or `total`, and never into itself. `canMove` allows less than that:

```js
tree.canMove = (row, into) => (into ? !into.locked : row.kind === "folder");
```

Without `into`, it is about the top. The tree also asks it while the reader drags, so that they see where a row cannot go. It is also asked about the folder that the row is in, so an answer of `false` there keeps the order as it is.

### How a reader moves a row

| With             | How                                                                                                                                                |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| **A mouse**      | Drag it above or below another row, or into the middle of a folder. Hold it over a closed folder to open that, and over the pager to turn the page |
| **A finger**     | The same, after holding the row for a moment. Before that, it scrolls                                                                              |
| **The menu**     | To the top, up, down, to the bottom, to a position and to a folder                                                                                 |
| **The keyboard** | `Alt` with an arrow, Home or End. `Alt` with Enter opens the menu. On a Mac, `Alt` is Option                                                       |

The menu opens with a right click, with the three dots on a row, and with a finger that holds a row and lets go.

- **After a move to another page, the reader stays where they are.** One step up or down goes with the row. To offer more, show a message with a button that calls `showRow()`.
- **Text in the rows cannot be selected** with `movable`, because a drag would do that too.

## Checkboxes

With `multiple` each row has a checkbox, and a folder with only some of its rows checked is half checked. Checking a folder counts for everything in it: also for its other pages, and for rows that your app has not handed in yet.

- **`independent`** checks a folder and the rows in it apart from each other.
- **`ends-only`** is for when only the rows without others in them count.
- **The checkbox and Space check a row without `cuttle-click`.** So with `preventDefault()` there, a press on the row can do something else, such as going to it on a map.

### Two lists

`checked` has the ids of what is checked, in the shortest way: that of a folder also counts for everything in it. `unchecked` has what is in those and is not checked. So "everything in North, but not the beach" is `["north"]` and `["beach"]`, and a new row in North is checked too. Keep and set them together:

```js
const saved = JSON.parse(localStorage.getItem("layers") ?? "{}");
tree.checked = saved.checked ?? [];
tree.unchecked = saved.unchecked ?? [];
tree.addEventListener("change", ({ detail: { checked, unchecked } }) => {
  localStorage.setItem("layers", JSON.stringify({ checked, unchecked }));
});
```

### A flag in each row

`changes` has every row in your data that changes, with its new `state`: `true`, `false` or `"mixed"`. At the start, tell the tree which rows have the flag. Leave out the folders, which follow what is in them:

```js
const shownIn = (rows) =>
  rows.flatMap((row) => (row.children?.length ? shownIn(row.children) : row.visible ? row.id : []));
tree.checked = shownIn(tree.data);
tree.addEventListener("change", ({ detail: { changes } }) => {
  const states = new Map(changes.map(({ row, state }) => [row.id, state]));
  const update = (row) => ({
    ...row,
    visible: states.has(row.id) ? states.get(row.id) !== false : row.visible,
    ...(row.children && { children: row.children.map(update) }),
  });
  tree.data = tree.data.map(update);
});
```

Here a folder that is half checked is visible too. Otherwise it would hide what is in it.

### One command for a server

Send `row.id` and `state`: everything in the row follows, also what you have not loaded.

## The menu of a row

`menuItems` gives items of your own, which come first in the menu. Rows that do not move can have a menu too:

```js
tree.menuItems = (row) => {
  const item = document.createElement("cuttle-menu-item");
  item.value = "delete";
  item.textContent = "Delete";
  item.disabled = row.locked;
  return [item];
};
```

- **Make new elements each time,** because every row has a menu of its own.
- **`cuttle-select`** says which one is chosen, for which row.
- **`showMenu(id)`** opens the menu of a row from outside, such as from a button beside the tree. Have one, because nobody has tried yet whether a screen reader on a phone gets to the menu by itself.

## Changing everything

What is above is how the tree works by itself. You can change as much of it as you need:

1. **The look,** with CSS
2. **What is in a row,** with [your component or function](#what-a-row-shows)
3. **The row itself,** with a class of your own

### The look

Each row is a `<cuttle-data-tree-item>`, and each pager a `<cuttle-data-tree-pager>`. Their pieces are parts, which your CSS can change on top of any theme:

```css
#layers cuttle-data-tree-item::part(text) {
  font-size: 13px;
}
#layers cuttle-data-tree-item:state(selected)::part(row) {
  background: #fde68a;
  color: #422006;
}
#layers cuttle-data-tree-pager::part(range) {
  display: none;
}
```

| Part, or `:state()`                                   | What it is                                                         |
| ----------------------------------------------------- | ------------------------------------------------------------------ |
| `row`, `text`, `arrow`, `checkbox`, `more`            | The row, what is drawn in it, and our own pieces beside that       |
| `items`, `guide`, `form`                              | What is in a folder, the line beside it, and the form              |
| `previous`, `number`, `next`, `range`                 | The pieces of a pager                                              |
| `drop-line`, `moving-name`                            | On the tree: where a dragged row goes, and its name at the pointer |
| `:state(selected)`, `:state(checked)`, `:state(open)` | A row that is chosen, checked or open                              |
| `:state(found)`                                       | For a moment, a row that `showRow()` went to                       |

The [playground](https://jjwtay.github.io/cuttle-ui/demo/playground/index.html?component=data-tree) lists all of them, with the slots for other icons.

### A sign of your own instead of the checkbox

Such as an eye for a layer on a map. Hide our box, show `info.checked` in your component, and call `info.choose()` when it is pressed:

```css
cuttle-data-tree-item::part(checkbox) {
  display: none;
}
```

Space still checks the row, and a screen reader still hears it.

### A row of your own

> This is a trial, and can still change. Tell us what you need it for.

Your class extends ours, and the tree makes yours. So the keyboard, the pages and dragging go on working, and you change what you want:

```js
import { CuttleDataTreeItem } from "cuttle-ui/data-tree.js";

class MyRow extends CuttleDataTreeItem {
  /** What a screen reader hears. */
  get spoken() {
    return `${super.spoken}, ${this.row?.problems ?? 0} problems`;
  }
  /** What shows after the checkbox. */
  texts() {
    const sign = document.createElement("small");
    sign.textContent = this.row?.problems ?? "";
    return [super.texts(), sign];
  }
}
customElements.define("my-row", MyRow);
tree.elements = { row: "my-row" };
```

`pager` does the same for a class that extends `CuttleDataTreePager`. A class that does not extend ours is not used, and the console says so.

## TypeScript and React

All types take the type of your own rows, so that you can use what else is in them:

```tsx
import "cuttle-ui/data-tree.js";
import type { DataTreeMoveDetail, DataTreeRow } from "cuttle-ui/data-tree.js";
import type * as _types from "cuttle-ui/react";

interface Layer extends DataTreeRow {
  readonly color?: string;
  readonly children?: readonly Layer[];
}
interface LayersProps {
  readonly data: readonly Layer[];
  readonly onMove: (detail: DataTreeMoveDetail<Layer>) => void;
  readonly onCheck: (checked: readonly string[], unchecked: readonly string[]) => void;
}
// Out of the component, so that it stays the same function
const renderRow = (row: Layer) => `${row.name}, ${row.color ?? "no color"}`;

export const Layers = ({ data, onMove, onCheck }: LayersProps) => (
  <cuttle-data-tree
    label="Layers"
    movable
    multiple
    data={data}
    renderRow={renderRow}
    oncuttle-move={({ detail }: CustomEvent<DataTreeMoveDetail<Layer>>) => onMove(detail)}
    onchange={({ detail }) => onCheck(detail.checked, detail.unchecked)}
  />
);
```

- **`onchange` and `oninput` are in small letters here.** With `onChange`, React hides the `detail` in `nativeEvent`.
- **`renderRow` gives an element or a text,** and no JSX. For more than that, use a web component in `rowWidgets`.
- **Without React,** an event has its type like this: `const { detail } = event as CustomEvent<DataTreeMoveDetail<Layer>>`.
- **For `showRow()` and `showMenu()`** use a `ref`, with the type `CuttleDataTree`.

## Another language

Numbers follow the language of the page, or `locale`. The texts are in `labels`. Give only those that you want to change, with the same words in curly brackets:

```js
tree.labels = { range: "{from} til {to} av {all}", nextPage: "Neste side", moveUp: "Flytt opp" };
```

## Known gaps

Nobody has tried the tree with a real screen reader yet. A form, a button or a link in a row is not something that a tree can have, so a reader with a screen reader may not find it. Offer the same beside the tree, for the row that is chosen. [Accessibility](https://jjwtay.github.io/cuttle-ui/accessibility#known-gaps) has the full list, and what to do for each.
