/** The part of the editor for color themes: ten colors, the others, and the check of the contrast. */
import { makeColorField } from "./color-field.js";
import { makeTheme, problemsOf } from "./colors.js";
import { make } from "./dom.js";
import { BASIC_LABELS, labelOf, OTHER_LABELS } from "./names.js";

/** `edited` is called after each change, and `leave` when what has the focus goes away. */
export const makeColorForm = ({ edited, leave }) => {
  let base;
  /** What the reader changed: of the ten colors, and of the others. */
  let basics = {};
  let own = {};

  const fields = new Map();
  const fieldsFor = (labels, edit) =>
    Object.entries(labels).map(([key, label]) => {
      const field = makeColorField(label, (color) => {
        edit(key, color);
        edited();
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
      leave();
      edited();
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
  return {
    elements: [...basicFields, check, more],
    theme,
    open(opened) {
      base = opened;
      basics = {};
      own = {};
      for (const field of fields.values()) field.clear();
    },
    isChanged: () => Object.keys(basics).length + Object.keys(own).length > 0,
    show() {
      const { values } = theme();
      for (const [key, field] of fields) field.show(values[key]);
      showCheck(problemsOf(values));
    },
  };
};
