/** The popups of Material 3, from the tokens of `menu`, `plain-tooltip` and `dialog`. */
import { ink, mix, space } from "../../internal/css.js";
import { comboboxCss } from "../combobox.js";
import { menuFromBottom } from "../touch.js";
import { select as olderSelect } from "../material-2/popups.js";
import { field } from "./forms.js";
import { rippleCss } from "./ripple-css.js";
import { LABEL_ROOM } from "../label-room.js";

export const MENU = `${mix("var(--cuttle-color-surface-raised)", "60%", "var(--cuttle-color-surface)")}`;
/** The box of every popup. */
export const surface = `
  [part="popup"] {
    min-width: 112px;
    padding: ${space(8)} 0;
    border-radius: 4px;
    background: ${MENU};
    box-shadow: var(--cuttle-shadow-2);
    transform-origin: top;
  }
  [part="popup"][data-side="top"] { transform-origin: bottom; }
  [part="popup"][data-state="open"] { animation: unfold 300ms cubic-bezier(0.05, 0.7, 0.1, 1); }
  [part="popup"][data-state="closing"] { animation: fade-out 150ms linear forwards; }
  @keyframes unfold { from { opacity: 0; transform: scaleY(0.35); } }
  @keyframes fade-out { to { opacity: 0; } }
  @media (prefers-reduced-motion: reduce) { [part="popup"] { animation: none !important; } }
`;
const itemText = `
    gap: ${space(12)};
    min-height: max(56px, var(--_least, 0px));
    padding: ${space(12)} ${space(16)};
    font-size: 1rem;
    line-height: 1.5rem;
    letter-spacing: 0;`;
const item = `
  [part="base"] { ${itemText} }
  @media (hover: hover) { [part="base"]:not([data-disabled]):hover { background-color: ${ink("8%")}; } }
  :host(:focus-visible) [part="base"] { background-color: ${ink("12%")}; }
  ::slotted([slot]) { color: var(--cuttle-color-on-surface-muted); }
  ::slotted(svg), [part="mark"], [part="arrow"] { width: 24px; height: 24px; }
  [data-disabled] { opacity: 0.38; }
  ${rippleCss}
`;

/** For the select. */
export const select = `${olderSelect} ${field} ${surface}`;
/** For the combobox. */
export const combobox = comboboxCss({
  select: `${select} [part="chips"][data-open] ~ [part="arrow"] { rotate: 180deg; }`,
  around: {
    small: "calc(var(--_y) - 0.5px)",
    medium: "calc(var(--_y) - 0.5px)",
    large: "calc(var(--_y) - 4.5px)",
  },
  radius: "50%",
  text: `${space(12)} ${space(16)}`,
});
/** For a choice in the select. */
export const option = `
  ${item}
  [part="base"][data-current]:not([data-selected]) { background-color: ${ink("12%")}; }
  [data-selected] { background-color: var(--cuttle-color-secondary-soft); color: var(--cuttle-color-on-secondary-soft); }
  [part="base"]:not([data-multiple]) [part="mark"] { display: none; }
`;
/** For the menu. */
export const menu = `${surface} [part="back"] { ${itemText} color: var(--cuttle-color-on-surface-muted); }
  ${menuFromBottom("28px", itemText)}
`;
/** For an item of a menu. */
export const menuItem = `
  ${item}
  [part="base"]:not([data-intent="neutral"]) { color: var(--cuttle-intent-text); }
  [data-expanded] { background-color: ${ink("8%")}; }
`;
/** For a group in a menu. */
export const menuGroup = `[part="label"] { padding: ${space(8)} ${space(12)}; font-size: 0.75rem; font-weight: 500; line-height: 1rem; }`;
/** For a line in a menu. */
export const menuDivider = `[part="base"] { margin: ${space(8)} 0; }`;

/** For the tooltip. */
export const tooltip = `
  [part="popup"] {
    --_gap: 4px;
    min-height: 24px;
    padding: ${space(4)} ${space(8)};
    border-radius: 4px;
    background: ${ink("90%", "var(--cuttle-color-surface)")};
    color: var(--cuttle-color-surface);
    font-size: 0.75rem;
    line-height: 1rem;
    letter-spacing: 0;
  }
  [part="popup"][data-state="open"] { animation: fade 150ms linear; }
  [part="popup"][data-state="closing"] { animation: fade 75ms linear reverse forwards; }
  @keyframes fade { from { opacity: 0; } }
  @media (prefers-reduced-motion: reduce) { [part="popup"] { animation: none !important; } }
`;

/** For the dialog. It slides down while it unfolds. */
export const dialog = `
  [part="base"] { padding: ${space(24)}; }
  [part="panel"] {
    width: fit-content;
    min-width: min(280px, 100%);
    max-width: min(560px, 100%);
    max-height: 100%;
    border-radius: 28px;
    color: var(--cuttle-color-on-surface-muted);
    font-size: 0.875rem;
    line-height: 1.25rem;
    letter-spacing: 0;
  }
  [part="header"] { flex: none; padding: ${space(24)} ${space(24)} ${space(16)}; }
  [part="title"] { color: var(--cuttle-color-on-surface); font-size: 1.5rem; font-weight: 400; line-height: 2rem; letter-spacing: 0; }
  [data-closable] [part="title"] { padding-inline-end: 32px; }
  [part="description"] { margin-top: ${space(24)}; }
  [part="content"] { flex: 1 1 auto; padding: 0 ${space(24)} ${space(24)}; overflow-y: auto; }
  [part="base"]:not([data-has-title], [data-has-description], [data-closable]) [part="content"] { padding-top: ${space(24)}; }
  ${LABEL_ROOM}
  [part="actions"] { flex: none; gap: ${space(8)}; padding: ${space(8)} ${space(24)} ${space(24)}; }
  [part="close"] {
    position: absolute;
    top: ${space(16)};
    inset-inline-end: ${space(16)};
    width: 40px;
    height: 40px;
    border-radius: 50%;
    font-size: 1.2rem;
  }
  @media (hover: hover) { [part="close"]:hover { background-color: ${ink("8%")}; } }
  [data-state="open"] [part="scrim"] { animation: fade 500ms linear; }
  [data-state="closing"] { animation: fade 150ms linear reverse forwards; }
  [data-state="open"] [part="panel"] { animation: unfold 500ms cubic-bezier(0.05, 0.7, 0.1, 1); }
  @keyframes fade { from { opacity: 0; } }
  @keyframes unfold { from { opacity: 0; transform: translateY(-50px); clip-path: inset(0 0 65% 0 round 28px); } }
  @media (prefers-reduced-motion: reduce) {
    [part="base"], [part="scrim"], [part="panel"] { animation: none !important; }
  }
`;
