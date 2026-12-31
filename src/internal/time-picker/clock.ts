/** A round clock: first the hour, then the minute. */
import { html, nothing } from "../lit.js";
import { cellsOf } from "./cells.js";
import type { CellEvents } from "./cells.js";
import { clockMarks, FACE, markAt } from "./clock-face.js";
import { halvesOfDay } from "./halves.js";
import type { TimeColumn } from "./time-columns.js";
import type { NumberUnit } from "./next-time.js";
import { numbersOf } from "./times.js";

const two = (number: number): string => String(number).padStart(2, "0");

/** The numbers of a time as they are written, such as 02 and 30. They are empty without a time. */
export const digitsOf = (columns: readonly TimeColumn[], time: string): readonly string[] => {
  const isHalved = columns.some(({ unit }) => unit === "half");
  return numbersOf(time).map((number, index) =>
    time === "" ? "" : two(index === 0 && isHalved ? number % 12 || 12 : number),
  );
};

/** What the clock shows. */
export interface ClockOptions {
  readonly columns: readonly TimeColumn[];
  /** The chosen time, or an empty text. */
  readonly value: string;
  /** What the dial is for now. */
  readonly unit: NumberUnit;
  readonly events: CellEvents;
  readonly turnTo: (unit: NumberUnit) => void;
  readonly choose: (time: string) => void;
  /** The reader presses the dial, drags the hand or lets it go. */
  readonly pointed: (event: PointerEvent) => void;
}

/** The hand, when there is a time. It can be between two numbers. */
const handOf = (
  { cells }: TimeColumn,
  marks: ReturnType<typeof clockMarks>,
  now: number,
): unknown => {
  const index = cells.findIndex(({ value }) => value === now);
  const { turn, inner } = marks[index] ?? { turn: now / 60, inner: false };
  return html`<span
    part="hand"
    aria-hidden="true"
    ?data-inner=${inner}
    ?data-between=${index < 0}
    style="--_turn: ${turn}"
  ></span>`;
};

/** The clock. */
export const clockOf = ({
  columns,
  value,
  unit,
  events,
  turnTo,
  choose,
  pointed,
}: ClockOptions): unknown => {
  const units = columns.filter((column) => column.unit !== "half");
  const digits = digitsOf(columns, value);
  const shown = units.findIndex((column) => column.unit === unit);
  const column = units[shown];
  if (!column) return nothing;
  const marks = clockMarks(column);
  // In two rings, those of the first half of the day are written as on a clock.
  const face = marks.some(({ inner }) => inner)
    ? {
        ...column,
        cells: column.cells.map((cell, index) =>
          marks[index]?.inner ? cell : { ...cell, label: String(cell.value) },
        ),
      }
    : column;
  return html`<div class="row" ?data-many=${units.length > 2}>
      <div class="digits">
        ${units.map(
          ({ unit: one, name }, index) =>
            html`${index > 0 ? html`<span aria-hidden="true">:</span>` : nothing}<button
                part="number${index === shown ? " number-current" : ""}"
                type="button"
                aria-label=${`${name} ${digits[index]}`.trim()}
                aria-pressed=${String(index === shown)}
                @click=${() => turnTo(one as NumberUnit)}
              >
                ${digits[index] || "--"}
              </button>`,
        )}
      </div>
      ${halvesOfDay(columns, choose)}
    </div>
    <div
      part="dial"
      role="listbox"
      tabindex="-1"
      aria-label=${column.name}
      @keydown=${events.keyPressed}
      @pointerdown=${pointed}
      @pointermove=${pointed}
      @pointerup=${pointed}
      @pointercancel=${pointed}
    >
      ${value === "" ? nothing : handOf(column, marks, numbersOf(value)[shown] ?? 0)}
      ${cellsOf(face, events, marks)}
    </div>`;
};

/** The number at the place of the pointer. */
export const pointedAt = (dial: HTMLElement, column: TimeColumn, event: PointerEvent): number => {
  const { x, y, width, height } = dial.getBoundingClientRect();
  // It can still grow while its popup opens.
  const scale = FACE.size / width;
  return markAt(
    clockMarks(column),
    (event.clientX - x - width / 2) * scale,
    (event.clientY - y - height / 2) * scale,
  );
};
