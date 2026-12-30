---
"cuttle-ui": minor
---

The reader moves a column of the data grid with arrows in the menu with the columns. That menu now has the order of the grid, with a line between the columns that stay in view and the others, and one scrollbar under the field to search in.

`cuttle-reorder` has the keys of all columns in their new order. When a page sets `columnOrder` after the grid shows, that wins over what the reader has moved, so a page can keep the order itself, and undo a move.
