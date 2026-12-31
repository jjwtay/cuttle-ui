# Plan: designs to choose a time from

Status: **built.** The maintainer chose from a draft with all six: "keep all six, tiles as standard and wheels on phone". They looked at the finished ones in the playground, and approved them. A real phone and a screen reader are not tested yet.

```html
<cuttle-time-picker label="Alarm" time-view="clock"></cuttle-time-picker>
<cuttle-date-time-picker label="Starts" time-view="list" list-step="15"></cuttle-date-time-picker>
```

## The designs

| `time-view` | What it is                                                              | Where others have it                                 |
| ----------- | ----------------------------------------------------------------------- | ---------------------------------------------------- |
| `auto`      | Tiles, and wheels on a phone. The standard                              |                                                      |
| `tiles`     | All hours and minutes at once: one press for each                       | Mantine, Vue Datepicker                              |
| `wheels`    | They turn, and what is in the middle is chosen                          | iOS, Ionic, Material 3 since November 2026           |
| `clock`     | A round one: first the hour, then the minute, by a press or by dragging | Material 2 and 3, Vuetify, Material UI               |
| `list`      | One list with whole times, every half hour or another `list-step`       | Google Calendar, Fluent, react-datepicker            |
| `arrows`    | Large numbers to type in, with arrows up and down                       | flatpickr, Tempus Dominus, PrimeVue                  |
| `columns`   | Lists of hours and minutes, with what is chosen in the middle           | Ant Design, Material UI, and version 0.1.0 of Cuttle |

A phone is a small screen that is touched, as for our menus.

## What they share

- **The same setting in both pickers,** and the same times to choose. `min`, `max`, `minute-step`, `seconds`, 12 or 24 hours and the language count in each of them.
- **Opening one never changes the value,** also not a wheel. Without a value, nothing is marked until the reader chooses.
- **Each choice counts at once.** While the hand of the clock turns, the page hears `input`, and `change` when it is let go. On the way over the wheels it hears nothing.
- **What closes it** is Enter, Escape or a press outside of it, and Done in the date and time picker. In the time picker, a press in the one list is all there is to do, so that closes it too.
- **Parts keep their names:** each choice is a `cell`, on the clock too, and lists, wheels and groups of tiles are a `column`.

**Keyboard:** Tab goes from the hours to the minutes. The arrow keys go up and down in lists, in four directions over tiles, and around the clock. On wheels and on the clock they choose at once. Arrows have two fields to type in.

## Beside the days, or in a tab

The time is beside the calendar when the window has room for both, which depends on the design. Else there are two tabs, Day and Time, and the popup keeps its size. Before, the lists were under the days, and a low window cut them off.

## What building it showed

- **A clock that says `slider` is hard to use by touch with a screen reader.** Ours is a list of choices, so that each number can be pressed.
- **A busy computer turns a wheel with pauses.** A wheel that turns by itself does not choose what it passes.
- **A field to type in opens the keyboard of a phone** over the popup. There the focus goes to an arrow.
- **High contrast mode did not show what is chosen** in the lists of version 0.1.0. The color of the theme won from that of the system.

## Not in this plan

- **A wheel that a mouse drags.** The mouse wheel and a press on a number turn it
- **Going to the time by itself** after a day is chosen
