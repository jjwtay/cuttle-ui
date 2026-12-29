/** The part of the editor for style themes: sliders for the most important, and the exact values. */
import { make } from "./dom.js";
import { CONTROLS, isRight, MOST_SHADOW, readStyle, usedBy } from "./styles.js";

const SLIDERS = ["radius-control", "radius-container", "border-width"];
const SIZES = ["font-size-sm", "font-size-md", "font-size-lg"];
const SPACES = ["space-1", "space-2", "space-3", "space-4", "space-5", "space-6"];
const EXACT = [
  "font-family",
  ...SIZES,
  ...SPACES,
  "focus-width",
  "focus-offset",
  "duration-fast",
  "duration-normal",
];
const FONTS = [
  ["System", "system-ui, sans-serif"],
  ["Rounded", 'ui-rounded, "Arial Rounded MT Bold", Quicksand, system-ui, sans-serif'],
  ["Serif", 'ui-serif, Georgia, "Times New Roman", serif'],
  ["Monospace", 'ui-monospace, "Cascadia Code", Menlo, Consolas, monospace'],
];
const NAMED = 3;

/** Says what follows a control, because no theme uses every variable everywhere. */
const describe = (components) => {
  if (components.includes("everything")) return "Changes everything.";
  const names = components.slice(0, NAMED).map((name) => name.replaceAll("-", " "));
  const more = components.length - names.length;
  return `Changes: ${names.join(", ")}${more > 0 ? ` and ${more} more` : ""}.`;
};

/** `themes` has our style themes by name. `edited` is called after each change. */
export const makeStyleForm = (themes, { edited }) => {
  let opened;
  let base;
  let values = {};
  let shadow = 100;
  /** The values of the theme that it builds on. */
  let original = {};

  const valueOf = (name) => values[name] ?? original[name];
  const numberOf = (name) => Number.parseFloat(valueOf(name));
  /** Only what is different is kept, so that the rest follows our theme when that changes. */
  const set = (name, value) => {
    const { [name]: _, ...others } = values;
    values = value === original[name] ? others : { ...others, [name]: value };
  };

  const slider = (properties, changed) => {
    const element = make("cuttle-slider", { size: "small", showValue: true, ...properties });
    element.addEventListener("input", () => {
      changed(element.value);
      edited();
    });
    return element;
  };
  const sliders = new Map(
    [...SLIDERS, "font-weight-strong"].map((name) => {
      const { label, unit, min, max, step } = CONTROLS[name];
      return [
        name,
        slider({ label, unit, min, max, step }, (value) => set(name, `${value}${unit}`)),
      ];
    }),
  );
  /** One slider for several sizes, which keep their proportions. */
  const scaler = (label, names) =>
    slider({ label, unit: "%", min: 75, max: 150, step: 5 }, (percent) => {
      for (const name of names) {
        const { min, max, unit } = CONTROLS[name];
        const scaled = (Number.parseFloat(original[name]) * percent) / 100;
        set(name, `${Number(Math.min(max, Math.max(min, scaled)).toFixed(4))}${unit}`);
      }
    });
  const scalers = [
    { names: SIZES, middle: "font-size-md", element: scaler("Text size", SIZES) },
    { names: SPACES, middle: "space-4", element: scaler("Spacing", SPACES) },
  ];
  const shadows = slider(
    { label: "Shadows", unit: "%", min: 0, max: MOST_SHADOW, step: 25 },
    (percent) => (shadow = percent),
  );
  const font = make("cuttle-select", { label: "Font", size: "small" });
  font.addEventListener("change", () => {
    set("font-family", font.value === "theme" ? original["font-family"] : font.value);
    edited();
  });

  const exact = new Map(
    EXACT.map((name) => {
      const { label, unit, min, max } = CONTROLS[name];
      const field = make("cuttle-text-field", {
        size: "small",
        label: unit ? `${label}, exactly (${unit})` : `${label}, exactly`,
      });
      field.addEventListener("change", () => {
        const text = field.value.trim();
        const value = unit ? `${Number(text)}${unit}` : text;
        const right = text !== "" && isRight(name, value);
        const wanted = unit ? `From ${min} to ${max}` : "Names of fonts, with commas";
        field.error = right ? "" : wanted;
        if (!right) return;
        set(name, value);
        edited();
      });
      return [name, field];
    }),
  );
  const more = make(
    "cuttle-accordion",
    {},
    make(
      "cuttle-accordion-item",
      {},
      make("span", { slot: "title" }, "Exact values"),
      ...exact.values(),
    ),
  );
  const theme = () => ({ base, values, shadow });

  return {
    elements: [font, ...scalers.map(({ element }) => element), ...sliders.values(), shadows, more],
    theme,
    open(next) {
      opened = JSON.stringify(next);
      ({ base, values, shadow } = next);
      const library = themes.get(base);
      original = readStyle(library);
      const place = (element, names) => {
        const components = [...new Set(names.flatMap((name) => usedBy(library, name)))];
        element.hidden = components.length === 0;
        element.help = element.hidden ? "" : describe(components);
      };
      for (const [name, element] of sliders) place(element, [name]);
      for (const [name, element] of exact) {
        place(element, [name]);
        element.error = "";
      }
      for (const { element, names } of scalers) place(element, names);
      place(shadows, ["shadow"]);
      place(font, ["font-family"]);
    },
    isChanged: () => JSON.stringify(theme()) !== opened,
    show() {
      for (const [name, element] of sliders) element.value = numberOf(name);
      for (const { element, middle } of scalers)
        element.value = Math.round((numberOf(middle) / Number.parseFloat(original[middle])) * 100);
      shadows.value = shadow;
      for (const [name, field] of exact)
        if (!field.error)
          field.value = CONTROLS[name].unit ? String(numberOf(name)) : valueOf(name);
      const family = values["font-family"];
      const known = FONTS.some(([, value]) => value === family);
      const entries = [["As in the theme", "theme"], ...FONTS];
      if (family && !known) entries.push(["Your own", family]);
      const all = entries.flat().join();
      if (font.dataset.all !== all)
        font.replaceChildren(
          ...entries.map(([label, value]) => make("cuttle-option", { value }, label)),
        );
      font.dataset.all = all;
      font.value = family ?? "theme";
    },
  };
};
