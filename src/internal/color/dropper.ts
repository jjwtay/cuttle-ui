/** Takes a color from anywhere on the screen. Only Chrome and Edge can do that. */

interface Dropper {
  readonly open: () => Promise<{ readonly sRGBHex: string }>;
}
const isDropper = (found: unknown): found is new () => Dropper => typeof found === "function";
const dropperOf = (): unknown => Reflect.get(globalThis, "EyeDropper");

/** Whether this browser can. */
export const canTakeColor = (): boolean => isDropper(dropperOf());
/** The code of the color that the reader takes, or `undefined` when they stop. */
export const takeColor = async (): Promise<string | undefined> => {
  const found = dropperOf();
  if (!isDropper(found)) return undefined;
  try {
    return (await new found().open()).sRGBHex;
  } catch {
    return undefined;
  }
};
