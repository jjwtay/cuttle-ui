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

React sets properties and listens to events of custom elements by itself. For types, import `cuttle-ui/react` once, as a type:

```tsx
import type * as _types from "cuttle-ui/react";

<cuttle-text-field label="Name" value={name} onInput={(event) => setName(event.currentTarget.value)} />
<cuttle-dialog open={open} oncuttle-close={() => setOpen(false)}>…</cuttle-dialog>
```

- `onChange` runs when a change is complete, as in the browser. For every key, use `onInput`.
- Our own events keep their names: `cuttle-close` is `oncuttle-close`.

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

## Events

`cuttle-open`, `cuttle-close` and `cuttle-closed` do not bubble, so a menu that closes in a dialog does not look like the dialog closing. Listen on the component itself. `input`, `change` and `cuttle-select` do bubble, as in the browser. On `<cuttle-tabs>`, check `event.target` when its panels have form fields.

## Dates and times

- The value is always text in the same form: `2026-12-31` for a day and `14:30` for a time. What the reader sees and types follows their language, which comes from `locale`, or else from `lang` on the page.
- When the text in the field is not a date, the value is empty, and the field says how to write it.

## Tables

`<cuttle-table>` only gives a `<table>` the look of the theme. Sorting, filtering and long lists are not part of it. Its CSS goes into the page, and your own CSS always wins over it.

## Good to know

- **Fonts** are not included. Material 2 and 3 use Roboto; without it, the page shows the next font of the list.
- **Icons:** any `<svg>` or icon element goes in a slot such as `start`.
- **Menus:** submenus can have any depth, but readers find one level much easier.
- **Forms:** the components take part in a `<form>` as an `<input>` does, including `FormData`, `required` and reset.
- **Tailwind classes** on a tag style its outside. For the inside, use the variables or `part(base)`.
- **One copy:** a page can register a tag only once. A module that is loaded into someone else's page must import `cuttle-ui` by name, and not bundle it.
