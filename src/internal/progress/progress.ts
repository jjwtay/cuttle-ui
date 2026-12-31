/** The progress of something that takes time: a bar or a circle. */
import { CuttleElement } from "../element.js";
import type { ControlSize } from "../form/field.js";
import { intentStylesFor } from "../intents.js";
import { html } from "../lit.js";
import type { PropertyOptions } from "../lit.js";
import type { Intent } from "../variables.js";

const base = `
  ${intentStylesFor("primary")}
  :host { display: block; }
  :host([shape="circle"]) { display: inline-block; vertical-align: middle; }
  [part="base"] { box-sizing: border-box; position: relative; overflow: hidden; }
  [data-shape="bar"] { height: 4px; }
  [data-shape="bar"] [part="indicator"] {
    height: 100%;
    background: var(--cuttle-intent-text);
    transition: width 300ms linear;
  }
  [data-shape="bar"][data-endless] [part="indicator"] {
    position: absolute;
    width: 40%;
    animation: slide 1.5s ease-in-out infinite;
  }
  svg { display: block; width: 40px; height: 40px; }
  circle { fill: none; stroke-width: 4; }
  svg [part="track"] { stroke: transparent; }
  svg [part="indicator"] {
    stroke: var(--cuttle-intent-text);
    transform: rotate(-90deg);
    transform-origin: center;
    transition: stroke-dashoffset 300ms linear;
  }
  [data-endless] svg { animation: turn 1.4s linear infinite; }
  @keyframes slide { from { inset-inline-start: -40%; } to { inset-inline-start: 100%; } }
  @keyframes turn { to { transform: rotate(360deg); } }
  @keyframes pulse { 50% { opacity: 0.4; } }
  @media (prefers-reduced-motion: reduce) {
    [data-shape="bar"][data-endless] [part="indicator"] {
      inset-inline-start: 0 !important;
      width: 100% !important;
      animation: pulse 2s ease infinite !important;
    }
    [data-endless] svg { animation: pulse 2s ease infinite !important; }
  }
`;
const forcedColors = `
  [data-shape="bar"] { box-sizing: content-box; min-height: 4px; border: 1px solid CanvasText; }
  [data-shape="bar"] [part="indicator"] { forced-color-adjust: none; background: Highlight; }
  /* In the color of the text around it, because it can be in a button or a chosen row. */
  :host([shape="circle"]) { forced-color-adjust: inherit; }
  svg [part="indicator"] { stroke: currentColor; }
  svg [part="track"] { stroke: none; }
`;

/** A bar, or a circle, which is also what others call a spinner. */
export type ProgressShape = "bar" | "circle";

/**
 * Progress. Without a `value` it only shows that something is going on.
 *
 * Give it a `label`, or an `aria-label`. Parts: `base`, `track` and `indicator`.
 */
export class CuttleProgress extends CuttleElement {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    shape: { reflect: true, useDefault: true },
    value: { type: Number },
    max: { type: Number },
    label: {},
    intent: { reflect: true, useDefault: true },
    size: { reflect: true, useDefault: true },
  };

  /** Default: `bar`. */
  declare shape: ProgressShape;
  /** How far it is, or `undefined` or `null` when that is not known. */
  declare value: number | null | undefined;
  /** The value when it is done. Default: 100. */
  declare max: number;
  /** The accessible name. */
  declare label: string;
  /** Default: `primary`. */
  declare intent: Intent;
  /** Default: `medium`. */
  declare size: ControlSize;

  protected override readonly component = "progress";
  protected override readonly componentStyles = { base, forcedColors };

  constructor() {
    super();
    this.shape = "bar";
    this.max = 100;
    this.label = "";
    this.intent = "primary";
    this.size = "medium";
    this.internals.role = "progressbar";
  }

  protected override render(): unknown {
    const { value } = this;
    const known = typeof value === "number" && Number.isFinite(value);
    const part = known ? Math.min(1, Math.max(0, value / this.max)) : 0.25;
    const internals = this.internals;
    internals.ariaLabel = this.label || null;
    internals.ariaValueMin = "0";
    internals.ariaValueMax = "100";
    internals.ariaValueNow = known ? String(Math.round(part * 100)) : null;
    const inside =
      this.shape === "circle"
        ? html`<svg viewBox="0 0 44 44" aria-hidden="true">
            <circle part="track" cx="22" cy="22" r="20" />
            <circle
              part="indicator"
              cx="22"
              cy="22"
              r="20"
              pathLength="100"
              stroke-dasharray="100"
              stroke-dashoffset=${100 - part * 100}
            />
          </svg>`
        : html`<div part="indicator" style=${known ? `width: ${part * 100}%` : ""}></div>`;
    return html`<div
      part="base"
      data-shape=${this.shape}
      data-size=${this.size}
      ?data-endless=${!known}
    >
      ${inside}
    </div>`;
  }
}
