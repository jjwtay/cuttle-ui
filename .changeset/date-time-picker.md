---
"cuttle-ui": minor
---

A new component, `<cuttle-date-time-picker>`: a field for a day and a time together, in all six themes. Its value is such as `2026-12-30T14:30`, as in `<input type="datetime-local">`, and has seconds with `seconds`. The popup has the calendar and the lists of the time, and stays open until the reader is done. The button Now chooses this moment.

In `<cuttle-time-picker>`, Tab goes to each list once in Firefox too, and a list starts near the chosen time when that time is not in it, such as 14:32.
