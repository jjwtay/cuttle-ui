/** The web components of the app, which it names by their tags. */

/** Tag names by the name that the settings use. */
export type Widgets = Readonly<Record<string, string>>;

/** Knows which tags can be used already. */
export class WidgetTags {
  /** Called when a component has loaded. */
  readonly #loaded: () => void;
  protected readonly warn: (text: string) => void;
  readonly #awaited = new Set<string>();

  constructor(loaded: () => void, warn: (text: string) => void) {
    this.#loaded = loaded;
    this.warn = warn;
  }

  /** The tag, when it can be used already. Otherwise it says so when it can. */
  ready(tag: string): string | undefined {
    if (!tag) return undefined;
    if (customElements.get(tag)) return tag;
    void this.#wait(tag);
    return undefined;
  }
  async #wait(tag: string): Promise<void> {
    if (this.#awaited.has(tag)) return;
    this.#awaited.add(tag);
    try {
      await customElements.whenDefined(tag);
      this.#loaded();
    } catch {
      this.warn(`"${tag}" cannot be the name of a web component.`);
    }
  }
}
