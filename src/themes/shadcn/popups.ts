/** The popups of shadcn/ui, from `dropdown-menu.tsx`, `select.tsx`, `tooltip.tsx` and `dialog.tsx`. */
import { ink, mix, space, tint } from "../../internal/css.js";
import { comboboxCss } from "../combobox.js";
import { menuFromBottom } from "../touch.js";
import { field } from "./forms.js";

const ACCENT = tint("var(--cuttle-color-on-surface)", 4);

/** Fades, and comes a little from the side of the anchor. */
const motion = `
  [part="popup"][data-state="open"] { animation: zoom 150ms ease; }
  [part="popup"][data-state="closing"] { animation: zoom 100ms ease reverse forwards; }
  [part="popup"] { --_from: 0 -8px; }
  [part="popup"][data-side="top"] { --_from: 0 8px; }
  [part="popup"][data-side="left"] { --_from: 8px 0; }
  [part="popup"][data-side="right"] { --_from: -8px 0; }
  @keyframes zoom { from { opacity: 0; scale: 0.95; translate: var(--_from); } }
  @media (prefers-reduced-motion: reduce) { [part="popup"] { animation: none !important; } }
`;
/** The box of every popup. */
export const surface = `
  [part="popup"] {
    --_gap: 4px;
    min-width: 128px;
    padding: ${space(4)};
    border: 1px solid var(--cuttle-color-border);
    border-radius: var(--cuttle-radius-control);
    box-shadow: var(--cuttle-shadow-3);
  }
  ${motion}
`;
const itemText = `
    min-height: var(--_least, 0px);
    gap: ${space(8)};
    padding: ${space(6)} ${space(8)};
    border-radius: 6px;
    font-size: var(--cuttle-font-size-md);
    line-height: 1.25rem;`;
const item = `
  [part="base"] { ${itemText} }
  @media (hover: hover) { [part="base"]:not([data-disabled]):hover { background-color: ${ACCENT}; } }
  :host(:focus) [part="base"] { background-color: ${ACCENT}; }
  :host(:focus-visible) [part="base"] { outline-width: 2px; outline-offset: -2px; }
  ::slotted(svg), [part="mark"], [part="arrow"] { width: 16px; height: 16px; }
  ::slotted([slot]) { color: var(--cuttle-color-on-surface-muted); }
  ::slotted([slot="end"]) { font-size: 0.75rem; letter-spacing: 0.1em; }
  [data-disabled] { opacity: 0.5; }
`;

/** For the select. */
export const select = `
  ${field}
  ${surface}
  [part="arrow"] { width: 16px; height: 16px; opacity: 0.5; }
`;
/** For the combobox. */
export const combobox = comboboxCss({
  select,
  around: { small: "2px", medium: "4px", large: "3px" },
  radius: "6px",
  text: `${space(6)} ${space(8)}`,
});
/** For a choice in the select. */
export const option = `
  ${item}
  [part="base"][data-current] { background-color: ${ACCENT}; outline-width: 2px; outline-offset: -2px; }
`;

/** For the menu. */
export const menu = `
  ${surface}
  [part="back"] { ${itemText} color: var(--cuttle-color-on-surface-muted); }
  ${menuFromBottom("var(--cuttle-radius-container)", itemText)}
`;
/** For an item of a menu. */
export const menuItem = `
  ${item}
  [part="base"]:not([data-intent="neutral"]) { color: var(--cuttle-intent-text); }
  :host(:focus) [part="base"]:not([data-intent="neutral"]) {
    background-color: ${mix("var(--cuttle-intent-text)", "10%")};
  }
  [data-expanded] { background-color: ${ACCENT}; }
`;
/** For a group in a menu. */
export const menuGroup = `
  [part="label"] {
    padding: ${space(6)} ${space(8)};
    color: var(--cuttle-color-on-surface);
    font-size: var(--cuttle-font-size-md);
    font-weight: var(--cuttle-font-weight-strong);
    line-height: 1.25rem;
  }
`;
/** For a line in a menu. */
export const menuDivider = `[part="base"] { margin: ${space(4)} ${space(-4)}; }`;

/** For the tooltip. */
export const tooltip = `
  [part="popup"] {
    --_gap: 6px;
    padding: ${space(6)} ${space(12)};
    border-radius: var(--cuttle-radius-control);
    background: var(--cuttle-color-on-surface);
    color: var(--cuttle-color-surface);
    font-size: 0.75rem;
    line-height: 1rem;
    text-wrap: balance;
  }
  [part="arrow"] { display: block; border-radius: 2px; }
  ${motion}
`;

/** For the dialog. */
export const dialog = `
  [part="panel"] {
    max-width: 512px;
    gap: ${space(16)};
    padding: ${space(23)};
    border: 1px solid var(--cuttle-color-border);
    border-radius: var(--cuttle-radius-container);
    background-color: var(--cuttle-color-surface);
    box-shadow: var(--cuttle-shadow-4);
    font-size: var(--cuttle-font-size-md);
    line-height: 1.25rem;
  }
  [part="header"] { display: flex; flex-direction: column; gap: ${space(8)}; }
  [part="title"] { padding-inline-end: 24px; font-size: 1.125rem; font-weight: 600; line-height: 1; }
  [part="description"] { color: var(--cuttle-color-on-surface-muted); }
  [part="actions"] { gap: ${space(8)}; }
  [part="close"] {
    position: absolute;
    top: ${space(11)};
    inset-inline-end: ${space(11)};
    border-radius: 2px;
    color: ${ink("70%")};
    font-size: 0.8rem;
  }
  @media (hover: hover) { [part="close"]:hover { color: var(--cuttle-color-on-surface); } }
  [data-state="open"] [part="scrim"] { animation: fade 200ms ease; }
  [data-state="open"] [part="panel"] { animation: zoom 200ms ease; }
  [data-state="closing"] [part="scrim"] { animation: fade 200ms ease reverse forwards; }
  [data-state="closing"] [part="panel"] { animation: zoom 200ms ease reverse forwards; }
  @keyframes fade { from { opacity: 0; } }
  @keyframes zoom { from { opacity: 0; scale: 0.95; } }
  @media (prefers-reduced-motion: reduce) {
    [part="scrim"], [part="panel"] { animation: none !important; }
  }
`;
