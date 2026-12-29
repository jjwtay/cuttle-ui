/** The file field: files from the computer of the reader, chosen or dropped. */
import { Field } from "../form/field.js";
import type { Problem } from "../form/form-control.js";
import { missing } from "../form/required.js";
import { fieldBase, fieldForcedColors } from "../form/styles.js";
import { html, nothing } from "../lit.js";
import type { PropertyOptions } from "../lit.js";

const base = `
  ${fieldBase}
  [part="input"] { display: flex; align-items: center; gap: 0.75em; overflow: hidden; cursor: pointer; }
  /* As large as the box, so that a click anywhere in it opens the dialog of the browser. */
  [part="input"]::after { position: absolute; inset: 0; content: ""; }
  [part="browse"] { flex: none; }
  [part="names"] { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  [data-empty] [part="names"] { color: var(--cuttle-color-on-surface-muted); }
  [part="control"][data-dragging] {
    outline: 2px dashed var(--cuttle-focus);
    outline-offset: 2px;
  }
`;

/** What `cuttle-reject` of a file field says. */
export interface FileRejectDetail {
  /** Those of a type that it does not accept, or too many. */
  readonly files: readonly File[];
}

/**
 * A file field.
 *
 * Slots: those of the text field, and `browse`. Events: `input` and `change`, and
 * `cuttle-reject` for files that it does not take, with `detail.files`.
 * Parts: those of the text field, and `browse` and `names`.
 */
export class CuttleFileField extends Field {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    multiple: { type: Boolean },
    accept: {},
    browseLabel: { attribute: "browse-label" },
    files: { state: true },
  };

  /** Whether several can be chosen. */
  declare multiple: boolean;
  /** What can be chosen, as on an `<input>`, such as `image/*,.pdf`. */
  declare accept: string;
  /** The text of its button. Default: `Choose file`. */
  declare browseLabel: string;
  /** The chosen files. */
  declare files: readonly File[];

  protected override readonly component = "file-field";
  protected override readonly componentStyles = { base, forcedColors: fieldForcedColors };

  constructor() {
    super();
    this.multiple = false;
    this.accept = "";
    this.browseLabel = "Choose file";
    this.placeholder = "No file chosen";
    this.files = [];
  }

  /** It always shows something, so a label never lies in it. */
  protected override get filled(): boolean {
    return true;
  }
  protected override formValue(): FormData | null {
    if (!this.name || this.files.length === 0) return null;
    const data = new FormData();
    for (const file of this.files) data.append(this.name, file);
    return data;
  }
  protected override problem(): Problem | undefined {
    return this.required && this.files.length === 0 ? missing("file") : undefined;
  }
  protected override resetValue(): void {
    this.files = [];
  }

  protected override control(): unknown {
    const names = this.files.map(({ name }) => name).join(", ");
    return html`<button
        part="input"
        id="input"
        type="button"
        aria-label=${this.hiddenLabel}
        aria-labelledby="${this.labelText ? "label" : "input"} browse names"
        aria-describedby="help"
        ?data-empty=${names === ""}
        ?disabled=${this.isDisabled}
        @click=${this.#browse}
        @dragover=${this.#dragged}
        @dragleave=${this.#dragged}
        @drop=${this.#dropped}
      >
        <span part="browse" id="browse"><slot name="browse">${this.browseLabel}</slot></span>
        <span part="names" id="names" title=${names || nothing}>${names || this.placeholder}</span>
      </button>
      <input
        type="file"
        hidden
        accept=${this.accept || nothing}
        ?multiple=${this.multiple}
        @input=${(event: Event) => event.stopPropagation()}
        @change=${this.#chosen}
      />`;
  }

  /** Takes files, and tells the page about those that it does not take. */
  #take(files: readonly File[], refused: readonly File[] = []): void {
    const taken = this.multiple ? files : files.slice(0, 1);
    // Closing the dialog of the browser without choosing keeps what there was.
    if (taken.length > 0) {
      this.files = taken;
      this.announce("input", "change");
    }
    const detail: FileRejectDetail = { files: [...refused, ...files.slice(taken.length)] };
    if (detail.files.length > 0) this.dispatchEvent(new CustomEvent("cuttle-reject", { detail }));
  }
  readonly #browse = (): void => {
    this.shadowRoot?.querySelector<HTMLInputElement>('input[type="file"]')?.click();
  };
  readonly #chosen = (event: Event): void => {
    event.stopPropagation();
    const input = event.target as HTMLInputElement;
    this.#take([...(input.files ?? [])]);
    // So that choosing the same file again is a change too.
    input.value = "";
  };
  readonly #dragged = (event: DragEvent): void => {
    if (this.isDisabled || !event.dataTransfer?.types.includes("Files")) return;
    event.preventDefault();
    this.#mark(event.type === "dragover");
  };
  readonly #dropped = (event: DragEvent): void => {
    if (this.isDisabled || !event.dataTransfer) return;
    event.preventDefault();
    this.#mark(false);
    const files = [...event.dataTransfer.files];
    const accepted = files.filter((file) => isAccepted(file, this.accept));
    this.#take(
      accepted,
      files.filter((file) => !accepted.includes(file)),
    );
  };
  #mark(dragging: boolean): void {
    this.shadowRoot?.querySelector('[part="control"]')?.toggleAttribute("data-dragging", dragging);
  }
}

/** Whether `accept` allows a file. The browser only checks this in its own dialog. */
export function isAccepted({ name, type }: Pick<File, "name" | "type">, accept: string): boolean {
  const wanted = accept
    .split(",")
    .map((one) => one.trim().toLowerCase())
    .filter(Boolean);
  return (
    wanted.length === 0 ||
    wanted.some((one) =>
      one.startsWith(".")
        ? name.toLowerCase().endsWith(one)
        : one.endsWith("/*")
          ? type.startsWith(one.slice(0, -1))
          : type === one,
    )
  );
}
