---
"cuttle-ui": minor
---

New: `<cuttle-data-grid>`, a table for many rows, of which only those in view are drawn. Its columns follow from the data, a JSON Schema and settings in plain JSON, with formatters and web components of the app.

A reader can sort it by one column or by several, and choose one row or several. It sorts with mingo, as MongoDB does, or with functions of the app. `state` has what the reader has changed, to save and to pass in the next time.
