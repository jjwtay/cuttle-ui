/** How buttons look while they are pressed. Each theme says how strong the change is. */
import { mix } from "../internal/css.js";
import type { ComponentName } from "../internal/theme-registry.js";

/** How far the colors of each variant go. */
interface PressedOptions {
  /** `solid`: how far. Default color: black or white, whichever keeps its text readable. */
  readonly solid: string;
  readonly toward?: string;
  /** `soft`: toward its text. */
  readonly soft: string;
  /** `outline` and `text`: how much of their text color fills them. */
  readonly tint: string;
}

/** A button that is pressed now, or that the page keeps pressed with `active`. */
export const HELD = ":is(:active, [data-active])";

/** The text of the page, or of the bar with a color that a button is in. */
export const INK = "var(--_bar-ink, var(--cuttle-color-on-surface))";

/** Goes after the hover styles. */
export const pressedCss = ({
  solid,
  toward = "var(--cuttle-intent-shift)",
  soft,
  tint,
}: PressedOptions): string => `
  /* At once: a click is often shorter than the transition. Letting go still fades. */
  [part="base"]:active { transition-duration: 0s; }
  [part="base"][data-variant="solid"]${HELD} { background-color: ${mix(toward, solid, "var(--cuttle-intent)")}; }
  /* A gray can be too close to black or white to see a change toward it. */
  [part="base"][data-variant="solid"][data-intent="neutral"]${HELD} { background-color: ${mix("var(--cuttle-on-intent)", "26%", "var(--cuttle-intent)")}; }
  [data-variant="soft"]${HELD} {
    background-color: ${mix("var(--cuttle-on-intent-soft)", soft, "var(--cuttle-intent-soft)")};
    color: ${mix("var(--cuttle-color-on-surface)", "60%", "var(--cuttle-on-intent-soft)")};
  }
  :is([data-variant="outline"], [data-variant="text"])${HELD} {
    background-color: var(--_bar-held, ${mix("var(--cuttle-intent-text)", tint)});
    color: ${mix(INK, "60%", "var(--cuttle-intent-text)")};
  }
`;

/** The button of a field with a time, and what is pressed to choose one. */
const PRESSED_TIME =
  ':is([part="toggle"], [part~="cell"], [part~="step"], button[part~="number"]):not(:disabled, [aria-disabled="true"]):active';
/** The parts of other components that are pressed like a button. */
const PRESSED: Readonly<Partial<Record<ComponentName, string>>> = {
  toggle: '[part="base"]:not([data-disabled]):active',
  pagination: '[part~="page"]:not(:disabled):active',
  calendar:
    ':is([part~="step"], [part="title"], [part~="day"], [part~="year"]):not(:disabled, [aria-disabled="true"]):active',
  "date-picker": '[part="toggle"]:not(:disabled):active',
  combobox: '[part="clear"]:active',
  "date-range-picker": '[part="toggle"]:not(:disabled):active',
  "date-shortcut": '[part="base"]:enabled:active',
  "time-picker": PRESSED_TIME,
  "date-time-picker": PRESSED_TIME,
  "color-panel": '[part~="swatch"]:active',
  "color-picker":
    '[part="toggle"]:not(:disabled):active, [part="base"]:not([data-disabled]) [part="sample"]:active',
  "tab-bar-item": '[part="base"]:has([part="action"]:active) [part="effects"]',
  "tree-item":
    '[part="base"]:not([data-disabled]) > [part="row"]:active, [part="arrow"]:active, [part="retry"]:active',
  "data-tree-item":
    '[part="base"]:not([data-disabled]) > [part="row"]:active, :is([part="arrow"], [part="more"]):active',
  "data-tree-pager": "button:enabled:active",
  "grid-header": '[part="filter"]:active',
  "data-grid":
    '[data-sortable]:not([data-on-filter], [part~="header-moving"]):active, [part="retry"]:active, [data-choosable]:active::after, [data-choose]:active .choice',
  "ribbon-item": '[part="base"]:enabled:active',
  chip: '[part="remove"]:active, [part="base"]:has([part="action"]:active) [part="effects"]',
  alert: '[part="close"]:active',
  toast: '[part="close"]:active',
  dialog: '[part="close"]:active',
  drawer: '[part="close"]:active',
  menu: '[part="back"]:active, [part="cancel"]:active',
  "swipe-action": '[part="base"]:enabled:active',
  chart: '[part="legend-item"]:active',
  refresh: '[part="button"]:active',
  sheet: '[part="close"]:active',
  carousel: '[part~="arrow"]:enabled:active, [part~="dot"]:active',
};

/** Adds a pressed look to those: a layer of their text color, over whatever fill they have. */
export const withPressed = (
  components: Readonly<Partial<Record<ComponentName, string>>>,
): Partial<Record<ComponentName, string>> => ({
  ...components,
  ...Object.fromEntries(
    Object.entries(PRESSED).map(([name, selector]) => [
      name,
      `${components[name as ComponentName] ?? ""}
      ${selector} { box-shadow: inset 0 0 0 100vmax ${mix("currentColor", "18%")}; transition-duration: 0s; }`,
    ]),
  ),
});
