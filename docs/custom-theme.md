# Making a Theme

There are three ways, from small to large. Start with the first one that is enough.

**Without code:** press **Customize** in the [playground](https://jjwtay.github.io/cuttle-ui/demo/playground/index.html). Pick your colors, or change the corners, lines, font, text size, spacing and shadows of a style theme. You see it on every component, and download a file for your app. It also finds colors that are hard to read, and offers better ones. What you make is saved in your browser only. To give it to someone, or to change it later in another browser, download the JSON and upload it there.

## 1. Your colors on an existing theme

Set the variables in the CSS of your page. Set the whole group of an intent, because its hover color, soft color and text color do not follow from the color itself:

```css
:root {
  --cuttle-color-primary: #7a1fa2;
  --cuttle-color-on-primary: #ffffff;
  --cuttle-color-primary-hover: #651a87;
  --cuttle-color-primary-soft: #f3e5f7;
  --cuttle-color-on-primary-soft: #4a1262;
  --cuttle-color-primary-text: #7a1fa2;
}
```

Shape and fonts work the same way: `--cuttle-radius-control: 0` or `--cuttle-font-family: "Inter"`. [THEME-CONTRACT.md](../THEME-CONTRACT.md) lists all variables in sections 2 and 3.

For one place instead of the whole page, use parts, states and slots. The playground lists those of every component.

**Parts** are the pieces of a component. What you set wins from the theme:

```css
.toolbar cuttle-button::part(base) {
  border-radius: 0;
}
cuttle-date-picker::part(calendar-day-selected) {
  background: rebeccapurple;
}
```

**States** say how a component is now, such as `open`, `checked`, `invalid` or `focused`:

```css
cuttle-text-field:state(focused)::part(label) {
  font-weight: bold;
}
```

**Slots** replace what a component shows. Every icon has a slot with the name of its part, and gets the size and the color of ours. A label and a help text can have markup:

```html
<cuttle-select label="Country">
  <svg slot="arrow" viewBox="0 0 24 24"><path d="M12 5v14M6 13l6 6 6-6" /></svg>
  <cuttle-option value="no">Norway</cuttle-option>
</cuttle-select>

<cuttle-text-field type="email">
  <span slot="label">Email</span>
  <span slot="help">We follow our <a href="/privacy">privacy rules</a></span>
</cuttle-text-field>
```

Our icons are lines, so an icon that is filled needs `fill="currentColor" stroke="none"`.

## 2. A color theme of your own

A color theme is a set of all color roles with a name, next to `light` and `dark`. `colorTheme()` writes it, and TypeScript tells you what is missing:

```ts
import { colorTheme, setStyleTheme } from "cuttle-ui/theme.js";
import { bootstrap } from "cuttle-ui/themes/bootstrap.js";

const ocean = colorTheme({
  scheme: "dark",
  intents: {
    primary: {
      color: "#38bdf8",
      on: "#082f49",
      shift: "white",
      soft: "#0c4a6e",
      onSoft: "#e0f2fe",
      text: "#7dd3fc",
    },
    // secondary, success, warning, danger, info and neutral, in the same way
  },
  surface: "#0b1623",
  // and the other neutral colors
});

setStyleTheme({ ...bootstrap, colors: { ...bootstrap.colors, ocean } });
```

`series` has the eight colors of the series in a chart. It can be left out, and then the charts have those of the library.

Use it with `data-cuttle-color="ocean"` on `<html>` or on any element. [`src/themes/vibrant.ts`](../src/themes/vibrant.ts) is a complete one.

Check the contrast: text needs 4.5:1 on its background, and `focus` and `borderControl` need 3:1 on `surface`.

## 3. A look of your own

A style theme is an object with CSS as text. The simplest way is to begin with one that is close, and to add CSS after its own:

```js
import { shadcn } from "cuttle-ui/themes/shadcn.js";

export const mine = {
  ...shadcn,
  name: "mine",
  components: {
    ...shadcn.components,
    button: `${shadcn.components.button}
      [data-variant="solid"] {
        background: linear-gradient(
          color-mix(in srgb, var(--cuttle-intent), white 22%),
          var(--cuttle-intent)
        );
      }`,
  },
};
```

[`demo/playground/three-d.js`](../demo/playground/three-d.js) is a complete example: buttons that look raised, and sink when they are pressed. Choose **3D (custom)** in the playground to see it. A page can also keep a button pressed, with `active`. Style both together, so that it stays down:

```css
[part="base"]:is(:active, [data-active]) {
  translate: 0 4px;
}
```

What to know:

- The CSS is inside the component, so it uses the `part` names and the `data-*` attributes, such as `[data-variant="solid"]` and `[data-checked]`. [THEME-CONTRACT.md](../THEME-CONTRACT.md) has the markup in section 5.
- Use `--cuttle-intent`, `--cuttle-on-intent`, `--cuttle-intent-soft` and the others like them, instead of the colors of one intent. They follow the attribute `intent`.
- Do not write colors into it. Then it works with every color theme, also with those that do not exist yet.
- Calculate colors in the CSS of a component and not on `:root`, or a dark part of a light page gets the wrong ones.
- Leave the focus indicator visible. High contrast mode needs nothing from you.
- `behaviors` can draw in the layer `effects`, such as the ripple of Material. They only decorate.

To try it in the playground, add it to `demo/playground/themes.js`.
