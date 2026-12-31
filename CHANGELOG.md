# cuttle-ui

## 0.1.0

The first version: 45 web components that take on the look of different UI frameworks. They work in plain HTML and in any framework, with an import map and no build step, or in a bundler.

Until version 1.0, names and looks can still change in a new minor version.

### Themes

- **Six looks:** Material 2, Material 3, Bootstrap, Tailwind (shadcn/ui), Fluent and iOS 26, each in light, dark and vibrant. The theme for iOS was only tried on a computer, and not on an iPhone yet.
- **Your own colors and look,** with variables, also for the spacing. The playground has an editor for them.
- **Everything that can be pressed looks pressed,** in every theme.

### Components

- **For every app:** buttons, fields to fill in, menus, dialogs, tabs, cards, alerts and more. The [guide](https://jjwtay.github.io/cuttle-ui/getting-started) lists all of them.
- **Data grid,** `<cuttle-data-grid>`: a table for many rows, of which only those in view are drawn. The reader sorts, filters, chooses rows, and moves, resizes, pins and hides columns. The rows can be on pages, or come from a server in parts.
- **Player,** `<cuttle-player>`: a clock that goes through a period, for the charts, maps and tables of an app.
- **Ribbon,** `<cuttle-ribbon>`: tabs with groups of commands, that get smaller by themselves in a narrow window.
- **Toolbar,** `<cuttle-toolbar>`: tools at any side of a page.
- **Tab bar,** `<cuttle-tab-bar>`: the main pages of an app at the bottom of a phone.
- **Tree view,** `<cuttle-tree>`: rows in rows that open and close, also from a server.
- **Combobox,** `<cuttle-combobox>`: a field to type in that finds one choice or several.
- **Dates and times:** a calendar, and fields for a day, a period, a time, and a day with a time.
- **For apps with little room:** extra small buttons and fields of 24px, and skinny bars of 32px.
- **For apps on a phone:** bars and popups keep away from the edges that the phone needs for itself.

### Changing them from a page

- **Parts, slots and states** for every icon, text and condition, such as `::part(label)` and `:state(open)`. What a page sets with `::part()` wins from the theme.
- **Custom events** that say what only our components do, such as `cuttle-close`. Many can be stopped.
- **Types for React 19,** in `cuttle-ui/react`, and a file for Angular forms to copy into an app.
