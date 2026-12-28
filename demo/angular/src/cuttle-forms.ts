/**
 * Connects the form components of Cuttle to the forms of Angular: `ngModel`, `formControl` and
 * `formControlName`. Copy this file into your app, and import `CUTTLE_FORMS` in your components.
 */
import { Directive, ElementRef, forwardRef, inject } from "@angular/core";
import { NG_VALIDATORS, NG_VALUE_ACCESSOR } from "@angular/forms";
import type { ControlValueAccessor, ValidationErrors, Validator } from "@angular/forms";

/** What the form components have in common. */
interface FormElement extends HTMLElement {
  value: string;
  values?: readonly string[];
  multiple?: boolean;
  checked?: boolean;
  disabled: boolean;
  readonly validity: ValidityState;
  readonly validationMessage: string;
}
const nothing = (): void => undefined;

@Directive()
abstract class CuttleControl implements ControlValueAccessor, Validator {
  protected readonly element = inject<ElementRef<FormElement>>(ElementRef).nativeElement;
  protected changed: (value: unknown) => void = nothing;
  protected touched: () => void = nothing;

  abstract writeValue(value: unknown): void;
  registerOnChange(changed: (value: unknown) => void): void {
    this.changed = changed;
  }
  registerOnTouched(touched: () => void): void {
    this.touched = touched;
  }
  setDisabledState(disabled: boolean): void {
    this.element.disabled = disabled;
  }
  /** What the component itself finds wrong, such as a missing value. */
  validate(): ValidationErrors | null {
    const { validity, validationMessage } = this.element;
    return validity.valid ? null : { cuttle: validationMessage };
  }
}

/** For the components with a value. */
@Directive({
  selector:
    "cuttle-text-field[ngModel],cuttle-text-field[formControl],cuttle-text-field[formControlName]," +
    "cuttle-textarea[ngModel],cuttle-textarea[formControl],cuttle-textarea[formControlName]," +
    "cuttle-select[ngModel],cuttle-select[formControl],cuttle-select[formControlName]," +
    "cuttle-radio-group[ngModel],cuttle-radio-group[formControl],cuttle-radio-group[formControlName]",
  host: { "(input)": "read()", "(change)": "read()", "(focusout)": "touched()" },
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => CuttleValue), multi: true },
    { provide: NG_VALIDATORS, useExisting: forwardRef(() => CuttleValue), multi: true },
  ],
})
export class CuttleValue extends CuttleControl {
  writeValue(value: unknown): void {
    if (this.element.multiple) this.element.values = (value as readonly string[] | null) ?? [];
    else this.element.value = value === null || value === undefined ? "" : String(value);
  }
  protected read(): void {
    this.changed(this.element.multiple ? this.element.values : this.element.value);
  }
}

/** For the checkbox and the switch. */
@Directive({
  selector:
    "cuttle-checkbox[ngModel],cuttle-checkbox[formControl],cuttle-checkbox[formControlName]," +
    "cuttle-switch[ngModel],cuttle-switch[formControl],cuttle-switch[formControlName]",
  host: { "(change)": "read()", "(focusout)": "touched()" },
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => CuttleChecked), multi: true },
    { provide: NG_VALIDATORS, useExisting: forwardRef(() => CuttleChecked), multi: true },
  ],
})
export class CuttleChecked extends CuttleControl {
  writeValue(value: unknown): void {
    this.element.checked = Boolean(value);
  }
  protected read(): void {
    this.changed(this.element.checked);
  }
}

export const CUTTLE_FORMS = [CuttleValue, CuttleChecked] as const;
