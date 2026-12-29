---
"cuttle-ui": minor
---

A page can change much more of every component. Every icon has a slot, and so have the labels and help texts, for a link or other markup. There are parts for every icon, the parts of the calendar in a date picker, and what is chosen, such as `day-selected`. All components have states for CSS, such as `:state(open)` and `:state(invalid)`. What a page sets with `::part()` now always wins from the theme.
