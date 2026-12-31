---
"cuttle-ui": patch
---

The date picker, the time picker and the date and time picker can be emptied with `null` too, as some frameworks do. Before, their value stayed `null`, and typing in them could stop with an error.
