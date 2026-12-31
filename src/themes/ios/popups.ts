/** The popups of iOS 26: menus and dialogs made of glass. */
import { ink, space } from "../../internal/css.js";
import { comboboxCss } from "../combobox.js";
import { menuFromBottom } from "../touch.js";
import { field } from "./forms.js";
import { glass, solidGlass } from "./glass.js";

const HOVER = ink("calc(6% * var(--cuttle-color-tint-scale))");
/** The box of every popup. It grows out of what opened it. */
export const surface = `
  [part="popup"] {
    --_gap: 6px;
    min-width: 200px;
    padding: ${space(10)};
    border-radius: 28px;
    ${glass("80%")}
  }
  [part="popup"][data-state="open"] { animation: pop var(--cuttle-duration-normal) cubic-bezier(0.34, 1.3, 0.64, 1); transform-origin: var(--_anchor-x) var(--_anchor-y); }
  @keyframes pop { from { opacity: 0; scale: 0.4; } }
  @media (prefers-reduced-motion: reduce) { [part="popup"] { animation: none !important; } }
  ${solidGlass('[part="popup"]')}
`;
const itemText = `
    gap: ${space(12)};
    min-height: max(44px, var(--_least, 0px));
    padding: ${space(8)} ${space(14)};
    border-radius: 18px;
    font-size: var(--cuttle-font-size-md);
    line-height: 1.375rem;`;
const item = `
  [part="base"] { ${itemText} }
  @media (hover: hover) { [part="base"]:not([data-disabled]):hover { background-color: ${HOVER}; } }
  [part="base"]:not([data-disabled]):active { background-color: ${ink("16%")}; }
  ::slotted(svg), [part="arrow"] { width: 22px; height: 22px; }
  [part="mark"] { order: -1; width: 22px; height: 22px; }
  [data-disabled] { color: ${ink("30%")}; }
`;

/** For the select. */
export const select = `${field} ${surface} [part="arrow"] { width: 20px; height: 20px; color: var(--cuttle-color-on-surface-muted); }`;
/** For the combobox. */
export const combobox = comboboxCss({
  select,
  around: { small: "3px", medium: "7px", large: "7px" },
  radius: "50%",
  text: `${space(8)} ${space(14)}`,
});
/** For a choice in the select. The mark is before the text. */
export const option = `${item} [part="base"][data-current] { background-color: ${HOVER}; }`;
/** For the menu. */
export const menu = `${surface} [part="back"] { ${itemText} }
  ${menuFromBottom("0px", itemText)}
  /* Two pieces of glass, and Cancel is the lower one. */
  [part="popup"][data-from-bottom] { padding-inline: ${space(8)}; background: none; box-shadow: none; -webkit-backdrop-filter: none; backdrop-filter: none; }
  [part="panel"], [part="cancel"] { border-radius: 28px; ${glass("88%")} }
  [part="panel"] { padding: ${space(4)} ${space(8)} ${space(10)}; }
  [part="cancel"] { min-height: 56px; margin-block: ${space(8)}; border-top: 0; }
  ${solidGlass('[part="panel"], [part="cancel"]')}

`;
/** For an item of a menu. */
export const menuItem = `
  ${item}
  [part="base"]:not([data-intent="neutral"]) { color: var(--cuttle-intent-text); }
  [data-expanded] { background-color: ${HOVER}; }
`;
/** For a group in a menu. */
export const menuGroup = `
  [part="label"] { padding: ${space(8)} ${space(14)} ${space(4)}; font-size: 0.8125rem; font-weight: var(--cuttle-font-weight-strong); line-height: 1.125rem; }
`;
/** For a line in a menu. */
export const menuDivider = `[part="base"] { margin: ${space(8)} ${space(14)}; border-color: ${ink("16%")}; }`;

/** For the tooltip. iOS has none, so it is a small piece of the same glass. */
export const tooltip = `
  [part="popup"] {
    --_gap: 6px;
    max-width: min(260px, 100vw - 16px);
    padding: ${space(8)} ${space(12)};
    border-radius: 16px;
    font-size: 0.8125rem;
    line-height: 1.125rem;
    ${glass("85%", "var(--cuttle-shadow-2)")}
  }
  ${solidGlass('[part="popup"]')}
`;

/** The button with a cross of a dialog and a drawer: a gray circle. */
export const closeButton = `
  [part="close"] { width: 44px; height: 44px; border-radius: 50%; background-color: ${ink("calc(8% * var(--cuttle-color-tint-scale))")}; font-size: 1.25rem; }
  @media (hover: hover) { [part="close"]:hover { background-color: ${ink("calc(12% * var(--cuttle-color-tint-scale))")}; } }
`;

/** For the dialog. Its buttons are beside each other, and equally wide. */
export const dialog = `
  [part="panel"] {
    max-width: 380px;
    max-height: 100%;
    gap: ${space(12)};
    padding: ${space(22)} ${space(16)} ${space(16)};
    border-radius: 34px;
    font-size: var(--cuttle-font-size-md);
    line-height: 1.375rem;
    ${glass("85%", "var(--cuttle-shadow-4)")}
  }
  [part="header"], [part="content"] { padding-inline: ${space(8)}; }
  [part="header"] { display: grid; flex: none; gap: ${space(6)}; }
  [part="title"] { font-size: var(--cuttle-font-size-md); font-weight: var(--cuttle-font-weight-strong); line-height: 1.375rem; }
  [data-closable] [part="title"] { padding-inline-end: 40px; }
  /* Room for the focus ring of a field, which would be cut off. */
  [part="content"] { margin-block: -4px; padding-block: 4px; overflow-y: auto; }
  [part="actions"] { flex: none; gap: ${space(8)}; margin-top: ${space(8)}; }
  /* All of them are capsules, also a quiet one. */
  [part="actions"] ::slotted(cuttle-button) { --_float: ${ink("calc(8% * var(--cuttle-color-tint-scale))")}; flex: 1 1 0; }
  ${closeButton}
  [part="close"] { position: absolute; top: ${space(12)}; inset-inline-end: ${space(12)}; }
  ${solidGlass('[part="panel"]')}
  [data-state="open"] [part="scrim"] { animation: fade 250ms linear; }
  [data-state="open"] [part="panel"] { animation: zoom var(--cuttle-duration-normal) var(--cuttle-easing); }
  [data-state="closing"] [part="scrim"] { animation: fade 200ms linear reverse forwards; }
  [data-state="closing"] [part="panel"] { animation: fade 200ms linear reverse forwards; }
  @keyframes fade { from { opacity: 0; } }
  @keyframes zoom { from { opacity: 0; scale: 1.15; } }
  @media (prefers-reduced-motion: reduce) { [part="scrim"], [part="panel"] { animation: none !important; } }
`;
