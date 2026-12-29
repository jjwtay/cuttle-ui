# Plan: searchable select

Status: **built**. Still to do: somebody has to try it with a real screen reader.

A field to type in that finds choices from a list, for one or several choices. It is for lists that are too long to read, or that come from a server. A short list still goes in `<cuttle-select>`, which stays as it is.

## What it looks like in a page

```html
<cuttle-combobox label="Country" name="country" required>
  <cuttle-option value="no">Norway</cuttle-option>
  <cuttle-option value="se">Sweden</cuttle-option>
</cuttle-combobox>

<cuttle-combobox label="Skills" name="skills" multiple clearable>…</cuttle-combobox>
```

It uses the same `<cuttle-option>` as the select, so a page can change from one to the other by changing the name of the tag.

## What it does

- **Finds while typing,** anywhere in the text of a choice, and ignores capitals and accents: `sao` finds "São Paulo". What was found is not marked in the text.
- **One choice:** the field shows the text of the choice. Leaving the field with half a text puts back the last choice.
- **Several choices** (`multiple`): each one is a chip with a button to remove it, before the text field. The chips continue on a new line. The list stays open while choosing.
- **Clears** everything with one button (`clearable`).
- **Choices from a server:** the page listens to `cuttle-search`, and puts other `<cuttle-option>` elements in it. `loading` shows that it is busy. What is chosen stays chosen, with its text, when its option is gone.
- **Without a choice again:** leaving the field with no text at all takes the choice away.
- **Says when nothing is found.**
- **Works in forms** like the select: `required`, `error`, `reset`, a disabled `<fieldset>`, and one value or several under the same name.

## Not in the first version

- Adding a choice that is not in the list. It needs its own rules for checking and for forms
- Headings between choices. The select has none either, so both should get them together
- Drawing only the choices in view. The goal is that 1,000 choices feel quick. Longer lists come from a server
- "+3 more" instead of many chips

## API

It has everything that the other fields have, such as `label`, `help`, `error`, `size` and `placeholder`, with their slots, parts and states. New are:

| Attribute     | What it does                                                                                                            |
| ------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `value`       | The choice at the start. The property `values` has all of them                                                          |
| `multiple`    | Whether several can be chosen                                                                                           |
| `clearable`   | Whether there is a button to clear it                                                                                   |
| `filter`      | `text` (default) finds choices itself. `none` shows all, for a page that asks a server                                  |
| `loading`     | Whether the page is getting choices                                                                                     |
| `empty-label` | What it says when nothing is found. There is one for `loading`, `clear`, `remove`, `results`, `added` and `removed` too |

| Event                         | When                                                                          |
| ----------------------------- | ----------------------------------------------------------------------------- |
| `input`, `change`             | Another choice, as with the select. Not for each letter                       |
| `cuttle-search`               | The text to search for has changed, after a short pause. `detail.text` has it |
| `cuttle-open`, `cuttle-close` | The list opens or closes                                                      |

| For CSS    | New names                                                                                                                                |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| **Slots**  | `arrow`, `clear-icon`, `remove-icon`, and `empty` for what it says when nothing is found                                                 |
| **Parts**  | `popup`, `arrow`, `clear`, `clear-icon`, `chips`, `chip` with the parts of the chip inside it, such as `chip-remove`, `empty`, `loading` |
| **States** | `open` and `loading`                                                                                                                     |

## Keyboard

| Key                      | What it does                                                          |
| ------------------------ | --------------------------------------------------------------------- |
| Arrow down, arrow up     | Opens the list, and goes through it                                   |
| Enter                    | Chooses. With a closed list it sends the form, as in a text field     |
| Escape                   | Closes the list, and a second time puts back the last choice          |
| Home, End                | Move in the text, as in every text field                              |
| Backspace, when empty    | Goes to the last chip, and a second time removes it                   |
| Arrow left, at the start | Goes to the chips. In a language from right to left it is arrow right |
| Tab                      | Goes on, and does not choose                                          |

## Accessibility

- It follows the [combobox pattern of the W3C](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/). The focus stays in the text field, and the browser tells a screen reader which choice is current.
- That choice is outside the shadow root of the field, so an `id` cannot point at it. The property `ariaActiveDescendantElement` can. A trial kept the link in current Chromium, Firefox and WebKit, and in Chromium it also reached what a screen reader reads.
- It says how many choices were found, and which chip was added or removed.
- After a chip is removed, the focus goes to the next chip, or to the text field.

## The look

A theme uses its own text field, list and chip, so little is new: chips in a field, the button to clear, and the current choice while the focus is elsewhere.

| Theme      | Example                                                                                                    |
| ---------- | ---------------------------------------------------------------------------------------------------------- |
| Material 2 | [Autocomplete of Material UI](https://mui.com/material-ui/react-autocomplete/)                             |
| shadcn/ui  | [Combobox](https://ui.shadcn.com/docs/components/combobox)                                                 |
| Fluent     | [Combobox](https://react.fluentui.dev/?path=/docs/components-combobox--docs), and its tag picker for chips |
| Material 3 | None. Made from its text field, menu and input chips                                                       |
| Bootstrap  | None. Made from its form control, dropdown and badges                                                      |

## Steps

Each step ends with something that works, with tests.

1. One choice: typing, finding, the keyboard, the screen reader and forms, in all five themes
2. Several choices, with chips and the button to clear
3. Choices from a server: `cuttle-search`, `filter="none"` and `loading`
4. Playground examples, documentation, the types for React, the forms of Angular, and a changeset

It is done when it passes the completion gate in `AGENTS.md`, and also:

- With 1,000 choices, the list follows each letter within 50 ms in Chromium on a normal computer
- Somebody has tried it with a real screen reader

## Decided

1. **The name** is `<cuttle-combobox>`, as in shadcn/ui, Fluent and the W3C.
2. **Several choices** are in the same component, with `multiple`, as in the select.
3. **Adding new choices** comes later.
