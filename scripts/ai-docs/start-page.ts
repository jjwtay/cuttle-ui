/** The start page of the docs for AI: what is the same for all components, and where each one is. */
import { HINTS } from "./notes.ts";
import { CATEGORIES, COMPONENTS, REFERENCE } from "./sources.ts";
import type { Component, Described } from "./sources.ts";

/** What every field has. The pages of the fields only name these. */
export const FIELD_ATTRIBUTES: Described = Object.fromEntries(
  Object.entries(REFERENCE["cuttle-text-field"]?.attributes ?? {}).filter(([name]) =>
    ["name", "label", "required", "disabled", "help", "error", "placeholder", "size"].includes(
      name,
    ),
  ),
);

const linkTo = ({ name, title, needs }: Component): string => {
  const about = [
    ...(HINTS[name] ? [HINTS[name]] : []),
    ...(needs ? [`needs \`npm install ${needs.join(" ")}\``] : []),
  ];
  return `[${title}](${name}.md)${about.length > 0 ? ` (${about.join("; ")})` : ""}`;
};
const categories = (): string =>
  CATEGORIES.map((category) => {
    const links = COMPONENTS.filter((one) => one.category === category).map(linkTo);
    return `- **${category}:** ${links.join(", ")}`;
  }).join("\n");
const fields = (): string =>
  Object.entries(FIELD_ATTRIBUTES)
    .map(([name, [, text]]) => `\`${name}\` (${text})`)
    .join(", ");

/** The text of `index.md`. */
export const startPage = (): string => `# Cuttle for AI

Web components for forms, data, charts, navigation and popups, in the look of Material 2, Material 3, Bootstrap, shadcn/ui, Fluent or iOS.

**How to use these docs:** read this page. Then read the pages of all components that you need in one go, such as \`cat button.md dialog.md select.md\`. Each has examples and everything that the component has. What is not there does not exist, so the README, the types and the code in \`dist\` have nothing more for you.

## Start

\`\`\`js
import { setStyleTheme } from "cuttle-ui/theme.js";
import { bootstrap } from "cuttle-ui/themes/bootstrap.js";
import "cuttle-ui/button.js"; // One for each component. Its smaller tags come with it

setStyleTheme(bootstrap);
\`\`\`

The other themes: \`material2\` from \`material-2.js\`, \`material3\` from \`material-3.js\`, \`shadcn\` from \`shadcn.js\`, \`fluent\` from \`fluent.js\` and \`ios\` from \`ios.js\`.

A theme styles the components, and not your page. So add this:

\`\`\`css
body {
  margin: 0;
  background: var(--cuttle-color-surface);
  color: var(--cuttle-color-on-surface);
  font-family: var(--cuttle-font-family);
}
\`\`\`

- **Dark:** \`<html data-cuttle-color="dark">\`. Also \`light\` and \`vibrant\`, on any element, at any time.
- **Colors for your own CSS:** \`--cuttle-color-surface-raised\`, \`--cuttle-color-on-surface-muted\`, \`--cuttle-color-border\`, \`--cuttle-color-primary\`, and for texts \`--cuttle-color-success-text\`, \`-warning-text\`, \`-danger-text\` and \`-info-text\`.
- **Fonts and icons are yours.** The Material themes want Roboto, and look fine without it. In the examples \`<svg>…</svg>\` is short for an icon such as \`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14" /></svg>\`. Put it directly in the component, which gives it its size.
- **You place things** with your own CSS, such as \`display: grid\`. The components have no margins.

## The same everywhere

- **Attributes and properties:** \`minute-step\` in HTML is \`minuteStep\` in JavaScript. Lists and objects are only properties. A boolean attribute is there or not. All of them can change at any time, also \`aria-label\`.
- **\`intent\`** says what something is about: neutral, primary, secondary, success, warning, danger, info. **\`variant\`** says how much it stands out: solid, soft, outline, text.
- **Events of the browser** work as usual: \`click\`, \`input\`, \`change\`. Read the value from the element: \`event.target.value\`. As in the browser, they only come from the reader, and not when your code sets a value.
- **Our own events** start with \`cuttle-\` and have their data in \`detail\`. They do not bubble, except \`cuttle-select\`, so listen on the element itself.
- **Import what you use, also inside others,** such as a badge in a cell of the data grid. Without it only its text shows, and there is no error.
- **Styling from outside:** \`cuttle-button::part(base) { … }\`, and \`:state(…)\` for the states.
- **Done for you:** the keyboard, the focus, names and messages for a screen reader, high contrast, less motion, and popups that fit a phone. Do not build these again. \`focus()\` works on all that a reader can use.

## Forms

Fields work in a \`<form>\` as an \`<input>\` does, with \`FormData\`, \`reset\` and \`reportValidity()\`.

- **Every field has:** ${fields()}. The slots \`label\` and \`help\` take the same with markup, and \`start\` and \`end\` an icon or a unit.
- **\`<cuttle-button type="submit">\`** sends the form. When something is wrong or missing, each field says so itself, in the language of the browser, and \`submit\` does not come.
- **A rule of your own:** \`field.setCustomValidity("…")\` on \`change\`. It shows at the field and stops the form until you set \`""\`. It takes the place of the text of the browser. \`field.validity\` says what is wrong, as on an \`<input>\`.
- **A reset** puts back what is in the markup, and hides the messages. A rule of your own stays set, so also set it to \`""\` on \`reset\`.
- **With \`multiple\`** the form gets each choice under the same name: \`data.getAll("needs")\`. In JavaScript they are in \`values\`.
- **Days** are always \`2026-12-31\` and times \`14:30\`, in \`value\`, \`min\`, \`max\` and the form. The reader sees them in the language of \`<html lang>\`.

## Components

${categories()}

**Guides,** only if you need them: [React, Angular, Vue and Svelte](guides/frameworks.md), and [colors and a look of your own](guides/custom-theme.md).
`;
