/** What the colors are called in the editor. */
import { INTENTS, SERIES_NAMES } from "./colors.js";

const capital = (text) => text[0].toUpperCase() + text.slice(1);

/** The ten that the others follow from. */
export const BASIC_LABELS = {
  ...Object.fromEntries(INTENTS.map((name) => [name, capital(name)])),
  surface: "Background",
  "on-surface": "Text",
  border: "Lines",
};
/** The ones that follow, in the order of the form. */
export const OTHER_LABELS = {
  "surface-raised": "Raised background",
  "on-surface-muted": "Quiet text",
  "border-control": "Edges of fields",
  focus: "Focus ring",
  ...Object.fromEntries(
    INTENTS.flatMap((name) => [
      [`on-${name}`, `Text on ${name}`],
      [`${name}-hover`, `${capital(name)} under the mouse`],
      [`${name}-soft`, `Soft ${name}`],
      [`on-${name}-soft`, `Text on soft ${name}`],
      [`${name}-text`, `${capital(name)} as text`],
    ]),
  ),
  ...Object.fromEntries(SERIES_NAMES.map((name) => [name, capital(name).replace("-", " ")])),
};
export const labelOf = (name) => BASIC_LABELS[name] ?? OTHER_LABELS[name];
