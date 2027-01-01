/** The base of every component: puts the CSS and the behavior of the theme into its shadow root. */
import { forcedColorsBase } from "./forced-colors.js";
import { sharedStyles } from "./intents.js";
import { iconStyles } from "./icon.js";
import { LitElement } from "./lit.js";
import { connect, disconnect, getStyleTheme, layeredSheetOf, sheetOf } from "./theme-registry.js";
import type { ComponentName, Themed } from "./theme-registry.js";

/** The styles of a component that are the same in every theme. */
export interface ComponentStyles {
  /** Layout and what the browser does by itself, before the theme. */
  readonly base: string;
  /** Windows high contrast mode. It wins from the theme, whatever selectors that has. */
  readonly forcedColors: string;
}

/**
 * What a page can style with `:state()`. The part `base` has them as `data-*` for the theme, so
 * that both always see the same.
 */
export const STATES = [
  "active",
  "checked",
  "current",
  "disabled",
  "endless",
  "expanded",
  "filled",
  "focused",
  "found",
  "indeterminate",
  "invalid",
  "moving",
  "playing",
  "receiving",
  "selected",
  "shown",
  "waiting",
] as const;

/** The base of every component. */
export abstract class CuttleElement extends LitElement implements Themed {
  /** The name of the component in a theme. */
  protected abstract readonly component: ComponentName;
  /** What is the same in every theme. */
  protected abstract readonly componentStyles: ComponentStyles;
  /** What the browser knows about the element, such as its role. */
  protected readonly internals: ElementInternals = this.attachInternals();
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

  protected override updated(changed: ReadonlyMap<PropertyKey, unknown>): void {
    super.updated(changed);
    const { states } = this.internals;
    const set = (state: string, on: boolean): unknown =>
      on ? states.add(state) : states.delete(state);
    const shown = this.shadowRoot?.querySelector('[part="base"]');
    for (const state of STATES) set(state, shown?.matches(`[data-${state}], [${state}]`) ?? false);
    for (const state of ["open", "loading"]) set(state, Reflect.get(this, state) === true);
  }

  /** Called when the style theme of the page has changed. */
  themeChanged(): void {
    const theme = getStyleTheme();
    const { base, forcedColors } = this.componentStyles;
    if (this.shadowRoot) {
      this.shadowRoot.adoptedStyleSheets = [
        ...[
          sharedStyles + iconStyles,
          base,
          theme ? `:host { ${theme.derived} }` : "",
          theme?.components[this.component] ?? "",
        ].map(layeredSheetOf),
        sheetOf(`@media (forced-colors: active) { ${forcedColorsBase} ${forcedColors} }`),
      ];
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
