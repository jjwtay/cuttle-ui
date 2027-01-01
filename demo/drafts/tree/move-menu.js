/** The ways to move a row without dragging: a menu, a place to fill in, and a folder to choose. */
import "cuttle-ui/button.js";
import "cuttle-ui/dialog.js";
import "cuttle-ui/menu.js";
import "cuttle-ui/text-field.js";
import "cuttle-ui/tree.js";

const TOP_LEVEL = "·top·";
const make = (tag, properties = {}, ...children) => {
  const element = Object.assign(document.createElement(tag), properties);
  element.append(...children);
  return element;
};
const item = (value, text, keys) =>
  make(
    "cuttle-menu-item",
    { value },
    text,
    ...(keys ? [make("span", { slot: "end", className: "keys", textContent: keys })] : []),
  );

export class MoveMenu {
  element = make("div", { className: "move-menu" });
  #tree;
  #id;
  #menu = make(
    "cuttle-menu",
    {},
    make("span", { slot: "trigger" }),
    item("top", "Move to top", "Alt+Home"),
    item("up", "Move up", "Alt+↑"),
    item("down", "Move down", "Alt+↓"),
    item("bottom", "Move to bottom", "Alt+End"),
    document.createElement("cuttle-menu-divider"),
    item("place", "Move to position…"),
    item("folder", "Move to folder…"),
  );

  constructor(tree) {
    this.#tree = tree;
    this.element.append(this.#menu);
    this.#menu.addEventListener("cuttle-select", ({ detail }) => {
      // After the menu has closed, so that the focus is in the tree again.
      setTimeout(() => this.#chosen(detail.value));
    });
    this.#menu.addEventListener("cuttle-close", () => this.#focusRow());
  }
  #focusRow() {
    this.#tree.querySelector(".has-menu")?.focus({ preventScroll: true });
    this.#tree.querySelector(".has-menu")?.classList.remove("has-menu");
  }

  open(id, { x, y }) {
    const { node, parent, at } = this.#tree.find(id);
    const count = this.#tree.countIn(parent);
    this.#id = id;
    this.#menu.close({ focus: false });
    document.activeElement?.closest("draft-tree-row")?.classList.add("has-menu");
    this.#menu.label = `Move ${node.name}`;
    Object.assign(this.element.style, { left: `${x}px`, top: `${y}px` });
    for (const one of this.#menu.querySelectorAll("cuttle-menu-item")) {
      if (["top", "up"].includes(one.value)) one.disabled = at === 0;
      if (["down", "bottom"].includes(one.value)) one.disabled = at === count - 1;
      if (one.value === "place") one.disabled = count < 2;
    }
    this.#menu.show();
  }
  #chosen(value) {
    const { parent, at } = this.#tree.find(this.#id);
    const last = this.#tree.countIn(parent) - 1;
    const to = { top: 0, up: at - 1, down: at + 1, bottom: last }[value];
    if (to !== undefined)
      this.#tree.move(this.#id, parent, to, { isStep: value === "up" || value === "down" });
    else if (value === "place") this.#askPlace(parent, at, last + 1);
    else if (value === "folder") this.#askFolder(parent);
  }

  /** A dialog with one question. `answer` gives whether it can close. */
  #ask(title, content, answer) {
    const ok = make("cuttle-button", { slot: "actions", intent: "primary" }, "Move");
    const cancel = make("cuttle-button", { slot: "actions", variant: "text" }, "Cancel");
    const dialog = make(
      "cuttle-dialog",
      {},
      make("span", { slot: "title", textContent: title }),
      content,
      cancel,
      ok,
    );
    const finish = () => answer() && dialog.close();
    ok.addEventListener("click", finish);
    cancel.addEventListener("click", () => dialog.close());
    content.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" || content.localName !== "cuttle-text-field") return;
      event.preventDefault();
      finish();
    });
    dialog.addEventListener("cuttle-closed", () => dialog.remove());
    document.body.append(dialog);
    dialog.show();
    // What was just made has nothing to focus yet.
    void content.updateComplete.then(() => setTimeout(() => content.focus()));
  }
  #askPlace(parent, at, count) {
    const { node } = this.#tree.find(this.#id);
    const field = make("cuttle-text-field", {
      type: "number",
      label: `Position, from 1 to ${count.toLocaleString("en")}`,
      value: String(at + 1),
      min: "1",
      max: String(count),
    });
    this.#ask(`Move ${node.name}`, field, () => {
      const place = Number(field.value);
      const isRight = Number.isInteger(place) && place >= 1 && place <= count;
      field.error = isRight ? "" : `Fill in a number from 1 to ${count.toLocaleString("en")}`;
      if (isRight) setTimeout(() => this.#tree.move(this.#id, parent, place - 1));
      return isRight;
    });
  }
  /** Only shows what accepts it, in our own tree. */
  #askFolder(parent) {
    const tree = this.#tree;
    const { node } = tree.find(this.#id);
    const folders = (list) =>
      list.filter(Boolean).flatMap((one) => {
        const inside = folders(one.children ?? []);
        if (!tree.accepts(this.#id, one)) return inside;
        const row = make("cuttle-tree-item", { value: one.id, open: true }, one.name, ...inside);
        return [row];
      });
    const choices = make(
      "cuttle-tree",
      { label: "Folder", value: parent?.id ?? TOP_LEVEL, className: "folders" },
      ...(tree.accepts(this.#id, null)
        ? [make("cuttle-tree-item", { value: TOP_LEVEL }, "Not in a folder")]
        : []),
      ...folders(tree.data),
    );
    this.#ask(`Move ${node.name} to`, choices, () => {
      const into = choices.value === TOP_LEVEL ? null : tree.find(choices.value)?.node;
      if (into !== undefined && into !== parent) setTimeout(() => tree.move(this.#id, into, 0));
      return into !== undefined;
    });
  }
}
