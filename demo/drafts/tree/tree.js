/**
 * A draft of `<cuttle-data-tree>`, to look at before it is built. The app hands in `data`, and the
 * tree draws it and says what the reader does. It never changes the data itself.
 */
import { Typeahead } from "cuttle-ui/internal/popup/list-keys.js";
import { CuttleTreeItem } from "cuttle-ui/tree.js";
import { RowDrag } from "./drag.js";
import { countOf, shortest, statesOf, toggledMarks } from "./marks.js";
import { MoveMenu } from "./move-menu.js";
import { boxOf, DraftTreePager, DraftTreeRow } from "./row.js";

const isRow = (node) => node instanceof CuttleTreeItem;
const rowsIn = (parent) => [...parent.children].filter(isRow);
const whole = (value) => value.toLocaleString("en");

export class DraftDataTree extends HTMLElement {
  #data = [];
  /** Where each row is, by its id: the data, the parent, and its place in there. */
  #index = new Map();
  #states = new Map();
  #marks = new Map();
  #open = new Set();
  #pages = new Map();
  #rows = new Map();
  #asked = new Set();
  #stop;
  #typeahead = new Typeahead();
  #settings = { pageSize: 10, pagerPlace: "under", afterMove: "stay", hasMenuButton: false };
  #body = document.createElement("div");
  #status = document.createElement("div");
  #drag = new RowDrag(this);
  #menu = new MoveMenu(this);

  /** The tag of a web component for each `kind`. It gets the property `row`. */
  rowWidgets = {};
  /** The tag of a form for each `kind`, which opens under the row. It gets `row` too. */
  editWidgets = {};
  /** Or a function that gives an element or a text. Without an answer, the widget is used. */
  renderRow = undefined;
  /** Whether something may go into another row. `into` is nothing for the rows that are in none. */
  canMove = () => true;

  connectedCallback() {
    if (this.#body.isConnected) return;
    this.#body.className = "tree-rows";
    this.#body.setAttribute("role", "tree");
    this.#body.setAttribute("aria-label", this.getAttribute("label") ?? "");
    this.#body.setAttribute("aria-multiselectable", "true");
    this.#status.className = "visually-hidden";
    this.#status.setAttribute("role", "status");
    this.append(this.#body, this.#status, this.#drag.line, this.#menu.element);
    this.#body.addEventListener("click", this.#clicked);
    this.#body.addEventListener("keydown", this.#keyPressed);
    this.#body.addEventListener("focusin", ({ target }) => this.#moveStop(target));
    this.#body.addEventListener("draft-page", ({ target, detail }) =>
      this.turn(target.list, detail.page),
    );
    this.#body.addEventListener("contextmenu", this.#menuAsked);
    this.#body.addEventListener("pointerdown", (event) => this.#drag.pressed(event));
    this.#body.addEventListener("touchmove", this.#drag.touchMoved, { passive: false });
    this.#body.addEventListener("touchend", this.#drag.touchEnded);
    this.draw();
  }

  get data() {
    return this.#data;
  }
  set data(data) {
    this.#data = data;
    this.#index.clear();
    this.#asked.clear();
    const look = (list, parent) => {
      for (const [at, node] of list.entries()) {
        if (!node) continue;
        this.#index.set(node.id, { node, parent, at });
        look(node.children ?? [], node);
      }
    };
    look(data, null);
    this.draw();
  }
  get settings() {
    return this.#settings;
  }
  /** What the choices above the draft set. */
  set settings(settings) {
    const first = this.#settings.pageSize;
    this.#settings = { ...this.#settings, ...settings };
    if (first !== this.#settings.pageSize) this.#pages.clear();
    this.draw();
  }
  get scroller() {
    return this.#body;
  }
  /** What is checked, and what in that is not. */
  get checked() {
    return shortest(this.#data, this.#marks);
  }
  set checked(ids) {
    this.#marks = new Map(ids.map((id) => [id, true]));
    this.draw();
  }
  isChecked(id) {
    return this.#states.get(id)?.state === true;
  }
  /** The data, the parent and the place of a row. */
  find(id) {
    return this.#index.get(id);
  }
  listOf(parent) {
    return parent ? (parent.children ?? []) : this.#data;
  }
  countIn(parent) {
    return parent ? countOf(parent) : this.#data.length;
  }
  /** Whether a row can be seen now, without opening anything or turning a page. */
  isShown(id) {
    return this.#rows.get(id)?.isConnected === true;
  }
  say(text) {
    this.#status.textContent = text;
  }

  /* Drawing */

  draw() {
    if (!this.#body.isConnected) return;
    this.#states = statesOf(this.#data, this.#marks);
    const focused = this.#body.contains(document.activeElement) ? document.activeElement : null;
    const used = new Set();
    this.#missing = [];
    this.#fill(this.#body, null, used, 0);
    for (const [key, row] of this.#rows) if (!used.has(key)) this.#leave(key, row);
    // A row that was put at another place has lost the focus.
    if (focused?.isConnected && document.activeElement !== focused && !focused.hidden)
      focused.focus({ preventScroll: true });
    if (!this.#stop?.isConnected) this.#moveStop(this.shown[0]);
    void this.updated().then(() => {
      const [row] = this.shown;
      // For pagers that stay in view, one above the other.
      if (row) this.style.setProperty("--row-height", `${boxOf(row).height}px`);
    });
    for (const detail of this.#missing) {
      const key = `${detail.item}:${detail.first}`;
      if (this.#asked.has(key)) continue;
      this.#asked.add(key);
      this.dispatchEvent(new CustomEvent("cuttle-load", { detail }));
    }
  }
  #missing = [];
  /** A finger has to keep the element that it came down on, or the browser ends the drag. */
  #leave(key, row) {
    if (row === this.#drag.held) {
      row.hidden = true;
      return;
    }
    row.remove();
    this.#rows.delete(key);
  }
  #rowFor(key, tag, used) {
    let row = this.#rows.get(key);
    if (!row) {
      row = document.createElement(tag);
      row.tabIndex = -1;
      this.#rows.set(key, row);
    }
    row.hidden = false;
    used.add(key);
    return row;
  }
  /** Puts the rows of one page of a parent in it, and the rows in those. */
  #fill(element, parent, used, depth) {
    const list = this.listOf(parent);
    const total = this.countIn(parent);
    const id = parent?.id ?? null;
    const { pageSize, pagerPlace } = this.#settings;
    const pages = Math.max(1, Math.ceil(total / pageSize));
    const page = Math.min(this.#pages.get(id) ?? 1, pages);
    const first = (page - 1) * pageSize;
    const last = Math.min(first + pageSize, total) - 1;
    const wanted = [];
    const open = [];
    const gaps = [];
    for (let at = first; at <= last; at += 1) {
      const node = list[at];
      const row = this.#rowFor(node?.id ?? `${id}:waiting:${at}`, "draft-tree-row", used);
      Object.assign(row, { place: at + 1, beside: total, choice: "several", guides: true });
      if (node) this.#show(row, node);
      else {
        gaps.push(at);
        this.#wait(row);
      }
      wanted.push(row);
      if (row.open) open.push([row, node]);
    }
    if (gaps.length > 0) this.#missing.push({ item: id, first: gaps[0], last: gaps.at(-1) });
    if (pages > 1) {
      const pager = this.#rowFor(`${id}:pager`, "draft-tree-pager", used);
      Object.assign(pager, { list: id, name: parent?.name ?? "", page, pages });
      Object.assign(pager, { first: first + 1, last: last + 1, total });
      pager.dataset.place = pagerPlace;
      pager.style.setProperty("--depth", depth);
      pager.requestUpdate();
      if (pagerPlace === "over") wanted.unshift(pager);
      else wanted.push(pager);
    }
    let next = rowsIn(element)[0] ?? null;
    for (const row of wanted) {
      if (row === next) {
        do next = next.nextElementSibling;
        while (next && !isRow(next));
      } else element.insertBefore(row, next);
    }
    for (const [row, node] of open) this.#fill(row, node, used, pages > 1 ? depth + 1 : depth);
  }
  #show(row, node) {
    const { state } = this.#states.get(node.id);
    row.isWaiting = false;
    row.selected = state === true;
    row.indeterminate = state === "mixed";
    row.canOpen = this.#canOpen(node);
    row.open = row.canOpen && this.#open.has(node.id);
    row.classList.toggle("has-button", this.#settings.hasMenuButton);
    if (row.node !== node || row.drawnBy !== this.renderRow) this.#drawContent(row, node);
    this.#drawPanel(row, node);
    row.requestUpdate();
  }
  #canOpen(node) {
    return countOf(node) > 0 || Object.hasOwn(this.editWidgets, node.kind);
  }
  /** The form stays the same element while the data changes, so that the reader can go on. */
  #drawPanel(row, node) {
    const tag = row.open ? this.editWidgets[node.kind] : undefined;
    if (row.panel && row.panel.localName !== tag) {
      row.panel.remove();
      row.panel = undefined;
    }
    if (!tag) return;
    if (!row.panel) {
      row.panel = Object.assign(document.createElement(tag), { slot: "items" });
      row.panel.classList.add("tree-panel");
      row.insertBefore(row.panel, rowsIn(row)[0] ?? null);
    }
    if (row.panel.row !== node) row.panel.row = node;
  }
  /** With the function of the app, or its component, or only the name. */
  #drawContent(row, node) {
    const given = this.renderRow?.(node);
    const tag = this.rowWidgets[node.kind];
    let content = row.content;
    if (given !== undefined) content = given;
    else if (!tag) content = node.name;
    else {
      if (content?.localName !== tag) content = document.createElement(tag);
      content.row = node;
    }
    if (content !== row.content) {
      for (const old of [...row.childNodes].filter((one) => !isRow(one) && one !== row.panel))
        old.remove();
      const button = document.createElement("button");
      Object.assign(button, { type: "button", slot: "end", className: "more", tabIndex: -1 });
      button.ariaHidden = "true";
      button.title = "Move";
      button.textContent = "⋯";
      row.prepend(content, button);
    }
    Object.assign(row, { node, content, drawnBy: this.renderRow });
  }
  #wait(row) {
    row.isWaiting = true;
    if (row.content) return;
    row.content = document.createElement("cuttle-skeleton");
    row.choice = "none";
    row.append(row.content);
  }

  /* Opening, pages and going to a row */

  toggle(id, open = !this.#open.has(id)) {
    const { node } = this.#index.get(id);
    if (!this.#canOpen(node) || this.#open.has(id) === open) return;
    if (open) this.#open.add(id);
    else this.#open.delete(id);
    const row = this.#rows.get(id);
    if (!open && row?.contains(document.activeElement)) row.focus();
    this.draw();
    this.#send(open ? "cuttle-open" : "cuttle-close", { item: id });
  }
  /** Goes to a page of the rows in a parent, and keeps the pager where it is on the screen. */
  turn(id, page) {
    const parent = id === null ? null : this.#index.get(id).node;
    const pages = Math.ceil(this.countIn(parent) / this.#settings.pageSize);
    const next = Math.max(1, Math.min(page, pages));
    if (next === (this.#pages.get(id) ?? 1)) return;
    const pager = this.#rows.get(`${id}:pager`);
    const before = pager?.getBoundingClientRect().top ?? 0;
    this.#pages.set(id, next);
    this.draw();
    void this.updated().then(() => {
      if (pager?.isConnected) this.#body.scrollTop += pager.getBoundingClientRect().top - before;
    });
    this.say(`Page ${next} of ${pages}`);
    this.#send("cuttle-page", { item: id, page: next });
  }
  pageOf(id) {
    return this.#pages.get(id) ?? 1;
  }
  /** When all rows have drawn themselves. */
  async updated() {
    await Promise.all([...this.#rows.values()].map((row) => row.updateComplete));
  }
  /** Opens what is around a row, turns to its page, and puts it in view. */
  async show(id, { focus = false } = {}) {
    const found = this.#index.get(id);
    if (!found) return false;
    let { at, parent } = found;
    for (;;) {
      this.#pages.set(parent?.id ?? null, Math.floor(at / this.#settings.pageSize) + 1);
      if (!parent) break;
      this.#open.add(parent.id);
      ({ at, parent } = this.#index.get(parent.id));
    }
    this.draw();
    await this.updated();
    const row = this.#rows.get(id);
    const [box, frame] = [boxOf(row), this.#body.getBoundingClientRect()];
    // Only when it is not in view already, and then not at the very edge.
    if (box.top < frame.top || box.bottom > frame.bottom - 40)
      this.#body.scrollTop += box.top - frame.top - frame.height / 3;
    if (focus) row.focus({ preventScroll: true });
    this.flash(id);
    return true;
  }
  /** Shows for a moment where a row is. */
  flash(id) {
    const row = this.#rows.get(id);
    row?.classList.remove("is-new");
    void row?.offsetWidth;
    row?.classList.add("is-new");
    setTimeout(() => row?.classList.remove("is-new"), 1600);
  }

  /* Moving */

  /** Whether a row can go into another one. Never into itself, or something in it. */
  accepts(id, into) {
    for (let parent = into; parent; parent = this.#index.get(parent.id).parent)
      if (parent.id === id) return false;
    return this.canMove({ node: this.#index.get(id).node, into });
  }
  /** `to` is its place afterwards, from 0. `isStep` is for one place up or down. */
  move(id, into, to, { isStep = false } = {}) {
    const { node, parent, at } = this.#index.get(id);
    const isSame = parent === into;
    const count = this.countIn(into) - (isSame ? 1 : 0);
    const index = Math.max(0, Math.min(to, count));
    if ((isSame && index === at) || !this.accepts(id, into)) return;
    const shown = this.shown;
    const beside = shown[shown.indexOf(this.#rows.get(id)) + 1];
    const hadFocus = this.#rows.get(id)?.contains(document.activeElement);
    // It stays checked or not, whatever is around it there.
    const { state, own } = this.#states.get(id);
    this.#marks.set(id, state === "mixed" ? own : state);
    const others = this.listOf(into).filter((one) => one?.id !== id);
    const detail = {
      items: [id],
      into: into?.id ?? null,
      index,
      before: others[index]?.id ?? null,
    };
    if (!this.#send("cuttle-move", detail, { cancelable: true })) return;
    const where = into ? ` in ${into.name}` : "";
    this.say(`${node.name} is now ${whole(index + 1)} of ${whole(count + 1)}${where}`);
    if (this.isShown(id)) {
      if (hadFocus || isStep) this.#rows.get(id).focus();
      this.flash(id);
    } else if (isStep || this.#settings.afterMove === "follow") void this.show(id, { focus: true });
    else if (hadFocus) (beside?.isConnected ? beside : this.#stop)?.focus();
  }

  /* The reader */

  /** The rows from top to bottom, with the pagers. */
  get shown() {
    return [...this.#body.querySelectorAll("draft-tree-row, draft-tree-pager")].filter(
      (row) => !row.isWaiting && !row.hidden,
    );
  }
  #send(type, detail, options) {
    return this.dispatchEvent(new CustomEvent(type, { detail, ...options }));
  }
  #moveStop(target) {
    const row = target?.closest?.("draft-tree-row, draft-tree-pager");
    if (!row) return;
    if (this.#stop) this.#stop.tabIndex = -1;
    this.#stop = row;
    row.tabIndex = 0;
  }
  #check(row) {
    const { state } = this.#states.get(row.node.id);
    this.#marks = toggledMarks(row.node, state, this.#marks);
    this.draw();
    this.#send("change", this.checked);
  }
  /** Checks the row, unless the app does something else with a press. */
  #press(row) {
    if (this.#send("cuttle-click", { item: row.node.id }, { cancelable: true })) this.#check(row);
  }

  #clicked = (event) => {
    const path = event.composedPath();
    const row = path.find(isRow);
    if (!row || row.isWaiting || path.includes(row.panel)) return;
    const isOn = (part) => path.some((one) => one.part?.contains(part));
    if (row instanceof DraftTreePager) {
      if (isOn("previous")) this.turn(row.list, row.page - 1);
      else if (isOn("next")) this.turn(row.list, row.page + 1);
      else if (isOn("number")) row.isEditing = true;
      return;
    }
    const box = row.shadowRoot.querySelector('[part="checkbox"]')?.getBoundingClientRect();
    const isOnBox = box && event.clientX >= box.left - 6 && event.clientX <= box.right + 6;
    if (path.some((one) => one.classList?.contains("more"))) this.#openMenu(row, event);
    else if (isOn("arrow")) this.toggle(row.node.id);
    else if (!isOn("row")) return;
    else if (isOnBox) this.#check(row);
    else this.#press(row);
  };
  #menuAsked = (event) => {
    const path = event.composedPath();
    const row = path.find(isRow);
    if (row?.panel && path.includes(row.panel)) return;
    if (event.defaultPrevented || !(row instanceof DraftTreeRow) || row.isWaiting) return;
    event.preventDefault();
    const isMouse = event.button === 2 || event.ctrlKey;
    this.#openMenu(row, isMouse ? event : undefined);
  };
  /** At the pointer, or else under the name of the row. */
  #openMenu(row, event) {
    const box = (row.content instanceof Element ? row.content : row).getBoundingClientRect();
    row.focus({ preventScroll: true });
    const under = { x: box.left, y: boxOf(row).bottom };
    const at = event ? { x: event.clientX, y: event.clientY } : under;
    this.#menu.open(row.node.id, at);
  }
  openMenuFor(id, at) {
    this.#rows.get(id)?.focus({ preventScroll: true });
    this.#menu.open(id, at);
  }

  #keyPressed = (event) => {
    const { key, target: row } = event;
    // A form in the tree has all keys for itself. Only Escape leaves it.
    if (key === "Escape" && !isRow(row)) row.closest("draft-tree-row")?.focus();
    if (!isRow(row) || event.ctrlKey || event.metaKey) return;
    const isDone = event.altKey
      ? row instanceof DraftTreeRow && this.#moveByKey(row, key)
      : this.#goByKey(row, key) || this.#actByKey(row, key);
    if (isDone) event.preventDefault();
  };
  #moveByKey({ node }, key) {
    const { parent, at } = this.#index.get(node.id);
    const to = { ArrowUp: at - 1, ArrowDown: at + 1, Home: 0, End: this.countIn(parent) }[key];
    if (to === undefined) return false;
    this.move(node.id, parent, to, { isStep: key.startsWith("Arrow") });
    return true;
  }
  #goByKey(row, key) {
    const isPager = row instanceof DraftTreePager;
    const shown = this.shown;
    const at = shown.indexOf(row);
    const isRtl = getComputedStyle(this).direction === "rtl";
    const [into, out] = isRtl ? ["ArrowLeft", "ArrowRight"] : ["ArrowRight", "ArrowLeft"];
    const parent = isRow(row.parentElement) ? row.parentElement : undefined;
    if (key === "ArrowDown") shown[at + 1]?.focus();
    else if (key === "ArrowUp") shown[at - 1]?.focus();
    else if (key === "Home") shown[0]?.focus();
    else if (key === "End") shown.at(-1)?.focus();
    else if (key === "PageDown" || key === "PageUp")
      this.#turnFrom(row, key === "PageDown" ? 1 : -1);
    else if (isPager && (key === into || key === out))
      this.turn(row.list, row.page + (key === into ? 1 : -1));
    else if (key === into && row.open)
      (row.panel ?? rowsIn(row).find((one) => !one.isWaiting))?.focus();
    else if (key === into) this.toggle(row.node.id, true);
    else if (key === out && row.open) this.toggle(row.node.id, false);
    else if (key === out) parent?.focus();
    else return false;
    return true;
  }
  /** The next page of the rows that this one is in, or the page before. */
  #turnFrom(row, by) {
    const { parentElement: parent } = row;
    const pager = rowsIn(parent).find((one) => one instanceof DraftTreePager);
    if (!pager) return;
    this.turn(pager.list, pager.page + by);
    if (row !== pager) (rowsIn(parent).find((one) => one.node && !one.isWaiting) ?? pager).focus();
  }
  #actByKey(row, key) {
    const isPager = row instanceof DraftTreePager;
    if (key === "Enter") {
      if (isPager) row.isEditing = true;
      else this.#press(row);
      return true;
    }
    const shown = this.shown;
    const texts = shown.map(({ node }) => node?.name ?? "");
    const found = this.#typeahead.find(key, { texts, current: shown.indexOf(row) });
    if (found !== undefined) shown[found].focus();
    else if (key === " " && !isPager) this.#check(row);
    return found !== undefined || key === " ";
  }
}
customElements.define("draft-data-tree", DraftDataTree);
