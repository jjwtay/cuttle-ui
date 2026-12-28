/** The base of every component: puts the CSS and the behavior of the theme into its shadow root. */
import { sharedStyles } from "./intents.js";
import { LitElement } from "./lit.js";
import { connect, disconnect, getStyleTheme, sheetOf } from "./theme-registry.js";
import type { ComponentName, Themed } from "./theme-registry.js";

/** The styles of a component that are the same in every theme. */
export interface ComponentStyles {
  /** Layout and what the browser does by itself, before the theme. */
  readonly base: string;
  /** Windows high contrast mode, after the theme. */
  readonly forcedColors: string;
}

/** The base of every component. */
export abstract class CuttleElement extends LitElement implements Themed {
  /** The name of the component in a theme. */
  protected abstract readonly component: ComponentName;
  /** What is the same in every theme. */
  protected abstract readonly componentStyles: ComponentStyles;
  #behavior: AbortController | undefined;

  override connectedCallback(): void {
    super.connectedCallback();
    connect(this);
    this.themeChanged();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    disconnect(this);
    this.#behavior?.abort();
  }

  /** Called when the style theme of the page has changed. */
  themeChanged(): void {
    const theme = getStyleTheme();
    const { base, forcedColors } = this.componentStyles;
    if (this.shadowRoot) {
      this.shadowRoot.adoptedStyleSheets = [
        sharedStyles,
        base,
        theme ? `:host { ${theme.derived} }` : "",
        theme?.components[this.component] ?? "",
        `@media (forced-colors: active) { ${forcedColors} }`,
      ].map(sheetOf);
    }
    this.#behavior?.abort();
    const behavior = theme?.behaviors?.[this.component];
    if (!behavior) return;
    const controller = new AbortController();
    this.#behavior = controller;
    void this.updateComplete.then(() => {
      const effects = this.shadowRoot?.querySelector<HTMLElement>('[part="effects"]');
      const { signal } = controller;
      if (!effects || signal.aborted) return;
      behavior.attach({ host: this, effects, signal });
      signal.addEventListener("abort", () => effects.replaceChildren());
    });
  }
}
