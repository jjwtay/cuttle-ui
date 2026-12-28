/** The base of the checkbox and the switch, which are on or off. */
import type { PropertyOptions } from "../lit.js";
import type { Intent } from "../variables.js";
import type { ControlSize } from "./field.js";
import { FormControl } from "./form-control.js";
import type { Problem } from "./form-control.js";
import { missing } from "./required.js";

/** Keeps `checked` in step with an `<input type="checkbox">` in the component. */
export abstract class Toggle extends FormControl {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    checked: { type: Boolean },
    value: {},
    size: { reflect: true, useDefault: true },
    intent: { reflect: true, useDefault: true },
  };

  /** Whether it is on. The attribute is what a reset goes back to. */
  declare checked: boolean;
  /** What the form gets when it is on. Default: `on`. */
  declare value: string;
  /** Default: `medium`. */
  declare size: ControlSize;
  /** The color when it is on. Default: `primary`. */
  declare intent: Intent;

  constructor() {
    super();
    this.checked = false;
    this.value = "on";
    this.size = "medium";
    this.intent = "primary";
  }

  protected override formValue(): string | null {
    return this.checked ? this.value : null;
  }
  protected override problem(): Problem | undefined {
    return this.required && !this.checked ? missing("checkbox") : undefined;
  }
  protected override resetValue(): void {
    this.checked = this.hasAttribute("checked");
  }
  /** Called by the browser to bring back the value, for example after going back. */
  formStateRestoreCallback(state: unknown): void {
    this.checked = state !== null;
  }
  /** Turns it on or off, unless it is disabled. */
  override click(): void {
    this.shadowRoot?.querySelector("input")?.click();
  }

  protected readonly whenChanged = (event: Event): void => {
    this.checked = (event.target as HTMLInputElement).checked;
    this.announce("change");
  };
}
