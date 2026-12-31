/** Makes a color theme out of ten colors, and checks it. Colors are `#rrggbb`. */

export const INTENTS = ["primary", "secondary", "success", "warning", "danger", "info", "neutral"];
/** The colors of series that a theme starts with. They are the defaults of the library. */
const SERIES = {
  "series-1": "#3b82f6",
  "series-2": "#b85000",
  "series-3": "#be3380",
  "series-4": "#ba8a00",
  "series-5": "#04a6a2",
  "series-6": "#f25a54",
  "series-7": "#a372f4",
  "series-8": "#029e3d",
};
export const SERIES_NAMES = Object.keys(SERIES);
/** The colors that the others follow from. */
export const BASICS = [...INTENTS, "surface", "on-surface", "border"];

const channels = (color) => [1, 3, 5].map((at) => Number.parseInt(color.slice(at, at + 2), 16));
const luminance = (color) => {
  const [red, green, blue] = channels(color).map((value) => {
    const part = value / 255;
    return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
};
export const contrast = (one, other) => {
  const [low, high] = [luminance(one), luminance(other)].toSorted((a, b) => a - b);
  return (high + 0.05) / (low + 0.05);
};
const mix = (color, part, into) => {
  const under = channels(into);
  const mixed = channels(color).map((value, at) => value * part + under[at] * (1 - part));
  return `#${mixed.map((value) => Math.round(value).toString(16).padStart(2, "0")).join("")}`;
};

/** The nearest color, lighter or darker, with enough contrast on all of `backs`. */
const readable = (color, backs, atLeast) => {
  const isEnough = (one) => backs.every((back) => contrast(one, back) >= atLeast);
  for (let step = 0; step <= 100; step += 2)
    for (const end of ["#000000", "#ffffff"]) {
      const moved = mix(end, step / 100, color);
      if (isEnough(moved)) return moved;
    }
  const least = (one) => Math.min(...backs.map((back) => contrast(one, back)));
  return least("#000000") > least("#ffffff") ? "#000000" : "#ffffff";
};
const isDark = (color) => contrast("#ffffff", color) > contrast("#000000", color);

const intentValues = (name, color, { surface, raised, dark }) => {
  const on = ["#ffffff", "#171717", "#000000"].find((one) => contrast(one, color) >= 4.5);
  // Away from its text. A very light color cannot get lighter, and has contrast to spare.
  const shift = on === "#ffffff" || luminance(color) > 0.6 ? "black" : "white";
  const soft = mix(color, dark ? 0.2 : 0.12, surface);
  return {
    [name]: color,
    [`on-${name}`]: on,
    [`${name}-hover`]: mix(shift === "black" ? "#000000" : "#ffffff", 0.12, color),
    [`${name}-shift`]: shift,
    [`${name}-soft`]: soft,
    [`on-${name}-soft`]: readable(color, [soft], 5),
    [`${name}-text`]: readable(color, [surface, raised], 4.5),
  };
};
/** A little lighter in a dark theme, unless text on it could not be read then. */
const raisedFrom = (surface, dark) => {
  const raised = mix("#ffffff", 0.06, surface);
  return dark && contrast("#ffffff", raised) >= 4.6 ? raised : surface;
};
const surfaceValues = (surface, dark) => ({
  surface,
  "surface-raised": raisedFrom(surface, dark),
  shadow: "#000000",
  scrim: "rgb(0 0 0 / 50%)",
  "tint-scale": dark ? "2" : "1",
  "hover-toward": dark ? "white" : "black",
  "field-fill": "transparent",
});

/**
 * A color theme that starts from `base`. `basics` has the changed ones of the ten colors, and what
 * follows from those changes too. `own` has colors that are set by hand, and always wins.
 */
export const makeTheme = (base, basics, own = {}) => {
  const chosen = { ...base.values, ...basics };
  const all = "surface" in basics;
  const dark = all ? isDark(chosen.surface) : base.scheme === "dark";
  const values = { ...chosen, ...(all ? surfaceValues(chosen.surface, dark) : {}) };
  const place = { surface: values.surface, raised: values["surface-raised"], dark };
  const backs = [place.surface, place.raised];
  for (const name of INTENTS)
    if (all || name in basics) Object.assign(values, intentValues(name, chosen[name], place));
  if (all || "on-surface" in basics)
    values["on-surface-muted"] = readable(
      mix(place.surface, 0.35, chosen["on-surface"]),
      backs,
      4.5,
    );
  if (all || "border" in basics) values["border-control"] = readable(chosen.border, backs, 3);
  if (all) Object.assign(values, seriesOn(place.surface, chosen));
  if (all || "primary" in basics) values.focus = readable(chosen.primary, backs, 3);
  return { scheme: dark ? "dark" : "light", values: { ...values, ...own } };
};

/** The colors of series, with those that are missing. Each can be seen on the surface. */
export const seriesOn = (surface, values = {}) =>
  Object.fromEntries(
    SERIES_NAMES.map((name) => [name, readable(values[name] ?? SERIES[name], [surface], 3)]),
  );

/** What has to be readable on what. The tests of the library check the same pairs. */
const PAIRS = [
  ["focus", ["surface"], 3],
  ["border-control", ["surface"], 3],
  ["on-surface", ["surface", "surface-raised"], 4.5],
  ["on-surface-muted", ["surface"], 4.5],
  ...SERIES_NAMES.map((name) => [name, ["surface"], 3]),
  ...INTENTS.flatMap((name) => [
    [`on-${name}`, [name, `${name}-hover`], 4.5],
    [`on-${name}-soft`, [`${name}-soft`], 4.5],
    [`${name}-text`, ["surface"], 4.5],
  ]),
];
/** The pairs without enough contrast, each with a color for `front` that has it. */
export const problemsOf = (values) =>
  PAIRS.flatMap(([front, backs, atLeast]) => {
    const colors = backs.map((back) => values[back]);
    const back = backs.find((one) => contrast(values[front], values[one]) < atLeast);
    if (!back) return [];
    const ratio = contrast(values[front], values[back]);
    return [{ front, back, ratio, atLeast, better: readable(values[front], colors, atLeast) }];
  });

/** The declarations, for `colors` of a style theme. */
export const cssOf = ({ scheme, values }) =>
  [
    `color-scheme: ${scheme};`,
    ...Object.entries(values).map(([name, value]) => `--cuttle-color-${name}: ${value};`),
  ].join("\n");

/** A name for `data-cuttle-color` and for a file, or `standard` when nothing is left of it. */
export const nameOf = (text, standard = "my-colors") => {
  const name = text
    .normalize("NFD")
    .replaceAll(/\p{M}/gu, "")
    .toLowerCase()
    .replaceAll(/[^a-z0-9]+/g, "-")
    .replaceAll(/^-|-$/g, "");
  if (!name) return standard;
  return /^\d/.test(name) ? `my-${name}` : name;
};

/** For uploading or sharing. */
export const jsonOf = (name, { scheme, values }) =>
  `${JSON.stringify({ type: "cuttle-color-theme", version: 1, name, scheme, colors: values }, null, 2)}\n`;

/** For an app. */
export const moduleOf = (name, theme) => {
  const variable = name.replaceAll(/-(.)/g, (_, letter) => letter.toUpperCase()) + "Colors";
  return `/**
 * A color theme for Cuttle. Add it to the style theme of your app:
 *
 *   import { setStyleTheme } from "cuttle-ui/theme.js";
 *   import { material2 } from "cuttle-ui/themes/material-2.js";
 *
 *   setStyleTheme({ ...material2, colors: { ...material2.colors, "${name}": ${variable} } });
 *
 * And use it on the page, or on a part of it: <html data-cuttle-color="${name}">
 */
export const ${variable} = \`
${cssOf(theme)}
\`;
`;
};
