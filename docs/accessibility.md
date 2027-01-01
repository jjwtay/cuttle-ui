# Accessibility

The goal is [WCAG 2.2](https://www.w3.org/TR/WCAG22/) at level AA, with a keyboard, a screen reader and in Windows high contrast mode. Some widgets cannot do everything for every reader. This page says which ones, and what nobody has tried yet, so that you can decide before you use them.

## What you can expect

- **Every component works with a keyboard.** The focus is always visible, and stands out from what is around it in every color theme.
- **Every theme has enough contrast.** Where the original has too little, ours is stronger.
- **Less motion** for readers who ask their system for it.
- **High contrast mode** keeps the edges of controls, and what is checked or chosen.

Tests check this in Chromium, Firefox and WebKit, also with [axe](https://github.com/dequelabs/axe-core). They find wrong names, roles and colors. They cannot tell whether something is easy to understand.

## What nobody has tried yet

- **A real screen reader,** such as NVDA, Narrator or VoiceOver. The tests only see what a browser tells it.
- **High contrast mode on a real Windows computer.**
- **A real iPhone.**

If you can try one of these, [Reviewing the Themes](review.md#accessibility) says what to look at.

## Known gaps

| Component            | Who                                                  | What does not work                                                                                                          | What to do instead                                                                                       |
| -------------------- | ---------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `<cuttle-data-grid>` | Screen readers, and searching with Ctrl+F            | Only the rows in view are in the page                                                                                       | The arrow keys reach all rows, and the filters look in all of them                                       |
| `<cuttle-data-tree>` | Screen readers                                       | A form under a row is not a part of what a tree can have. The focus gets to it, but nobody has heard yet what is said there | Offer the same form beside the tree too, or in a dialog                                                  |
| `<cuttle-data-tree>` | Screen readers                                       | A button or a link in a row cannot be found                                                                                 | Put it in a menu or a toolbar beside the tree, for the row that is chosen                                |
| `<cuttle-data-tree>` | Screen readers on a phone                            | Nobody has tried yet whether a reader without a keyboard gets to the buttons that turn a page                               | Offer a search beside the tree, and go to what it finds                                                  |
| `<cuttle-data-tree>` | Screen readers on a phone                            | Nobody has tried yet whether a reader without a keyboard can check a row when the app uses a press for something else       | Let a press check the row, and offer the other thing beside the tree                                     |
| `<cuttle-data-tree>` | Screen readers on a phone                            | Nobody has tried yet whether a reader without a keyboard can open the menu of a row                                         | Put a button beside the tree that calls showMenu() for the row that is chosen                            |
| `<cuttle-sparkline>` | Screen readers                                       | It is one sentence, with the first, the last, the lowest and the highest value. The values between them cannot be heard     | When a reader needs all values, use a chart, which also shows them as a table, or add a table            |
| `<cuttle-toast>`     | Anybody who needs more time, such as with a keyboard | It leaves after 5 seconds, and a button in it too. It only waits while the mouse or the focus is on it                      | With a button, set its duration to 0, or offer the same in the page too                                  |
| `<cuttle-tooltip>`   | Anybody with a touch screen                          | A finger on a button does not show its tooltip                                                                              | Show what a reader has to know in the page, and only use a tooltip for what is extra                     |
| `<cuttle-tree>`      | Screen readers                                       | A button or a link in a row cannot be found                                                                                 | Put it in a menu or a toolbar beside the tree, for the row that is chosen. For links, use the navigation |

The page of each component in the <a href="/cuttle-ui/demo/playground/index.html" target="_self">playground</a> says it too.

## What your app has to do

- **Give everything a name:** a `label`, or an `aria-label` for a button with only an icon.
- **Keep the contrast** when you change colors. Check your own texts and backgrounds, also in a dark theme.
- **Check your own components,** such as those that draw the cells of a data grid. We cannot know what is in them.
- **Do not take away the other way.** What a reader can drag can also be done with a button, a menu or the keyboard.

## When you find another one

Press **Report a problem** in the playground, or [open an issue](https://github.com/jjwtay/cuttle-ui/issues). Say what you use, such as NVDA with Firefox, and what you expected to hear or to happen.
