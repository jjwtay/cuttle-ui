/** Reads the text of what a page puts in a slot, for names that a screen reader needs. */

const INTERACTIVE = "a, button, input, select, textarea, [tabindex]";

/** Follows the slots with these names, and renders the component again when their text changes. */
export class SlotText {
  readonly #host: HTMLElement & { requestUpdate: () => void };
  readonly #names: readonly string[];
  readonly #observer: MutationObserver;

  constructor(host: HTMLElement & { requestUpdate: () => void }, names: readonly string[]) {
    this.#host = host;
    this.#names = names;
    this.#observer = new MutationObserver(() => host.requestUpdate());
  }

  #elements(name: string): readonly Element[] {
    return [...this.#host.children].filter((child) => child.slot === name);
  }
  /** Whether the page puts something in the slot. */
  has(name: string): boolean {
    return this.#elements(name).length > 0;
  }
  /** The text in the slot, or what is there without it. */
  read(name: string, otherwise: string): string {
    const texts = this.#elements(name).map((element) => element.textContent.trim());
    return texts.filter(Boolean).join(" ") || otherwise;
  }
  /** Whether something in the slot can be pressed, so that it cannot be hidden from anyone. */
  isInteractive(name: string): boolean {
    return this.#elements(name).some(
      (element) => element.matches(INTERACTIVE) || element.querySelector(INTERACTIVE) !== null,
    );
  }
  /** For `slotchange`. */
  readonly changed = (): void => {
    this.#observer.disconnect();
    for (const element of this.#names.flatMap((name) => this.#elements(name)))
      this.#observer.observe(element, { characterData: true, childList: true, subtree: true });
    this.#host.requestUpdate();
  };
}
