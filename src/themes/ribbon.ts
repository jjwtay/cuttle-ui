/** The ribbon of the themes. No framework has one for the web, so most of it is the same in all. */
import { ink, mix, space } from "../internal/css.js";

/** What differs between the themes. Sizes are in pixels. */
interface RibbonOptions {
  /** How high a tab is. */
  readonly tab: number;
  /** How high the row of the tabs is at least. */
  readonly row?: number;
  /** CSS for the ribbon after the rest. */
  readonly more?: string;
}
const LINE = "1px solid var(--cuttle-color-border)";

/** For the ribbon: its tabs, and what its commands lie on. */
export const ribbonCss = ({ tab, row = 0, more = "" }: RibbonOptions): string => `
  :is([part="title-row"], [part="tab-row"]) { gap: ${space(8)}; padding: 0 ${space(8)}; }
  [part="title-row"] { min-height: 36px; }
  [part="tab-row"] { min-height: ${row}px; }
  [part="title"] { font-size: 0.875rem; font-weight: var(--cuttle-font-weight-strong); }
  :is([part="quick"], [part="end"]) { gap: 2px; }
  [part="tab"]::part(base) { min-width: 0; min-height: ${tab}px; padding: ${space(4)} ${space(12)}; }
  /* For what is chosen now, such as a chart. */
  [part="tab"][data-context] {
    --cuttle-color-on-surface: var(--cuttle-color-success-text);
    --cuttle-color-on-surface-muted: var(--cuttle-color-success-text);
    --cuttle-intent-text: var(--cuttle-color-success-text);
  }
  [part="commands"] { border-block: ${LINE}; }
  ${more}
  [data-layout="tabs"] [part="tab-row"] { border-bottom: ${LINE}; }
  [data-layout="tabs"] [part="commands"] { box-shadow: var(--cuttle-shadow-3); }
`;
/** Commands on a card of their own. */
export const ribbonCard = (card: string): string => `[part="commands"] { border: 0; ${card} }`;

/** For a group. `start` is the room before the first one, for the round corner of a card. */
export const ribbonGroupCss = (start = 6): string => `
  /* As high as with its commands and its name, also as one button. */
  [part="base"] {
    --_row: 24px;
    min-height: calc(3 * var(--_row) + ${space(4)} + 1rem + 4px);
    padding: ${space(4)} ${space(6)} 2px;
  }
  /* In line with the large commands beside it. */
  [data-level="2"]:not([data-line]) { justify-content: flex-start; }
  :host(:not(:first-of-type)) [part="base"] { border-inline-start: ${LINE}; }
  :host(:first-of-type) [part="base"] { padding-inline-start: ${space(start)}; }
  [part="content"] { gap: 0 2px; }
  ::slotted(div) { gap: 2px; }
  [part="caption"] {
    margin-top: 2px;
    padding-inline: ${space(18)};
    color: var(--cuttle-color-on-surface-muted);
    font-size: 0.6875rem;
    line-height: 1rem;
  }
  [part="caption"] [part="more"] { position: absolute; top: -4px; inset-inline-end: -4px; }
  [data-line] { min-height: 38px; padding-block: 0; }
  [data-line] [part="caption"] { margin: 0; padding: 0; }
  [data-line] [part="caption"] [part="more"] { position: static; }
  /* It fits closely around the commands, whatever a theme does with other popovers. */
  cuttle-popover::part(popup) { width: max-content; min-width: 0; padding: 0; }
  cuttle-popover::part(content) { display: flex; align-items: flex-end; margin: 0; padding: ${space(Math.max(8, start))}; }
`;

const ON =
  "background-color: var(--cuttle-color-primary-soft); color: var(--cuttle-color-on-primary-soft);";
/** For a command. */
export const ribbonItem = `
  [part="base"] {
    --_command-icon: 16px;
    min-width: 24px;
    min-height: 24px;
    padding: 0 ${space(6)};
    border-radius: min(var(--cuttle-radius-control), 8px);
    font-size: 0.75rem;
    line-height: 1rem;
  }
  /* The room between them goes with the text. */
  [part="label"] { margin-inline-start: min(${space(6)}, var(--_short, 100px)); }
  [data-large] [part="label"] { margin-inline-start: min(${space(6)}, var(--_shorter, 100px)); }
  [part="arrow-icon"] { width: 10px; height: 10px; margin-inline-start: ${space(4)}; stroke-width: 2.5; }
  [data-large]:not([data-line]) { --_command-icon: 28px; gap: 2px; min-width: 52px; min-height: 72px; padding: 2px ${space(6)}; }
  [data-large]:not([data-line]) :is([part="label"], [part="arrow-icon"]) { margin: 0; }
  [data-line] { min-width: 28px; min-height: 28px; }
  [data-line][data-large] { --_command-icon: 18px; }
  [data-active] { ${ON} }
  @media (hover: hover) {
    [part="base"]:enabled:hover { background-color: ${ink("8%")}; }
    [data-active]:enabled:hover { background-color: ${mix("var(--cuttle-color-on-primary-soft)", "10%", "var(--cuttle-color-primary-soft)")}; }
  }
  [part="base"]:disabled { opacity: 0.5; }
`;
