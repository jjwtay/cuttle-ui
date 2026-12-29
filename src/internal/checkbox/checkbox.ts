/** The checkbox. */
import { iconSlot } from "../icon.js";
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
  [part="mark"] { width: 100%; height: 100%; stroke-width: 3; }
  [part="mark"] > span { display: none; width: 100%; height: 100%; }
  [data-checked]:not([data-indeterminate]) .check, [data-indeterminate] .dash { display: block; }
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
 * Slots: the label, `help`, and `mark` and `dash` for other icons. Event: `change`.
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
            <span part="mark" class="icon">
              <span class="check">${iconSlot("mark", "M5 12.5l4.5 4.5L19 7.5")}</span>
              <span class="dash">${iconSlot("dash", "M6 12h12")}</span>
            </span>
          </span>
        </span>
        <span part="label"><slot></slot></span>
      </label>
      ${this.helpArea()}`;
  }

  readonly #changed = (event: Event): void => {
    this.indeterminate = false;
    this.whenChanged(event);
  };
}
