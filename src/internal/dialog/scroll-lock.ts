/** Stops the page from scrolling behind a dialog, without a jump when its scrollbar goes away. */

const holders = new Set<object>();
let before: { readonly overflow: string; readonly paddingRight: string } | undefined;

/** Locks the page, until everything that locked it has let go. */
export const lockScroll = (holder: object): void => {
  const root = document.documentElement;
  if (holders.size === 0) {
    const width = window.innerWidth - root.clientWidth;
    before = { overflow: root.style.overflow, paddingRight: root.style.paddingRight };
    if (width > 0) {
      const padding = Number.parseFloat(getComputedStyle(root).paddingRight) || 0;
      root.style.paddingRight = `${padding + width}px`;
    }
    root.style.overflow = "hidden";
  }
  holders.add(holder);
};

/** Lets go of the page. */
export const unlockScroll = (holder: object): void => {
  if (!holders.delete(holder) || holders.size > 0 || !before) return;
  Object.assign(document.documentElement.style, before);
  before = undefined;
};
