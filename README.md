<h1 align="center">
  <!-- One image with its own background: GitHub picks <picture> sources by the
       color scheme of the system, which can differ from the GitHub theme. -->
  <img src="docs/public/logo-banner.svg" alt="Cuttle" height="120">
</h1>

Web components that take on the look of different UI frameworks. They work in plain HTML and in any framework, with an import map and no build step, or in a bundler.

**In development, and not on npm yet.** The baseline is built, and waits for review. [PLAN.md](PLAN.md) says what comes next.

- **Themes:** Material 2 (Material UI), Material 3, Bootstrap, Tailwind (shadcn/ui) and Fluent. Each has the color themes light, dark and vibrant, and you can [make your own](docs/custom-theme.md).
- **Actions:** button, button group
- **Forms:** text field, textarea, select, checkbox, radio group, switch, toggle group, slider, file field, calendar, date picker, time picker
- **Navigation:** app bar, navigation, breadcrumb, pagination, tabs
- **Popups:** dialog, drawer, popover, menu, tooltip
- **Feedback:** alert, toast, progress, skeleton
- **Content:** accordion, avatar, badge, card, chip, divider, list, table

## Try it

The [playground](https://jjwtay.github.io/cuttle-ui/demo/playground/index.html) and the [guides](https://jjwtay.github.io/cuttle-ui/) are online. To help, see [Reviewing the Themes](docs/review.md). On your own computer:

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
- **Your own colors and look:** see [Making a Theme](docs/custom-theme.md).
- **React, Angular, Vue and Svelte:** see [Using Cuttle in Your App](docs/frameworks.md).
- **Fonts:** Material 2 and Material 3 use Roboto, which the page loads itself.

## License

[MIT](LICENSE). It contains Lit, see [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
