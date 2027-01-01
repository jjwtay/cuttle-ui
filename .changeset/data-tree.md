---
"cuttle-ui": minor
---

New: the data tree, `<cuttle-data-tree>`, for folders with thousands of rows.

- **Your app has the data and draws the rows,** with a web component for each kind of row, or with a function. A form can open under a row.
- **Each folder has pages of its own,** with a small pager that stays in view. Rows can come from a server, page by page.
- **The reader moves rows,** also into another folder: by dragging with a mouse or a finger, with a menu, or with the keyboard.
- **Checkboxes also count for rows on other pages,** and for those that your app has not loaded yet.
- **The tree never changes your data.** Its events say what the reader wants, with enough for rows in rows, a flat list, a number for the order, flags or a server. The new guide has the code for each.

It was tested in Chromium, Firefox and WebKit. Nobody has tried it with a real screen reader or on a phone yet. The property `elements`, for classes of your own, is a trial and can still change.
