---
"cuttle-ui": minor
---

New: `<cuttle-data-grid>`, a table for many rows, of which only those in view are drawn. Its columns follow from the data, a JSON Schema and settings in plain JSON, with formatters and web components of the app.

A reader can sort it by one column or by several, and choose one row or several. It sorts with mingo, as MongoDB does, or with functions of the app. `state` has what the reader has changed, to save and to pass in the next time.

A reader can change the width of a column with the mouse, by touch and with the keyboard. Columns can stay in view at either side.

A reader can filter each column, with conditions that fit its data. The filters are queries of MongoDB. An app can change the conditions, the menus, or how the whole grid decides which rows match.

A toolbar can have a menu to show and hide columns, an export as CSV or JSON, the number of rows, the filters, and components of the app. The rows can be on pages.

The rows can come from a server in parts, which then sorts and filters. The grid asks for those that come into view, and shows an error with a button to try again.
