/** Which dialogs are open. Only the content of the last one can be used, so toasts go there. */

/** A dialog, which says itself whether it is open. */
export type OpenDialog = HTMLElement & { readonly open: boolean };

const dialogs: OpenDialog[] = [];
const watchers = new Set<(dialog: HTMLElement) => void>();

/** The dialog above all others, if there is one. Not one that was just told to close. */
export const topDialog = (): HTMLElement | undefined => dialogs.findLast((one) => one.open);

/** Says that a dialog is open. */
export const dialogOpened = (dialog: OpenDialog): void => {
  if (!dialogs.includes(dialog)) dialogs.push(dialog);
};

/** Says that a dialog is closing, or was taken out of the page. */
export const dialogLeft = (dialog: OpenDialog): void => {
  const index = dialogs.indexOf(dialog);
  if (index === -1) return;
  dialogs.splice(index, 1);
  for (const watcher of watchers) watcher(dialog);
};

/** Calls a function for each dialog that leaves. Adding the same one again changes nothing. */
export const whenDialogLeaves = (watcher: (dialog: HTMLElement) => void): void => {
  watchers.add(watcher);
};
