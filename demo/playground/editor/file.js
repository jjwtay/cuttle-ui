/** Checks a color theme that comes from outside: a file, or what the browser kept. */
import { BASICS, INTENTS, nameOf, seriesOn } from "./colors.js";
import { labelOf, OTHER_LABELS } from "./names.js";

const MOST_LETTERS = 100_000;
const LISTED = 5;
const HEX = /^#[0-9a-f]{6}$/i;
const TOWARD = /^(?:black|white)$/;
/** With numbers only, so that nothing else gets into the CSS. */
const SEE_THROUGH = /^(?:transparent|#[0-9a-f]{3,8}|rgba?\([\d\s.,/%]{5,40}\))$/i;

/** What each value has to look like. */
const RULES = {
  ...Object.fromEntries([...BASICS, ...Object.keys(OTHER_LABELS)].map((name) => [name, HEX])),
  ...Object.fromEntries(INTENTS.map((name) => [`${name}-shift`, TOWARD])),
  shadow: HEX,
  scrim: SEE_THROUGH,
  "tint-scale": /^\d(?:\.\d+)?$/,
  "hover-toward": TOWARD,
  "field-fill": SEE_THROUGH,
};

/** The theme in a value of unknown origin, or the problem with it. */
export const checkTheme = (value) => {
  if (value?.type === "cuttle-style-theme")
    return { problem: "This is a style theme. Upload it in the tab Style." };
  if (value?.type !== "cuttle-color-theme")
    return { problem: "This is not a color theme of Cuttle. Use a file from Download JSON." };
  if (value.version !== 1)
    return { problem: "This file is from a newer version. Reload the page, and try again." };
  if (value.scheme !== "light" && value.scheme !== "dark")
    return { problem: 'The scheme has to be "light" or "dark".' };
  const given = Object(value.colors);
  // A file from before there were colors for series gets ours.
  const colors = HEX.test(given.surface) ? { ...seriesOn(given.surface), ...given } : given;
  const wrong = Object.entries(RULES)
    .filter(([name, rule]) => {
      const color = Object.hasOwn(colors, name) ? colors[name] : undefined;
      return typeof color !== "string" || !rule.test(color);
    })
    .map(([name]) => labelOf(name) ?? name);
  if (wrong.length > 0) {
    const names = wrong.slice(0, LISTED).join(", ");
    const more = wrong.length > LISTED ? `, and ${wrong.length - LISTED} more` : "";
    const count = wrong.length === 1 ? "1 color is" : `${wrong.length} colors are`;
    return { problem: `${count} missing or wrong: ${names}${more}.` };
  }
  // Only the names that are known.
  const values = Object.fromEntries(Object.keys(RULES).map((name) => [name, colors[name]]));
  return { name: nameOf(String(value.name ?? "")), theme: { scheme: value.scheme, values } };
};

/** The theme in the text of a file, or the problem with it. */
export const readFile = (text, check = checkTheme) => {
  if (text.length > MOST_LETTERS) return { problem: "This file is too large for a theme." };
  try {
    return check(JSON.parse(text));
  } catch {
    return { problem: "This file is not JSON. Use a file from Download JSON." };
  }
};

/** The name, with a number when there is already one like it. */
export const freeName = (wanted, taken) => {
  if (!taken.includes(wanted)) return wanted;
  let count = 2;
  while (taken.includes(`${wanted}-${count}`)) count += 1;
  return `${wanted}-${count}`;
};
