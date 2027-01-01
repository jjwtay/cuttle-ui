/** The popups of Material UI, from `Menu.js`, `MenuItem.js`, `Tooltip.js` and `Dialog.js`. */
import { ink, mix, space, strong, tint } from "../../internal/css.js";
import { comboboxCss } from "../combobox.js";
import { menuFromBottom } from "../touch.js";
import { field } from "./forms.js";
import { rippleCss } from "./ripple-css.js";
import { LABEL_ROOM } from "../label-room.js";

/** The box of every popup. */
export const paper = `
  [part="popup"] {
    padding: ${space(8)} 0;
    border-radius: var(--cuttle-radius-container);
    box-shadow: var(--cuttle-shadow-3);
    transform-origin: top left;
  }
  [part="popup"][data-side="top"] { transform-origin: bottom left; }
  [part="popup"][data-side="left"] { transform-origin: top right; }
  [part="popup"][data-state="open"] { animation: grow 225ms var(--cuttle-easing); }
  [part="popup"][data-state="closing"] { animation: fade-out 195ms var(--cuttle-easing) forwards; }
  @keyframes grow { from { opacity: 0; transform: scale(0.75, 0.5625); } }
  @keyframes fade-out { to { opacity: 0; } }
  @media (prefers-reduced-motion: reduce) { [part="popup"] { animation: none !important; } }
`;
const itemText = `
    gap: ${space(12)};
    min-height: max(36px, var(--_least, 0px));
    padding: ${space(6)} ${space(16)};
    font-size: 1rem;
    line-height: 1.5;
    letter-spacing: 0.00938em;`;
const item = `
  [part="base"] { ${itemText} }
  @media (hover: hover) {
    [part="base"]:not([data-disabled]):hover { background-color: ${tint("var(--cuttle-color-on-surface)", 4)}; }
  }
  :host(:focus-visible) [part="base"] { background-color: ${ink("12%")}; }
  ::slotted([slot]) { color: var(--cuttle-color-on-surface-muted); }
  [data-disabled] { opacity: 0.38; }
  ${rippleCss}
`;

/** For the select. */
export const select = `
  ${field}
  ${paper}
  [part="arrow"] {
    width: 1.5em;
    height: 1.5em;
    margin-inline-end: ${space(-7)};
    color: var(--cuttle-color-on-surface-muted);
    transition: rotate 225ms;
  }
  [part~="input"][aria-expanded="true"] ~ [part="arrow"] { rotate: 180deg; }
  [data-disabled] [part="arrow"] { color: ${ink("30%")}; }
  [data-labeled]:not([data-filled], [data-focused], [data-has-start]) [part~="input"] { color: transparent; }
`;

/** For the combobox. */
export const combobox = comboboxCss({
  select: `${select} [part="chips"][data-open] ~ [part="arrow"] { rotate: 180deg; }`,
  around: {
    small: "calc(var(--_y) - 0.5px)",
    medium: "calc(var(--_y) - 0.5px)",
    large: "calc(var(--_y) - 4.5px)",
  },
  radius: "50%",
  text: `${space(6)} ${space(16)}`,
});
/** For a choice in the select. */
export const option = `
  ${item}
  [part="base"][data-current] { background-color: ${ink("12%")}; }
  [data-current][data-selected] { background-color: ${mix("var(--cuttle-color-primary-text)", "20%")}; }
  [data-selected] { background-color: ${mix("var(--cuttle-color-primary-text)", "8%")}; }
  @media (hover: hover) {
    ${strong("[data-selected]:hover")} { background-color: ${mix("var(--cuttle-color-primary-text)", "12%")}; }
  }
  :host(:focus-visible) [data-selected] { background-color: ${mix("var(--cuttle-color-primary-text)", "20%")}; }
  [part="base"]:not([data-multiple]) [part="mark"] { display: none; }
  [part="mark"] { color: var(--cuttle-color-primary-text); }
`;

/** For the menu. */
export const menu = `
  ${paper}
  [part="back"] { ${itemText} color: var(--cuttle-color-on-surface-muted); }
  ${menuFromBottom("8px", itemText)}
`;
/** For an item of a menu. */
export const menuItem = `
  ${item}
  [part="base"]:not([data-intent="neutral"]) { color: var(--cuttle-intent-text); }
  [data-expanded] { background-color: ${tint("var(--cuttle-color-on-surface)", 4)}; }
  [part="arrow"] { margin-inline-end: ${space(-8)}; color: var(--cuttle-color-on-surface-muted); }
`;
/** For a group in a menu: `ListSubheader.js`. */
export const menuGroup = `
  [part="label"] { padding: 0 ${space(16)}; font-size: 0.875rem; font-weight: 500; line-height: 36px; }
`;
/** For a line in a menu. */
export const menuDivider = `[part="base"] { margin: ${space(8)} 0; }`;

/** For the tooltip. */
export const tooltip = `
  [part="popup"] {
    --_gap: 14px;
    padding: ${space(4)} ${space(8)};
    border-radius: var(--cuttle-radius-control);
    background: ${mix("black", "62%", "white")};
    color: white;
    font-size: 0.6875rem;
    font-weight: 500;
    line-height: 1.4;
  }
  [part="popup"][data-state="open"] { animation: grow 200ms var(--cuttle-easing); }
  [part="popup"][data-state="closing"] { animation: fade-out 150ms var(--cuttle-easing) forwards; }
  @keyframes grow { from { opacity: 0; transform: scale(0.75); } }
  @keyframes fade-out { to { opacity: 0; } }
  @media (prefers-reduced-motion: reduce) { [part="popup"] { animation: none !important; } }
`;

/** For the dialog. The surface gets lighter with its height, which only shows in the dark. */
export const dialog = `
  [part="base"] { padding: ${space(32)}; }
  [part="panel"] {
    width: fit-content;
    min-width: min(280px, 100%);
    max-width: min(600px, 100%);
    max-height: 100%;
    border-radius: var(--cuttle-radius-container);
    background-color: ${mix("white", "16.5%", "var(--cuttle-color-surface)")};
    box-shadow: var(--cuttle-shadow-4);
    font-size: 1rem;
    line-height: 1.5;
    letter-spacing: 0.00938em;
  }
  [part="header"] { flex: none; padding: ${space(16)} ${space(24)}; }
  [part="title"] { font-size: 1.25rem; font-weight: 500; line-height: 1.6; letter-spacing: 0.0075em; }
  [data-closable] [part="title"] { padding-inline-end: 32px; }
  [part="description"] { margin-top: ${space(16)}; color: var(--cuttle-color-on-surface-muted); }
  [part="content"] { flex: 1 1 auto; padding: 0 ${space(24)} ${space(20)}; overflow-y: auto; }
  [part="base"]:not([data-has-title], [data-has-description], [data-closable]) [part="content"] { padding-top: ${space(20)}; }
  ${LABEL_ROOM}
  [part="actions"] { flex: none; gap: ${space(8)}; padding: ${space(8)}; }
  [part="close"] {
    position: absolute;
    top: ${space(12)};
    inset-inline-end: ${space(12)};
    width: 40px;
    height: 40px;
    border-radius: 50%;
    color: var(--cuttle-color-on-surface-muted);
    font-size: 1.2rem;
  }
  @media (hover: hover) { [part="close"]:hover { background-color: ${ink("8%")}; } }
  [data-state="open"] { animation: fade 225ms var(--cuttle-easing); }
  [data-state="closing"] { animation: fade 195ms var(--cuttle-easing) reverse forwards; }
  @keyframes fade { from { opacity: 0; } }
  @media (prefers-reduced-motion: reduce) { [part="base"] { animation: none !important; } }
`;
