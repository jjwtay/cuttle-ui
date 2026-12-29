/**
 * An example of a theme of your own: another theme, with other variables and with buttons that look
 * like real ones. They sink when they are pressed, and stay down while they are
 * `active`.
 */
import { shadcn } from "cuttle-ui/themes/shadcn.js";

const EDGE = "color-mix(in srgb, var(--_color), black 35%)";
const deep = `
  --_color: var(--cuttle-intent);
  border-color: ${EDGE};
  background: linear-gradient(
    color-mix(in srgb, var(--_color), white 22%),
    var(--_color) 55%,
    color-mix(in srgb, var(--_color), black 12%)
  );
  box-shadow:
    inset 0 1px 0 rgb(255 255 255 / 45%),
    0 4px 0 ${EDGE},
    0 7px 10px color-mix(in srgb, var(--cuttle-color-shadow) 30%, transparent);
`;
/** Something that is lower than the page around it, such as a field. */
const SUNKEN = "inset 0 2px 5px color-mix(in srgb, var(--cuttle-color-shadow) 25%, transparent)";

export const threeD = {
  ...shadcn,
  name: "three-d",
  target: "our own example",
  components: {
    ...shadcn.components,
    button: `
      ${shadcn.components.button}
      [part="base"] { font-weight: 600; transition: translate 80ms, box-shadow 80ms; }
      :is([data-variant="solid"], [data-variant="soft"]) { ${deep} margin-bottom: 4px; }
      [data-variant="soft"] { --_color: var(--cuttle-intent-soft); }
      :is([data-variant="solid"], [data-variant="soft"]):hover { ${deep} filter: brightness(1.06); }
      [data-variant="soft"]:hover { --_color: var(--cuttle-intent-soft); }
      :is([data-variant="solid"], [data-variant="soft"]):is(:active, [data-active]) {
        translate: 0 4px;
        filter: brightness(0.96);
        box-shadow: inset 0 2px 4px rgb(0 0 0 / 30%), 0 0 0 ${EDGE};
      }
    `,
    "text-field": `${shadcn.components["text-field"]} [part="control"] { box-shadow: ${SUNKEN}; }`,
    textarea: `${shadcn.components.textarea} [part="control"] { box-shadow: ${SUNKEN}; }`,
    select: `${shadcn.components.select} [part="control"] { box-shadow: ${SUNKEN}; }`,
    combobox: `${shadcn.components.combobox} [part="control"] { box-shadow: ${SUNKEN}; }`,
    switch: `
      ${shadcn.components.switch}
      [part="track"] { box-shadow: ${SUNKEN}; }
      [part~="thumb"] { background-image: linear-gradient(rgb(255 255 255 / 60%), rgb(0 0 0 / 15%)); box-shadow: 0 1px 3px rgb(0 0 0 / 45%); }
    `,
    checkbox: `${shadcn.components.checkbox} [part="box"] { box-shadow: ${SUNKEN}; }`,
    card: `${shadcn.components.card} [part="base"] { box-shadow: var(--cuttle-shadow-4); }`,
  },
};
