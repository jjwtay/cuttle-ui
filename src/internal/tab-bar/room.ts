/** Tells the page how much of the window the bar at the bottom takes, so that nothing else is behind it. */

const NAME = "--cuttle-bar-bottom";
/** How far the bar reaches from the bottom of the window. A page can use the variable too. */
export const BAR_BOTTOM: string = `var(${NAME}, 0px)`;

const heights = new Map<Element, number>();
/** One sheet that changes, so that the page keeps its own `style` on `<html>`. */
let sheet: CSSStyleSheet | undefined;

/**
 * Keeps this many pixels free for a bar, and none with 0. The browser then also scrolls what the
 * reader goes to with the keyboard to above the bar.
 */
export const takeRoom = (bar: Element, height: number): void => {
  if (height > 0) heights.set(bar, height);
  else if (!heights.delete(bar)) return;
  sheet ??= new CSSStyleSheet();
  if (!document.adoptedStyleSheets.includes(sheet)) document.adoptedStyleSheets.push(sheet);
  const highest = Math.max(0, ...heights.values());
  sheet.replaceSync(
    highest > 0
      ? `:where(:root) { ${NAME}: ${highest}px; scroll-padding-bottom: var(${NAME}); }`
      : "",
  );
};
