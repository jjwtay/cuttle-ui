# Getting Started

**Cuttle is in development, and not on npm yet.** Until then, the [playground](https://jjwtay.github.io/cuttle-ui/demo/playground/index.html) is the best way to see it. Every example there is live, with code that you can edit, and **Show original** puts the component of the framework beside ours.

This is how a page uses it, without a build step:

```html
<script type="importmap">
  { "imports": { "cuttle-ui/": "/node_modules/cuttle-ui/dist/" } }
</script>
<script type="module">
  import { setStyleTheme } from "cuttle-ui/theme.js";
  import { material2 } from "cuttle-ui/themes/material-2.js";
  import "cuttle-ui/button.js";

  setStyleTheme(material2);
</script>

<cuttle-button intent="primary">Save</cuttle-button>
```

## The components

- **Actions:** button, button group, toolbar
- **Forms:** text field, textarea, select, combobox, checkbox, radio group, switch, toggle group, slider, file field, calendar, date picker, date range picker, time picker, date and time picker
- **Navigation:** app bar, ribbon, navigation, tab bar, breadcrumb, pagination, tabs, tree view
- **Popups:** dialog, drawer, popover, menu, tooltip
- **Feedback:** alert, toast, progress, skeleton
- **Content:** accordion, avatar, badge, card, chip, divider, list, table
- **Data:** data grid, player

The page of each component in the playground ends with its attributes, events, slots and parts.

## Themes and colors

A page has one theme, which gives the components the look of one framework:

| Theme                | Import                           |
| -------------------- | -------------------------------- |
| Material 2           | `cuttle-ui/themes/material-2.js` |
| Material 3           | `cuttle-ui/themes/material-3.js` |
| Bootstrap            | `cuttle-ui/themes/bootstrap.js`  |
| Tailwind (shadcn/ui) | `cuttle-ui/themes/shadcn.js`     |
| Fluent               | `cuttle-ui/themes/fluent.js`     |
| iOS                  | `cuttle-ui/themes/ios.js`        |

Each has the color themes `light`, `dark` and `vibrant`. Put `data-cuttle-color="dark"` on `<html>`, or on any element for a dark section.

## Next

- [Using Cuttle in your app](./frameworks.md), with React, Angular, Vue or Svelte
- [The data grid](./data-grid.md)
- [The player](./player.md)
- [The ribbon](./ribbon.md)
- [Making a theme](./custom-theme.md)
