/** Reads colors, and the color themes that exist, with the help of the browser. */

const canvas = document.createElement("canvas").getContext("2d", { willReadFrequently: true });

/** Any CSS color as `#rrggbb`, or `undefined`. What can be seen through is drawn on `under`. */
export const toHex = (color, under = "#ffffff") => {
  if (!CSS.supports("color", color)) return undefined;
  for (const layer of [under, color]) {
    canvas.fillStyle = layer;
    canvas.fillRect(0, 0, 1, 1);
  }
  const [...data] = canvas.getImageData(0, 0, 1, 1).data;
  return `#${data
    .slice(0, 3)
    .map((value) => value.toString(16).padStart(2, "0"))
    .join("")}`;
};

/** These are not a single opaque color, so they stay as they are. */
const AS_IT_IS = /-shift$|^(?:tint-scale|hover-toward|scrim|field-fill)$/;

/** The colors in the declarations of a color theme. */
export const readTheme = (css) => {
  const raw = Object.fromEntries(
    [...css.matchAll(/--cuttle-color-([\w-]+):\s*([^;]+);/g)].map(([, name, value]) => [
      name,
      value,
    ]),
  );
  const surface = toHex(raw.surface);
  const values = Object.entries(raw).map(([name, value]) => [
    name,
    AS_IT_IS.test(name) ? value : toHex(value, surface),
  ]);
  return {
    scheme: /color-scheme:\s*dark/.test(css) ? "dark" : "light",
    values: Object.fromEntries(values),
  };
};
