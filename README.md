<h1 align="center">
  <!-- One image with its own background: GitHub picks <picture> sources by the
       color scheme of the system, which can differ from the GitHub theme. -->
  <img src="docs/public/logo-banner.svg" alt="Cuttle" height="120">
</h1>

Web components that take on the look of different UI frameworks. They work in plain HTML and in any framework, with an import map and no build step, or in a bundler.

The [documentation](https://jjwtay.github.io/cuttle-ui/) has the guides, and the [playground](https://jjwtay.github.io/cuttle-ui/demo/playground/index.html) shows every component live, with code that you can edit.

**In development, and not on npm yet.** The baseline is built, and waits for review. [PLAN.md](PLAN.md) says what comes next.

- **Themes:** Material 2 (Material UI), Material 3, Bootstrap, Tailwind (shadcn/ui) and Fluent. Each has the color themes light, dark and vibrant, and you can [make your own](https://jjwtay.github.io/cuttle-ui/custom-theme).
- **Actions:** button, button group
- **Forms:** text field, textarea, select, checkbox, radio group, switch, toggle group, slider, file field, calendar, date picker, time picker
- **Navigation:** app bar, navigation, breadcrumb, pagination, tabs
- **Popups:** dialog, drawer, popover, menu, tooltip
- **Feedback:** alert, toast, progress, skeleton
- **Content:** accordion, avatar, badge, card, chip, divider, list, table

## Try it

The [playground](https://jjwtay.github.io/cuttle-ui/demo/playground/index.html) is online. To help, see [Reviewing the Themes](https://jjwtay.github.io/cuttle-ui/review). To run it on your own computer:

```sh
npm ci
npm run build:originals # Once, for "Show original"
npm run playground
```

Open <http://localhost:4173/>. Every example is a live component with code that you can edit, and every page ends with the attributes, events, slots and parts of its component. The dropdowns change the theme of everything.

## Use it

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

- **Color themes:** put `data-cuttle-color="dark"` on `<html>`, or on any element for a dark section.
- **Your own colors and look:** see [Making a Theme](https://jjwtay.github.io/cuttle-ui/custom-theme).
- **React, Angular, Vue and Svelte:** see [Using Cuttle in Your App](https://jjwtay.github.io/cuttle-ui/frameworks).
- **Fonts:** Material 2 and Material 3 use Roboto, which the page loads itself.

## License

[MIT](LICENSE). It contains Lit, see [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
