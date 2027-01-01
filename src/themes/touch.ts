/** The look of what a finger moves. The frameworks have few of these, so the themes share most of it. */
import { ink, mix, space } from "../internal/css.js";

/** In what the themes differ. */
export interface TouchLook {
  /** The corners at the top of what comes from the bottom of the window. */
  readonly corner: string;
  /** The fill of a sheet. */
  readonly fill?: string;
  /** Its edge or its shadow. */
  readonly edge: string;
  /** From the side of a sheet to what is in it, in pixels. */
  readonly pad: number;
  readonly title: string;
  /** The line between the rows of a list, when the theme has one. */
  readonly row?: string;
  /** The button with a cross, without its place. */
  readonly close: string;
  /** Whether a list makes room for the circle, instead of being under it. */
  readonly makesRoom?: boolean;
  /** The circle, when it is not a raised one. */
  readonly circle?: string;
  /** The text of a button behind a row. */
  readonly action?: string;
  /** An arrow of a carousel, when it is not a raised circle. */
  readonly arrow?: string;
}
/** The components that this is for. */
type TouchComponent = "swipe" | "swipe-action" | "refresh" | "sheet" | "carousel" | "carousel-item";

/** How long something glides after a finger has let go of it. */
const GLIDE = "320ms cubic-bezier(0.25, 0.9, 0.3, 1)";
const CALM = "@media (prefers-reduced-motion: reduce)";
const HOVER = ink("calc(8% * var(--cuttle-color-tint-scale))");
const text = "font-size: var(--cuttle-font-size-md); line-height: 1.5;";
const RAISED = `
    border-radius: 50%;
    background-color: var(--cuttle-color-surface-raised);
    box-shadow: var(--cuttle-shadow-2);`;

const swipe = (row: string): string => `
  ${row}
  [part="row"] { transition: translate ${GLIDE}; }
  [part~="actions"] { transition: width ${GLIDE}; }
  [part="more"] { margin-inline: ${space(4)}; }
  [part="more-icon"] { font-size: 1.25rem; }
  [data-state="closing"] { animation: swipe-leave 260ms ease 120ms both; }
  @keyframes swipe-leave { from { height: var(--_height); } to { height: 0; } }
  ${CALM} { [part="row"], [part~="actions"] { transition: none; } [data-state="closing"] { animation: none; } }
`;
const swipeAction = (action: string): string => `
  /* The neutral color of some themes is that of the page, and then it would not look like a button. */
  :host(:is(:not([intent]), [intent="neutral"])) {
    --cuttle-intent: ${ink("14%", "var(--cuttle-color-surface)")};
    --cuttle-on-intent: var(--cuttle-color-on-surface);
  }
  [part="base"] { gap: ${space(4)}; min-width: 72px; padding: ${space(8)} ${space(12)}; font-size: 0.8125rem; line-height: 1.25; ${action} }
  @media (hover: hover) { [part="base"]:enabled:hover { background-color: ${mix("var(--cuttle-intent-shift)", "10%", "var(--cuttle-intent)")}; } }
  [part="base"]:disabled { opacity: 0.5; }
`;
const refresh = ({ makesRoom = false, circle = RAISED }: TouchLook): string => `
  [part="base"] { --_moves: ${makesRoom ? 1 : 0}; }
  [part="content"], [part="circle"] { transition: translate ${GLIDE}; }
  [part="circle"] { width: 40px; height: 40px; color: var(--cuttle-color-primary-text); font-size: 1.375rem; ${circle} }
  [part="icon"] { opacity: calc(0.2 + var(--_turn)); }
  [data-loading] [part="icon"] { animation: refresh-turn 800ms linear infinite; }
  @keyframes refresh-turn { to { rotate: 630deg; } }
  [part="button"]:focus {
    padding: ${space(8)} ${space(12)};
    border-radius: var(--cuttle-radius-control);
    background-color: var(--cuttle-color-surface-raised);
    box-shadow: var(--cuttle-shadow-2);
    ${text}
  }
  ${CALM} {
    [part="content"], [part="circle"] { transition: none; }
    [data-loading] [part="icon"] { animation-duration: 4s; }
  }
`;
const sheet = ({ corner, fill, edge, pad, title, close }: TouchLook): string => `
  [part="base"] {
    max-width: 640px;
    border-radius: ${corner} ${corner} 0 0;
    ${edge}
    ${fill ? `background-color: ${fill};` : ""}
    ${text}
    transition: height ${GLIDE};
  }
  [part="header"] { padding: ${space(4)} ${space(pad)} ${space(12)}; }
  [part="title"] { ${title} }
  [data-closable] [part="title"] { padding-inline-end: 44px; }
  [part="description"] { color: var(--cuttle-color-on-surface-muted); font-size: var(--cuttle-font-size-sm); }
  [part="content"] { padding-inline: ${space(pad)}; }
  /* Room for a focus ring, and for a label on the border of a field. It is under what it lies over. */
  [part="content"] { margin-top: -10px; padding-top: 10px; }
  [part="handle"] { position: relative; }
  [part="close"] { ${close} position: absolute; top: ${space(-4)}; inset-inline-end: ${space(12)}; width: 40px; height: 40px; }
  @media (hover: hover) {
    [part="close"]:hover { background-color: ${HOVER}; }
    [part="handle"]:hover [part="grip"] { background-color: var(--cuttle-color-on-surface-muted); }
  }
  [part="handle"]:active [part="grip"] { background-color: var(--cuttle-color-on-surface); }
  [data-state="open"] { animation: sheet-slide 320ms var(--cuttle-easing); }
  [data-state="closing"] { animation: sheet-slide 220ms var(--cuttle-easing) reverse forwards; }
  ${CALM} { [part="base"] { transition: none; animation: none !important; } }
`;
const carousel = ({ arrow = RAISED }: TouchLook): string => `
  [part="track"] { border-radius: var(--cuttle-radius-container); }
  [data-several] [part="track"] { gap: ${space(8)}; border-radius: 0; }
  [part~="arrow"] { width: 40px; height: 40px; color: var(--cuttle-color-on-surface); font-size: 1.5rem; ${arrow} }
  @media (hover: hover) {
    [part~="arrow"]:hover { background-color: ${ink("10%", "var(--cuttle-color-surface-raised)")}; }
    [part~="dot"]:hover [part="mark"] { background-color: var(--cuttle-color-on-surface-muted); }
  }
  [part="dots"] { padding-top: ${space(4)}; }
  [part~="dot"] { border-radius: 50%; }
  [part="mark"] { transition: width var(--cuttle-duration-normal) ease; }
  [part~="dot-current"] [part="mark"] { width: 18px; }
  ${CALM} { [part="mark"] { transition: none; } }
`;
const carouselItem = `
  [part="base"] { border-radius: var(--cuttle-radius-container); ${text} }
  /* A picture can have any color, so the text brings its own ground. */
  [part="caption"] {
    padding: ${space(32)} ${space(16)} ${space(12)};
    background-image: linear-gradient(transparent, ${mix("black", "65%")} 40%, ${mix("black", "80%")});
    color: white;
    font-weight: var(--cuttle-font-weight-strong);
  }
`;

/** The CSS of these components in one theme. */
export const touchCss = (look: TouchLook): Readonly<Record<TouchComponent, string>> => ({
  swipe: swipe(look.row ?? ""),
  "swipe-action": swipeAction(look.action ?? ""),
  refresh: refresh(look),
  sheet: sheet(look),
  carousel: carousel(look),
  "carousel-item": carouselItem,
});

/** For a menu from the bottom, after the menu of the theme. `item` is the text of an item. */
export const menuFromBottom = (corner: string, item: string): string => `
  [part="popup"][data-from-bottom] { min-width: 0; border-width: 0; border-radius: ${corner} ${corner} 0 0; transform-origin: bottom; }
  [part="popup"][data-from-bottom][data-state="open"] { animation: menu-rise 300ms cubic-bezier(0.25, 0.9, 0.3, 1); }
  [part="popup"][data-from-bottom][data-state="closing"] { animation: menu-sink 180ms ease-in forwards; }
  /* Made for a thumb, so its items are high enough in every theme. */
  [part="panel"] { --_least: 48px; padding: 0 ${space(8)} ${space(8)}; }
  [part="cancel"] {
    ${item}
    min-height: 52px;
    border-top: 1px solid var(--cuttle-color-border);
    border-radius: 0;
    font-weight: var(--cuttle-font-weight-strong);
  }
  @media (hover: hover) { [part="cancel"]:hover { background-color: ${HOVER}; } }
  ${CALM} { [part="popup"][data-from-bottom] { animation: none !important; } }
`;
