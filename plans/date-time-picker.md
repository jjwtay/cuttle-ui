# Plan: date and time in one field

Status: **built.** The maintainer has not looked at the finished component yet. It comes before [the player](player.md), which uses it twice.

```html
<cuttle-date-time-picker
  label="Starts"
  name="start"
  value="2026-12-30T14:30"
></cuttle-date-time-picker>
```

## What it does

- **One field and one popup:** the calendar of our date picker, and the time beside it, in any of the [six designs](time-views.md) of our time picker. Without the room for both, each has a tab.
- **Its value** is such as `2026-12-30T14:30`, as in `<input type="datetime-local">`. It has no time zone, and the page knows which one it means.
- **It shows the date and time as people write them** in their language, and a reader can type them that way.
- **The popup stays open** after a choice, because there are two things to choose. Done, Escape and Enter in a list close it, and so does a press outside of it. Every choice counts at once, as in the time picker.
- **Now** chooses this moment. It is only there when `min` and `max` allow it.
- **`seconds`** adds a list with seconds, and the value then has them. Data often needs them.
- **`min`, `max`, `minute-step`, `required`** and the rest work as in our two pickers, also in forms. On the first and the last day only the times that are allowed can be chosen.
- **A day without a time** is not a value yet. When the reader chooses a day first, the time is 00:00, or the first that is allowed.

## API

Attributes, slots, parts and events are those of the date picker and of the time picker together: `cuttle-open`, `cuttle-close`, `input` and `change`. New are `seconds`, `second-step`, `second-label`, `now-label` and `done-label`, the slots `now` and `done` for those two texts, and the parts `actions`, `now` and `done`.

**Keyboard:** as in both. Alt with the arrow down opens it. In the popup, Tab goes from the calendar to the lists and the buttons.

## Steps

1. **The field:** reading and writing both together, its value, limits and forms
2. **The popup,** in all six themes, also on a phone
3. **The playground, the guide, the forms of React and Angular, and a changeset.** The draft is gone, and that of the player uses the real one

## What building it showed

- **A year is not a time.** In `30 12 2026` the last number looks like 20:26. A text that is a whole day is never read as a day with a time.
- **Enter on a day chooses it and does not close the popup,** because there is still a time to choose.
- **Seconds that are not shown stay** as long as nobody changes the value. They go away when the reader chooses something else.
- **`second-step`** is new. Data can come every 10 or 15 seconds.
- **The time is beside the days when the window has room for it,** which depends on the design. At first it was under them else, but a low window cut it off, so now each has a tab. The buttons always stay in view.
- **Firefox lets Tab go to each list that scrolls,** also in the time picker. Both now have one stop in each list.

## Not in this plan

- **A period with times in one field.** The date range picker can get times later. The player has two fields
- **Milliseconds,** and choosing a time zone

## Proposed, for the maintainer to decide

1. **The name** `<cuttle-date-time-picker>`, after our date picker and time picker. It can still change, because nothing is released.
