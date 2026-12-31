/** The color, its code to type, and a button to take one from the screen. */
import { icon } from "../icon.js";
import { html, live, nothing } from "../lit.js";
import { canTakeColor } from "./dropper.js";
import type { ColorLabels } from "./labels.js";

/** What it shows, and does. */
export interface CodeRowOptions {
  /** The code, or an empty text. */
  readonly value: string;
  readonly labels: ColorLabels;
  /** Something else is typed. */
  readonly write: (text: string) => void;
  readonly take: () => void;
}

/** Its icon. */
export const DROPPER =
  "M13 7l4 4M15 5l1.500-1.500a2.100 2.100 0 0 1 4 4L19 9l1 1-2 2-6-6 2-2zM13.500 8.500l-9 9V20h2.500l9-9";
/** A field in the panel tells the panel, and not the page. */
const stop = (event: Event): void => event.stopPropagation();

/** A field to type in. */
export const fieldOf = (
  part: "code" | "number",
  value: string,
  label: string,
  write: (text: string) => void,
): unknown =>
  html`<cuttle-text-field
    part=${part}
    exportparts="base: ${part}-base, control: ${part}-control, input: ${part}-input"
    size="small"
    autocomplete="off"
    inputmode=${part === "number" ? "numeric" : nothing}
    aria-label=${label}
    .value=${live(value)}
    @input=${stop}
    @change=${(event: Event) => {
      event.stopPropagation();
      write((event.currentTarget as HTMLInputElement).value);
    }}
  ></cuttle-text-field>`;

/** The row. */
export const codeRow = ({ value, labels, write, take }: CodeRowOptions): unknown =>
  html`<div class="code">
    <span
      part="sample"
      style="--_color: ${value || "transparent"}"
      ?data-none=${value === ""}
    ></span>
    ${fieldOf("code", value, labels.code, write)}
    ${
      canTakeColor()
        ? html`<cuttle-button
            part="dropper"
            exportparts="base: dropper-base"
            size="small"
            variant="outline"
            intent="neutral"
            icon-only
            aria-label=${labels.dropper}
            title=${labels.dropper}
            @click=${take}
            >${icon("dropper-icon", DROPPER)}</cuttle-button
          >`
        : nothing
    }
  </div>`;
