/** The checkbox. */
import { Toggle } from "../form/toggle.js";
import { toggleBase, toggleForcedColors } from "../form/toggle-styles.js";
import { intentStylesFor } from "../intents.js";
import { html, live, nothing } from "../lit.js";
import type { PropertyOptions } from "../lit.js";

const base = `
  ${intentStylesFor("primary")}
  ${toggleBase}
  [part="box"] {
    box-sizing: border-box;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 1.125em;
    height: 1.125em;
    border: 1px solid var(--cuttle-border-control);
  }
  [part="mark"] { width: 100%; height: 100%; fill: none; stroke: currentColor; stroke-width: 3; }
  [part="mark"] path { display: none; }
  [data-checked]:not([data-indeterminate]) .check, [data-indeterminate] .dash { display: inline; }
  input:focus-visible ~ [part="box"] {
    outline: var(--cuttle-focus-width) solid var(--cuttle-focus);
    outline-offset: var(--cuttle-focus-offset);
  }
`;
const forcedColors = `
  ${toggleForcedColors}
  input:focus-visible ~ [part="box"] { outline: 2px solid Highlight; outline-offset: 2px; }
`;

/**
 * A checkbox.
 *
 * Slot: the label. Event: `change`.
 * Parts: `base`, `control`, `box`, `mark`, `label`, `help` and `effects`.
 */
export class CuttleCheckbox extends Toggle {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    indeterminate: { type: Boolean },
  };

  /** Whether it shows that only some of what it stands for is on. A click ends this. */
  declare indeterminate: boolean;

  protected override readonly component = "checkbox";
  protected override readonly componentStyles = { base, forcedColors };

  constructor() {
    super();
    this.indeterminate = false;
  }

  protected override render(): unknown {
    const { shownError: error } = this;
    return html`<label
        part="base"
        data-size=${this.size}
        ?data-checked=${this.checked}
        ?data-indeterminate=${this.indeterminate}
        ?data-disabled=${this.isDisabled}
        ?data-invalid=${error !== ""}
      >
        <span part="control">
          <input
            type="checkbox"
            .checked=${live(this.checked)}
            .indeterminate=${live(this.indeterminate)}
            ?disabled=${this.isDisabled}
            ?required=${this.required}
            aria-label=${this.getAttribute("aria-label") ?? nothing}
            aria-describedby="help"
            aria-invalid=${String(error !== "")}
            @change=${this.#changed}
          />
          <span part="effects" aria-hidden="true"></span>
          <span part="box" aria-hidden="true">
            <svg part="mark" viewBox="0 0 24 24">
              <path class="check" d="M5 12.5l4.5 4.5L19 7.5" />
              <path class="dash" d="M6 12h12" />
            </svg>
          </span>
        </span>
        <span part="label"><slot></slot></span>
      </label>
      <div part="help" id="help" aria-live="polite">${error || this.help}</div>`;
  }

  readonly #changed = (event: Event): void => {
    this.indeterminate = false;
    this.whenChanged(event);
  };
}
