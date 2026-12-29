/** The styles that the checkbox, the radio button and the switch share. */

/** Before the theme. */
export const toggleBase = `
  /* A quiet gray would not show enough whether it is on. */
  :host([intent="neutral"]) {
    --cuttle-intent: var(--cuttle-intent-text);
    --cuttle-on-intent: var(--cuttle-color-surface);
  }
  :host { display: inline-flex; flex-direction: column; vertical-align: middle; }
  [part="base"] {
    box-sizing: border-box;
    position: relative;
    display: inline-flex;
    align-items: center;
    color: var(--cuttle-color-on-surface);
    font-family: var(--cuttle-font-family);
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }
  [part="base"][data-disabled] { cursor: default; }
  [part="control"] {
    box-sizing: border-box;
    position: relative;
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
  }
  input {
    position: absolute;
    inset: 0;
    z-index: 1;
    width: 100%;
    height: 100%;
    margin: 0;
    opacity: 0;
    cursor: inherit;
  }
  [part="effects"] {
    position: absolute;
    inset: 0;
    overflow: hidden;
    border-radius: 50%;
    pointer-events: none;
  }
  [part="help"][hidden] { display: none; }
`;

/** Windows high contrast mode, after the theme. */
export const toggleForcedColors = `
  [part="box"], [part="track"] {
    forced-color-adjust: none;
    border: 1px solid ButtonText;
    background: ButtonFace;
    color: ButtonText;
    opacity: 1;
  }
  [part="thumb"] { background: ButtonText; }
  [data-checked] :is([part="box"], [part="track"]), [data-indeterminate] [part="box"] {
    border-color: Highlight;
    background: Highlight;
    color: HighlightText;
  }
  [data-checked] [part="thumb"] { background: HighlightText; }
  [data-disabled] { color: GrayText; opacity: 1; }
  [data-disabled] :is([part="box"], [part="track"]) { border-color: GrayText; }
  [part="effects"] { display: none; }
`;
