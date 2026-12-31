/** Reads every color that CSS can write, such as `rebeccapurple` or `hsl(120 100% 50%)`. */
import { fromRgb, readHex } from "./colors.js";
import type { Color } from "./colors.js";

let canvas: CanvasRenderingContext2D | null | undefined;

/** The browser knows how. It keeps the color that it had when a text is not one. */
const readCss = (text: string, last?: Color): Color | undefined => {
  canvas ??= Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext(
    "2d",
    { willReadFrequently: true },
  );
  if (!canvas) return undefined;
  const context = canvas;
  const written = (before: string): string => {
    context.fillStyle = before;
    context.fillStyle = text;
    return String(context.fillStyle);
  };
  const found = written("#000000");
  // `currentcolor` is the color of something, and not one by itself.
  if (found !== written("#ffffff") || /currentcolor/i.test(text)) return undefined;
  const code = readHex(found, last);
  if (code) return code;
  const [red, green, blue, opacity] = (/^rgba\(([\d., ]+)\)$/.exec(found)?.[1] ?? "")
    .split(",")
    .map(Number);
  if (red !== undefined && green !== undefined && blue !== undefined && opacity !== undefined)
    return fromRgb([red, green, blue], opacity, last);
  // Others, such as `oklch()`, become red, green and blue when they are drawn.
  context.clearRect(0, 0, 1, 1);
  context.fillRect(0, 0, 1, 1);
  const [r = 0, g = 0, b = 0, a = 0] = context.getImageData(0, 0, 1, 1).data;
  return fromRgb([r, g, b], Math.round((a / 255) * 100) / 100, last);
};

/**
 * `undefined` when it is not a color. A gray gets the hue of the last one. Some frameworks say with
 * `null` that there is none.
 */
export const readColor = (text: string | null | undefined, last?: Color): Color | undefined => {
  const written = text?.trim();
  return written ? (readHex(written, last) ?? readCss(written, last)) : undefined;
};
