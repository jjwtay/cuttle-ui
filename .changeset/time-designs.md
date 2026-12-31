---
"cuttle-ui": minor
---

**Six designs to choose a time from,** in the time picker and in the date and time picker. A page chooses one with `time-view`:

- `tiles` has all hours and minutes at once. This is the standard now.
- `wheels` turn, and are the standard on a phone.
- `clock` is a round one: first the hour, then the minute.
- `list` has whole times, every half hour or another `list-step`. In the time picker one press is enough.
- `arrows` are large numbers to type in, with arrows up and down.
- `columns` are the lists of hours and minutes that were there before, tidied up. With `time-view="columns"` you keep them.

**The date and time picker has the tabs Day and Time** where there is no room for both beside each other. Before, the time was under the days, and could be cut off in a low window.

**Hours in lists with AM and PM have no zero in front:** 9 AM, and not 09 AM. In the field it stays.

**High contrast mode shows which time is chosen,** in the color of the system.

New attributes: `time-view`, `list-step`, `time-label`, `later-label`, `earlier-label`, and `day-label` in the date and time picker. New slots: `hour`, `minute`, and in the date and time picker `second`, `day` and `time`. The parts of the lists keep their names, and each design has some new ones, which the reference in the playground lists.
