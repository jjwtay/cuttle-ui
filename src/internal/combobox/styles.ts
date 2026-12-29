/** The styles of the combobox that are the same in every theme. */
import { fieldBase, fieldForcedColors } from "../form/styles.js";
import { popupBase, popupForcedColors } from "../popup/styles.js";

/** Before the theme. */
export const base = `
  ${fieldBase}
  ${popupBase}
  [part="chips"] {
    display: flex;
    flex: 1 1 auto;
    flex-wrap: wrap;
    align-items: center;
    min-width: 0;
  }
  [part="chips"][data-filled] [part~="input"] { min-width: 2em; }
  [part="chip"] { max-width: 100%; }
  [part~="input"] { text-overflow: ellipsis; }
  [part="arrow"] { cursor: pointer; }
  [part="base"][data-disabled] [part="arrow"] { cursor: default; }
  [part="clear"] {
    all: unset;
    box-sizing: border-box;
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    min-width: 24px;
    min-height: 24px;
    cursor: pointer;
  }
  [part="clear"]:focus-visible {
    outline: var(--cuttle-focus-width) solid var(--cuttle-focus);
    outline-offset: var(--cuttle-focus-offset);
  }
  /* Only for screen readers. */
  .status {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
`;
/** Windows high contrast mode, after the theme. */
export const forcedColors: string = fieldForcedColors + popupForcedColors;
