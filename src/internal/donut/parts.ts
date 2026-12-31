/** What a donut shows: the parts of a whole, with small ones together. Has no DOM. */
import type { ChartSegment } from "../chart/segments.js";

/** One part, or several small ones together. */
export interface DonutPart {
  readonly label: string;
  /** The names of those that are together, and else nothing. */
  readonly names: string;
  readonly value: number;
  /** How much of the whole it is, in percent. */
  readonly share: string;
  /** Which color and pattern it has. A part keeps them when others go together. */
  readonly at: number;
  readonly color?: string;
  /** Those of the app that are in it. */
  readonly segments: readonly ChartSegment[];
}

/** Together they are no series, so they have no color of one. */
const TOGETHER = "var(--cuttle-color-on-surface-muted)";

/** Nothing can be less than nothing in a circle. */
const sizeOf = ({ value }: ChartSegment): number => (value > 0 ? value : 0);

/** The parts in the order of the app, and all of them together. */
export const partsOf = (
  segments: readonly ChartSegment[],
  {
    otherBelow,
    other,
    language,
  }: {
    /** Parts smaller than this many percent go together, when there are at least two. */
    readonly otherBelow: number;
    /** What they are called then. */
    readonly other: string;
    readonly language: string;
  },
): { readonly parts: readonly DonutPart[]; readonly total: number } => {
  const total = segments.reduce((sum, segment) => sum + sizeOf(segment), 0);
  const shareOf = (value: number): string => {
    const share = total > 0 ? value / total : 0;
    // Something very small is not nothing.
    const maximumFractionDigits = share > 0 && share < 0.01 ? 1 : 0;
    return share.toLocaleString(language, { style: "percent", maximumFractionDigits });
  };
  const all = segments.map((segment, at): DonutPart => {
    const value = sizeOf(segment);
    const { label, color } = segment;
    return {
      label,
      names: "",
      value,
      share: shareOf(value),
      at,
      ...(color !== undefined && { color }),
      segments: [segment],
    };
  });
  const isSmall = ({ value }: DonutPart): boolean => (100 * value) / total < otherBelow;
  const small = all.filter(isSmall);
  const [first, second] = small;
  if (!first || !second) return { parts: all, total };
  const value = small.reduce((sum, part) => sum + part.value, 0);
  const together: DonutPart = {
    label: other,
    names: small.map(({ label }) => label).join(", "),
    value,
    share: shareOf(value),
    // Its pattern is that of the first one in it, so no other part has it.
    at: first.at,
    color: TOGETHER,
    segments: small.flatMap((part) => part.segments),
  };
  return { parts: [...all.filter((part) => !isSmall(part)), together], total };
};
