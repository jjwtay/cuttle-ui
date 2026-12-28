/** The numbers of a slider. Has no DOM, so that it can be tested by itself. */

/** What a slider can be set to. */
export interface Scale {
  readonly min: number;
  readonly max: number;
  readonly step: number;
}

const decimals = (value: number): number => String(value).split(".")[1]?.length ?? 0;

/** The nearest value that the slider can have. */
export const snap = (value: number, { min, max, step }: Scale): number => {
  if (!(max > min)) return min;
  const inside = Math.min(max, Math.max(min, value));
  if (!(step > 0)) return inside;
  const steps = Math.round((inside - min) / step);
  // The last step can lie past the end.
  const last = Math.floor((max - min) / step + 1e-9);
  const digits = Math.max(decimals(step), decimals(min));
  return Number((min + Math.min(steps, last) * step).toFixed(digits));
};

/** How far a value is from the start, from 0 to 100. */
export const percentOf = (value: number, { min, max }: Scale): number =>
  max > min ? ((value - min) / (max - min)) * 100 : 0;
