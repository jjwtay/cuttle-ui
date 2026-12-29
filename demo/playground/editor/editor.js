/** The theme editor: a form in a drawer that makes a color theme, and shows it on the page. */
import "cuttle-ui/accordion.js";
import "cuttle-ui/alert.js";
import "cuttle-ui/button.js";
import "cuttle-ui/select.js";
import "cuttle-ui/text-field.js";

import { makeColorField } from "./color-field.js";
import { cssOf, jsonOf, makeTheme, moduleOf, nameOf, problemsOf } from "./colors.js";
import { BASIC_LABELS, labelOf, OTHER_LABELS } from "./names.js";
import { readTheme } from "./read.js";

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
 * Fills the drawer. `changed` gets the color theme with its name after each edit, and nothing after
 * a reset, with the color theme that it started from.
 */
export const makeEditor = (drawer, changed) => {
  /** The color themes of the style theme of the page. */
  let colors = {};
  let from = "light";
  let base;
  /** What the reader changed: of the ten colors, and of the others. */
  let basics = {};
  let own = {};

  const name = make("cuttle-text-field", { label: "Name", value: "my-colors", size: "small" });
  const start = make("cuttle-select", { label: "Start from", size: "small" });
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
    make("div", { className: "editor" }, name, start, ...basicFields, check, more, reset),
    toJson,
    toApp,
  );

  const themeName = () => {
    const wanted = nameOf(name.value);
    return Object.hasOwn(colors, wanted) ? `my-${wanted}` : wanted;
  };
  const isChanged = () => Object.keys(basics).length + Object.keys(own).length > 0;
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
  };
  function update() {
    showForm();
    const made = theme();
    changed({ name: themeName(), css: cssOf(made), dark: made.scheme === "dark" });
  }
  const startFrom = (color) => {
    from = color;
    base = readTheme(colors[color]);
    // Its own colors stay readable, whatever the reader makes.
    drawer.dataset.cuttleColor = color;
  };

  name.addEventListener("change", () => {
    name.value = nameOf(name.value);
    if (isChanged()) update();
  });
  start.addEventListener("change", () => {
    startFrom(start.value);
    if (isChanged()) update();
    else {
      showForm();
      changed(undefined, from);
    }
  });
  reset.addEventListener("click", () => {
    basics = {};
    own = {};
    for (const field of fields.values()) field.clear();
    showForm();
    changed(undefined, from);
  });
  toApp.addEventListener("click", () =>
    download(`${themeName()}.js`, moduleOf(themeName(), theme()), "text/javascript"),
  );
  toJson.addEventListener("click", () =>
    download(`${themeName()}.json`, jsonOf(themeName(), theme()), "application/json"),
  );

  return {
    /** Says which color themes there are to start from, and which one the page shows. */
    setColors(next, shown) {
      colors = next;
      start.replaceChildren(
        ...Object.keys(colors).map((color) => make("cuttle-option", { value: color }, color)),
      );
      // Edits stay on the colors that they were made on.
      if (!base || !isChanged()) startFrom(Object.hasOwn(colors, shown) ? shown : "light");
      start.value = from;
      showForm();
    },
  };
};
