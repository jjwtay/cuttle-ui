# Plan: what a finger moves

Status: **built.** The maintainer chose from a draft with five widgets and three motions between pages: "keep all", with a guide for the motions. They looked at the finished ones in the playground, and approved them. A real phone and a screen reader are not tested yet.

## Only for a phone?

No. All of them work on a computer too, but two of them make most sense on a phone:

| What                      | How it is written                               | On a computer                                                      |
| ------------------------- | ----------------------------------------------- | ------------------------------------------------------------------ |
| Buttons behind a row      | `<cuttle-swipe>`, `<cuttle-swipe-action>`       | A button with three dots has a menu with the same                  |
| Pull down to load again   | `<cuttle-refresh>`                              | The page has a button that calls `refresh()`                       |
| A sheet with some heights | `<cuttle-sheet>`                                | The mouse drags its handle, and a press on the handle moves it too |
| A menu from the bottom    | `from-bottom` and `hold-for` on the menu        | It opens at its button, or when the mouse holds something down     |
| Things beside each other  | `<cuttle-carousel>`                             | Arrows and dots, and the mouse can drag it                         |
| From page to page         | [A guide](../docs/page-transitions.md) with CSS | The same                                                           |

## What they share

- **Nothing needs a finger.** WCAG 2.2 asks for another way for every [dragging movement](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements), and a mouse or a keyboard needs one anyway.
- **The page still scrolls.** A finger that goes up or down over a row scrolls, and only one that goes to the side moves the row. This is decided after 3 pixels, because a browser decides it as early.
- **A quick finger goes further** than a slow one that covers the same distance.
- **A mouse does not swipe a row or pull a list,** unless the page says so with `mouse`, because then a reader could not select a text.
- **Nothing moves for a reader who asked for less motion,** besides what is under their finger.
- **Something can be dragged inside something else,** such as a carousel in a sheet. The inner one goes first.

## Buttons behind a row

- **In a list, it goes around one item,** and is the row for a screen reader.
- **The menu with three dots is there by default.** With `own-menu` a page says that it has another way, such as buttons in the row.
- **With `full-swipe`** one button of a side happens at once when the row goes all the way. With `removes` the row then closes, and the page hears `cuttle-closed` when it can take it away. The focus goes to the next row.
- **`cuttle-select` can be stopped,** so that a page can ask first.
- **Only one row shows its buttons** at a time.

## Pull down to load again

- **It only starts at the top** of everything that scrolls.
- **The page says when it has loaded,** by setting `loading` to false. A screen reader hears that it loads, and that it has.
- **A button for the keyboard** shows when it gets the focus, as a link to skip to the content does.

## The sheet

- **It is not a dialog.** The page beside it stays usable, so it does not take the focus or stop the page from scrolling. For a question that has to be answered there is the dialog, and for a menu at a side the drawer.
- **The heights are percentages or pixels,** `20 50 95` by default. The content scrolls when the sheet is at the highest one, and pulls it down again from its top.
- **It only closes with `closable`,** by a cross, by Escape or by dragging it down.

## A menu from the bottom

- **It is the menu that we have,** with an attribute, and not a new component. Its items, its keys and its events are the same.
- **`from-bottom="phone"`** does it only on a phone, and `always` everywhere. Without it nothing changes.
- **`hold-for`** has the `id` of what opens it when a finger or a mouse holds it down. The button of the menu stays, because nobody can see that something can be held.

## The carousel

- **It never moves by itself.** Moving content needs a button to stop it, and most readers miss what goes away.
- **The arrows are there for a mouse,** and dots for everybody. A finger does not need arrows.
- **The browser scrolls it,** so that it feels as everything else on that phone.
- **No custom events.** `change` says it all, with the number in `index`.

## From page to page

Browsers can do this, and every router has its own way to start it. So a component would only be in the way, and [the guide](../docs/page-transitions.md) has the CSS to copy, with a small app to try it.

## What building it showed

- **The three dots have to be on by default.** With the draft, it was easy to forget another way for the mouse.
- **A menu item needs 48 pixels for a thumb,** also in themes whose menus are lower. `--_least` does that.
- **Lines between rows belong to what goes around them,** or they stop where the row starts to move. A theme moves them with `--_row-line`.
- **A bar gets paler for a moment between two pages** when the old one does not stay under the new one. The guide has CSS for that.

## Not in this plan

- **Going back by swiping from the edge of the screen.** Phones do that themselves
- **Zooming a picture with two fingers.** It is a widget of its own
- **Vibrating.** An iPhone does not let a page do it
- **A carousel that goes round,** from the last one to the first
