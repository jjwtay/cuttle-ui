# Plan: data tree

Status: **built**. Nobody has tried it with a real screen reader yet, and the maintainer still decides about [`elements`](#what-an-app-can-replace). The draft is gone, because the example "All of it together" in the playground does the same with the component. For apps there is [a guide](../docs/data-tree.md).

A tree for a lot of data, such as the layers of a map with thousands of places in a folder. The app hands in the data, and says how a row looks. The reader goes through it in pages, and changes the order by dragging or with a menu. It is `<cuttle-data-tree>`, a component of its own. A short tree that is written in HTML still goes in `<cuttle-tree>`, which stays as it is. See [its plan](tree-view.md).

## Decided

1. **The app is in control, and the tree responds,** as in the data grid. The tree never fetches anything, and never changes the data. It says what the reader wants, and the app hands in other data. Where that comes from is up to the app.
2. **Each parent has pages of its own.** So a large folder does not push away what is below it.
3. **The pager is small:** previous, "3 / 64" and next, in a row that is as high as the others. `<cuttle-pagination>` does not fit in a tree: it can show nine buttons, and each one is a stop for Tab.
4. **The app draws the rows,** with a web component for each kind of row, or with a function.
5. **Checking works as in the regular tree,** with half checked parents, `independent` and `ends-only`. Checking a parent also counts for what is on other pages, and for what the app has not handed in yet.
6. **The reader can change the order, and put a row in another parent.** One row at a time in the first version. The event has a list, so that several can come later without breaking an app. A row takes along everything in it.
7. **Only within one tree.** Not from one tree to another.
8. **The app searches, and the tree shows what is found.** The tree opens what is around the row, turns to its page, and puts it in view.
9. **Every event says enough for any way to change the data.** The data lives in the app, and each app keeps it in its own way. So the tree says what the reader did, where, and what follows from it, and never what the new data is. See [what events say](#what-events-say).
10. **The defaults work without any setup, and an app can replace all of them.** See [what an app can replace](#what-an-app-can-replace).
11. **Dragging is only in the data tree.** The plan of the regular tree had it as the first thing to add there. Moving a row changes the data, and here the app owns that.

## Decided with the draft

1. **The pager stays in view** for as long as its rows are. Under many rows, a reader would have to scroll to it.
2. **A page has 25 rows,** unless the app says otherwise.
3. **After a move to another page, the reader stays where they are.** That is quicker for moving several rows after each other. The app can show a message with a button to go to the row. One step up or down always goes with the row.
4. **The menu opens with a right click, and with a button** on the row that the mouse is on, because few people think of a right click. A screen reader cannot find a button in a row, so the button is only for the mouse.

## The data

```js
tree.data = [
  {
    id: "places",
    kind: "folder",
    name: "Places",
    total: 3200,
    children: [{ id: "harbor", kind: "pin", name: "Old Harbor", color: "red" }],
  },
];
```

- **`id`** tells a row apart, in the entire tree.
- **`name`** is what a screen reader hears, and what typing goes to. So it has to be there, whatever draws the row.
- **`kind`** says which component draws it.
- **`children`** has the rows in it. **`total`** is only for when the app has not handed in all of them: each row is at its place in the list, and what is still to come is missing. That is the same as in the data grid. The tree shows our skeleton there, and sends `cuttle-load`.
- Anything else is for the app.

Still open: whether an app can use other names for these, so that it does not have to copy its data.

## What events say

The app changes its data, and hands it in again. It should not have to search for a row, or work out what the tree already knows. An app can have:

| The data                         | What it needs from an event                                                        |
| -------------------------------- | ---------------------------------------------------------------------------------- |
| **Rows in rows,** never changed  | The way to the row: the rows around it from the top, and its place in the last one |
| **A flat list,** with parent ids | The row and its parent                                                             |
| **An order number** on each row  | The rows before and after the new place                                            |
| **A flag** on each row           | Every row that changes, and what it becomes                                        |
| **A server**                     | One command: this row, with everything in it                                       |

So each event about a row has `row`, `parents` and `index` in its `detail`. `row` and `parents` are the objects that the app has handed in, and not copies. `change` has a `detail` too, which it does not have in other components: also the new `state` of the row, the `changes` with every row in the data that changes by it, and the lists `checked` and `unchecked`.

There is no event of our own for checking, because `change` says it. At the top, `cuttle-page` and `cuttle-load` have no `row` and no `index`, and `parents` is empty.

## How a row looks

- **A component:** `rowWidgets = { folder: "my-folder-row" }`. It gets the data in the property `row`, and the state of the row in `info`. This is the same as `cellWidgets` in the data grid.
- **A function:** `renderRow = (row, info) => …`, which gives an element or a text. It is new: the data grid has no such thing. It gives no template of Lit or React, because Cuttle does not know those.
- **Neither:** the name.

The tree keeps the arrow, the checkbox, the focus and the keyboard. A component of a row may fetch what it shows by itself. It cannot fetch the rows in it: those have to be in the data, or the tree cannot count, check or move them.

## What an app can replace

| Layer            | How                                                                                                                              | Status              |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------- | ------------------- |
| **The look**     | CSS, with the parts and the states of a row and of a pager                                                                       | Built               |
| **The content**  | A component or a function draws the row. Next to `row`, it gets `info`: the state of the row, and functions to check and open it | Built               |
| **The elements** | A class of the app extends that of our row or pager, and the tree makes those instead                                            | A trial: `elements` |

The tree keeps the keyboard, the focus and what a screen reader hears, unless a class of the app changes that. For a sign of its own instead of the checkbox, an app hides the part `checkbox`, shows `info.checked`, and calls `info.choose()`.

The last layer makes parts of our classes public API: `row`, `info`, `spoken`, `texts()` and `beforeItems()` of a row, and `paging` of a pager. So the maintainer decides about it with the example in the playground, and until then the reference calls it a trial. A class that does not extend ours is not used, and the console says so.

## A form under a row

Status: built, as `editWidgets`. The maintainer has approved how it looks and works in the draft. It still depends on a trial with a screen reader.

- **The app gives the form,** as it gives the rows: `editWidgets = { area: "my-area-editor" }`, with the name that the plan of the data grid has for editing cells. A row with a form can be opened, also without rows in it.
- **The tree only opens it.** The form tells the app what changes, and the app hands in other data. The form stays the same element, so a reader can go on with a slider while the data changes.
- **The form has the mouse and the keys for itself.** Dragging a slider does not drag the row, and letters do not go to another row. Arrow right on an open row goes into the form, and Escape goes back to the row.
- **A `change` of a field would look like that of the tree,** which is about the chosen rows. So no `input` or `change` leaves a row. A component of the app listens in itself, and sends an event with a name of its own.
- **Still open: a screen reader.** Only rows belong in a tree, and a form is not one. The focus does get there, but what a screen reader says has to be tried before this is decided. Otherwise the form goes beside the tree, or the tree becomes a tree grid. Until then it is in the [known gaps](../docs/accessibility.md#known-gaps).

## What is checked

The regular tree has all rows in a parent, or none. Here the app may have handed in 50 of 1,200, and that needs two things that the regular tree does not have:

- **"All of these, but not that one".** When the parent is checked and one row in it is not, a list of what is checked is not enough: the app could not tell what to do with the 1,150 others. So the tree gives two lists, as short as possible: `checked`, and `unchecked` for what is in those and is not.
- **A parent is only checked when all rows are.** Checking each of the 50 rows that are there leaves it half checked.

A row that goes to another parent stays checked or not, as it was.

## Moving

`cuttle-move` has `items`, each with the `row`, and the `parents` and the `index` where it was. For where they go, it has `parents`, the `index` there afterwards, and the rows `before` and `after` that place. With `multiple`, it also has the lists `checked` and `unchecked` as they are afterwards, and the `changes` of the rows around it. The app can stop it.

Only a row with `children` or `total` can have others in it, and `children` can be empty. The app can allow less than that with `canMove(row, into)`. It cannot allow more, because an app that only wants to lock one folder would otherwise let a row go into a place. The tree also asks it during a drag, so that it can show where the row can go. It never lets a row go into itself.

| With             | How                                                                                                                                                                                                                    |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **A mouse**      | Dragging to an edge of a row puts it beside that one. The middle of a parent puts it in there, as the first. Holding it over a closed parent opens that, and holding it over the pager turns the page. Escape stops it |
| **A finger**     | The same, after holding still for a moment. Before that, it scrolls. Letting go without moving opens the menu                                                                                                          |
| **The menu**     | To the top, up, down, to the bottom, to a position, and to a folder. WCAG 2.2 asks for a way without dragging (2.5.7), and it is the only quick way to a place that is many pages away                                 |
| **The keyboard** | `Alt` with an arrow moves a row by one place, also to the page before or after. `Alt` with Home and End moves it to the top or the bottom. Shift+F10, the key for a menu, or `Alt` with Enter opens the menu           |

A Mac has no key for a menu, and its Shift+F10 is hard to find, so `Alt` with Enter is there for everybody. On a Mac, `Alt` is Option.

## The keyboard, apart from moving

As in the regular tree, and also:

| Key                     | What it does                                           |
| ----------------------- | ------------------------------------------------------ |
| Page Down, Page Up      | The next or the previous page, from any row on it      |
| Arrow left, arrow right | On the pager: the previous or the next page            |
| Enter                   | On the pager: a field for the number of a page         |
| Space                   | Checks a row                                           |
| Enter                   | Presses a row, which checks it unless the app stops it |

The pager is a row itself, because a screen reader cannot find a button in a tree. Each row says its place among all rows of its parent, and not only among those on the page.

## What the draft showed

- It works in Chromium, Firefox and WebKit, and with a finger in what Chromium has for that.
- With 3,373 rows in the data and 50 on a page, turning a page takes 11 to 17 ms in Chromium, a move 7 to 9 ms, and checking a parent of 3,200 rows 4 to 8 ms. So it does not need to draw only the rows in view.
- The look of the regular tree fits all of it. Only the pager and what shows during a drag are new for a theme.
- After a touch, a browser also sends a press of a mouse. That took the focus from the menu, which closed it.
- When the pager is under the rows, a shorter last page would move it away from the pointer. The tree scrolls along, so that it stays where it is.

## Not in the first version

- Moving several rows at once, and moving rows from one tree to another
- A search field in the tree
- Changing the name of a row in its place
- Columns. That is a tree grid, and closer to the data grid

## What is built

- `<cuttle-data-tree>` has `data`, `openRows`, `rowWidgets`, `editWidgets`, `renderRow`, `value`, `label`, `size`, `guides`, `pageSize`, `total`, `locale`, `labels`, `multiple`, `independent`, `endsOnly`, `checked`, `unchecked`, `movable`, `canMove`, `menuItems` and `elements`. It sends `cuttle-click`, `cuttle-open`, `cuttle-close`, `cuttle-page`, `cuttle-load`, `cuttle-move`, `cuttle-select`, `input` and `change`.
- **Pressing a row chooses it,** as in the regular tree without `multiple`, unless the app stops `cuttle-click`. `value` is its id.
- Each row is a `<cuttle-data-tree-item>`, which the tree makes. It is the row of the regular tree, so a theme has the same CSS for both, and both trees have the same code for the keys.
- A row is the same element for as long as its id shows, also in another parent. So the focus and what is typed in a form stay when the data changes.
- When a row with the focus goes away, the focus goes to the next one beside it, or to its parent.
- **The top has pages too,** and `total` of the tree is for the rows there.
- **The pager is a `<cuttle-data-tree-pager>`.** Pagers of rows in each other lie above each other at the bottom, and a row that gets the focus stays above them. A theme gives it the CSS of its rows, with `treePagerCss()`.
- **The page of each parent is kept in the tree,** also while the parent is closed. An app cannot set it, and goes to a row with `showRow(id)` instead. With another `pageSize`, the first row of each page still shows.
- **`cuttle-load` comes once** for what is missing on a page, with the first and the last place. It comes again when the reader leaves the page or closes the parent, and comes back. So that is how a reader tries again after an error. The tree does not show an error by itself.
- **`showRow()` sends no events,** because the app does it. The row is marked for a moment, and `:state(found)` is for a page that wants another look.
- A row that is still to come is hidden from a screen reader and from the keyboard. The reader hears that the page is loading, and that it has loaded.
- Page Up and Page Down go to the first row of the new page. On the pager, the focus stays there.
- **A row can be `disabled` in the data.** It cannot be chosen or checked, and can still be opened. It keeps its state when its parent is checked, and does not count for that.
- **The checkbox and Space check a row without `cuttle-click`,** so that an app can use a press for something else, such as going to a place on the map.
- **A row that is still to come already has its checkbox,** checked or not, so that nothing changes when it comes.
- **Ids that the tree does not know stay in the lists,** because the app can know rows that it has not handed in yet.
- With `independent` or `ends-only`, a checked parent says nothing about what is in it.
- A row that the app puts in a parent that is new keeps the focus.
- **`movable` is off by default,** because nothing happens until the app listens to `cuttle-move`.
- **The app can answer later,** such as after its server has. The tree remembers what it has asked for. When the row is in its new place, a screen reader hears where that is, and the row is marked for a moment. When the app does nothing, nothing moves.
- **The tree sets its lists of what is checked before `cuttle-move`.** They mean the same for the data from before and from after the move, so it does not matter when the app answers. An app that keeps the lists itself also saves those of the event.
- **One step takes the reader along to another page,** and sends `cuttle-page`. Any other move leaves them where they are, at the row that is now closest.
- **The menu loads when rows have one,** and the tree without it stays as small as it was. It is one menu, which goes to the row that it is for.
- **Only a row with something in its menu has one.** On the others, a right click opens that of the browser, as it does in a field of the app.
- **When other data comes while a menu or a question is open,** it has the ways of the new place. It closes when the row is gone.
- **An app can add items of its own to the menu,** with `menuItems(row, info)`, and hears `cuttle-select`. That was not in the draft. An app that can rename or delete a row would otherwise need a second menu, and a right click can only open one. Rows that do not move can have a menu too.
- **`showMenu(id)` opens the menu from outside,** such as from a button beside the tree. That is also a way for a reader with a screen reader on a phone, for as long as nobody has tried the menu there.
- **The button for the menu is not there on a touch screen,** because a finger opens the menu by holding the row. A page can show it with `::part(more)`.
- **Where a dragged row would go shows before it is let go:** as a line between the rows, or on the row that it goes in. Its name is beside the pointer, and has a line through it where the row cannot go.
- **Near an edge, the tree scrolls after 0.3 seconds,** and also what it is in. It does not start on a pager, which is for turning the page, and starts above one that stays at the bottom. Without the wait, the pager would run away from a reader who only passes the edge on the way to it.
- **A row stays in the page while the reader holds it,** hidden, also when its page is turned. A finger would otherwise lose it.
- **A drag ends without a move** when the row goes away from the data, or when the reader goes to another window.
- **Text in a tree with `movable` cannot be selected,** because a drag would do that too.
- **After a drag to another page, the focus goes along** with the row, when it was in the tree.
- **The types take the rows of an app,** such as `DataTreeMoveDetail<Layer>` and `renderRow = (row: Layer) => …`. What an app gets back is what it has handed in, so it does not have to cast each row.
- **A test runs the code of the guide** with a real tree, for each way in [the table of the data](#what-events-say). So the promise that events say enough for all of them stays true.

## Steps

Each step ends with something that works, with tests.

1. Rows from data: components, a function, a form under a row, opening and closing, the keyboard and the screen reader, in all themes. The form is here so that somebody can try it with a screen reader before the rest depends on it. **Built**
2. Pages: the pager, rows that are still to come, and going to a row. **Built**
3. Checkboxes, also for rows that are not there, what events say, and what an app can replace. **Built**
4. Moving: the events, the menu and the keyboard. **Built**
5. Dragging, with a mouse and with a finger. **Built**
6. Playground examples, documentation, the types for React, and a changeset. **Built**

It is done when it passes the completion gate in `AGENTS.md`, and somebody has tried it with a real screen reader.
