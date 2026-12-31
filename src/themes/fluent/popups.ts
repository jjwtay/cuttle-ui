/** The popups of Fluent, from the styles of its menu, listbox, tooltip and dialog. */
import { ink, space } from "../../internal/css.js";
import { comboboxCss } from "../combobox.js";
import { menuFromBottom } from "../touch.js";
import { field } from "./forms.js";

const HOVER = "var(--cuttle-color-neutral-hover)";
/** The box of every popup. */
export const surface = `
  [part="popup"] {
    --_gap: 2px;
    min-width: 138px;
    padding: ${space(4)};
    border-radius: var(--cuttle-radius-control);
    box-shadow: var(--cuttle-shadow-3);
  }
  [part="popup"][data-state="open"] { animation: slide 250ms cubic-bezier(0, 0, 0, 1); }
  @keyframes slide { from { opacity: 0; translate: 0 -10px; } }
  @media (prefers-reduced-motion: reduce) { [part="popup"] { animation: none !important; } }
`;
const itemText = `
    gap: ${space(4)};
    min-height: max(32px, var(--_least, 0px));
    padding: ${space(6)};
    border-radius: var(--cuttle-radius-control);
    font-size: var(--cuttle-font-size-md);
    line-height: 1.25rem;`;
const item = `
  [part="base"] { ${itemText} }
  [part="label"] { padding: 0 2px; }
  @media (hover: hover) { [part="base"]:not([data-disabled]):hover { background-color: ${HOVER}; } }
  ::slotted(svg), [part="arrow"] { width: 20px; height: 20px; }
  [part="mark"] { width: 16px; height: 16px; }
  ::slotted([slot="end"]) { color: var(--cuttle-color-on-surface-muted); font-size: 0.75rem; }
  [data-disabled] { color: ${ink("30%")}; }
`;

/** For the select. */
export const select = `${field} ${surface} [part="arrow"] { width: 20px; height: 20px; color: var(--cuttle-color-on-surface-muted); }`;
/** For the combobox. */
export const combobox = comboboxCss({
  select,
  around: { small: "0px", medium: "3px", large: "3px" },
  radius: "var(--cuttle-radius-control)",
  text: `${space(6)}`,
});
/** For a choice in the select. The mark is before the text. */
export const option = `
  ${item}
  [part="base"][data-current] { background-color: ${HOVER}; }
  [part="mark"] { order: -1; }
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
export const menuGroup = `
  [part="label"] { padding: ${space(8)}; font-size: 0.75rem; font-weight: var(--cuttle-font-weight-strong); line-height: 1rem; }
`;
/** For a line in a menu. */
export const menuDivider = `[part="base"] { margin: ${space(4)} ${space(-4)}; }`;

/** For the tooltip. */
export const tooltip = `
  [part="popup"] {
    --_gap: 4px;
    max-width: min(240px, 100vw - 16px);
    padding: ${space(4)} ${space(11)} ${space(6)};
    border: 1px solid ${ink("0%")};
    border-radius: var(--cuttle-radius-control);
    box-shadow: var(--cuttle-shadow-2);
    font-size: 0.75rem;
    line-height: 1rem;
  }
`;

/** For the dialog. */
export const dialog = `
  [part="panel"] {
    max-width: 600px;
    max-height: 100%;
    gap: ${space(8)};
    padding: ${space(24)};
    border-radius: 8px;
    box-shadow: var(--cuttle-shadow-4);
    font-size: var(--cuttle-font-size-md);
    line-height: 1.25rem;
  }
  [part="header"] { display: grid; flex: none; gap: ${space(8)}; }
  [part="title"] { padding-inline-end: 24px; font-size: 1.25rem; font-weight: var(--cuttle-font-weight-strong); line-height: 1.75rem; }
  [part="content"] { min-height: 32px; overflow-y: auto; }
  [part="actions"] { flex: none; gap: ${space(8)}; }
  [part="close"] { position: absolute; top: ${space(24)}; inset-inline-end: ${space(20)}; width: 28px; height: 28px; border-radius: 4px; font-size: 1rem; }
  @media (hover: hover) { [part="close"]:hover { background-color: ${HOVER}; } }
  [data-state="open"] [part="scrim"] { animation: fade 250ms linear; }
  [data-state="open"] [part="panel"] { animation: zoom 250ms cubic-bezier(0, 0, 0, 1); }
  [data-state="closing"] [part="scrim"] { animation: fade 150ms linear reverse forwards; }
  [data-state="closing"] [part="panel"] { animation: zoom 200ms cubic-bezier(1, 0, 1, 1) reverse forwards; }
  @keyframes fade { from { opacity: 0; } }
  @keyframes zoom { from { opacity: 0; scale: 0.85; } }
  @media (prefers-reduced-motion: reduce) { [part="scrim"], [part="panel"] { animation: none !important; } }
`;
