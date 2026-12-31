/** The popups of Bootstrap: `dropdown-menu`, `tooltip` and `modal`. */
import { ink, mix, space, strong } from "../../internal/css.js";
import { comboboxCss } from "../combobox.js";
import { menuFromBottom } from "../touch.js";
import { field } from "./forms.js";

const LINE = "var(--cuttle-border-width) solid var(--cuttle-color-border)";
const HOVER = ink("4%");
/** The box of every popup. */
export const surface = `
  [part="popup"] {
    --_gap: 2px;
    min-width: 160px;
    padding: ${space(8)} 0;
    border: ${LINE};
    border-radius: var(--cuttle-radius-container);
  }
`;
const itemText = `
    min-height: var(--_least, 0px);
    gap: ${space(8)};
    padding: ${space(4)} ${space(16)};
    font-size: var(--cuttle-font-size-md);
    line-height: 1.5;`;
const item = `
  [part="base"] { ${itemText} }
  @media (hover: hover) { [part="base"]:not([data-disabled]):hover { background-color: ${HOVER}; } }
  :host(:focus) [part="base"] { background-color: ${HOVER}; }
  :host(:focus-visible) [part="base"] { outline-width: 2px; outline-offset: -2px; }
  :host(:active) [part="base"]:not([data-disabled]) {
    background-color: var(--cuttle-color-primary);
    color: var(--cuttle-color-on-primary);
  }
  ::slotted([slot="end"]) { color: var(--cuttle-color-on-surface-muted); font-size: 0.875em; }
  ::slotted(svg) { width: 1em; height: 1em; }
  [part="mark"], [part="arrow"] { width: 1em; height: 1em; }
  [data-disabled] { opacity: 0.5; }
`;

/** For the select. Bootstrap uses the list of the browser, so ours looks like its dropdown. */
export const select = `
  ${field}
  ${surface}
  [part="arrow"] { width: 1em; height: 1em; }
`;
/** For the combobox. */
export const combobox = comboboxCss({
  // Its neutral color is almost that of the field.
  select: `${select} [part="chip"]::part(base) { background-color: ${ink("10%")}; color: inherit; }`,
  around: { small: "1.5px", medium: "5px", large: "7px" },
  radius: "4px",
  text: `${space(4)} ${space(16)}`,
});
/** For a choice in the select. */
export const option = `
  ${item}
  [part="base"][data-current] { background-color: ${HOVER}; outline-width: 2px; outline-offset: -2px; }
  ${strong("[data-selected]:not([data-multiple])")} { background-color: var(--cuttle-color-primary); }
  [data-selected]:not([data-multiple]) { color: var(--cuttle-color-on-primary); }
  /* The usual ring has the color of the fill, so this one is inside it. */
  :host(:focus-visible) [data-selected]:not([data-multiple]), ${strong("[data-current][data-selected]:not([data-multiple])")} { outline-color: var(--cuttle-color-on-primary); outline-offset: -4px; }
  [data-selected]:not([data-multiple]) [part="mark"], [part="base"]:not([data-multiple]) [part="mark"] { display: none; }
`;
/** For the menu. */
export const menu = `${surface} [part="back"] { ${itemText} color: var(--cuttle-color-on-surface-muted); }
  ${menuFromBottom("var(--cuttle-radius-container)", itemText)}
`;
/** For an item of a menu. */
export const menuItem = `
  ${item}
  [part="base"]:not([data-intent="neutral"]) { color: var(--cuttle-intent-text); }
  [data-expanded] { background-color: ${HOVER}; }
`;
/** For a group in a menu. */
export const menuGroup = `[part="label"] { padding: ${space(8)} ${space(16)}; font-size: 0.875rem; line-height: 1.5; }`;
/** For a line in a menu. */
export const menuDivider = `[part="base"] { margin: ${space(8)} 0; }`;

/** For the tooltip. */
export const tooltip = `
  [part="popup"] {
    --_gap: 6px;
    max-width: min(200px, 100vw - 16px);
    padding: ${space(4)} ${space(8)};
    border-radius: var(--cuttle-radius-control);
    background: ${mix("var(--cuttle-color-on-surface)", "90%", "var(--cuttle-color-surface)")};
    color: var(--cuttle-color-surface);
    font-size: 0.875rem;
    line-height: 1.5;
    text-align: center;
  }
  [part="arrow"] { display: block; }
  [part="popup"][data-state="open"] { animation: fade 150ms linear; }
  [part="popup"][data-state="closing"] { animation: fade 150ms linear reverse forwards; }
  @keyframes fade { from { opacity: 0; } }
  @media (prefers-reduced-motion: reduce) { [part="popup"] { animation: none !important; } }
`;

/** For the dialog. All of it scrolls when it is long. */
export const dialog = `
  [part="base"] { padding: ${space(8)}; }
  @media (min-width: 576px) { [part="base"] { padding: ${space(28)}; } }
  [part="panel"] {
    max-width: 500px;
    margin: 0 auto auto;
    border: ${LINE};
    border-radius: 8px;
    font-size: 1rem;
    line-height: 1.5;
  }
  [part="header"] {
    display: grid;
    grid-template-columns: 1fr auto;
    align-items: center;
    padding: ${space(16)};
    border-bottom: ${LINE};
  }
  [part="title"] { font-size: 1.25rem; font-weight: 500; line-height: 1.5; }
  [part="description"] { grid-row: 2; color: var(--cuttle-color-on-surface-muted); }
  [part="close"] { grid-column: 2; grid-row: 1; padding: ${space(4)}; border-radius: 6px; color: ${ink("60%")}; font-size: 1.1rem; }
  @media (hover: hover) { [part="close"]:hover { color: var(--cuttle-color-on-surface); } }
  [part="content"] { padding: ${space(16)}; }
  [part="actions"] { gap: ${space(8)}; padding: ${space(12)}; border-top: ${LINE}; }
  [data-state="open"] { animation: fade 150ms linear; }
  [data-state="closing"] { animation: fade 150ms linear reverse forwards; }
  [data-state="open"] [part="panel"] { animation: slide 300ms ease-out; }
  @keyframes fade { from { opacity: 0; } }
  @keyframes slide { from { transform: translateY(-50px); } }
  @media (prefers-reduced-motion: reduce) { [part="base"], [part="panel"] { animation: none !important; } }
`;
