# Plan: tree view

Status: **all steps are built**. The maintainer has approved its look. Somebody still has to try it with a real screen reader.

Rows inside rows that open and close, such as folders, departments or categories. The reader chooses one, or several. The pages of an app still go in `<cuttle-nav>`, which stays as it is: the W3C [advises against a tree](https://www.w3.org/WAI/ARIA/apg/patterns/treeview/examples/treeview-navigation/) for the usual navigation of a site.

## What others do

Read in the published packages in December 2026, unless it says otherwise. "No" means that we did not find it there.

### Web components

|                                    | Web Awesome 3.16                                      | Fluent 3.3                       | Carbon 2.70        | UI5 2.29                                 |
| ---------------------------------- | ----------------------------------------------------- | -------------------------------- | ------------------ | ---------------------------------------- |
| Rows are elements inside elements  | Yes                                                   | Yes                              | Yes                | Yes                                      |
| Choosing several                   | Yes, with checkboxes                                  | No                               | No                 | Yes                                      |
| A parent follows its children      | Yes, always                                           | No                               | No                 | The page does it                         |
| Only rows at the end can be chosen | Yes                                                   | No                               | No                 | No                                       |
| Rows from a server                 | Yes, but nothing for when it fails                    | No                               | No                 | The page does it, when a row opens       |
| Arrow left goes to the parent      | No, to the row above                                  | Yes                              | Yes                | Yes                                      |
| Typing goes to a row               | No                                                    | No                               | No                 | No                                       |
| Icons, and something at the end    | Icons in the text. Icons to open, for all rows or one | Slots `start`, `end` and `aside` | A slot for an icon | An icon, a picture and a text at the end |
| Moving rows by dragging            | No                                                    | No                               | No                 | Yes                                      |

### Frameworks

|                               | MUI X 9.20               | Fluent React 9.17     | Angular 22.3         | React Aria 1.23 | Ant Design (its documentation) |
| ----------------------------- | ------------------------ | --------------------- | -------------------- | --------------- | ------------------------------ |
| Choosing several              | Yes                      | Yes                   | Yes, in Angular Aria | Yes             | Yes                            |
| A parent follows its children | When asked               | Yes, in its flat tree | No                   | No              | Yes, unless turned off         |
| Rows from a server            | Paid, also when it fails | The page does it      | The page does it     | Yes             | Yes                            |
| Typing goes to a row          | Yes                      | Yes                   | Yes                  | Yes             | Not looked at                  |
| Only draws the rows in view   | Paid                     | The page does it      | The page does it     | Yes             | Yes                            |
| Moving rows by dragging       | Paid                     | The page does it      | No                   | Yes             | Yes                            |
| Changing the text of a row    | Yes                      | No                    | No                   | No              | No                             |

Zag, which Ark UI is made with, has nearly all of this too: loading that can fail or be stopped, checkboxes apart from choosing, and changing the text.

**None:** Bootstrap, Material Web and shadcn/ui have no tree. shadcn/ui shows a [file tree](https://ui.shadcn.com/docs/ai-elements/radix/file-tree) made from its collapsible and buttons, and its page says nothing about a keyboard or a screen reader. Vaadin has a tree grid, which is closer to our data grid.

### What we learn from Web Awesome

It is the closest to us, and the most complete of the web components for choosing. We take:

- **Rows as elements inside elements,** so that plain HTML is enough
- **Checkboxes** when several can be chosen, also half checked for a parent
- **A row that asks for its children** when it opens
- **Lines** that show the levels, as something a page can turn on

We do better, in what we saw in its code:

- **Arrow left goes to the parent,** as the W3C describes. There, it goes to the row above, and arrow right on a row at the end goes to the row below
- **Typing** goes to a row, which the W3C recommends for every tree
- **Loading can fail,** and the reader can try again. There, the row stays busy until its children change
- **A row that cannot be used can still be reached,** so that a screen reader finds it. There, the keyboard skips it, and also cannot open it
- **Rows have a `value`,** and the tree has `values`. There, a page gets elements, and what is chosen is internal except in the event
- **Checked and chosen are told apart** for a screen reader. There, a checkbox is shown but the row says `aria-selected`

## What it looks like in a page

```html
<cuttle-tree label="Files" value="logo">
  <cuttle-tree-item value="images" open>
    Images
    <cuttle-tree-item value="logo">logo.svg</cuttle-tree-item>
    <cuttle-tree-item value="photo">photo.jpg</cuttle-tree-item>
  </cuttle-tree-item>
  <cuttle-tree-item value="archive" lazy>Archive</cuttle-tree-item>
</cuttle-tree>

<cuttle-tree label="Departments" multiple>…</cuttle-tree>
```

## What it does

- **Opens and closes** with the arrow of a row, or with the keyboard. Pressing the rest of a row chooses it.
- **One choice:** another choice replaces the last one. Moving through the tree does not choose.
- **Several choices** (`multiple`): each row has a checkbox. Checking a parent checks everything in it. A parent with only some of them checked is half checked. A disabled row and what is in it keep their state, and do not count for the parent.
- **Without that link** (`independent`): a parent and its children are checked apart from each other, such as for a department and its teams.
- **Only the ends** (`ends-only`): a row with children cannot be chosen, and pressing it opens it. With `multiple` it has no checkbox.
- **Rows from a server** (`lazy`): opening the row sends `cuttle-load`, and shows that it is busy. The page puts the children in it, and takes `lazy` away. When its parent is checked, they are too.
- **When loading fails,** the page sets `error` on the row to a text. It is shown under the row, with a button to try again, which sends `cuttle-load` again.
- **Keeps its place:** closing a row with the focus inside it moves the focus to that row. When the row with the focus is removed, it goes to the next one, or to the parent.

## Not in the first version

- Moving rows by dragging. That goes in the [data tree](data-tree.md), because moving a row changes the data. Until January 2027 it was the first thing to add here
- Changing the text of a row in its place
- Buttons in a row. A screen reader cannot find a button inside a row of a tree, so they need the pattern of a tree grid. A page can put a badge or a text at the end
- Links. That is `<cuttle-nav>`
- Drawing only the rows in view. It needs rows from data instead of elements. The [data tree](data-tree.md) has pages for that. The goal is that 1,000 rows feel quick, and closed parts can be `lazy`
- Finding rows by a text in a field. A page can hide rows with `hidden`, and the keyboard skips them
- Taking part in forms. None of the four web components above does. A page reads `values`, which has the same name and meaning as in our fields, so forms can be added on top. A field with a tree in a popup would be a widget of its own

## API

`<cuttle-tree>`:

| Attribute                       | What it does                                                             |
| ------------------------------- | ------------------------------------------------------------------------ |
| `label`                         | Its name for a screen reader                                             |
| `value`                         | The choice at the start. The property `values` has all of them           |
| `multiple`                      | Whether several can be chosen, with checkboxes                           |
| `independent`                   | Whether a parent and its children are checked apart from each other      |
| `ends-only`                     | Whether only rows without children can be chosen                         |
| `guides`                        | Whether lines show the levels                                            |
| `size`                          | `small` or `medium`, for the height of the rows                          |
| `retry-label`                   | The text of the button to try again                                      |
| `loading-label`, `loaded-label` | What a screen reader hears while a row is loading, and when that is done |

`values` has every row that is fully checked, also the parents, and never a half checked one. A row that is not loaded yet can only be known by its parent. The documentation says what follows from this: when a page saves `values` with a parent in it, and sets them again later, rows that are new in that parent are checked too.

`<cuttle-tree-item>`:

| Attribute  | What it does                                                       |
| ---------- | ------------------------------------------------------------------ |
| `value`    | What `values` has when it is chosen. Default: its text             |
| `open`     | Whether its children show                                          |
| `selected` | Whether it is chosen at the start                                  |
| `disabled` | Whether it cannot be chosen. It can still be opened, and reached   |
| `lazy`     | Whether its children are still to come                             |
| `error`    | What went wrong while getting them. Only counts while it is `lazy` |

| Event                         | When                                                                               |
| ----------------------------- | ---------------------------------------------------------------------------------- |
| `input`, `change`             | The reader has chosen something else                                               |
| `cuttle-open`, `cuttle-close` | The reader opens or closes a row. `detail.item` is the row                         |
| `cuttle-load`                 | A `lazy` row needs its children. `detail.item` is the row. New, for this component |

The tree sends all of them, and not the row. They do not bubble, so a page listens in one place, and a row that opens does not look like its parent opening.

| For CSS    | New names                                                                                                                                                    |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Slots**  | Of a row: the text and its children, `start` for an icon, `end`, `arrow`, `mark` and `dash`, and `error` and `retry` for other texts                         |
| **Parts**  | Of a row: `base`, `row`, `arrow`, `checkbox`, `mark`, `text`, `items`, `guide`, `loading`, `error`, `error-text`, `retry` and `effects`. Of the tree: `base` |
| **States** | `open`, `selected`, `checked`, `indeterminate`, `disabled`, `loading` and `invalid`. All exist already                                                       |

## Keyboard

The tree is one stop for Tab. It starts at the chosen row, or at the first one.

| Key                  | What it does                                                     |
| -------------------- | ---------------------------------------------------------------- |
| Arrow down, arrow up | To the next or the previous row that shows                       |
| Arrow right          | Opens the row. On an open one, goes to its first child           |
| Arrow left           | Closes the row. On a closed one, or an end, goes to its parent   |
| Home, End            | To the first or the last row that shows                          |
| Enter, space         | Choose, or check. With `ends-only`, they open and close a parent |
| Letters              | To the next row that starts with them                            |
| `*`                  | Opens all rows beside this one. Rows that are `lazy` stay closed |

Arrow left and right change places in a language from right to left.

## Accessibility

- It follows the [tree view pattern of the W3C](https://www.w3.org/WAI/ARIA/apg/patterns/treeview/): the roles `tree`, `treeitem` and `group`. One choice uses `aria-selected`, and several use `aria-checked`, never both. A row that cannot be chosen has neither, except a disabled one that is chosen or has a checkbox.
- A row at the end has no `aria-expanded`, because it would sound like a parent. A `lazy` row has it.
- The focus moves to the row itself. A trial with elements inside elements, and the roles set by the element, gave the right names and levels in what Chromium tells a screen reader: the name of a parent did not have the text of its children. The row now also gives its own text as its name, so that no browser has to work it out. Firefox and WebKit still need a check with a real screen reader.
- The button to try again cannot be found inside a row either. So Enter on an open row with an error tries again, while space still chooses it, and the name of the row says so. The button is for the mouse and for touch.
- A screen reader hears when loading starts, is done, and fails.
- The chosen row and the row with the focus look different, also in high contrast mode. The arrow has room of at least 24 by 24 pixels.

## The look

| Theme      | Example                                                                                                                                                                          |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Material 2 | [Tree View of MUI X](https://mui.com/x/react-tree-view/). The part without a paid license is MIT                                                                                 |
| Material 3 | None in the guidelines. Made from its list, with the sizes of the [tree of Angular Material](https://material.angular.dev/components/tree/overview), which has rows of 48 pixels |
| shadcn/ui  | Its [file tree](https://ui.shadcn.com/docs/ai-elements/radix/file-tree): small ghost buttons, and an arrow that turns                                                            |
| Fluent     | [Tree](https://react.fluentui.dev/?path=/docs/components-tree--docs): rows of 32 pixels, or 24 for small                                                                         |
| Bootstrap  | None. Made from its list group, form check and collapse                                                                                                                          |

## Steps

Each step ends with something that works, with tests.

1. One choice: rows, opening and closing, the keyboard and the screen reader, in all five themes
2. Several choices: checkboxes, half checked parents, `independent` and `ends-only`
3. Rows from a server: `lazy`, `cuttle-load` and `error`
4. Playground examples, documentation, the types for React, and a changeset

It is done when it passes the completion gate in `AGENTS.md`, and also:

- With 1,000 rows that all show, a press on a key moves the focus within 50 ms in Chromium on a normal computer. In the trial, about 1,100 empty elements inside each other took 20 to 31 ms to show in the three browsers. Step 1 measured the real ones, with 1,111 rows in Material 2: 1 to 2 ms for most keys and 25 ms at most, and 0.2 to 0.5 seconds to show them all for the first time
- It can be used on a screen of 320 pixels wide, five levels deep. A test checks this in every theme
- Somebody has tried it with a real screen reader

## Decided

1. **The name** is `<cuttle-tree>`, with `<cuttle-tree-item>`, as in Web Awesome, Fluent and UI5. The documentation calls it "Tree view", because people search for that.
2. **Checking a parent checks its children,** unless `independent` is set.
3. **`values` has the parents too,** when they are fully checked.
4. **Dragging** is for the [data tree](data-tree.md), and not for this one.
5. **Forms** come later.
