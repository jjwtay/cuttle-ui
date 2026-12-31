/** What all drafts of charts use: HTML, choices above a draft, colors and numbers. */

/** The first element of a piece of HTML. Only for our own text, never for data. */
export const make = (html) => {
  const template = document.createElement("template");
  template.innerHTML = html.trim();
  // A copy for this page, so that our components in it work at once.
  return document.importNode(template.content, true).firstElementChild;
};

/** Toggles above a draft. Calls `change` with the value, also at the start. */
export const choice = (label, choices, value, change) => {
  const toggles = Object.entries(choices)
    .map(([key, text]) => `<cuttle-toggle value="${key}">${text}</cuttle-toggle>`)
    .join("");
  const group = make(
    `<cuttle-toggle-group size="small" aria-label="${label}" value="${value}">${toggles}</cuttle-toggle-group>`,
  );
  let last = value;
  group.addEventListener("change", () => {
    // One is always chosen.
    if (group.value === "") group.value = last;
    last = group.value;
    change(last);
  });
  change(value);
  const box = make(`<div class="choice"><span>${label}</span></div>`);
  box.append(group);
  return box;
};

/** The color of a series. They count from 0, and there are eight. */
export const colorOf = (index) => `var(--cuttle-color-series-${(index % 8) + 1})`;

export const whole = (value) => value.toLocaleString("en", { maximumFractionDigits: 0 });
export const euro = (value) =>
  value.toLocaleString("en", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
export const percent = (share) => share.toLocaleString("en", { style: "percent" });

/** Numbers that are always the same, and look like chance. */
export const chance = (seed) => {
  let state = seed;
  return () => {
    state = (state * 16_807) % 2_147_483_647;
    return state / 2_147_483_647;
  };
};
