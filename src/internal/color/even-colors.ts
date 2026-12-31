/** Makes colors that look equally light in every hue, which red, green and blue do not. */
import { fromRgb, hexOf } from "./colors.js";

const encode = (part: number): number =>
  part <= 0.0031308 ? 12.92 * part : 1.055 * part ** (1 / 2.4) - 0.055;

/** The code of a color in OKLCH: how light, how strong, and its hue in degrees. */
export const evenColor = (lightness: number, strength: number, hue: number): string => {
  const angle = (hue * Math.PI) / 180;
  for (let chroma = strength; ; chroma -= 0.004) {
    const [a, b] = [chroma * Math.cos(angle), chroma * Math.sin(angle)];
    const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
    const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
    const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
    const parts = [
      encode(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
      encode(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
      encode(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
    ];
    // A screen cannot show every strength.
    if (chroma > 0 && parts.some((part) => part < -0.001 || part > 1.001)) continue;
    const [red = 0, green = 0, blue = 0] = parts.map((part) =>
      Math.round(255 * Math.min(1, Math.max(0, part))),
    );
    return hexOf(fromRgb([red, green, blue]));
  }
};
