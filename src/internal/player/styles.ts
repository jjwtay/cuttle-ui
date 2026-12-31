/** What is the same for the player in every theme. */
import { space } from "../css.js";

/** The times under the timeline need this much, in pixels. */
const TICKS = 20;

export const base = `
  :host { display: block; }
  [part="base"] {
    --_thumb: 16px;
    --_track: 4px;
    /* The buttons have an --_icon of their own. */
    --_player-icon: 20px;
    container-type: inline-size;
    box-sizing: border-box;
    position: relative;
    background-color: var(--cuttle-color-surface);
    color: var(--cuttle-color-on-surface);
    font-family: var(--cuttle-font-family);
    font-size: var(--cuttle-font-size-md);
    line-height: 1.5;
  }
  .said { position: absolute; width: 1px; height: 1px; margin: 0; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
  .icon { width: var(--_player-icon); height: var(--_player-icon); }

  [part="bar"] {
    box-sizing: border-box;
    display: flex;
    gap: ${space(8)};
    align-items: center;
    padding: ${space(8)} ${space(12)};
  }
  [part="bar"] > * { flex: none; }
  [part="buttons"] { display: flex; gap: 2px; align-items: center; }
  [part="time"] { min-width: 17ch; font-variant-numeric: tabular-nums; white-space: nowrap; }
  [data-seconds] [part="time"] { min-width: 20ch; }
  .rest { flex: 1 1 0; min-width: 0; }
  [part~="button"] { white-space: nowrap; }
  /* Turns around what points to a side. */
  :is([part~="to-start"], [part~="to-end"], [part~="back"], [part~="forward"]) .icon:dir(rtl) { scale: -1 1; }
  /* The color of the button that it is in. The intent only turns off a gray one of a theme. */
  [part="loading"] { --cuttle-intent-text: currentColor; width: var(--_player-icon); height: var(--_player-icon); overflow: hidden; }
  [part="loading"]::part(base) { display: flex; align-items: center; justify-content: center; width: 100%; height: 100%; }

  /* The line in the bar. */
  [part="line"] {
    flex: 1 1 0;
    position: relative;
    min-width: 48px;
    height: 24px;
    margin-inline: calc(var(--_thumb) / 2);
    cursor: pointer;
  }
  /* A finger that moves up or down still scrolls the page. */
  :is([part="line"], [part="timeline"]) { touch-action: pan-y; user-select: none; -webkit-user-select: none; -webkit-tap-highlight-color: transparent; }
  [part="track"], [part="fill"] {
    position: absolute;
    top: 50%;
    height: var(--_track);
    border-radius: 99px;
    translate: 0 -50%;
  }
  [part="track"] {
    inset-inline: calc(var(--_thumb) / -2);
    background-color: color-mix(in srgb, var(--cuttle-color-primary-text) 30%, var(--cuttle-color-surface));
  }
  [part="fill"] {
    inset-inline-start: calc(var(--_thumb) / -2);
    width: calc(var(--_at) + var(--_thumb) / 2);
    background-color: var(--cuttle-color-primary-text);
  }
  [part="thumb"] {
    box-sizing: border-box;
    position: absolute;
    top: 50%;
    inset-inline-start: var(--_at);
    width: var(--_thumb);
    height: var(--_tall, var(--_thumb));
    margin-inline-start: calc(var(--_thumb) / -2);
    border-radius: 99px;
    background-color: var(--cuttle-color-primary-text);
    translate: 0 -50%;
  }
  input {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    margin: 0;
    opacity: 0;
    pointer-events: none;
  }
  [data-handle]:has(input:focus-visible) {
    z-index: 1;
    outline: var(--cuttle-focus-width) solid var(--cuttle-focus);
    outline-offset: max(1px, var(--cuttle-focus-offset));
  }

  /* What it has when it is open. */
  [part="form"] { display: grid; gap: ${space(12)}; padding: ${space(12)}; border-bottom: 1px solid var(--cuttle-color-border); }
  [part="form"] > * { min-width: 0; }
  [part="period"], [part="fields"], [part="tools"] { display: flex; flex-wrap: wrap; gap: ${space(8)}; align-items: center; }
  [part="period"] { justify-content: space-between; }
  /* The longest text, with AM or PM, and what a theme has beside it. */
  [part~="field"] { width: calc(216px + 2 * ${space(16)}); }
  [part="fields"][data-seconds] [part~="field"] { width: calc(244px + 2 * ${space(16)}); }
  slot[name="content"] { display: block; }
  [part="base"]:not([data-has-content]) slot[name="content"],
  [part="base"]:not([data-has-tools]) [part="tools"] { display: none; }
  [part="timeline"] { position: relative; height: 88px; margin-inline: 6px; cursor: pointer; }
  [part="plot"], .over { position: absolute; inset: 0 0 ${TICKS}px; }
  [part="plot"] {
    overflow: hidden;
    border-radius: min(6px, var(--cuttle-radius-control));
    background-color: color-mix(in srgb, var(--cuttle-color-on-surface) 6%, transparent);
  }
  [part~="bars"] { position: absolute; inset: 0; display: block; width: 100%; height: 100%; fill: color-mix(in srgb, var(--cuttle-color-on-surface) 32%, var(--cuttle-color-surface)); }
  [part~="bars"]:dir(rtl) { scale: -1 1; }
  [part~="bars-chosen"] { clip-path: inset(0 calc(100% - var(--_end)) 0 var(--_start)); fill: color-mix(in srgb, var(--cuttle-color-primary-text) 65%, var(--cuttle-color-surface)); }
  .over { pointer-events: none; }
  [part="chosen"], [part="shown"] { position: absolute; inset-block: 0; }
  [part="chosen"] {
    box-sizing: border-box;
    inset-inline: var(--_start) calc(100% - var(--_end));
    border-block: 2px solid var(--cuttle-color-primary-text);
  }
  [part="shown"] {
    inset-inline: var(--_from) calc(100% - var(--_at));
    background-color: color-mix(in srgb, var(--cuttle-color-on-surface) 16%, transparent);
  }
  [part="mark"] {
    position: absolute;
    bottom: ${TICKS + 4}px;
    inset-inline-start: var(--_at);
    width: 10px;
    height: 10px;
    margin-inline-start: -5px;
    border-radius: 50%;
    background-color: var(--_color);
    box-shadow: 0 0 0 1px var(--cuttle-color-surface);
  }
  [part~="edge"], [part="head"] { position: absolute; top: 0; bottom: ${TICKS}px; inset-inline-start: var(--_at); }
  [part~="edge"] {
    width: 12px;
    margin-inline-start: -6px;
    border-radius: min(4px, var(--cuttle-radius-control));
    background-color: var(--cuttle-color-primary-text);
    cursor: ew-resize;
  }
  /* Large enough for a finger. */
  [part~="edge"]::before { position: absolute; inset: 0 -6px; content: ""; }
  [part~="edge"]::after { position: absolute; inset: 35% 5px; background-color: var(--cuttle-color-surface); content: ""; }
  /* Only its top can be pressed, or it would cover an edge at the same time. */
  [part="head"] { top: -4px; width: 2px; margin-inline-start: -1px; background-color: var(--cuttle-color-on-surface); pointer-events: none; }
  [part="head"]::before {
    position: absolute;
    top: 0;
    inset-inline-start: -7px;
    width: 16px;
    height: 9px;
    background-color: inherit;
    clip-path: polygon(0 0, 100% 0, 50% 100%);
    pointer-events: auto;
    content: "";
  }
  [part="tick"] {
    position: absolute;
    bottom: 0;
    inset-inline-start: var(--_at);
    color: var(--cuttle-color-on-surface-muted);
    font-size: 0.75rem;
    line-height: 16px;
    white-space: nowrap;
    translate: -50%;
  }
  [part="tick"]:dir(rtl) { translate: 50%; }
  [data-empty] :is([part="line"], [part="timeline"]) { cursor: default; opacity: 0.5; }

  /* On a phone: what is needed most. */
  @container (max-width: 560px) {
    .optional { display: none; }
    [part="bar"] { gap: ${space(6)}; padding-inline: ${space(8)}; }
    /* It can break between the day and the time. */
    :is([part="time"], [data-seconds] [part="time"]) { flex-shrink: 1; min-width: min-content; line-height: 1.2; white-space: normal; }
    [part="time"] > span { display: inline-block; white-space: pre; }
    [part="line"] { min-width: 24px; }
    [part="fields"], [part~="field"], [part="fields"][data-seconds] [part~="field"] { width: 100%; }
  }
  @container (max-width: 400px) {
    [part="bar"] { gap: ${space(4)}; padding-inline: ${space(6)}; }
    [part="time"] { font-size: 0.75rem; }
  }
  @container (max-width: 300px) {
    /* Its room divides the bar, and the open player has another line. */
    [part="line"] { min-width: 0; margin: 0; visibility: hidden; }
  }
`;

export const forcedColors = `
  [part="base"] { border: 1px solid CanvasText; }
  [part="loading"]::part(track) { stroke: none; }
  [part="track"] { box-sizing: border-box; min-height: 4px; border: 1px solid ButtonBorder; background: Canvas; }
  [part="fill"] { forced-color-adjust: none; background: Highlight; }
  [part="thumb"] { forced-color-adjust: none; border: 2px solid ButtonText; background: ButtonFace; }
  [data-handle]:has(input:focus-visible) { outline: 2px solid Highlight; }
  [part="plot"] { box-sizing: border-box; border: 1px solid GrayText; }
  [part~="bars"], [part~="edge"], [part="head"], [part="shown"], [part="mark"] { forced-color-adjust: none; }
  [part~="bars"] { fill: GrayText; }
  [part~="bars-chosen"] { fill: Highlight; }
  [part="chosen"] { border-color: Highlight; }
  [part="shown"] { background: none; border-inline-start: 2px dashed CanvasText; }
  [part~="edge"] { background: Highlight; }
  [part~="edge"]::before { background: none; }
  [part~="edge"]::after { background: HighlightText; }
  [part="head"] { background: CanvasText; }
  [part="mark"] { background: CanvasText; box-shadow: 0 0 0 1px Canvas; }
`;
