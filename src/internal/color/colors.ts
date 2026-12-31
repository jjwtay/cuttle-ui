/** Calculates with colors. Has no DOM, so that it can be tested by itself. */

/** A hue up to 360, and a saturation, a brightness and an opacity up to 1. */
export interface Color {
  readonly h: number;
  readonly s: number;
  readonly v: number;
  readonly a: number;
}
/** Red, green and blue, up to 255. */
export type Rgb = readonly [number, number, number];

/** The red, green and blue of a color. */
export const rgbOf = ({ h, s, v }: Color): Rgb => {
  const part = (from: number): number => {
    const turn = (from + h / 60) % 6;
    return Math.round(255 * (v - v * s * Math.max(0, Math.min(turn, 4 - turn, 1))));
  };
  return [part(5), part(3), part(1)];
};
/** A gray has no hue, and black no saturation either. Then those of the last color stay. */
export const fromRgb = (
  [red, green, blue]: Rgb,
  a = 1,
  last: Pick<Color, "h" | "s"> = { h: 0, s: 0 },
): Color => {
  const [r, g, b] = [red / 255, green / 255, blue / 255];
  const v = Math.max(r, g, b);
  const range = v - Math.min(r, g, b);
  if (range === 0) return { h: last.h, s: v === 0 ? last.s : 0, v, a };
  const sixth =
    v === r ? ((g - b) / range + 6) % 6 : v === g ? (b - r) / range + 2 : (r - g) / range + 4;
  return { h: sixth * 60, s: range / v, v, a };
};

const two = (number: number): string => Math.round(number).toString(16).padStart(2, "0");
/** Such as `#2885fd`, or `#2885fd80` when it lets something through. */
export const hexOf = (color: Color): string =>
  `#${rgbOf(color).map(two).join("")}${color.a < 1 ? two(color.a * 255) : ""}`;
/** Reads such a code, also a short one or one without `#`. `undefined` when it is something else. */
export const readHex = (text: string, last?: Color): Color | undefined => {
  const typed = text.trim().replace(/^#/, "");
  const long = /^[\da-f]{3,4}$/i.test(typed) ? typed.replaceAll(/./g, "$&$&") : typed;
  if (!/^(?:[\da-f]{6}|[\da-f]{8})$/i.test(long)) return undefined;
  const [red = 0, green = 0, blue = 0, opacity = 255] = (long.match(/../g) ?? []).map((part) =>
    Number.parseInt(part, 16),
  );
  return fromRgb([red, green, blue], opacity / 255, last);
};

/** How bright a color is for the eye, from 0 to 1, as WCAG says. */
const luminanceOf = (color: Color): number => {
  const [red = 0, green = 0, blue = 0] = rgbOf(color)
    .map((part) => part / 255)
    .map((part) => (part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4));
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
};
/** How well two colors can be told apart, from 1 to 21. */
export const contrastOf = (first: Color, second: Color): number => {
  const [one, other] = [luminanceOf(first), luminanceOf(second)];
  return (Math.max(one, other) + 0.05) / (Math.min(one, other) + 0.05);
};
/** Whether it can be hard to see on a page, which is mostly white or mostly black. */
export const isFaint = (color: Color): boolean => {
  const light = luminanceOf(color);
  return light > 0.6 || light < 0.03;
};

const WHITE: Color = { h: 0, s: 0, v: 1, a: 1 };
/** What can be read on a color: white when it has at least this contrast, or else black. */
export const inkOn = (color: Color, least: number): "#000000" | "#ffffff" =>
  contrastOf(color, WHITE) >= least ? "#ffffff" : "#000000";
