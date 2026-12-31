/** Makes a style theme out of one of ours, with other values for its variables, and checks it. */
import { THEMES } from "../themes.js";
import { nameOf } from "./colors.js";

const px = (label, min, max) => ({ label, unit: "px", min, max, step: 1 });
const rem = (label) => ({ label, unit: "rem", min: 0.5, max: 2, step: 0.0625 });
const ms = (label) => ({ label, unit: "ms", min: 0, max: 1000, step: 50 });

/** A step can be half or twice as large. Closer together, small buttons are hard to press. */
const step = (number, size) => px(`Space ${number}`, size / 2, size * 2);

/** The variables that can be changed. An edge or a focus ring cannot disappear. */
export const CONTROLS = {
  "radius-control": px("Corners of controls", 0, 24),
  "radius-container": px("Corners of boxes", 0, 32),
  "border-width": px("Lines", 1, 4),
  "font-family": { label: "Font" },
  "font-size-sm": rem("Small text"),
  "font-size-md": rem("Text"),
  "font-size-lg": rem("Large text"),
  "font-weight-strong": { label: "Bold", unit: "", min: 400, max: 800, step: 100 },
  "focus-width": px("Focus ring", 2, 6),
  "focus-offset": px("Space around the focus ring", 0, 6),
  "space-1": step(1, 4),
  "space-2": step(2, 8),
  "space-3": step(3, 12),
  "space-4": step(4, 16),
  "space-5": step(5, 24),
  "space-6": step(6, 32),
  "duration-fast": ms("Quick movements"),
  "duration-normal": ms("Other movements"),
};
export const MOST_SHADOW = 300;

/** What the shared CSS of the components uses, next to the CSS of a theme. */
const SHARED = {
  "font-family": ["everything"],
  "focus-width": ["everything"],
  "focus-offset": ["everything"],
  "radius-control": ["time-picker", "date-time-picker"],
  "border-width": ["divider"],
  "font-size-md": ["toggle-group", "time-picker", "date-time-picker", "slider", "calendar"],
  "space-1": ["time-picker", "date-time-picker", "toggle-group", "calendar"],
  "space-2": ["time-picker", "date-time-picker", "toggle-group", "slider", "table"],
  "space-3": ["time-picker", "date-time-picker"],
  "space-4": ["time-picker", "date-time-picker"],
  "font-weight-strong": ["time-picker", "date-time-picker"],
  "duration-fast": ["nav-group", "calendar"],
  "duration-normal": ["accordion-item"],
};
/** The components that follow a variable in a theme. `shadow` stands for all shadows. */
export const usedBy = ({ components }, name) => {
  const shared = SHARED[name] ?? [];
  if (shared.includes("everything")) return shared;
  const own = Object.keys(components).filter((one) =>
    components[one].includes(`var(--cuttle-${name}${name === "shadow" ? "-" : ")"}`),
  );
  return [...new Set([...own, ...shared])];
};

/** The values of a theme. */
export const readStyle = ({ variables }) =>
  Object.fromEntries(
    Object.keys(CONTROLS).map((name) => {
      const [, value] = new RegExp(`--cuttle-${name}:\\s*([^;]+);`).exec(variables) ?? [];
      return [name, value?.replaceAll(/\s+/g, " ")];
    }),
  );

/** Shadows are strong by how much of their color is in them. */
export const scaleShadows = (derived, percent) =>
  percent === 100
    ? derived
    : derived.replaceAll(/([\d.]+)%/g, (_, part) => {
        const scaled = Math.min(100, (Number(part) * percent) / 100);
        return `${Number(scaled.toFixed(2))}%`;
      });

/** What is added to a theme: the last declaration of a variable wins. */
export const additionsOf = ({ values, shadow }, { derived }) => ({
  variables: Object.entries(values)
    .map(([name, value]) => `  --cuttle-${name}: ${value};\n`)
    .join(""),
  derived: shadow === 100 ? "" : scaleShadows(derived, shadow),
});
export const addTo = (theme, { variables, derived }) => ({
  ...theme,
  variables: [theme.variables, variables].filter(Boolean).join("\n"),
  derived: [theme.derived, derived].filter(Boolean).join("\n"),
});
export const buildStyle = (style, theme) => addTo(theme, additionsOf(style, theme));

/** Names of fonts with commas between them, and nothing else that CSS knows. */
const FONT = /^(?:"[\w .()-]+"|[\w-]+(?: [\w-]+)*)(?:, ?(?:"[\w .()-]+"|[\w-]+(?: [\w-]+)*))*$/;
export const isRight = (name, value) => {
  if (typeof value !== "string" || value.length > 400) return false;
  if (name === "font-family") return FONT.test(value);
  const { unit, min, max } = CONTROLS[name];
  const [, number] = /^(\d+(?:\.\d+)?)([a-z]*)$/.exec(value) ?? [];
  return number !== undefined && value === number + unit && number >= min && number <= max;
};

/** The style theme in a value of unknown origin, or the problem with it. */
export const checkStyle = (value) => {
  if (value?.type === "cuttle-color-theme")
    return { problem: "This is a color theme. Upload it in the tab Colors." };
  if (value?.type !== "cuttle-style-theme")
    return { problem: "This is not a style theme of Cuttle. Use a file from Download JSON." };
  if (value.version !== 1)
    return { problem: "This file is from a newer version. Reload the page, and try again." };
  if (!THEMES.some(({ name }) => name === value.base))
    return { problem: "The theme that it is based on does not exist here." };
  const found = Object(value.values);
  const names = Object.keys(CONTROLS).filter((name) => Object.hasOwn(found, name));
  const wrong = names.filter((name) => !isRight(name, found[name]));
  const { shadow = 100 } = value;
  const labels = wrong.map((name) => CONTROLS[name].label);
  if (typeof shadow !== "number" || !(shadow >= 0 && shadow <= MOST_SHADOW)) labels.push("Shadows");
  if (labels.length > 0) return { problem: `These values are not possible: ${labels.join(", ")}.` };
  const values = Object.fromEntries(names.map((name) => [name, found[name]]));
  return {
    name: nameOf(String(value.name ?? ""), "my-style"),
    theme: { base: value.base, values, shadow },
  };
};

/** For uploading or sharing. */
export const styleJsonOf = (name, { base, values, shadow }) =>
  `${JSON.stringify({ type: "cuttle-style-theme", version: 1, name, base, values, shadow }, null, 2)}\n`;

/** For an app. */
export const styleModuleOf = (name, style, theme) => {
  const base = THEMES.find((one) => one.name === style.base);
  const variable = `${name.replaceAll(/-(.)/g, (_, letter) => letter.toUpperCase())}Theme`;
  const { variables, derived } = additionsOf(style, theme);
  const more = (key, css) => (css ? `\n  ${key}: \`\${${base.export}.${key}}\n${css}\`,` : "");
  return `/**
 * A style theme for Cuttle: ${base.label}, with other values. Use it in your app:
 *
 *   import { setStyleTheme } from "cuttle-ui/theme.js";
 *   import { ${variable} } from "./${name}.js";
 *
 *   setStyleTheme(${variable});
 */
import { ${base.export} } from "${base.module}";

export const ${variable} = {
  ...${base.export},
  name: "${name}",${more("variables", variables)}${more("derived", derived)}
};
`;
};
