# Plan: date range picker

Status: **proposed**. Nothing is built before the maintainer approves it.

A field for a first and a last day, such as a holiday or the period of a report. One day still goes in `<cuttle-date-picker>`, which stays as it is.

## What it looks like in a page

```html
<cuttle-date-range-picker label="Holiday" name="holiday" value="2026-07-01" end="2026-07-14">
</cuttle-date-range-picker>

<cuttle-date-range-picker label="Period" name="period">
  <cuttle-date-shortcut value="-6" end="0">Last 7 days</cuttle-date-shortcut>
  <cuttle-date-shortcut value="-29" end="0">Last 30 days</cuttle-date-shortcut>
</cuttle-date-range-picker>
```

`value` and `end` are the two days, as they are the two numbers of `<cuttle-slider>`.

## What it does

- **Two texts in one box,** for the first and the last day. Both can be typed, as people write a date in their language.
- **Choosing from a calendar:** one press for each day. The days between them are shown, also while the mouse or the keyboard is on its way to the second one. The order does not matter: the earlier day becomes the first.
- **Two months beside each other,** and one where there is no room, such as on a phone.
- **Closes after the second day.** Closing it after only one puts back the last period.
- **Shortcuts** (optional), as a list beside the calendar. The page writes their texts. `value` and `end` are dates, or numbers of days from today: `-29` is 29 days ago. For something like "This month" the page fills in dates.
- **Limits:** `min` and `max` for the days, and `min-days` and `max-days` for the length of the period. Both the first and the last day count.
- **Works in forms:** it is only right with two days, in the right order. A form gets both under the same name, first the first day, as from the slider. With `end-name` the last day has a name of its own.

## Not in the first version

- Days that cannot be chosen, such as those of a hotel that is full. The date picker cannot do this either, so both should get it together
- Times beside the days
- Comparing with a second period
- A calendar for a period without a field. The code gets its own component inside, so it can become public later

## API

It has everything that the date picker has, such as `locale`, `min`, `max`, `label`, `help`, `error` and `size`, with their slots, parts and states. New are:

| Attribute                  | What it does                                                              |
| -------------------------- | ------------------------------------------------------------------------- |
| `value`, `end`             | The first and the last day, such as `2026-12-31`                          |
| `end-name`                 | The name of the last day in a form. Default: that of `name`               |
| `min-days`, `max-days`     | The least and the most days in the period                                 |
| `start-label`, `end-label` | The names of the two texts, for a screen reader. Default: `From` and `To` |
| `order-error`              | The problem when the last day is before the first                         |
| `length-error`             | The problem when the period is too short or too long                      |

| Event                         | When                                                          |
| ----------------------------- | ------------------------------------------------------------- |
| `input`, `change`             | There is another period, with both days, or it is empty again |
| `cuttle-open`, `cuttle-close` | The popup opens or closes                                     |

It needs no custom event of its own. A page that wants to know about the first day alone has not come up yet.

| For CSS    | New names                                                                                                                                       |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| **Slots**  | The shortcuts                                                                                                                                   |
| **Parts**  | `input-start`, `input-end`, `separator`, `shortcuts`, `calendar-month`, and `calendar-day-start`, `calendar-day-end` and `calendar-day-between` |
| **States** | Those of the date picker                                                                                                                        |

`<cuttle-date-shortcut>` has the part `base`, and the state `selected` when its period is the one that is chosen.

## Keyboard

| Key                                 | What it does                                                        |
| ----------------------------------- | ------------------------------------------------------------------- |
| Tab                                 | From the first text to the second, and then to the button           |
| Alt and arrow down                  | Opens the calendar, from either text                                |
| Arrows, Home, End, Page up and down | Move through the days as in the calendar, also into the other month |
| Enter, space                        | Choose the first day, and then the last                             |
| Escape                              | Closes, and puts back the last period                               |

## Accessibility

- The field is a group with the label as its name, and each text has its own name in it, such as "Holiday, From".
- The popup is a dialog, as in the [date picker example of the W3C](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/).
- The name of a day also says that it is the first or the last. After the first press, a screen reader hears that the last day comes next.
- The days between are not only shown by a color: the band has no gaps, and the two ends have a different shape or fill. In high contrast mode it has a border.

## The look

| Theme      | Example                                                                                                                                                                     |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Material 2 | [Date Range Picker of MUI X](https://mui.com/x/react-date-pickers/date-range-picker/). It needs a paid license, so we only look at the public examples, and not at its code |
| Material 3 | [The date range picker in the guidelines](https://m3.material.io/components/date-pickers/overview)                                                                          |
| shadcn/ui  | [Date Picker](https://ui.shadcn.com/docs/components/date-picker), with a range                                                                                              |
| Fluent     | Its calendar can show a period. Its field has none, so ours is made from its input                                                                                          |
| Bootstrap  | None. Made from its form control and our calendar for it                                                                                                                    |

## Steps

Each step ends with something that works, with tests.

1. The month of the calendar becomes a piece that two components use. The calendar looks and works exactly as before
2. The calendar for a period: two months, choosing, the preview, the keyboard and the screen reader, in all five themes
3. The field: two texts, typing, checking and forms
4. The shortcuts
5. Playground examples, documentation, the types for React, the forms of Angular, and a changeset

It is done when it passes the completion gate in `AGENTS.md`, and also:

- The pictures of the calendar and the date picker are the same as before
- It fits on a screen of 320 pixels wide
- Somebody has tried it with a real screen reader

## To decide

1. **The name.** Proposed: `<cuttle-date-range-picker>`, the usual name.
2. **One box with two texts.** Proposed: yes. The other way is one text such as "1 July – 14 July", which is harder to type and to correct.
3. **When it closes.** Proposed: right after the second day. The other way is a button "Apply", which is one press more each time.
4. **Shortcuts in the first version.** Proposed: yes, because reports need them most.
