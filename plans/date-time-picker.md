# Plan: date and time in one field

Status: **proposed**. A draft to look at is in `demo/drafts/`, under "Date and time". It comes before [the player](player.md), which uses it twice.

```html
<cuttle-date-time-picker
  label="Starts"
  name="start"
  value="2026-12-30T14:30"
></cuttle-date-time-picker>
```

## What it does

- **One field and one popup:** the calendar of our date picker, and the lists of our time picker beside it. On a phone the lists are under it.
- **Its value** is such as `2026-12-30T14:30`, as in `<input type="datetime-local">`. It has no time zone, and the page knows which one it means.
- **It shows the date and time as people write them** in their language, and a reader can type them that way.
- **The popup stays open** after a choice, because there are two things to choose. Done, Enter and Escape close it, and so does a press outside of it. Every choice counts at once, as in the time picker.
- **Now** chooses this moment. It is only there when `min` and `max` allow it.
- **`seconds`** adds a list with seconds, and the value then has them. Data often needs them.
- **`min`, `max`, `minute-step`, `required`** and the rest work as in our two pickers, also in forms. On the first and the last day only the times that are allowed can be chosen.
- **A day without a time** is not a value yet. When the reader chooses a day first, the time is 00:00, or the first that is allowed.

## API

Attributes, slots, parts and events are those of the date picker and of the time picker together: `cuttle-open`, `cuttle-close`, `input` and `change`. New are `seconds`, `now-label` and `done-label`.

**Keyboard:** as in both. Alt with the arrow down opens it. In the popup, Tab goes from the calendar to the lists and the buttons.

## Steps

1. **The field:** reading and writing both together, its value, limits and forms
2. **The popup,** in all six themes, also on a phone
3. **The playground, the guide, the forms of React and Angular, and a changeset.** The draft goes away

## Not in this plan

- **A period with times in one field.** The date range picker can get times later. The player has two fields
- **Milliseconds,** and choosing a time zone

## Proposed, for the maintainer to decide

1. **The name** `<cuttle-date-time-picker>`, after our date picker and time picker.
