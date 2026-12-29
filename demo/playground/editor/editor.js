/** The theme editor: a form in a drawer that makes a color theme, and shows it on the page. */
import "cuttle-ui/accordion.js";
import "cuttle-ui/alert.js";
import "cuttle-ui/button.js";
import "cuttle-ui/dialog.js";
import "cuttle-ui/file-field.js";
import "cuttle-ui/select.js";
import "cuttle-ui/text-field.js";

import { makeColorField } from "./color-field.js";
import { jsonOf, makeTheme, moduleOf, nameOf, problemsOf } from "./colors.js";
import { freeName, readFile } from "./file.js";
import { BASIC_LABELS, labelOf, OTHER_LABELS } from "./names.js";
import { readTheme } from "./read.js";
import { yours } from "./yours.js";

const make = (tag, properties = {}, ...children) => {
  const element = Object.assign(document.createElement(tag), properties);
  element.append(...children);
  return element;
};
const download = (file, text, type) => {
  const link = make("a", { download: file, href: URL.createObjectURL(new Blob([text], { type })) });
  link.click();
  // Some browsers still read it after the click.
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
};

/**
 * Fills the drawer. It edits the color theme that the page shows. The first change to one of ours
 * makes a copy, which is then one of `yours`. `changed` gets the name of the one to show.
 */
export const makeEditor = (drawer, changed) => {
  /** The color themes of the style theme of the page. */
  let ours = {};
  let current = "light";
  /** The one of ours that `current` is a copy of, since it was opened. */
  let copiedFrom;
  let base;
  /** What the reader changed: of the ten colors, and of the others. */
  let basics = {};
  let own = {};

  const upload = make("cuttle-file-field", {
    label: "Upload a color theme",
    size: "small",
    accept: ".json,application/json",
    browseLabel: "Choose a file",
    placeholder: "or drop it here",
  });
  const choice = make("cuttle-select", { label: "Color theme", size: "small" });
  const name = make("cuttle-text-field", { label: "Name", size: "small" });
  const fields = new Map();
  const fieldsFor = (labels, edit) =>
    Object.entries(labels).map(([key, label]) => {
      const field = makeColorField(label, (color) => {
        edit(key, color);
        update();
      });
      fields.set(key, field);
      return field.element;
    });
  const basicFields = fieldsFor(BASIC_LABELS, (key, color) => {
    basics = { ...basics, [key]: color };
    // It may have been corrected by hand before.
    const { [key]: _, ...others } = own;
    own = others;
  });
  const otherFields = fieldsFor(OTHER_LABELS, (key, color) => {
    own = { ...own, [key]: color };
  });
  const check = make("div", { className: "check" });
  check.setAttribute("aria-live", "polite");
  const reset = make("cuttle-button", { size: "small", variant: "outline" }, "Reset");
  const remove = make("cuttle-button", { size: "small", variant: "text" }, "Delete");
  remove.intent = "danger";
  const more = make(
    "cuttle-accordion",
    {},
    make(
      "cuttle-accordion-item",
      {},
      make("span", { slot: "title" }, "All other colors"),
      make("p", {}, "They follow from the ten above, until you change them here."),
      ...otherFields,
    ),
  );
  const toApp = make("cuttle-button", { slot: "actions", size: "small" }, "Download for an app");
  toApp.intent = "primary";
  const toJson = make(
    "cuttle-button",
    { slot: "actions", size: "small", variant: "outline" },
    "Download JSON",
  );
  drawer.append(
    make(
      "div",
      { className: "editor" },
      choice,
      name,
      ...basicFields,
      check,
      more,
      make("div", { className: "buttons" }, reset, remove),
      upload,
    ),
    toJson,
    toApp,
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
  drawer.after(dialog);

  const isYours = (color) => yours.has(color) && !Object.hasOwn(ours, color);
  const isChanged = () => Object.keys(basics).length + Object.keys(own).length > 0;
  /** Names that are taken, except that of the theme that is being named. */
  const taken = (except) =>
    [...Object.keys(ours), ...yours.names()].filter((other) => other !== except);
  const theme = () => makeTheme(base, basics, own);

  const showCheck = (problems) => {
    // A screen reader reads what changes in it, so it only changes when there is something new.
    const key = problems.map(({ front, better }) => front + better).join();
    if (check.dataset.key === key) return;
    check.dataset.key = key;
    if (problems.length === 0) {
      check.replaceChildren(make("p", {}, "Everything has enough contrast to be read."));
      return;
    }
    const fix = make("cuttle-button", { size: "small", variant: "outline" }, "Use readable colors");
    fix.addEventListener("click", () => {
      own = { ...own, ...Object.fromEntries(problems.map((one) => [one.front, one.better])) };
      update();
      name.focus();
    });
    const lines = problems.map(({ front, back, ratio, atLeast, better }) => {
      const sample = make("span", { className: "sample" });
      sample.style.background = better;
      const text = `${labelOf(front)}, on ${labelOf(back).toLowerCase()}: ${ratio.toFixed(1)}, and needs ${atLeast}. Nearest: `;
      return make("li", {}, text, sample, ` ${better}`);
    });
    const alert = make(
      "cuttle-alert",
      { intent: "warning" },
      make("span", { slot: "title" }, "Hard to read"),
      make("ul", {}, ...lines),
      fix,
    );
    check.replaceChildren(alert);
  };
  const showForm = () => {
    const { values } = theme();
    for (const [key, field] of fields) field.show(values[key]);
    showCheck(problemsOf(values));
    const mine = isYours(current);
    const all = [...Object.keys(ours), ...yours.names()].join();
    // Not on every change: a color picker sends many while it moves.
    if (choice.dataset.all !== all)
      choice.replaceChildren(
        ...Object.keys(ours).map((one) => make("cuttle-option", { value: one }, one)),
        ...yours.names().map((one) => make("cuttle-option", { value: one }, `${one} (yours)`)),
      );
    choice.dataset.all = all;
    choice.value = current;
    choice.help = mine ? "Saved in this browser." : "Your changes make a copy.";
    reset.disabled = !isChanged();
    remove.hidden = !mine;
  };
  /** Starts with a color theme that exists. */
  const open = (color) => {
    current = color;
    copiedFrom = undefined;
    basics = {};
    own = {};
    base = isYours(color) ? yours.get(color) : readTheme(ours[color]);
    name.value = isYours(color) ? color : freeName("my-colors", taken());
    for (const field of fields.values()) field.clear();
    // One of ours, so that the editor stays readable whatever the reader makes.
    const readable = isYours(color) ? base.scheme : color;
    for (const element of [drawer, dialog]) element.dataset.cuttleColor = readable;
  };
  const show = (color) => {
    open(color);
    showForm();
    changed(current);
  };
  function update() {
    if (!isYours(current)) {
      copiedFrom = current;
      current = name.value;
    }
    yours.set(current, theme());
    showForm();
    changed(current);
  }

  name.addEventListener("change", () => {
    name.value = freeName(nameOf(name.value), taken(current));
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
    const { scheme } = theme();
    yours.remove(current);
    show(copiedFrom ?? scheme);
  });
  upload.addEventListener("change", async () => {
    const [file] = upload.files;
    if (!file) return;
    const read = readFile(await file.text());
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
    download(`${name.value}.js`, moduleOf(name.value, theme()), "text/javascript"),
  );
  toJson.addEventListener("click", () =>
    download(`${name.value}.json`, jsonOf(name.value, theme()), "application/json"),
  );

  return {
    /** Says which color themes the style theme has, and which one the page shows. */
    setColors(next, shown) {
      ours = next;
      // One of ours can have other colors in another style theme.
      if (shown !== current || !isYours(shown)) open(shown);
      showForm();
    },
  };
};
