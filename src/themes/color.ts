/** The look of what a color is chosen from. The themes only differ in its corners. */
import { ink, mix, space } from "../internal/css.js";

/** The corners of each kind of thing. */
export interface ColorCorners {
  /** A ready color. Round in most themes. */
  readonly swatch: string;
  /** A shade with its number. */
  readonly shade: string;
  /** The chosen color beside its code. */
  readonly sample: string;
}

const LINE = mix("gray", "35%");
const CORNER = "min(8px, var(--cuttle-radius-container))";

/** For the color panel. */
export const colorPanelCss = ({ swatch, shade, sample }: ColorCorners): string => `
  [part="sample"] { border-radius: ${sample}; box-shadow: inset 0 0 0 1px ${LINE}; }
  [part~="rail"] { box-shadow: inset 0 0 0 1px ${LINE}; }
  [part="area"] { border-radius: ${CORNER}; }
  :is([part~="rail"], [part="area"], [part="wheel"]):active [part="knob"] { scale: 1.2; }
  [part~="swatch"] { border-radius: ${swatch}; box-shadow: inset 0 0 0 1px ${LINE}; }
  /* What is almost as white or as black as the page. */
  [part~="swatch"][data-faint] { box-shadow: inset 0 0 0 1px ${ink("45%")}; }
  [part~="shade"] { border-radius: ${shade}; font-weight: 500; }
  [part="grid"] { border-radius: ${CORNER}; box-shadow: 0 0 0 1px ${ink("45%")}; }
  [part~="cell"][part] { border-radius: 0; box-shadow: none; }
  [part~="cell"]:first-child { border-start-start-radius: ${CORNER}; }
  [part~="cell"]:nth-child(12) { border-start-end-radius: ${CORNER}; }
  [part~="cell"]:nth-last-child(12) { border-end-start-radius: ${CORNER}; }
  [part~="cell"]:last-child { border-end-end-radius: ${CORNER}; }
  @media (hover: hover) { [part~="swatch"]:hover { z-index: 1; scale: 1.08; } }
  [part~="swatch"]:active { scale: 0.94; }
  [part~="cell"][part~="swatch-selected"] {
    z-index: 1;
    border-radius: 3px;
    box-shadow: var(--_ring);
  }
`;

/** For the field, after the field and the popup of a theme. */
export const colorPickerCss = `
  [part="sample"] { box-shadow: inset 0 0 0 1px ${ink("45%")}; }
  [part="popup"] { padding: ${space(12)}; }
`;
