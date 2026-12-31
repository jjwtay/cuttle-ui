/** The picture of a chart, from its drawing. */
import { dotPath } from "../d3-shape.js";
import { guard, nothing, svg } from "../lit.js";
import type { ChartDrawing, ChartMark } from "./drawing.js";
import { keyOf } from "./key.js";
import type { Place } from "./places.js";
import { lookOf, patternOf } from "./series-look.js";

/** How large the dots are that show what the reader looks at. */
const POINT = 60;
const CHOSEN_DOT = 130;

/** The lines behind everything, and the texts at both sides. */
const axes = ({ plot, isHorizontal, values, groups, side, zero }: ChartDrawing): unknown => {
  const { width, height } = plot;
  const across = (at: number): string =>
    isHorizontal ? `M${at} 0V${height}` : `M0 ${at}H${width}`;
  const below = (at: number, text: string): unknown =>
    svg`<text part="axis-label" x=${at} y=${height + 20} text-anchor="middle">${text}</text>`;
  const beside = (at: number, text: string): unknown =>
    svg`<text part="axis-label" x=${side.at} y=${at} dy="0.35em" text-anchor=${side.anchor}>${text}</text>`;
  return svg`${values.map(({ at }) => svg`<path part="grid-line" d=${across(at)} />`)}
    <path part="axis-line" d=${across(zero)} />
    ${values.map(({ at, textAt, text }) => (isHorizontal ? below(textAt, text) : beside(at, text)))}
    ${groups.map(({ at, text }) => (isHorizontal ? beside(at, text) : below(at, text)))}`;
};

const markOf = (mark: ChartMark): unknown => {
  const { kind, at, path, transform = nothing } = mark;
  if (kind === "edge") return svg`<path class="edge" d=${path} />`;
  const hasPattern = kind === "bar" || kind === "area";
  return svg`<path part=${kind} style=${lookOf(mark)} d=${path} transform=${transform} />
    ${hasPattern ? svg`<path class="over" d=${path} fill=${patternOf(at)} />` : nothing}`;
};

const targetsOf = ({ plot, isHorizontal, isRtl, targets }: ChartDrawing): unknown =>
  targets.map(({ at, text }) => {
    const line = isHorizontal ? `M${at} 0V${plot.height}` : `M0 ${at}H${plot.width}`;
    // Above the line, unless there is no room.
    const y = isHorizontal ? 12 : at < 18 ? at + 16 : at - 6;
    const isAtEnd = isHorizontal ? at > plot.width / 2 : isRtl;
    const x = isHorizontal ? at + (isAtEnd ? -6 : 6) : isAtEnd ? plot.width - 4 : 4;
    return svg`<path part="target" d=${line} />
      <text part="target-label" x=${x} y=${y} text-anchor=${isAtEnd ? "end" : "start"}>${text}</text>`;
  });

const namesOf = ({ names, isRtl }: ChartDrawing): unknown =>
  names.map(
    (name) => svg`<g transform="translate(${name.x} ${name.y})">
      <g transform="translate(${isRtl ? -18 : 0} -6)">${keyOf(name)}</g>
      <text part="line-name" x=${isRtl ? -22 : 22} dy="0.35em" text-anchor=${isRtl ? "end" : "start"}>${name.label}</text>
    </g>`,
  );

/** Where the reader looks: a line or a band over the row, and a point on each series. */
const activeOf = (drawing: ChartDrawing, active: Place | undefined): unknown => {
  if (!active) return nothing;
  const { plot, isHorizontal, series, places, step, heightOf } = drawing;
  const { width, height } = plot;
  const at = places[active.row] ?? 0;
  const from = at - step / 2;
  const isDot = active.series !== undefined;
  const line = isDot
    ? nothing
    : series.some(({ shape }) => shape === "bars")
      ? svg`<rect part="band" x=${isHorizontal ? 0 : from} y=${isHorizontal ? from : 0}
          width=${isHorizontal ? width : step} height=${isHorizontal ? step : height} />`
      : svg`<path part="cross" d="M${at} 0V${height}" />`;
  const points = series.map((one, number) => {
    const y = heightOf(number, active.row);
    if (one.shape === "bars" || Number.isNaN(y) || (isDot && number !== active.series))
      return nothing;
    const path = isDot ? dotPath(one.at, CHOSEN_DOT) : dotPath(0, POINT);
    return svg`<path part="point" style=${lookOf(one)} d=${path} transform="translate(${at} ${y})" />`;
  });
  return svg`${line}${points}`;
};

/** The part of the time that shows clearly. */
export interface Follow {
  readonly from: number | undefined;
  readonly time: number;
}

/** What is until now, over the same drawing faintly. */
const following = (
  drawing: ChartDrawing,
  { from, time }: Follow,
  marks: () => unknown,
): unknown => {
  const { plot, isHorizontal, placeOf } = drawing;
  const length = isHorizontal ? plot.height : plot.width;
  const inside = (place: number): number => Math.min(length, Math.max(0, place));
  const now = inside(placeOf(time));
  const start = inside(placeOf(from ?? Number.NEGATIVE_INFINITY));
  const [at, size] = [Math.min(start, now), Math.abs(now - start)];
  // A line at an edge is not cut off there.
  const clip = isHorizontal
    ? svg`<rect x="-10" y=${at} width=${plot.width + 20} height=${size} />`
    : svg`<rect x=${at} y="-10" width=${size} height=${plot.height + 20} />`;
  const line = isHorizontal ? `M0 0H${plot.width}` : `M0 0V${plot.height}`;
  const move = isHorizontal ? `translate(0 ${now})` : `translate(${now} 0)`;
  return svg`<clipPath id="past">${clip}</clipPath>
    <g part="later">${marks()}</g>
    <g clip-path="url(#past)">${marks()}</g>
    <path part="now" d=${line} transform=${move} />`;
};

/** The whole picture. What does not change is not drawn again. */
export const plotOf = (
  drawing: ChartDrawing,
  { active, follow }: { readonly active: Place | undefined; readonly follow: Follow | undefined },
): unknown => {
  const { left, top } = drawing.plot;
  const marks = (): unknown => guard([drawing], () => svg`${drawing.marks.map(markOf)}`);
  return svg`<svg class="picture" aria-hidden="true">
    <g transform="translate(${left} ${top})">
      ${guard([drawing], () => axes(drawing))}
      ${follow ? following(drawing, follow, marks) : marks()}
      ${guard([drawing], () => svg`${targetsOf(drawing)}${namesOf(drawing)}`)}
      ${activeOf(drawing, active)}
    </g>
  </svg>`;
};
