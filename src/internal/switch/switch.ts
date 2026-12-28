/** The switch: like a checkbox, for something that takes effect at once. */
import { Toggle } from "../form/toggle.js";
import { toggleBase, toggleForcedColors } from "../form/toggle-styles.js";
import { intentStylesFor } from "../intents.js";
import { html, live, nothing } from "../lit.js";

const base = `
  ${intentStylesFor("primary")}
  ${toggleBase}
  [part="track"] {
    box-sizing: border-box;
    position: relative;
    display: inline-flex;
    align-items: center;
    width: 2.25em;
    height: 1.25em;
    border-radius: 99px;
    background: var(--cuttle-border-control);
  }
  [data-checked] [part="track"] { background: var(--cuttle-intent); }
  [part="thumb"] {
    box-sizing: border-box;
    width: 1em;
    height: 1em;
    border-radius: 50%;
    background: var(--cuttle-color-surface);
  }
  [data-checked] [part="thumb"] { margin-inline-start: auto; }
  input:focus-visible ~ [part="track"] {
    outline: var(--cuttle-focus-width) solid var(--cuttle-focus);
    outline-offset: var(--cuttle-focus-offset);
  }
`;
const forcedColors = `
  ${toggleForcedColors}
  input:focus-visible ~ [part="track"] { outline: 2px solid Highlight; outline-offset: 2px; }
`;

/**
 * A switch.
 *
 * Slot: the label. Event: `change`.
 * Parts: `base`, `control`, `track`, `thumb`, `label`, `help` and `effects`.
 */
export class CuttleSwitch extends Toggle {
  protected override readonly component = "switch";
  protected override readonly componentStyles = { base, forcedColors };

  protected override render(): unknown {
    const { shownError: error } = this;
    return html`<label
        part="base"
        data-size=${this.size}
        ?data-checked=${this.checked}
        ?data-disabled=${this.isDisabled}
        ?data-invalid=${error !== ""}
      >
        <span part="control">
          <input
            type="checkbox"
            role="switch"
            .checked=${live(this.checked)}
            ?disabled=${this.isDisabled}
            ?required=${this.required}
            aria-label=${this.getAttribute("aria-label") ?? nothing}
            aria-describedby="help"
            aria-invalid=${String(error !== "")}
            @change=${this.whenChanged}
          />
          <span part="track" aria-hidden="true"
            ><span part="thumb"><span part="effects"></span></span
          ></span>
        </span>
        <span part="label"><slot></slot></span>
      </label>
      <div part="help" id="help" aria-live="polite">${error || this.help}</div>`;
  }
}
