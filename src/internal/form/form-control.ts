/** The base of everything that has a value in a form. */
import { CuttleElement } from "../element.js";
import type { PropertyOptions } from "../lit.js";

/** What is wrong with a value. */
export interface Problem {
  readonly flags: ValidityStateFlags;
  readonly message: string;
}

/** Has the same properties and methods as the form controls of the browser. */
export abstract class FormControl extends CuttleElement {
  /** Takes part in forms. */
  static readonly formAssociated = true;
  static override shadowRootOptions: ShadowRootInit = { mode: "open", delegatesFocus: true };
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    name: { reflect: true, useDefault: true },
    disabled: { type: Boolean, reflect: true },
    required: { type: Boolean, reflect: true },
    help: {},
    error: {},
    problemShown: { state: true },
  };

  /** The name of its value in a form. */
  declare name: string;
  /** Whether it cannot be used. */
  declare disabled: boolean;
  /** Whether it needs a value. */
  declare required: boolean;
  /** A text that explains it. */
  declare help: string;
  /**
   * An error to show instead of `help`, such as one from a server. It only shows: use
   * `setCustomValidity()` to also stop the form.
   */
  declare error: string;
  /** Whether a problem of the browser is shown: not before the reader has had a chance. */
  declare protected problemShown: boolean;

  protected readonly internals: ElementInternals = this.attachInternals();
  #disabledByForm = false;
  /** What the last render used. */
  #shownDisabledByForm = false;
  /** Not before it is constructed: an element that is upgraded is in the page from the start. */
  #ready = false;
  #custom = "";

  constructor() {
    super();
    this.name = "";
    this.disabled = false;
    this.required = false;
    this.help = "";
    this.error = "";
    this.problemShown = false;
    this.addEventListener("invalid", this.#whenInvalid);
  }

  /** What the form gets. */
  protected abstract formValue(): FormData | string | null;
  /** What is wrong with the value, if anything. */
  protected abstract problem(): Problem | undefined;
  /** Goes back to the value in the markup. */
  protected abstract resetValue(): void;

  /** Whether it or a fieldset around it is disabled. */
  protected get isDisabled(): boolean {
    return this.disabled || this.#disabledByForm;
  }
  /** The error to show now. */
  protected get shownError(): string {
    return this.error || (this.problemShown ? this.internals.validationMessage : "");
  }

  /** The form that it belongs to. */
  get form(): HTMLFormElement | null {
    return this.internals.form;
  }
  /** What is wrong with it, as on an `<input>`. */
  get validity(): ValidityState {
    return this.internals.validity;
  }
  /** Says what is wrong with it. */
  get validationMessage(): string {
    return this.internals.validationMessage;
  }
  /** Whether it is checked when the form is submitted. */
  get willValidate(): boolean {
    return this.internals.willValidate;
  }
  /** Whether its value is right. */
  checkValidity(): boolean {
    return this.internals.checkValidity();
  }
  /** Whether its value is right. Shows it if not. */
  reportValidity(): boolean {
    return this.internals.reportValidity();
  }
  /** Makes it invalid with this message, or no longer when it is empty. */
  setCustomValidity(message: string): void {
    this.#custom = message;
    this.syncForm();
    this.requestUpdate();
  }

  /** Tells the form about the value. Runs at once, so that the form is never behind. */
  protected syncForm(): void {
    this.internals.setFormValue(this.formValue());
    const problem = this.#custom
      ? { flags: { customError: true }, message: this.#custom }
      : this.problem();
    this.internals.setValidity(problem?.flags ?? {}, problem?.message);
  }

  /** Called by Lit at the moment a property changes, before it renders. */
  override requestUpdate(name?: PropertyKey, old?: unknown, options?: PropertyOptions): void {
    super.requestUpdate(name, old, options);
    if (name !== undefined && this.#ready) this.syncForm();
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.#ready = true;
    this.syncForm();
  }

  protected override willUpdate(changed: ReadonlyMap<PropertyKey, unknown>): void {
    super.willUpdate(changed);
    this.#shownDisabledByForm = this.#disabledByForm;
  }
  protected override updated(changed: ReadonlyMap<PropertyKey, unknown>): void {
    super.updated(changed);
    this.syncForm();
    // Writing the attribute `disabled` makes the browser call `formDisabledCallback` in the middle of
    // an update, after the component has rendered.
    if (this.#shownDisabledByForm !== this.#disabledByForm) this.requestUpdate();
  }

  /** Called by the browser when a fieldset around it is disabled or enabled. */
  formDisabledCallback(disabled: boolean): void {
    this.#disabledByForm = disabled;
    this.requestUpdate();
  }
  /** Called by the browser when the form is reset. */
  formResetCallback(): void {
    this.resetValue();
    this.problemShown = false;
  }

  /** Tells the page that the reader has changed the value. */
  protected announce(...types: readonly ("input" | "change")[]): void {
    for (const type of types)
      this.dispatchEvent(new Event(type, { bubbles: true, composed: type === "input" }));
    if (types.includes("change")) this.problemShown = true;
  }

  /** Shows the message in the component, and not in a bubble of the browser. */
  readonly #whenInvalid = (event: Event): void => {
    if (event.target !== this) return;
    event.preventDefault();
    this.problemShown = true;
    const first = [...(this.form?.elements ?? [this])].find(
      (element) => element.matches(":invalid") && !element.matches("fieldset"),
    );
    if (first === this) this.focus();
  };
}
