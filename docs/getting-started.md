# Getting Started

```sh
npm install cuttle-ui
```

**This is an early version.** Until version 1.0, names and looks can still change in a new minor version.

The [playground](https://jjwtay.github.io/cuttle-ui/demo/playground/index.html) is the best way to see what there is. Every example there is live, with code that you can edit, and **Show original** puts the component of the framework beside ours.

This is how a page uses Cuttle, without a build step. In a bundler, the import map is not needed:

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

- **Actions:** button, button group
- **Forms:** text field, textarea, select, combobox, checkbox, radio group, switch, toggle group, slider, file field, calendar, date picker, date range picker, time picker, date and time picker, color picker, color panel
- **Navigation:** app bar, toolbar, ribbon, navigation, tab bar, breadcrumb, pagination, tabs, tree view
- **Popups:** dialog, drawer, popover, menu, tooltip
- **Touch:** swipe actions, pull to refresh, bottom sheet, carousel
- **Feedback:** alert, toast, progress, skeleton
- **Content:** accordion, avatar, badge, card, chip, divider, list, table
- **Data:** data grid, data tree, player
- **Charts:** sparkline, meter, chart, donut

The chart and the donut [need another package](./charts.md#what-the-chart-and-the-donut-need), and nothing else does.

The page of each component in the playground ends with its attributes, events, slots and parts.

## With an AI

An AI that writes your code finds docs of its own in the package, in `node_modules/cuttle-ui/ai/index.md`: short, with a page for each component that has examples and everything the component has. The README leads it there. When yours does not look, say it in your request, or in the file with your instructions, such as `AGENTS.md` or `CLAUDE.md`:

```text
For the user interface, use cuttle-ui. Read node_modules/cuttle-ui/ai/index.md first.
```

For an AI without your files, the same is online in [llms.txt](https://jjwtay.github.io/cuttle-ui/llms.txt).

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
- [The data tree](./data-tree.md)
- [The player](./player.md)
- [The charts](./charts.md)
- [The ribbon](./ribbon.md)
- [Making a theme](./custom-theme.md)
