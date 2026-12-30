---
"cuttle-ui": minor
---

The data grid has its header as a component, `<cuttle-grid-header>`, with slots for the order, the title and the filter. `default-header` and `default-cell` are the tags of your own components for every column. The arrow of the order is always before the title, and the filter after it.

The edge of a header is easier to take, the menu with the columns can always be searched, and the toolbar and the pages use their whole width.

CSS can change even and odd rows, chosen rows and single columns, with parts such as `cell-even`, `row-selected` and `column-price`. The variables `--cuttle-grid-row-height`, `--cuttle-grid-header-height` and `--cuttle-grid-cell-padding` set its sizes.

`cuttle-click` and `cuttle-dblclick` say which cell, row or header the reader presses.

The reader pins a column with a button in the menu with the columns. It is `pinned` in `state`, and `pinnable: false` turns it off for a column.

The data grid and the table have `borders`: `all`, `rows` or `none`. The data grid now has all lines by default, and the table those between its rows, as before.

With `choose="several"`, a press anywhere on a row chooses it, and not only on its checkbox. Stop `cuttle-click` to prevent that.

The checkboxes are a column with the key `$choose` in `uiSchema`. It takes `pinned`, `width`, `hide`, `cell` and `header`, and has the part `column-choose`.
