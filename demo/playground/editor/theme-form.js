/** What the forms for color themes and for style themes share: names, saving, uploads, downloads. */
import { download, make } from "./dom.js";
import { nameOf } from "./colors.js";
import { freeName, readFile } from "./file.js";

/**
 * Makes a form that edits the theme that the page shows. The first change to one of ours makes a
 * copy, which is then one of `yours`.
 *
 * - `texts`: the labels, and the name of a new theme.
 * - `yours`: the themes of the reader.
 * - `makeParts`: makes the fields.
 * - `check`: finds the theme in an uploaded file.
 * - `toModule` and `toJson`: write the downloads.
 * - `instead`: the name of one of ours to show when a theme is deleted.
 * - `changed`: gets the name of the theme to show.
 */
export const makeThemeForm = ({
  texts,
  yours,
  makeParts,
  check,
  toModule,
  toJson,
  instead,
  changed,
}) => {
  /** The names of ours, with their labels, and how to read one. */
  let ours = new Map();
  let readOurs;
  let current;
  /** The one of ours that `current` is a copy of, since it was opened. */
  let copiedFrom;
  let base;

  const choice = make("cuttle-select", { label: texts.choice, size: "small" });
  const name = make("cuttle-text-field", { label: "Name", size: "small" });
  const parts = makeParts({ edited: () => update(), leave: () => name.focus() });
  const reset = make("cuttle-button", { size: "small", variant: "outline" }, "Reset");
  const remove = make("cuttle-button", { size: "small", variant: "text" }, "Delete");
  remove.intent = "danger";
  const upload = make("cuttle-file-field", {
    label: texts.upload,
    size: "small",
    accept: ".json,application/json",
    browseLabel: "Choose a file",
    placeholder: "or drop it here",
  });
  const element = make(
    "div",
    { className: "editor" },
    choice,
    name,
    ...parts.elements,
    make("div", { className: "buttons" }, reset, remove),
    upload,
  );
  const toApp = make("cuttle-button", { slot: "actions", size: "small" }, "Download for an app");
  toApp.intent = "primary";
  const toFile = make(
    "cuttle-button",
    { slot: "actions", size: "small", variant: "outline" },
    "Download JSON",
  );
  const cancel = make("cuttle-button", { slot: "actions", variant: "text" }, "Cancel");
  const confirm = make("cuttle-button", { slot: "actions" }, "Delete");
  confirm.intent = "danger";
  const question = make("span", { slot: "title" });
  const dialog = make(
    "cuttle-dialog",
    {},
    question,
    make("span", { slot: "description" }, "You cannot take this back, unless you downloaded it."),
    cancel,
    confirm,
  );

  const isYours = (one) => yours.has(one) && !ours.has(one);
  /** Names that are taken, except that of the theme that is being named. */
  const taken = (except) => [...ours.keys(), ...yours.names()].filter((other) => other !== except);

  const showForm = () => {
    parts.show();
    const mine = isYours(current);
    const entries = [...ours, ...yours.names().map((one) => [one, `${one} (yours)`])];
    const all = entries.flat().join();
    // Not on every change: a slider sends many while it moves.
    if (choice.dataset.all !== all)
      choice.replaceChildren(
        ...entries.map(([value, label]) => make("cuttle-option", { value }, label)),
      );
    choice.dataset.all = all;
    choice.value = current;
    choice.help = mine ? "Saved in this browser." : "Your changes make a copy.";
    reset.disabled = !parts.isChanged();
    remove.hidden = !mine;
  };
  /** Starts with a theme that exists. */
  const open = (one) => {
    current = one;
    copiedFrom = undefined;
    base = isYours(one) ? yours.get(one) : readOurs(one);
    name.value = isYours(one) ? one : freeName(texts.fresh, taken());
    parts.open(base);
  };
  const show = (one) => {
    open(one);
    showForm();
    changed(current);
  };
  function update() {
    if (!isYours(current)) {
      copiedFrom = current;
      current = name.value;
    }
    yours.set(current, parts.theme());
    showForm();
    changed(current);
  }

  name.addEventListener("change", () => {
    name.value = freeName(nameOf(name.value, texts.fresh), taken(current));
    if (!isYours(current) || name.value === current) return;
    const renamed = yours.get(current);
    yours.remove(current);
    current = name.value;
    yours.set(current, renamed);
    showForm();
    changed(current);
  });
  choice.addEventListener("change", () => show(choice.value));
  reset.addEventListener("click", () => {
    // The button cannot be used after this, so it cannot keep the focus.
    name.focus();
    if (copiedFrom) {
      yours.remove(current);
      show(copiedFrom);
      return;
    }
    yours.set(current, base);
    show(current);
  });
  remove.addEventListener("click", () => {
    question.textContent = `Delete ${current}?`;
    dialog.show();
  });
  dialog.addEventListener("cuttle-closed", () => {
    if (remove.hidden) name.focus();
  });
  cancel.addEventListener("click", () => dialog.close());
  confirm.addEventListener("click", () => {
    dialog.close();
    const next = copiedFrom ?? instead(parts.theme());
    yours.remove(current);
    show(next);
  });
  upload.addEventListener("change", async () => {
    const [file] = upload.files;
    if (!file) return;
    const read = readFile(await file.text(), check);
    upload.files = [];
    upload.error = read.problem ?? "";
    upload.help = "";
    if (read.problem) return;
    const added = freeName(read.name, taken());
    yours.set(added, read.theme);
    show(added);
    upload.help = `Added as ${added}.`;
  });
  upload.addEventListener("cuttle-reject", () => {
    upload.error = "Drop one JSON file, from Download JSON.";
  });
  toApp.addEventListener("click", () =>
    download(`${name.value}.js`, toModule(name.value, parts.theme()), "text/javascript"),
  );
  toFile.addEventListener("click", () =>
    download(`${name.value}.json`, toJson(name.value, parts.theme()), "application/json"),
  );

  return {
    element,
    dialog,
    /** The buttons for the end of the drawer. */
    actions: [toFile, toApp],
    /** Says which themes of ours there are, how to read one, and which theme the page shows. */
    setOurs(entries, read, shown) {
      ours = new Map(entries);
      readOurs = read;
      // One of ours can be different now: each style theme has its own colors.
      if (shown !== current || !isYours(shown)) open(shown);
      showForm();
    },
  };
};
