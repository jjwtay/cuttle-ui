/** Cuttle in Angular: a reactive form, events, a list, and a select of Angular Material in our dialog. */
import { JsonPipe } from "@angular/common";
import { Component, CUSTOM_ELEMENTS_SCHEMA, signal } from "@angular/core";
import { FormControl, FormGroup, ReactiveFormsModule } from "@angular/forms";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatSelectModule } from "@angular/material/select";
import { bootstrapApplication } from "@angular/platform-browser";
import "cuttle-ui/button.js";
import "cuttle-ui/checkbox.js";
import "cuttle-ui/dialog.js";
import "cuttle-ui/select.js";
import "cuttle-ui/text-field.js";

import { KINDS, showTheme, THEMES } from "../../shared.ts";
import { CUTTLE_FORMS } from "./cuttle-forms.ts";

@Component({
  selector: "demo-app",
  imports: [JsonPipe, ReactiveFormsModule, MatFormFieldModule, MatSelectModule, ...CUTTLE_FORMS],
  // Angular has to know that there are tags which are not its own components.
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <main>
      <cuttle-select label="Theme" [value]="themes[0].name" (change)="show($event)">
        @for (theme of themes; track theme.name) {
          <cuttle-option [value]="theme.name">{{ theme.name }}</cuttle-option>
        }
      </cuttle-select>
      <form [formGroup]="data" (ngSubmit)="send($event)">
        <cuttle-text-field name="name" label="Name" required formControlName="name" />
        <cuttle-select name="kind" label="Kind" formControlName="kind">
          @for (kind of kinds; track kind.value) {
            <cuttle-option [value]="kind.value">{{ kind.label }}</cuttle-option>
          }
        </cuttle-select>
        <cuttle-checkbox name="agree" formControlName="agree">I agree</cuttle-checkbox>
        <cuttle-button type="submit" intent="primary">Send</cuttle-button>
      </form>
      <cuttle-button (click)="data.setValue({ name: 'Ada', kind: 'home', agree: true })"
        >Fill in</cuttle-button
      >
      <cuttle-button (click)="open.set(true)">Open</cuttle-button>
      <cuttle-dialog [open]="open()" closable (cuttle-close)="open.set(false)">
        <span slot="title">A dialog</span>
        <mat-form-field>
          <mat-select value="one">
            <mat-option value="one">One</mat-option>
            <mat-option value="two">Two</mat-option>
          </mat-select>
        </mat-form-field>
      </cuttle-dialog>
      <output id="state">{{ data.value | json }}</output>
      <output id="sent">{{ sent() }}</output>
      <output id="open">{{ open() }}</output>
      <output id="valid">{{ data.valid }}</output>
    </main>
  `,
})
class DemoApp {
  protected readonly themes = THEMES;
  protected readonly kinds = KINDS;
  protected readonly open = signal(false);
  protected readonly sent = signal("");
  protected readonly data = new FormGroup({
    name: new FormControl("", { nonNullable: true }),
    kind: new FormControl("", { nonNullable: true }),
    agree: new FormControl(false, { nonNullable: true }),
  });

  constructor() {
    showTheme(THEMES[0].name);
  }
  protected show(event: Event): void {
    showTheme((event.target as HTMLElement & { value: string }).value);
  }
  protected send(event: Event): void {
    const form = event.target as HTMLFormElement;
    // Angular turns off the check of the browser, so this asks for it. It also shows the problems.
    if (form.reportValidity()) this.sent.set(JSON.stringify([...new FormData(form)]));
  }
}

bootstrapApplication(DemoApp).catch(console.error);
