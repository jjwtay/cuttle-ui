# Using Cuttle in Your App

The components are custom elements, so they work wherever HTML does. Two things are the same everywhere:

```js
import { setStyleTheme } from "cuttle-ui/theme.js";
import { material3 } from "cuttle-ui/themes/material-3.js";
import "cuttle-ui/button.js"; // One import for each component that you use

setStyleTheme(material3); // Once, before the first component shows
```

[`demo/`](../demo) has the same small app in each framework, and a test uses all of them in three browsers.

## Import map, without a build step

```html
<script type="importmap">
  { "imports": { "cuttle-ui/": "/node_modules/cuttle-ui/dist/" } }
</script>
```

## React 19

React 19 sets properties and listens to events of custom elements by itself, so there is nothing to wrap: every event is a prop. **This needs React 19.** Older versions turn every prop into text, and ignore the events.

Import the components that you use, and once, as a type, `cuttle-ui/react` for the types of the tags and events:

```tsx
import "cuttle-ui/chip.js";
import "cuttle-ui/dialog.js";
import "cuttle-ui/text-field.js";
import type * as _types from "cuttle-ui/react";
```

### Regular events as props

They have the names that you know from React, such as `onClick`, `onInput`, `onChange`, `onFocus` and `onKeyDown`:

```tsx
const [name, setName] = useState("");

<cuttle-text-field
  label="Name"
  value={name}
  onInput={(event) => setName(event.currentTarget.value)}
/>
<cuttle-button onClick={() => save(name)}>Save</cuttle-button>
```

`onChange` runs when a change is complete, as in the browser, and not on every key as on an `<input>` in React. For every key, use `onInput`.

### Custom events as props

Put `on` before the name of the event, and change nothing else: `cuttle-close` is `oncuttle-close`. It is not `onCuttleClose`. What the event says is in `event.detail`, with its type:

```tsx
const [open, setOpen] = useState(false);

<cuttle-dialog
  open={open}
  closable
  oncuttle-close={(event) => {
    // Keeps it open when the reader clicks beside it
    if (event.detail.reason === "backdrop") event.preventDefault();
    else setOpen(false);
  }}
  oncuttle-closed={() => console.log("It is gone")}
>
  <span slot="title">Title</span>
</cuttle-dialog>;
```

With `preventDefault()`, React can also decide by itself what is on the page:

```tsx
{
  tags.map((tag) => (
    <cuttle-chip
      key={tag}
      removable
      oncuttle-remove={(event) => {
        event.preventDefault();
        setTags(tags.filter((one) => one !== tag));
      }}
    >
      {tag}
    </cuttle-chip>
  ));
}
```

## Angular

Add `CUSTOM_ELEMENTS_SCHEMA` to the component. For `ngModel`, `formControl` and `formControlName`, copy [`cuttle-forms.ts`](../demo/angular/src/cuttle-forms.ts) into your app:

```ts
@Component({
  imports: [ReactiveFormsModule, ...CUTTLE_FORMS],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `<cuttle-text-field label="Name" required formControlName="name" />`,
})
```

- A slider with two handles has an array of two numbers as its value, and a file field an array of files.
- What a component finds wrong, such as a missing value, is in the errors of the control as `cuttle`.
- Angular turns off the check that browsers do before sending. Call `form.reportValidity()` on the `<form>` to do it, and to show the problems.

## Vue

Tell Vue which tags are not its own, in `vite.config.ts`:

```ts
vue({ template: { compilerOptions: { isCustomElement: (tag) => tag.startsWith("cuttle-") } } });
```

`v-model` works on the text field and the textarea. For the others, use `:value` or `:checked` with `@change`.

## Svelte 5

Nothing to set up: `value={name}` and `oninput={(event) => (name = event.target.value)}`.

## Popups of other libraries in our dialog

While a dialog is open, the browser makes the rest of the page unusable. Many libraries put the list of a select or a date picker at the end of `<body>`, where it is then behind the dialog. It has to be inside:

- **Material UI:** `<Select MenuProps={{ disablePortal: true }}>`, or `disablePortal` on a popper or a dialog.
- **Angular Material 22:** works by itself.
- **Others:** look for an option such as `container`, `appendTo` or `portal`.

Our own select, menu, tooltip and toast work in our dialog without anything. In a dialog of another library, `toast()` does not know that it is open, so its toasts are behind it.

## On the home screen of a phone

A site that is opened from the home screen can use the whole screen, also behind the clock. Ask for it in your page:

```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
```

Our app bar, tab bar, toolbar, drawer, dialog, toasts and popups then keep away from the edges that the phone needs for itself. The color of an app bar goes on behind the clock. For your own parts of the page, use `env(safe-area-inset-bottom)` and the others.

An app bar expects to be at the top of the window. Has your page one somewhere else, then set `--cuttle-safe-top: 0px` on it. The other two are `--cuttle-safe-bottom` and `--cuttle-safe-inline`, for both sides. They need a unit.

## Tools at the sides of an app

`<cuttle-toolbar>` holds the tools of a page, at any of its sides. Your page places it, for example with flex:

```html
<body style="display: flex; flex-direction: column; height: 100dvh; margin: 0">
  <cuttle-app-bar size="small">…</cuttle-app-bar>
  <div style="display: flex; flex: 1; min-height: 0">
    <cuttle-toolbar size="small" label="Tools">
      <cuttle-button variant="text" icon-only aria-label="Draw">…</cuttle-button>
      <cuttle-divider></cuttle-divider>
      <cuttle-button slot="end" variant="text" icon-only aria-label="Settings">…</cuttle-button>
    </cuttle-toolbar>
    <main style="flex: 1; overflow: auto">…</main>
    <cuttle-toolbar side="end" size="small" label="Panels">…</cuttle-toolbar>
  </div>
</body>
```

- **`side`** is `start`, `end`, `top` or `bottom`. Menus, popovers and tooltips in the bar open to the inside of the page.
- **`size="small"` makes a skinny bar of 32px,** as on the app bar. The buttons in it are extra small then, 24px. That is for a mouse: keep the normal size for apps on a phone.
- **Your page says which button is `active`,** and shows what a button opens, such as a panel. The bar has no events of its own.
- **Tab goes into the bar once,** and back to the button that had the focus. The arrow keys, Home and End go through it. A text field or a select in the bar keeps the arrows for itself, and Tab goes to it too.
- **When it is too long** it scrolls. So the element around it needs `min-height: 0`.

## The main pages of an app on a phone

`<cuttle-tab-bar>` puts them at the bottom of the window, one press away. Write it as the last element in `<body>`, or in the outermost element of your app:

```html
<cuttle-tab-bar label="My app">
  <cuttle-tab-bar-item href="/" current>
    <svg slot="start">…</svg>
    <svg slot="current">…</svg>
    Home
  </cuttle-tab-bar-item>
  <cuttle-tab-bar-item href="/mail">
    <svg slot="start">…</svg>
    Mail
    <cuttle-badge slot="end" size="small" intent="danger" aria-label="3 new">3</cuttle-badge>
  </cuttle-tab-bar-item>
</cuttle-tab-bar>
```

- **Your router says which tab is `current`,** as with `<cuttle-nav>`. To go to the page without loading it again, listen to `click`, call `event.preventDefault()` and tell the router. There are no events of its own.
- **Three to five tabs** work best, each with an icon and one short word. A tab goes to a page. For something to do, such as adding, use a button in the page.
- **The end of a page is never behind it.** It keeps its own place free, and toasts appear above it. For something of your own that floats, use `bottom: calc(16px + var(--cuttle-bar-bottom, 0px))`.
- **A badge says how many.** Give it an `aria-label` that says of what. Without a text it is a dot.
- **It does not work in an element with `transform`, `filter` or `contain`,** because the browser then places it in that element, and not in the window.

On a wide window the tabs are in the middle, with the text beside the icon. To show a navigation at the side there instead, write both from the same data, and hide one with CSS:

```css
cuttle-nav {
  display: none;
}
@media (min-width: 600px) {
  cuttle-nav {
    display: block;
  }
  cuttle-tab-bar {
    display: none;
  }
}
```

## Events

The [README](https://github.com/jjwtay/cuttle-ui#events) lists the custom events, and the [playground](https://jjwtay.github.io/cuttle-ui/demo/playground/index.html) shows all events of a component under its examples.

They do not bubble, so a menu that closes in a dialog does not look like the dialog closing. Listen on the component itself. `input` and `change` do bubble, as in the browser, and so does `cuttle-select`, which comes from the item. On `<cuttle-tabs>`, check `event.target` when its panels have form fields.

## Dates and times

- The value is always text in the same form: `2026-12-31` for a day and `14:30` for a time. What the reader sees and types follows their language, which comes from `locale`, or else from `lang` on the page.
- When the text in the field is not a date, the value is empty, and the field says how to write it.

## Tables

`<cuttle-table>` only gives a `<table>` the look of the theme. Sorting, filtering and long lists are not part of it. Its CSS goes into the page, and your own CSS always wins over it.

## Good to know

- **Fonts** are not included. Material 2 and 3 use Roboto; without it, the page shows the next font of the list.
- **Icons:** any `<svg>` or icon element goes in a slot such as `start`.
- **Menus:** submenus can have any depth, but readers find one level much easier. They open beside their item on hover. `submenu-on="click"` on the outermost menu makes that a click, and `submenus="replace"` shows them in the place of their menu, as on a phone.
- **Forms:** the components take part in a `<form>` as an `<input>` does, including `FormData`, `required` and reset.
- **Tailwind classes** on a tag style its outside. For the inside, use the variables or `part(base)`.
- **One copy:** a page can register a tag only once. A module that is loaded into someone else's page must import `cuttle-ui` by name, and not bundle it.
