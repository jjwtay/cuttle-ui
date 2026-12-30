# Plan: skinny bars, and toolbars at the sides

Status: **step 1 is built:** the extra small buttons and toggles, and the skinny app bar. The toolbar for the sides is next, and has a draft to look at in `demo/drafts/`, under "Skinny and side bars".

Apps with much data want their bars to take little room, and tools at the left and the right of the page.

## Extra small buttons

`size="extra-small"` on `<cuttle-button>` and `<cuttle-toggle-group>`: **24px high in every theme.**

- It is the smallest that [WCAG 2.2 AA](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) allows for something to press. So there is nothing below it.
- shadcn/ui has the same size, as `xs`. The small button of Fluent is 24px already. There, extra small has less room at its sides, and no minimum width.
- The others have none, so ours is made from their small one: 30 to 32px high today.
- It is for a mouse. The guide says to keep `small` or larger for apps on a phone.

The select and the text field get it together with [the ribbon](ribbon.md), which needs them.

## Skinny bars

`size="small"` on `<cuttle-app-bar>` and `<cuttle-toolbar>`: **32px high or wide,** where the app bar has 48 to 64px today.

- **Buttons in a skinny bar are extra small by themselves.** So a page changes one attribute, and not every button. One that the page gives the size `small` or `large` keeps it. `medium` is the standard, does not fit in 32px, and cannot be told from no size at all in React.
- **What opens from the bar,** such as a popover, has its own room. Only the button that opens it is extra small.
- The size has the name that the table and the data grid use for theirs.

## Toolbars at the sides

```html
<cuttle-toolbar side="start" label="Tools" size="small">
  <cuttle-button variant="text" icon-only active aria-label="Select">…</cuttle-button>
  <cuttle-button variant="text" icon-only aria-label="Move">…</cuttle-button>
  <cuttle-divider></cuttle-divider>
  <cuttle-button variant="text" icon-only aria-label="Draw">…</cuttle-button>
  <cuttle-button slot="end" variant="text" icon-only aria-label="Settings">…</cuttle-button>
</cuttle-toolbar>
```

- **`side`** is `start`, `end`, `top` or `bottom`. A page can have one at each side. `start` is the left, or the right in a language that is written from there.
- **What is in it** are our own buttons, toggles, menus and dividers. The slot `end` is for the other end of it.
- **With or without text** is up to the buttons, as everywhere: `icon-only` or not.
- **Menus and tooltips open to the inside of the page,** beside the bar.
- **What a button opens,** such as a panel, belongs to the page. The draft shows one.
- **When it is too long** it scrolls.

**Not the same as what we have:** `<cuttle-app-bar>` has the name of the app and lies at the top. `<cuttle-nav>` goes to pages. A toolbar does something on this page.

**Keyboard and screen reader:** the [toolbar pattern](https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/) of the W3C. Tab goes into it once, and back to the button that had the focus. Arrows go through it: up and down at a side, left and right at the top.

**No custom events.** The buttons have their own.

## The look

| Theme      | Skinny app bar                     | Toolbar at a side                                                           |
| ---------- | ---------------------------------- | --------------------------------------------------------------------------- |
| Material 2 | Its dense toolbar, and lower       | Paper with a shadow                                                         |
| Material 3 | None. Made from its small app bar  | Its floating toolbar: a capsule that stands free of the edge, in the middle |
| Bootstrap  | None. Made from its navbar         | None. Made from the navbar, with a line                                     |
| shadcn/ui  | None. Made from its header         | Its sidebar when it only shows icons, with a line                           |
| Fluent     | None. Made from its toolbar        | Its toolbar, vertical, with a line                                          |
| iOS        | None. The buttons keep their glass | None on an iPhone. A capsule of glass, as the tools in apps for the iPad    |

## Steps

1. **Extra small buttons and toggles,** and `size` on the app bar, in all six themes
2. **The toolbar,** with its keyboard, in all six themes
3. **The playground, the guide, the types for React and a changeset.** The draft goes away

## What step 1 showed

- **shadcn/ui has icons of 12px in its `xs`,** and ours has them too. In the draft they were 16px, as in the other themes.
- **The height follows the text.** With larger text in the browser, both get higher and cut nothing off.

## Proposed, for the maintainer to decide

1. **The names and sizes of step 1,** which are built as in the draft: `extra-small` for a button of 24px, and `small` for a bar of 32px. They can still change, because nothing is released.
2. **In Material 3 and iOS the toolbar floats.** In the other four it is attached to the side.
