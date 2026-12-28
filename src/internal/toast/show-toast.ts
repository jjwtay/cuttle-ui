/** The short way to show a toast from a script. */
import { topDialog, whenDialogLeaves } from "../dialog/open-dialogs.js";
import type { Intent } from "../variables.js";
import type { CuttleToast } from "./toast.js";
import type { CuttleToaster, ToastPlacement } from "./toaster.js";

/** What a toast has besides its message. */
export interface ToastOptions {
  /** Default: `neutral`. */
  readonly intent?: Intent;
  readonly title?: string;
  /** In milliseconds. With 0 it stays until it is closed. Default: 5000. */
  readonly duration?: number;
  /** Whether it has a button with a cross. Default: true. */
  readonly closable?: boolean;
  /** A button. Its action runs before the toast leaves. */
  readonly action?: { readonly label: string; readonly onClick: () => void };
  /** Moves all toasts of the page. */
  readonly placement?: ToastPlacement;
}

const slotted = (tag: string, slot: string, text: string): HTMLElement => {
  const element = document.createElement(tag);
  element.slot = slot;
  element.textContent = text;
  return element;
};

/** The toasts that were made here. Those in the HTML of the page stay where they are. */
const made = new WeakSet<Element>();
const IN_DIALOG = "toasts";

const pageToaster = (): CuttleToaster => {
  const found = document.querySelector<CuttleToaster>(`cuttle-toaster:not([slot="${IN_DIALOG}"])`);
  if (found) return found;
  const toaster = document.createElement("cuttle-toaster") as CuttleToaster;
  document.body.append(toaster);
  return toaster;
};
const toasterIn = (dialog: HTMLElement): CuttleToaster | null =>
  dialog.querySelector<CuttleToaster>(`:scope > cuttle-toaster[slot="${IN_DIALOG}"]`);

const move = (from: CuttleToaster, to: CuttleToaster): void => {
  if (from !== to) to.append(...[...from.children].filter((one) => made.has(one)));
};

/** Where toasts can be used now: in the open dialog, or else on the page. Brings them there. */
const currentToaster = (): CuttleToaster => {
  const page = pageToaster();
  const dialog = topDialog();
  if (!dialog) return page;
  let toaster = toasterIn(dialog);
  if (!toaster) {
    toaster = document.createElement("cuttle-toaster") as CuttleToaster;
    toaster.slot = IN_DIALOG;
    dialog.append(toaster);
  }
  toaster.placement = page.placement;
  toaster.label = page.label;
  move(page, toaster);
  return toaster;
};
const dialogLeft = (dialog: HTMLElement): void => {
  const toaster = toasterIn(dialog);
  if (!toaster) return;
  move(toaster, currentToaster());
  toaster.remove();
};

/** Shows a message. Returns the toast, whose `close()` takes it away before its time. */
export const toast = (message: string, options: ToastOptions = {}): CuttleToast => {
  if (options.placement) pageToaster().placement = options.placement;
  whenDialogLeaves(dialogLeft);
  const element = document.createElement("cuttle-toast") as CuttleToast;
  element.intent = options.intent ?? "neutral";
  element.duration = options.duration ?? 5000;
  element.closable = options.closable ?? true;
  if (options.title) element.append(slotted("span", "title", options.title));
  element.append(message);
  const { action } = options;
  if (action) {
    const button = slotted("cuttle-button", "end", action.label);
    button.setAttribute("variant", "text");
    button.setAttribute("size", "small");
    button.addEventListener("click", () => {
      action.onClick();
      void element.close();
    });
    element.append(button);
  }
  made.add(element);
  currentToaster().append(element);
  return element;
};
