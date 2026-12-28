/** Gives a component the colors of its `intent`, and calculates the colors that a theme left out. */
import { INTENTS } from "./variables.js";
import type { Intent } from "./variables.js";

const aliases = (intent: Intent): string => {
  const color = `--cuttle-color-${intent}`;
  const on = `--cuttle-color-on-${intent}`;
  return `
    --cuttle-intent: var(${color});
    --cuttle-on-intent: var(${on});
    --cuttle-intent-hover: var(${color}-hover, var(${color}));
    --cuttle-intent-shift: var(${color}-shift);
    --cuttle-intent-soft: var(${color}-soft,
      color-mix(in srgb, var(${color}) 15%, var(--cuttle-color-surface)));
    --cuttle-on-intent-soft: var(${on}-soft, var(--cuttle-color-on-surface));
    --cuttle-intent-text: var(${color}-text, var(--cuttle-color-on-surface));`;
};

/** For components with an `intent`, with the one for when it is missing. */
export const intentStylesFor = (standard: Intent): string =>
  [
    `:host { ${aliases(standard)} }`,
    ...INTENTS.map((intent) => `:host([intent="${intent}"]) { ${aliases(intent)} }`),
  ].join("\n");

/** For every component. */
export const sharedStyles = `
  :host {
    --cuttle-focus: var(--cuttle-color-focus, var(--cuttle-color-on-surface));
    --cuttle-border-control: var(--cuttle-color-border-control,
      color-mix(in srgb, var(--cuttle-color-on-surface) 55%, var(--cuttle-color-surface)));
  }
  :host([hidden]) { display: none; }
`;
