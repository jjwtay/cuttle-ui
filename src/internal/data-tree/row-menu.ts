/** The menu of a row in a data tree, and the questions that it asks. It loads when rows have one. */
import "../../button.js";
import "../../dialog.js";
import "../../menu.js";
import "../../text-field.js";
import { fillIn } from "../fill-in.js";
import { guard, html, nothing, render } from "../lit.js";
import type { DataTreeData, DataTreeRow } from "./data.js";
import type { DataTreeLabels } from "./labels.js";
import type { RowWays } from "./ways.js";

/** What the menu of one row shows and does. */
export interface RowMenuInfo {
  readonly row: DataTreeRow;
  /** What the app adds. */
  readonly own: readonly Element[];
  readonly ways: RowWays | undefined;
  readonly labels: DataTreeLabels;
  readonly language: string;
  readonly move: (place: number, isStep: boolean) => void;
  readonly moveInto: (folder: string) => void;
  /** When an item of the app is chosen. */
  readonly choose: (
    event: CustomEvent<{ readonly value: string; readonly checked?: boolean }>,
  ) => void;
  /** When it has closed. `hasFocus` is whether the reader was still in it. */
  readonly closed: (hasFocus: boolean) => void;
  /** When it asks something after that. */
  readonly asks: () => void;
}

const WAYS = [
  { way: "top", label: "moveToTop", hint: "keyTop", keys: "Alt+Home" },
  { way: "up", label: "moveUp", hint: "keyUp", keys: "Alt+ArrowUp" },
  { way: "down", label: "moveDown", hint: "keyDown", keys: "Alt+ArrowDown" },
  { way: "bottom", label: "moveToBottom", hint: "keyBottom", keys: "Alt+End" },
] as const;

/** Draws in an element of the tree. */
export class RowMenu {
  readonly #container: HTMLElement;
  #info: RowMenuInfo | undefined;
  #question: "position" | "folder" | undefined;
  /** What happens when the menu or the dialog is gone, and the row has the focus again. */
  #then: (() => void) | undefined;

  constructor(container: HTMLElement) {
    this.#container = container;
    // Those of a field would look like those of the tree.
    for (const type of ["input", "change"])
      container.addEventListener(type, (event) => event.stopPropagation());
  }

  /** Opens it, this far from the corner of the tree. */
  async show(info: RowMenuInfo, at: { readonly x: number; readonly y: number }): Promise<void> {
    this.close();
    this.#info = info;
    this.#container.style.left = `${at.x}px`;
    this.#container.style.top = `${at.y}px`;
    this.#draw();
    const menu = this.#container.querySelector("cuttle-menu");
    await menu?.updateComplete;
    menu?.show();
  }
  /** What is different while it is open. */
  update(info: RowMenuInfo): void {
    this.#info = info;
    this.#draw();
  }
  /** Without doing anything. */
  close(): void {
    this.#then = undefined;
    this.#container.querySelector("cuttle-menu")?.close({ focus: false });
    this.#container.querySelector("cuttle-dialog")?.close();
  }
  #draw(): void {
    const info = this.#info;
    if (info)
      render([this.#menu(info), this.#question ? this.#dialog(info) : nothing], this.#container);
  }

  #menu({ choose, labels, own, row, ways }: RowMenuInfo): unknown {
    return html`<cuttle-menu
      part="menu"
      exportparts="popup: menu-popup"
      label=${row.name}
      @cuttle-select=${choose}
      @cuttle-close=${this.#closed}
      @contextmenu=${(event: Event) => event.preventDefault()}
    >
      <span slot="trigger" class="at" aria-hidden="true"></span>
      ${own} ${own.length > 0 && ways ? html`<cuttle-menu-divider></cuttle-menu-divider>` : nothing}
      ${ways ? this.#ways(ways, labels) : nothing}
    </cuttle-menu>`;
  }
  #ways({ canLeave, canStay, count, place }: RowWays, labels: DataTreeLabels): unknown {
    const places = { top: 0, up: place - 1, down: place + 1, bottom: count - 1 };
    const isNowhere = {
      top: place === 0,
      up: place === 0,
      down: place === count - 1,
      bottom: place === count - 1,
    };
    const ask = (question: "position" | "folder") => () => this.#ask(question);
    return [
      ...WAYS.map(
        ({ hint, keys, label, way }) =>
          html`<cuttle-menu-item
            part="menu-item move-${way}"
            aria-keyshortcuts=${keys}
            .disabled=${!canStay || isNowhere[way]}
            @cuttle-select=${this.#does(() => this.#info?.move(places[way], way === "up" || way === "down"))}
            >${labels[label]}<span slot="end" part="keys" aria-hidden="true"
              >${labels[hint]}</span
            ></cuttle-menu-item
          >`,
      ),
      html`<cuttle-menu-divider></cuttle-menu-divider>
        <cuttle-menu-item
          part="menu-item move-position"
          .disabled=${!canStay}
          @cuttle-select=${this.#does(ask("position"))}
          >${labels.moveToPosition}</cuttle-menu-item
        >
        <cuttle-menu-item
          part="menu-item move-folder"
          .disabled=${!canLeave}
          @cuttle-select=${this.#does(ask("folder"))}
          >${labels.moveToFolder}</cuttle-menu-item
        >`,
    ];
  }
  /** Ours do not go to the app. They wait until the menu has closed. */
  #does(what: () => void): (event: Event) => void {
    return (event) => {
      event.stopPropagation();
      this.#then = what;
    };
  }
  readonly #closed = (): void => {
    const { activeElement } = this.#container.getRootNode() as ShadowRoot;
    const then = this.#then;
    this.#then = undefined;
    this.#info?.closed(this.#container.contains(activeElement));
    then?.();
  };

  /* The questions */

  #ask(question: "position" | "folder"): void {
    this.#info?.asks();
    this.#question = question;
    this.#draw();
    const dialog = this.#container.querySelector("cuttle-dialog");
    dialog?.show();
    void dialog?.updateComplete.then(() => this.#focusQuestion());
  }
  get #field(): HTMLElementTagNameMap["cuttle-text-field"] | null {
    return this.#container.querySelector("cuttle-text-field");
  }
  get #folders(): HTMLElementTagNameMap["cuttle-data-tree"] | null {
    return this.#container.querySelector("cuttle-data-tree");
  }
  async #focusQuestion(): Promise<void> {
    await this.#field?.updateComplete;
    this.#field?.focus();
    const folders = this.#folders;
    if (folders && !(await folders.showRow(folders.value, { focus: true }))) folders.focus();
  }
  #dialog({ labels, language, row, ways }: RowMenuInfo): unknown {
    if (!ways) return nothing;
    const isFolder = this.#question === "folder";
    const { count, folder, folders, place } = ways;
    const title = fillIn(
      isFolder ? labels.moveRowTo : labels.moveRow,
      { name: row.name },
      language,
    );
    return html`<cuttle-dialog
      part="dialog"
      exportparts="panel: dialog-panel, title: dialog-title"
      @cuttle-closed=${this.#answered}
    >
      <span slot="title">${title}</span>
      ${
        isFolder
          ? html`<cuttle-data-tree
              part="folders"
              label=${labels.folder}
              .locale=${language}
              .labels=${labels}
              .data=${folders}
              .value=${folder}
              .openRows=${guard([], () => openIn(folders))}
            ></cuttle-data-tree>`
          : html`<cuttle-text-field
              part="position"
              type="number"
              min="1"
              max=${count}
              label=${fillIn(labels.position, { count }, language)}
              value=${place + 1}
              @keydown=${this.#typed}
            ></cuttle-text-field>`
      }
      <cuttle-button part="cancel" slot="actions" variant="text" @click=${this.#leave}
        >${labels.cancel}</cuttle-button
      >
      <cuttle-button part="move" slot="actions" intent="primary" @click=${this.#finish}
        >${labels.move}</cuttle-button
      >
    </cuttle-dialog>`;
  }
  readonly #typed = (event: KeyboardEvent): void => {
    if (event.key !== "Enter" || event.isComposing) return;
    event.preventDefault();
    this.#finish();
  };
  readonly #leave = (): void => this.#container.querySelector("cuttle-dialog")?.close();
  readonly #finish = (): void => {
    const { labels, language, ways } = this.#info ?? {};
    if (!ways || !labels || language === undefined) return;
    const [field, folders] = [this.#field, this.#folders];
    if (field) {
      const { count } = ways;
      const place = Number(field.value);
      const isRight = Number.isInteger(place) && place >= 1 && place <= count;
      field.error = isRight ? "" : fillIn(labels.positionError, { count }, language);
      if (!isRight) return;
      this.#then = () => this.#info?.move(place - 1, false);
    } else if (folders && folders.value !== ways.folder) {
      const { value } = folders;
      this.#then = () => this.#info?.moveInto(value);
    }
    this.#leave();
  };
  /** When the dialog is gone, because nothing behind it can have the focus before that. */
  readonly #answered = (): void => {
    this.#question = undefined;
    this.#draw();
    this.#info?.closed(true);
    const then = this.#then;
    this.#then = undefined;
    then?.();
  };
}

/** With only a few, the reader sees them all. Otherwise those around the current one open. */
const FEW = 50;
const openIn = (folders: DataTreeData): readonly string[] => {
  const all = (rows: DataTreeData): readonly string[] =>
    rows.flatMap(({ children = [], id }) => [id, ...all(children)]);
  const ids = all(folders);
  return ids.length <= FEW ? ids : [];
};
