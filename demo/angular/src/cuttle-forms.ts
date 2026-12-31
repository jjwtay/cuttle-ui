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
    "cuttle-combobox[ngModel],cuttle-combobox[formControl],cuttle-combobox[formControlName]," +
    "cuttle-radio-group[ngModel],cuttle-radio-group[formControl],cuttle-radio-group[formControlName]," +
    "cuttle-toggle-group[ngModel],cuttle-toggle-group[formControl],cuttle-toggle-group[formControlName]," +
    "cuttle-date-picker[ngModel],cuttle-date-picker[formControl],cuttle-date-picker[formControlName]," +
    "cuttle-time-picker[ngModel],cuttle-time-picker[formControl],cuttle-time-picker[formControlName]," +
    "cuttle-date-time-picker[ngModel],cuttle-date-time-picker[formControl],cuttle-date-time-picker[formControlName]," +
    "cuttle-color-picker[ngModel],cuttle-color-picker[formControl],cuttle-color-picker[formControlName]",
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

/** For the slider: a number, or two of them. */
@Directive({
  selector: "cuttle-slider[ngModel],cuttle-slider[formControl],cuttle-slider[formControlName]",
  host: { "(input)": "read()", "(change)": "read()", "(focusout)": "touched()" },
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => CuttleRange), multi: true },
    { provide: NG_VALIDATORS, useExisting: forwardRef(() => CuttleRange), multi: true },
  ],
})
export class CuttleRange extends CuttleControl {
  private readonly slider = this.element as unknown as { value: number; end?: number };

  writeValue(value: unknown): void {
    const [low, high] = (Array.isArray(value) ? value : [value]) as readonly (
      | number
      | null
      | undefined
    )[];
    this.slider.value = low ?? Number.NaN;
    if (typeof high === "number") this.slider.end = high;
  }
  protected read(): void {
    const { value, end } = this.slider;
    this.changed(end === undefined ? value : [value, end]);
  }
}

/** For the date range picker: the first and the last day, or `null` while one is missing. */
@Directive({
  selector:
    "cuttle-date-range-picker[ngModel],cuttle-date-range-picker[formControl],cuttle-date-range-picker[formControlName]",
  host: { "(input)": "read()", "(change)": "read()", "(focusout)": "touched()" },
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => CuttlePeriod), multi: true },
    { provide: NG_VALIDATORS, useExisting: forwardRef(() => CuttlePeriod), multi: true },
  ],
})
export class CuttlePeriod extends CuttleControl {
  private readonly picker = this.element as unknown as { value: string; end: string };

  writeValue(value: unknown): void {
    const [first = "", last = ""] = (value as readonly [string, string] | null) ?? [];
    this.picker.value = first;
    this.picker.end = last;
  }
  protected read(): void {
    const { value, end } = this.picker;
    this.changed(value && end ? [value, end] : null);
  }
}

/** For the file field: a list of files. */
@Directive({
  selector:
    "cuttle-file-field[ngModel],cuttle-file-field[formControl],cuttle-file-field[formControlName]",
  host: { "(input)": "read()", "(change)": "read()", "(focusout)": "touched()" },
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => CuttleFiles), multi: true },
    { provide: NG_VALIDATORS, useExisting: forwardRef(() => CuttleFiles), multi: true },
  ],
})
export class CuttleFiles extends CuttleControl {
  private readonly field = this.element as unknown as { files: readonly File[] };

  writeValue(value: unknown): void {
    this.field.files = (value as readonly File[] | null) ?? [];
  }
  protected read(): void {
    this.changed(this.field.files);
  }
}

export const CUTTLE_FORMS = [
  CuttleValue,
  CuttleChecked,
  CuttleRange,
  CuttlePeriod,
  CuttleFiles,
] as const;
