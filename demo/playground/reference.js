/** What every tag has: shown under the examples. Tests check that nothing is missing. */
const YES = "yes or no";
const INTENT = "neutral, primary, secondary, success, warning, danger, info";
const SIZE = "small, medium, large";

const intent = (standard) => ({ intent: [INTENT, `What it is about. Default: ${standard}`] });
const size = { size: [SIZE, "Default: medium"] };
const buttonSize = {
  size: [
    `extra-small, ${SIZE}`,
    "extra-small is 24px high. In a skinny bar, medium is too. Default: medium",
  ],
};
const fieldSize = {
  size: [
    `extra-small, ${SIZE}`,
    "extra-small is 24px high. In a skinny bar and a ribbon, medium is too. Default: medium",
  ],
};
const disabled = { disabled: [YES, "Cannot be used"] };
const close = {
  closable: [YES, "Has a button with a cross"],
  "close-label": ["text", "The name of that button. Default: Close"],
};
const form = {
  name: ["text", "Its name in the form"],
  ...disabled,
  required: [YES, "Has to be filled in before the form is sent"],
  help: ["text", "A short explanation"],
  error: [
    "text",
    "A problem that your app found, such as on a server. It only shows. setCustomValidity() also stops the form",
  ],
};
const field = {
  label: ["text", "Its name"],
  ...form,
  ...fieldSize,
  placeholder: ["text", "An example"],
};
const text = {
  value: ["text", "What is filled in"],
  ...field,
  readonly: [YES, "Can be read and copied, not changed"],
  minlength: ["number", "The least characters"],
  maxlength: ["number", "The most characters"],
  autocomplete: ["text", "As on an <input>"],
};
const toggle = {
  checked: [YES, "Whether it is on"],
  value: ["text", "What the form sends when it is on. Default: on"],
  ...form,
  ...size,
  ...intent("primary"),
};
const LOCALE = ["en-GB, de…", "The language. Default: that of the page"];
const steps = (what) => ({
  "previous-label": ["text", `The name of the button to the ${what} before`],
  "next-label": ["text", `The name of the button to the ${what} after`],
});
const calendar = {
  ...steps("month"),
  "year-label": ["text", "What the button with the month does. Default: Choose a year"],
};
const picker = (example, open, problem) => ({
  value: [example, "The value, in this form in every language"],
  min: [example, "The first one that is allowed"],
  max: [example, "The last one that is allowed"],
  ...field,
  placeholder: ["text", "An example. Default: how to write it in the language"],
  locale: LOCALE,
  "open-label": ["text", `The name of its button. Default: ${open}`],
  "format-error": ["text", `The problem when it cannot be read. Default: ${problem}`],
});
const times = {
  "time-view": [
    "auto, tiles, wheels, clock, list, arrows or columns",
    "What a time is chosen from. Default: auto, which is tiles, and wheels on a phone",
  ],
  "minute-step": ["number", "The minutes between two choices. Default: 5"],
  "list-step": ["number", "The minutes between two times in the design list. Default: 30"],
  "hour-label": ["text", "The name of the hours. Default: Hour"],
  "minute-label": ["text", "The name of the minutes. Default: Minute"],
  "half-label": [
    "text",
    "The name of the choice between AM and PM, for a screen reader. Default: Half of the day",
  ],
  "later-label": ["text", "The name of the arrows up in the design arrows. Default: Later"],
  "earlier-label": ["text", "The name of the arrows down. Default: Earlier"],
};
const TIME_SLOTS = {
  hour: "The name above the hours, in the designs tiles and columns",
  minute: "The name above the minutes",
};
const LABEL = { default: "The label" };
const ICON = { start: "An icon" };
const HELP = { help: "The explanation, when it has markup. An error replaces it" };
/** Slots with the name of a part that is an icon. */
const icons = (names) =>
  Object.fromEntries(names.split(", ").map((name) => [name, `Another icon for the part ${name}`]));
const FIELD_SLOTS = {
  label: "The label, when it has markup, such as a link",
  ...HELP,
  start: "An icon or a unit",
  end: "An icon or a unit",
  ...icons("status-icon"),
};

/** What a part is, when its name means the same everywhere. */
const PARTS = {
  base: "The whole component, inside the element",
  label: "The label",
  required: "The sign that it has to be filled in",
  control: "The box around what can be used",
  input: "What is typed or shown in it",
  outline: "The border in Material, with a gap for the label",
  "status-icon": "The icon of a problem, in Bootstrap",
  help: "The explanation, or the error",
  effects: "What a theme draws over it when it is used, such as a ripple",
  popup: "The surface that opens",
  arrow: "The icon that shows that it opens",
  mark: "The icon of what is chosen",
  box: "The square or the circle",
  track: "The line or the shape that something moves along",
  thumb: "The handle that moves",
  items: "Around the choices",
  scrim: "What covers the page behind it",
  panel: "The surface with the content",
  header: "Around the title and what is beside it",
  title: "The title",
  description: "The text under the title",
  close: "The button that closes it",
  "close-icon": "The cross in that button",
  content: "Around the content",
  actions: "Around the buttons at the end",
  icon: "The icon of its intent",
  body: "Around the title and the message",
  message: "The message",
  toggle: "The button that opens the popup",
  "toggle-icon": "The icon in that button",
  action: "What can be pressed",
  text: "Around the text",
  previous: "Also on the button to the one before",
  next: "Also on the button to the one after",
  "previous-icon": "The icon in that button",
  "next-icon": "The icon in that button",
};
const parts = (names, more = {}) => ({
  ...Object.fromEntries(names.split(", ").map((name) => [name, PARTS[name]])),
  ...more,
});
const FIELD_PARTS = parts("base, label, required, control, input, outline, status-icon, help");

/** When a state is on. */
const STATES = {
  active: "It stays pressed",
  checked: "It is on",
  current: "It is the page that is shown",
  disabled: "It cannot be used, also because of a <fieldset> around it",
  endless: "It has no value",
  expanded: "Its submenu is open",
  filled: "Something is filled in",
  focused: "It has the focus, also with the mouse",
  found: "For a moment, after your app went to it",
  indeterminate: "It is neither on nor off",
  invalid: "It shows an error",
  loading: "The page is still getting choices",
  open: "It is open",
  playing: "It plays, also while it waits for data",
  selected: "It is chosen",
  waiting: "The page is still getting data",
};
const states = (names) => Object.fromEntries(names.split(", ").map((name) => [name, STATES[name]]));
const FIELD_STATES = "disabled, filled, focused, invalid";
const CALENDAR_PARTS = {
  weekday: "The name of a day of the week",
  day: "Every day",
  "day-selected": "Also on the chosen day",
  "day-today": "Also on today",
  years: "Around the years to choose from",
  year: "Every year to choose from",
  "year-selected": "Also on the year that is shown",
};
const TIME_PARTS = {
  time: "Around the hours and the minutes",
  heading: "The name above them, in the designs tiles and columns",
  column: "A list, a wheel or a group of tiles, such as that of the hours",
  cell: "Every choice in it, and every number on the clock",
  "cell-selected": "Also on what is chosen",
  "cell-disabled": "Also on what cannot be chosen",
  band: "Behind the middle of the wheels",
  dial: "The round face of the clock",
  hand: "The hand of the clock",
  number: "A large number, in the designs clock and arrows",
  "number-current": "Also on the one that the clock is for now",
  step: "Every arrow, in the design arrows",
  "step-later": "Also on the ones up",
  "step-earlier": "Also on the ones down",
  "step-icon": "The icon in an arrow",
  halves: "The choice between AM and PM, in the designs tiles, clock and arrows",
  half: "Each of the two. Its base is half-base, and around both is halves-items",
};
const colors = {
  value: ["#2885fd", "The color. Every color that CSS knows can be given, such as gold"],
  "color-view": [
    "area, swatches, shades, grid, wheel or sliders",
    "What a color is chosen from. Default: area",
  ],
  alpha: [YES, "A color can let something through. Its code is then such as #2885fd80"],
  swatches: [
    "colors with a space between them",
    "Your own colors. They replace ours in the design swatches, and are under the area, the wheel and the sliders. From JavaScript also a list of { value, label }",
  ],
};
const COLOR_SLOTS = {
  red: "The name of the first of the sliders. All other texts are in the property labels",
  green: "The name of the second one",
  blue: "The name of the third one",
  ...icons("dropper-icon"),
};
const COLOR_PARTS = {
  area: "The field with every strength and brightness of a hue",
  wheel: "The circle with all hues",
  knob: "The handle in them and on the sliders",
  rail: "Every slider",
  "rail-hue": "Also on that of the hue",
  "rail-brightness": "Also on that of the brightness, in the design wheel",
  "rail-opacity": "Also on that of the opacity",
  "rail-red": "Also on that of the red, in the design sliders",
  "rail-green": "Also on that of the green",
  "rail-blue": "Also on that of the blue",
  amount: "The name above each of these three",
  number: "The field with its number. Its parts are here too, such as number-input",
  swatches: "Around a few ready colors, or your own",
  families: "Around the colors in the design shades",
  shades: "Around the shades of one of them",
  grid: "Around the many colors in the design grid",
  swatch: "Every color that can be pressed",
  family: "Also on a color in the design shades",
  shade: "Also on a shade of it",
  cell: "Also on a color in the design grid",
  "swatch-selected": "Also on the chosen one",
  code: "The field with the code. Its parts are here too, such as code-input",
  dropper:
    "The button to take a color from the screen, in Chrome and Edge. Its base is dropper-base",
  "dropper-icon": "The icon in it",
};
const CALENDAR_ICONS = icons("arrow, previous-icon, next-icon");
const TYPING = { input: "On every change", change: "When a change is complete" };
const CLOSING = { "cuttle-close": "When it closes. preventDefault() keeps it" };

export const REFERENCE = {
  "cuttle-button": {
    attributes: {
      variant: ["solid, soft, outline, text", "Default: solid"],
      ...intent("neutral"),
      ...buttonSize,
      active: [
        YES,
        "Whether it stays pressed, for something that is on. Your page sets and removes it",
      ],
      "icon-only": [YES, "For a button with only an icon. Add an aria-label"],
      ...disabled,
      type: ["button, submit, reset", "Default: button"],
      name: ["text", "Sent with the form when this button sends it"],
      value: ["text", "Sent with the form when this button sends it"],
    },
    slots: { ...LABEL, start: "An icon before the label", end: "An icon after the label" },
    states: states("active, disabled"),
    parts: parts("base, label, effects"),
  },
  "cuttle-text-field": {
    attributes: {
      ...text,
      type: ["text, email, password, search, tel, url, number, date, time…", "Default: text"],
      min: ["number or date", "The lowest value"],
      max: ["number or date", "The highest value"],
      step: ["number", "The step between values"],
      pattern: ["regular expression", "What the value has to look like"],
      inputmode: ["text", "The keyboard on a phone, as on an <input>"],
    },
    events: TYPING,
    slots: FIELD_SLOTS,
    states: states(FIELD_STATES),
    parts: FIELD_PARTS,
  },
  "cuttle-textarea": {
    attributes: {
      ...text,
      rows: ["number", "Its height in lines. Default: 3"],
      resize: ["vertical, none, auto", "auto grows with the text. Default: vertical"],
    },
    events: TYPING,
    slots: FIELD_SLOTS,
    states: states(FIELD_STATES),
    parts: FIELD_PARTS,
  },
  "cuttle-select": {
    attributes: {
      value: ["text", "The value of the chosen option"],
      multiple: [YES, "Several can be chosen. The property values has all of them"],
      ...field,
    },
    events: {
      ...TYPING,
      "cuttle-open": "When its popup opens",
      "cuttle-close": "When its popup closes",
    },
    slots: { default: "The options", ...FIELD_SLOTS, ...icons("arrow") },
    states: states(`${FIELD_STATES}, open`),
    parts: { ...FIELD_PARTS, ...parts("popup, arrow") },
  },
  "cuttle-combobox": {
    attributes: {
      value: ["text", "The value of the chosen option"],
      multiple: [
        YES,
        "Several can be chosen, each shown as a chip. The property values has all of them",
      ],
      clearable: [YES, "Whether it has a button that takes away what is chosen"],
      filter: ["text, none", "none shows all options, for a page that searches. Default: text"],
      loading: [YES, "Whether your page is still getting options"],
      "empty-label": ["text", "When nothing is found. Default: Nothing found"],
      "loading-label": ["text", "While it is loading. Default: Loading"],
      "clear-label": ["text", "The button that clears it, for a screen reader. Default: Clear"],
      "remove-label": ["text", "The button of a chip, for a screen reader. Default: Remove"],
      "results-label": [
        "text",
        "Before how many were found, for a screen reader. Default: Results",
      ],
      "added-label": ["text", "Before what was chosen, for a screen reader. Default: Added"],
      "removed-label": [
        "text",
        "Before what was taken away, for a screen reader. Default: Removed",
      ],
      ...field,
    },
    events: {
      input: "Another choice. Not for each letter",
      change: "Another choice",
      "cuttle-search":
        "There is another text to search for, after a short pause. detail.text has it",
      "cuttle-open": "When its popup opens",
      "cuttle-close": "When its popup closes",
    },
    slots: {
      default: "The options",
      ...FIELD_SLOTS,
      empty: "What it says when nothing is found, when it has markup",
      ...icons("arrow, clear-icon, remove-icon"),
    },
    states: states(`${FIELD_STATES}, loading, open`),
    parts: {
      ...FIELD_PARTS,
      chips: "Around the chips and the text",
      chip: "Every chip. Its own parts are here too, such as chip-label and chip-remove",
      clear: "The button that clears it",
      "clear-icon": "The cross in that button",
      ...parts("arrow, popup"),
      empty: "What it says when nothing is found",
      loading: "What it says while it is loading",
    },
  },
  "cuttle-option": {
    attributes: {
      value: ["text", "Its value"],
      ...disabled,
      selected: [YES, "Chosen at the start"],
    },
    slots: { ...LABEL, ...ICON, ...icons("mark") },
    states: {
      current: "The keyboard is on it, in a combobox",
      ...states("disabled, selected"),
    },
    parts: parts("base, label, mark, effects"),
  },
  "cuttle-checkbox": {
    attributes: { ...toggle, indeterminate: [YES, "Neither on nor off, for a part of a list"] },
    events: { change: TYPING.change },
    slots: {
      ...LABEL,
      ...HELP,
      ...icons("mark"),
      dash: "Another icon for when it is neither on nor off",
    },
    states: states("checked, disabled, indeterminate, invalid"),
    parts: parts("base, control, box, mark, label, help, effects"),
  },
  "cuttle-radio-group": {
    attributes: {
      label: ["text", "Its name"],
      value: ["text", "The value of the chosen one"],
      ...form,
      ...size,
      ...intent("primary"),
      orientation: ["vertical, horizontal", "Default: vertical"],
    },
    events: { change: TYPING.change },
    slots: {
      default: "The <cuttle-radio> elements",
      label: "The heading, when it has markup",
      ...HELP,
    },
    states: states("disabled, invalid"),
    parts: parts("base, required, items, help", { label: "The heading" }),
  },
  "cuttle-radio": {
    attributes: { value: ["text", "Its value"], ...disabled },
    slots: LABEL,
    states: states("checked, disabled"),
    parts: parts("base, control, box, mark, label, effects"),
  },
  "cuttle-switch": {
    attributes: toggle,
    events: { change: TYPING.change },
    slots: { ...LABEL, ...HELP },
    states: states("checked, disabled, invalid"),
    parts: parts("base, control, track, thumb, label, help, effects"),
  },
  "cuttle-dialog": {
    attributes: {
      open: [YES, "Whether it is shown. The methods show() and close() do the same"],
      ...close,
      label: ["text", "Its name, when it has no title"],
    },
    events: {
      "cuttle-open": "When it opens",
      "cuttle-close":
        "When the reader closes it. detail.reason is escape, button or backdrop. preventDefault() keeps it open",
      "cuttle-closed": "When it is gone",
    },
    slots: {
      default: "The content",
      title: "The title",
      description: "A short text under the title",
      actions: "The buttons at the end",
      ...icons("close-icon"),
      toasts: "For the messages of toast(), which puts them here itself",
    },
    states: states("open"),
    parts: parts(
      "base, scrim, panel, header, title, description, close, close-icon, content, actions",
    ),
  },
  "cuttle-menu": {
    attributes: {
      open: [YES, "Whether it is shown. The methods show() and close() do the same"],
      align: ["start, end", "The side of the trigger that it lines up with. Default: start"],
      label: ["text", "Its name, when the trigger has none"],
      "back-label": [
        "text",
        "The name of the first item of a submenu that takes the place of its menu. Default: Back",
      ],
      "submenu-on": [
        "hover, click",
        "What opens submenus for the mouse. Set it on the outermost menu. Default: hover",
      ],
      submenus: [
        "beside, replace",
        "Where submenus go: beside their item, or in the place of their menu. On a phone, and without room, they always take its place. Set it on the outermost menu. Default: beside",
      ],
      "from-bottom": [
        "never, phone, always",
        "Whether it comes from the bottom of the window. Set it on the outermost menu. Default: never",
      ],
      "cancel-label": ["text", "The button that leaves a menu from the bottom. Default: Cancel"],
      "hold-for": ["an id", "Something that opens it too when the reader holds it down"],
    },
    events: {
      "cuttle-select":
        "When an item is chosen. detail has value and checked. preventDefault() keeps the menu open",
      "cuttle-open": "When it opens",
      "cuttle-close": "When it closes",
    },
    slots: { default: "The items", trigger: "The button that opens it", ...icons("back-icon") },
    states: states("open"),
    parts: parts("popup", {
      back: "The first item of a submenu that takes the place of its menu",
      "back-icon": "The icon in it",
      panel: "Around the items of a menu from the bottom",
      grip: "The short line at the top of it",
      cancel: "The button that leaves it",
    }),
  },
  "cuttle-menu-item": {
    attributes: {
      value: ["text", "Its value, for the event"],
      type: [
        "normal, checkbox, radio",
        "Of the items with radio in a group, or in the menu, one is chosen. Default: normal",
      ],
      checked: [YES, "For the types checkbox and radio"],
      ...disabled,
      ...intent("neutral"),
    },
    slots: {
      ...LABEL,
      ...ICON,
      end: "A shortcut or a note",
      submenu: "A <cuttle-menu> with more items",
      ...icons("mark, arrow"),
    },
    states: states("checked, disabled, expanded"),
    parts: parts("base, mark, label, arrow, effects"),
  },
  "cuttle-menu-group": {
    attributes: { label: ["text", "A heading"] },
    slots: { default: "The items", label: "The heading, when it has markup" },
    parts: parts("base", { label: "The heading" }),
  },
  "cuttle-menu-divider": { parts: parts("base") },
  "cuttle-tooltip": {
    attributes: {
      content: ["text", "The text"],
      side: ["top, right, bottom, left", "Where it goes when there is room"],
      delay: ["number", "Milliseconds before the mouse shows it"],
    },
    slots: { default: "What it is about", content: "The text, when it has markup" },
    parts: parts("popup", { arrow: "The corner that points at what it is about" }),
  },
  "cuttle-alert": {
    attributes: { ...intent("info"), ...close },
    events: CLOSING,
    slots: {
      default: "The message",
      title: "A title",
      start: "Another icon",
      end: "A button",
      ...icons("close-icon"),
    },
    parts: parts("base, icon, body, title, message, close, close-icon"),
  },
  "cuttle-toast": {
    attributes: {
      ...intent("neutral"),
      duration: ["number", "Milliseconds that it stays. With 0 it stays. Default: 5000"],
      ...close,
    },
    events: { "cuttle-close": "When it starts to leave" },
    slots: {
      default: "The message",
      title: "A title",
      start: "Another icon",
      end: "A button",
      ...icons("close-icon"),
    },
    parts: parts("base, icon, body, title, message, close, close-icon"),
  },
  "cuttle-toaster": {
    attributes: {
      placement: ["text", "Such as top, bottom or bottom-end, which is the default"],
      label: ["text", "Its name for a screen reader"],
    },
    slots: { default: "The toasts. The function toast() adds them" },
    parts: parts("base"),
  },
  "cuttle-badge": {
    attributes: {
      variant: ["solid, soft, outline", "Default: solid"],
      ...intent("neutral"),
      ...size,
    },
    slots: { default: "The text. A badge with nothing in it is a dot", ...ICON },
    parts: parts("base"),
  },
  "cuttle-progress": {
    attributes: {
      shape: ["bar, circle", "Default: bar"],
      value: ["number", "How far it is. Without it, it only shows that something is going on"],
      max: ["number", "The value when it is done. Default: 100"],
      label: ["text", "Its name for a screen reader"],
      ...intent("primary"),
      ...size,
    },
    states: states("endless"),
    parts: parts("base", {
      track: "The line or the circle behind it",
      indicator: "The part that is done",
    }),
  },
  "cuttle-tabs": {
    attributes: {
      value: ["text", "The value of the chosen tab. Default: the first one"],
      label: ["text", "Its name for a screen reader"],
      ...intent("primary"),
    },
    events: { change: "When another tab is chosen" },
    slots: {
      default: "The tabs, and a panel with the same value for each",
      tab: "Where the tabs put themselves",
    },
    parts: parts("base", {
      list: "Around the tabs",
      indicator: "The line under the chosen tab",
      panels: "Around the panels",
    }),
  },
  "cuttle-tab": {
    attributes: { value: ["text", "Its value"], ...disabled },
    slots: { ...LABEL, ...ICON },
    states: states("disabled, selected"),
    parts: parts("base, effects"),
  },
  "cuttle-tab-panel": {
    attributes: { value: ["text", "The value of its tab"] },
    slots: { default: "The content" },
    parts: parts("base"),
  },
  "cuttle-card": {
    slots: {
      default: "The content",
      media: "A picture",
      title: "The title",
      description: "A short text under the title",
      end: "Something beside the title",
      actions: "The buttons at the end",
    },
    parts: parts("base, header, title, description, content, actions", {
      media: "Around the picture",
      heading: "Around the title and the description",
    }),
  },
  "cuttle-button-group": {
    attributes: { label: ["text", "What the buttons are for, for a screen reader"] },
    slots: { default: "The buttons, and a <cuttle-menu> with a button in it" },
    parts: parts("base"),
  },
  "cuttle-toggle-group": {
    attributes: {
      label: ["text", "Its name"],
      value: ["text", "The value of the chosen one"],
      multiple: [YES, "Several can be chosen. The property values has all of them"],
      ...form,
      ...buttonSize,
    },
    events: { change: "When another one is chosen" },
    slots: {
      default: "The <cuttle-toggle> elements",
      label: "The heading, when it has markup",
      ...HELP,
    },
    states: states("disabled, invalid"),
    parts: parts("base, required, items, help", { label: "The heading" }),
  },
  "cuttle-toggle": {
    attributes: {
      value: ["text", "Its value"],
      ...disabled,
      selected: [YES, "Chosen at the start"],
    },
    slots: { default: "The label, or an icon with an aria-label" },
    states: states("disabled, selected"),
    parts: parts("base, effects"),
  },
  "cuttle-slider": {
    attributes: {
      label: ["text", "Its name"],
      value: ["number", "The number, or the lower one of two. Default: min"],
      end: ["number", "The higher one of two. Without it there is one handle"],
      min: ["number", "Default: 0"],
      max: ["number", "Default: 100"],
      step: ["number", "The step between values. Default: 1"],
      unit: ["text", "What follows the number, such as km"],
      "show-value": [YES, "Shows the number"],
      "start-label": ["text", "The name of the lower handle for a screen reader. Default: From"],
      "end-label": ["text", "The name of the higher handle for a screen reader. Default: To"],
      ...form,
      ...size,
      ...intent("primary"),
    },
    events: { input: "While it moves", change: "When it is let go" },
    slots: { label: "The label, when it has markup", ...HELP },
    states: states("disabled, invalid"),
    parts: parts("base, header, label, control, track, thumb, effects, help", {
      "thumb-end": "Also on the higher handle",
      value: "The number",
      fill: "The part of the line that is chosen",
    }),
  },
  "cuttle-file-field": {
    attributes: {
      ...field,
      multiple: [YES, "Several can be chosen"],
      accept: ["text", "What can be chosen, as on an <input>"],
      "browse-label": ["text", "The text of its button. Default: Choose file"],
    },
    events: {
      "cuttle-reject": "When files are of another type, or too many. detail.files has them",
      change: "When files are chosen or dropped. The property files has them",
    },
    slots: { ...FIELD_SLOTS, browse: "The text of its button, when it has markup" },
    states: states(FIELD_STATES),
    parts: {
      ...FIELD_PARTS,
      browse: "The text of the button",
      names: "The names of the files, or the example",
    },
  },
  "cuttle-calendar": {
    attributes: {
      value: ["2026-12-31", "The chosen day"],
      min: ["2026-12-31", "The first day that can be chosen"],
      max: ["2026-12-31", "The last day that can be chosen"],
      locale: LOCALE,
      label: ["text", "Its name for a screen reader"],
      ...calendar,
    },
    events: { change: "When a day is chosen" },
    slots: CALENDAR_ICONS,
    parts: {
      ...parts("base, previous, next, previous-icon, next-icon"),
      header: "Around the month and the arrows",
      title: "The button with the month",
      arrow: "The icon in that button",
      step: "Both buttons to another month",
      ...CALENDAR_PARTS,
    },
  },
  "cuttle-date-picker": {
    attributes: { ...picker("2026-12-31", "Choose a date", "Write a date like this"), ...calendar },
    events: {
      "cuttle-open": "When its popup opens",
      "cuttle-close": "When its popup closes",
      input: "As change",
      change: "When the date is complete",
    },
    slots: { ...FIELD_SLOTS, ...icons("toggle-icon"), ...CALENDAR_ICONS },
    states: states(`${FIELD_STATES}, open`),
    parts: {
      ...FIELD_PARTS,
      ...parts("toggle, toggle-icon, popup"),
      calendar:
        "The calendar. Its own parts are here too, such as calendar-day and calendar-day-selected",
    },
  },
  "cuttle-date-range-picker": {
    attributes: {
      ...picker("2026-12-24", "Choose a period", "Write a date like this"),
      value: ["2026-12-24", "The first day, in this form in every language"],
      end: ["2026-12-31", "The last day"],
      "end-name": ["text", "The name of the last day in a form. Default: that of name"],
      "min-days": ["number", "The least number of days, with the first and the last one"],
      "max-days": ["number", "The greatest number of days"],
      "start-label": ["text", "The name of the first text, for a screen reader. Default: From"],
      "end-label": ["text", "The name of the last text, for a screen reader. Default: To"],
      "choose-end-label": [
        "text",
        "What a screen reader hears after the first day. Default: Choose the last day",
      ],
      "shortcuts-label": ["text", "The name of the list of shortcuts. Default: Shortcuts"],
      "order-error": ["text", "The problem when the last day is before the first"],
      "length-error": [
        "text",
        "The problem when it is too short or too long. The lengths that are allowed follow it",
      ],
      ...calendar,
    },
    events: {
      "cuttle-open": "When its popup opens",
      "cuttle-close": "When its popup closes",
      input: "As change",
      change: "There is another period, with both days, or no longer one",
    },
    slots: {
      default: "The shortcuts",
      ...FIELD_SLOTS,
      ...icons("toggle-icon"),
      ...CALENDAR_ICONS,
    },
    states: states(`${FIELD_STATES}, open`),
    parts: {
      ...FIELD_PARTS,
      input: "Both texts",
      "input-start": "Also on the text of the first day",
      "input-end": "Also on the text of the last day",
      separator: "The dash between them",
      ...parts("toggle, toggle-icon, popup"),
      shortcuts: "Around the shortcuts",
      calendar:
        "The calendar. Its own parts are here too, such as calendar-day, calendar-day-start, calendar-day-end, calendar-day-between and calendar-month-name",
    },
  },
  "cuttle-date-shortcut": {
    attributes: {
      value: ["-29 or 2026-12-24", "The first day, or a number of days from today"],
      end: ["0 or 2026-12-31", "The last day, in the same way. 0 is today"],
    },
    slots: { default: "Its text" },
    states: { selected: "Its period is the one that is chosen" },
    parts: parts("base"),
  },
  "cuttle-time-picker": {
    attributes: {
      ...picker("14:30", "Choose a time", "Write a time like this"),
      ...times,
      "time-label": ["text", "The name of the list with whole times. Default: Time"],
    },
    events: {
      "cuttle-open": "When its popup opens",
      "cuttle-close": "When its popup closes",
      input: "As change",
      change: "When the time is complete",
    },
    slots: { ...FIELD_SLOTS, ...icons("toggle-icon"), ...TIME_SLOTS },
    states: states(`${FIELD_STATES}, open`),
    parts: {
      ...FIELD_PARTS,
      ...parts("toggle, toggle-icon, popup"),
      ...TIME_PARTS,
    },
  },
  "cuttle-color-panel": {
    attributes: { ...colors, label: ["text", "Its name for a screen reader"] },
    events: {
      input: "On every change, also while a reader drags",
      change: "When a reader has chosen a color",
    },
    slots: COLOR_SLOTS,
    parts: { ...parts("base"), sample: "The chosen color, beside its code", ...COLOR_PARTS },
  },
  "cuttle-color-picker": {
    attributes: {
      ...field,
      ...colors,
      placeholder: ["text", "What an empty field shows. Default: #rrggbb"],
      "open-label": ["text", "The name of its button. Default: Choose a color"],
      "format-error": [
        "text",
        "The problem when it cannot be read. Default: Write a color like this",
      ],
    },
    events: {
      "cuttle-open": "When its popup opens",
      "cuttle-close": "When its popup closes",
      input: "On every change, also while a reader drags",
      change: "When a reader has chosen or typed a color",
    },
    slots: { ...FIELD_SLOTS, ...icons("toggle-icon"), ...COLOR_SLOTS },
    states: states(`${FIELD_STATES}, open`),
    parts: {
      ...FIELD_PARTS,
      ...parts("toggle, toggle-icon, popup"),
      sample: "The color in the field. It opens the popup too",
      panel:
        "The color panel. Its own parts are here too, such as area, rail and swatch. Its base is panel-base, and the color beside its code panel-sample",
    },
  },
  "cuttle-date-time-picker": {
    attributes: {
      ...picker("2026-12-30T14:30", "Choose a date and time", "Write a date and time like this"),
      seconds: [YES, "Shows seconds. The value has them too, such as 2026-12-30T14:30:15"],
      ...times,
      "second-step": ["number", "The seconds between two choices. Default: 5"],
      "second-label": ["text", "The name of the seconds. Default: Second"],
      "day-label": [
        "text",
        "The tab with the days, where there is no room for all at once. Default: Day",
      ],
      "time-label": [
        "text",
        "The tab with the time, and the name of the list with whole times. Default: Time",
      ],
      "now-label": ["text", "The button that chooses this moment. Default: Now"],
      "done-label": ["text", "The button that closes the popup. Default: Done"],
      ...calendar,
    },
    events: {
      "cuttle-open": "When its popup opens",
      "cuttle-close": "When its popup closes",
      input: "As change",
      change: "When there is another day or time, or no longer one. Each choice counts at once",
    },
    slots: {
      ...FIELD_SLOTS,
      ...icons("toggle-icon"),
      ...CALENDAR_ICONS,
      ...TIME_SLOTS,
      second: "The name above the seconds",
      day: "The text of the tab with the days",
      time: "The text of the tab with the time",
      now: "The text of the button that chooses this moment",
      done: "The text of the button that closes the popup",
    },
    states: states(`${FIELD_STATES}, open`),
    parts: {
      ...FIELD_PARTS,
      ...parts("toggle, toggle-icon, popup"),
      calendar:
        "The calendar. Its own parts are here too, such as calendar-day and calendar-day-selected",
      ...TIME_PARTS,
      tabs: "The choice between the days and the time, where there is no room for both",
      tab: "Each of the two. Its base is tab-base, and around both is tabs-items",
      actions: "Around its two buttons",
      now: "The button that chooses this moment. It is there when that is allowed. Its base is now-base",
      done: "The button that closes the popup. Its base is done-base",
    },
  },
  "cuttle-app-bar": {
    attributes: {
      ...intent("neutral, the color of the page"),
      size: ["small or medium", "small is 32px high, with extra small buttons. Default: medium"],
      sticky: [YES, "Stays at the top while the page scrolls"],
    },
    slots: {
      default: "Links or buttons",
      start: "A menu button or a logo",
      title: "The name of the app or the page",
      end: "Actions",
    },
    parts: parts("base, title, content", { end: "Around the actions" }),
  },
  "cuttle-ribbon": {
    attributes: {
      label: ["text", "Its name for a screen reader, such as that of the app"],
      value: ["text", "The tab that shows. Default: the first one"],
      layout: [
        "full, line or tabs",
        "How high it is. tabs shows the commands only after a press on a tab. Default: full",
      ],
      "title-above": [YES, "The title has a row of its own, above the tabs"],
    },
    properties: {
      labels: ["object", 'The texts of its button, such as { hide: "Skjul", show: "Vis" }'],
    },
    events: {
      "cuttle-tab": "When the reader has chosen another tab. detail has its value",
      "cuttle-layout":
        "When the reader has made it smaller or larger. detail has the layout, for your app to save",
    },
    slots: {
      start: "A menu or a logo, before the tabs",
      title: "The name of the app or the page",
      quick: "A few icon buttons that always show",
      end: "Other actions",
      shown: "The tab that shows. The ribbon puts it there itself",
      ...icons("toggle-icon"),
    },
    states: { shown: "The commands show over the page, with the layout tabs" },
    parts: parts("base", {
      "title-row": "The row above the tabs, with title-above",
      "tab-row": "The row with the tabs",
      title: PARTS.title,
      quick: "Around the icon buttons",
      end: "Around the actions",
      tabs: "The tabs. Around them is tab-list, and the line under the current one is indicator",
      tab: "Every tab. Its base is tab-base, and :state(selected) is the current one",
      "tab-context": "Also on a tab with context",
      toggle: "The button that leaves only the tabs. Its base is toggle-base",
      "toggle-icon": PARTS["toggle-icon"],
      commands: "What the commands lie on",
    }),
  },
  "cuttle-ribbon-tab": {
    attributes: {
      label: ["text", "Its text"],
      value: ["text", "What the ribbon has as its value then. Default: the label"],
      context: [YES, "It is for what is chosen now, and has a color of its own"],
      hidden: [YES, "The tab is not there. Your app shows it when it is useful"],
      ...disabled,
    },
    slots: { default: "The groups" },
    parts: parts("base"),
  },
  "cuttle-ribbon-group": {
    attributes: {
      label: ["text", "Its name"],
      keep: [YES, "It is the last to get smaller"],
      "more-label": ["text", "What the button in its corner does. Without it there is none"],
    },
    events: {
      "cuttle-more": "A press on the button in its corner, to open a dialog for example",
      "cuttle-open": "When it is one button, and opens",
      "cuttle-close": "When that closes",
    },
    slots: {
      default:
        "The commands, and fields. A <div> is a row of small ones, and two of them lie under each other",
      icon: "Its icon for when it is one button",
      ...icons("more-icon"),
    },
    parts: parts("base, content, label", {
      caption: "Around its name and the button in the corner",
      more: "The button in the corner. Its base is more-base",
      "more-icon": PARTS["toggle-icon"],
      trigger:
        "The button that it becomes. Its base is trigger-base, its text trigger-label, and what it opens popup",
    }),
  },
  "cuttle-ribbon-item": {
    attributes: {
      large: [YES, "As high as its group, with its text under a large icon"],
      active: [YES, "It is on. Your app decides that"],
      description: ["text", "More about it for its tooltip, such as its shortcut"],
      ...disabled,
    },
    events: { click: "As on every button" },
    slots: {
      ...LABEL,
      ...ICON,
      description: "The description, when it has markup",
      ...icons("arrow-icon"),
    },
    states: states("active, disabled"),
    parts: parts("label", {
      base: "The whole component, inside the element. Its tooltip is the part tooltip",
      "arrow-icon": "The arrow of one that opens a menu",
    }),
  },
  "cuttle-toolbar": {
    attributes: {
      side: [
        "start, end, top or bottom",
        "The side of the page that it is at. What opens from it goes to the other side. Default: start",
      ],
      size: ["small or medium", "small is 32px wide, with extra small buttons. Default: medium"],
      label: ["text", "What the tools are for, for a screen reader"],
    },
    slots: {
      default: "Buttons, toggles, menus and dividers",
      end: "Those at the other end",
    },
    parts: parts("base", { content: "Around the first buttons", end: "Around those at the end" }),
  },
  "cuttle-nav": {
    attributes: { label: ["text", "Its name for a screen reader"] },
    slots: { default: "The items and groups" },
    parts: parts("base"),
  },
  "cuttle-nav-item": {
    attributes: {
      href: ["address", "Where it leads. Without it, it is a button"],
      current: [YES, "Whether it is the page that is shown"],
      ...disabled,
    },
    slots: {
      ...LABEL,
      ...ICON,
      description: "A second line",
      end: "Something at the end, such as a badge",
    },
    states: states("current, disabled"),
    parts: parts("base, action, text, description, effects"),
  },
  "cuttle-nav-group": {
    attributes: {
      label: ["text", "Its heading"],
      collapsible: [YES, "The reader can open and close it"],
      open: [YES, "Whether a collapsible one is open"],
    },
    events: { "cuttle-open": "When it opens", "cuttle-close": "When it closes" },
    slots: {
      default: "The items",
      ...ICON,
      label: "The heading, when it has markup",
      ...icons("arrow"),
    },
    states: states("open"),
    parts: parts("base, arrow, items", { label: "The heading" }),
  },
  "cuttle-tab-bar": {
    attributes: { label: ["text", "Its name for a screen reader"] },
    slots: { default: "The tabs" },
    parts: parts("base", {
      list: "Around the tabs",
      indicator: "The shape or the line of the current tab, in iOS and Fluent",
    }),
  },
  "cuttle-tab-bar-item": {
    attributes: {
      href: ["address", "Where it leads. Without it, it is a button"],
      current: [YES, "Whether it is the page that is shown"],
      ...disabled,
    },
    slots: {
      ...LABEL,
      ...ICON,
      current: "Another icon while it is the current tab, such as a filled one",
      end: "A badge: on the corner of the icon, or after the text on a wide window",
    },
    states: states("current, disabled"),
    parts: parts("base, action, text, effects", { icon: "Around the icon" }),
  },
  "cuttle-tree": {
    attributes: {
      label: ["text", "Its name for a screen reader"],
      value: ["text", "The value of the row that is chosen at the start"],
      size: ["small or medium", "The height of the rows. Default: medium"],
      guides: [YES, "Lines show the levels"],
      multiple: [YES, "Several rows can be chosen, with checkboxes"],
      independent: [YES, "A parent and the rows in it are checked apart from each other"],
      "ends-only": [
        YES,
        "Only rows without others in them can be chosen. Pressing a parent opens it",
      ],
      "loading-label": [
        "text",
        "What a screen reader hears while a row is loading. Default: Loading",
      ],
      "loaded-label": ["text", "What it hears when that is done. Default: Loaded"],
      "retry-label": ["text", "The text of the button after loading fails. Default: Try again"],
    },
    events: {
      "cuttle-open": "When the reader opens a row. detail.item is the row",
      "cuttle-close": "When the reader closes a row. detail.item is the row",
      "cuttle-load":
        "When a lazy row needs the rows in it. Put them in detail.item, and set its lazy to false, or its error to a text",
      input: "As change",
      change:
        "When another row is chosen. The property values has all of them, also the parents that are checked. Setting it to a parent later also checks rows that are new in it",
    },
    slots: { default: "The <cuttle-tree-item> elements" },
    parts: parts("base"),
  },
  "cuttle-tree-item": {
    attributes: {
      value: ["text", "What the tree gets when it is chosen. Default: its text"],
      open: [YES, "Whether the rows in it show"],
      selected: [YES, "Chosen at the start"],
      disabled: [YES, "Cannot be chosen. It can still be opened"],
      lazy: [YES, "The rows in it are still to come. Opening it sends cuttle-load"],
      error: ["text", "What went wrong while getting them. Only counts while it is lazy"],
    },
    slots: {
      default: "The text, and the <cuttle-tree-item> elements in it",
      ...ICON,
      end: "Something at the end, such as a badge. Not a button: a screen reader cannot find it",
      items: "Where the rows in it go, by themselves",
      ...icons("arrow"),
      mark: "Another icon for what is checked",
      dash: "Another icon for what is half checked",
      error: "The error, for a text with markup. It needs the attribute too",
      retry: "The text of the button to try again",
    },
    states: {
      ...states("open, selected, disabled, loading"),
      invalid: "Getting the rows in it went wrong",
      checked: "It is checked, when several can be chosen",
      indeterminate: "Only some of the rows in it are checked",
    },
    parts: {
      ...parts("base, arrow, text, effects"),
      checkbox: "The box, when several can be chosen",
      mark: "The icon in it",
      row: "The row itself, without the rows in it",
      loading:
        "The circle in the place of the arrow, while the rows in it are coming. Its own parts are here too, such as loading-indicator",
      error: "Around what went wrong, under the row",
      "error-text": "The text of it",
      retry: "The button to try again",
      items: "Around the rows in it",
      guide: "The line that shows which rows are in it",
    },
  },
  "cuttle-data-tree": {
    attributes: {
      label: ["text", "Its name for a screen reader"],
      value: ["text", "The id of the chosen row"],
      size: ["small or medium", "The height of the rows. Default: medium"],
      guides: [YES, "Lines show the levels"],
      multiple: [YES, "Several rows can be checked, with checkboxes"],
      independent: [YES, "A parent and the rows in it are checked apart from each other"],
      "ends-only": [
        YES,
        "Only rows without others in them can be chosen or checked. Pressing a parent opens it",
      ],
      "page-size": ["number", "How many rows of each parent show at once. 0 is all. Default: 25"],
      total: ["number", "How many rows are at the top, when some are missing in data"],
      movable: [
        YES,
        "The reader can move rows: by dragging, with a menu and with keys. Your app gets cuttle-move, and sets other data",
      ],
      locale: ["en-GB, de…", "The language of the numbers. Default: that of the page"],
    },
    properties: {
      data: [
        "list of objects",
        "The rows: id, name, and maybe kind, children, total and disabled. What else is in them is for you. Set another list to change them",
      ],
      openRows: ["list of texts", "The ids of the open rows. The reader changes it too"],
      checked: [
        "list of texts",
        "The ids of the checked rows, in the shortest way: that of a parent also counts for everything in it, and for rows that are still to come. The reader changes it too",
      ],
      unchecked: [
        "list of texts",
        "The ids of rows in those that are not checked. Set it together with checked",
      ],
      rowWidgets: [
        "object",
        'The tag of your web component for each kind, such as { pin: "my-pin-row" }. It gets the data in its property row, and its state in info, and both again when they change. info has checked, isChosen, isDisabled, isOpen, canOpen, level, index, count and language, and the functions choose() and toggle(), which do what the checkbox and the arrow do',
      ],
      editWidgets: [
        "object",
        "The tag of your form for each kind, which opens under the row. It gets row and info too",
      ],
      renderRow: [
        "function",
        "Gets the data of a row and its info, and gives an element or a text. Without an answer, rowWidgets or the name is used",
      ],
      canMove: [
        "function",
        "Gets a row and the one that it would go into, or nothing for the top, and gives whether that is allowed. Only rows with children or total can have others in them, and children can be []. It is also asked about the parent that the row is in now. Default: into all of them",
      ],
      menuItems: [
        "function",
        "Gets a row and its info, and gives a list of <cuttle-menu-item> elements that come first in its menu. Rows that do not move can have a menu too",
      ],
      elements: [
        "object",
        'A trial, which can still change. The tags of your own classes that extend CuttleDataTreeItem and CuttleDataTreePager, such as { row: "my-row", pager: "my-pager" }',
      ],
      labels: [
        "object",
        'The texts, for another language, such as { range: "{from} til {to} av {all}", nextPage: "Neste side" }',
      ],
    },
    events: {
      "cuttle-move":
        "When the reader wants a row somewhere else. items has the row, with the parents and index where it is. parents and index are where it goes, between the rows before and after. checked, unchecked and changes say what follows from it with multiple. Nothing moves until you set data. Call preventDefault() when you will not",
      "cuttle-select":
        "When one of your own items in the menu of a row is chosen. detail has its value and checked, and the row, parents and index. preventDefault() keeps the menu open",
      "cuttle-click":
        "When the reader presses a row, also with Enter. detail has the row, parents, index and the event of the browser. preventDefault() keeps it from being chosen or checked. Space and the checkbox check it without this event",
      "cuttle-open":
        "When the reader opens a row. detail has the row, which is your object, the parents around it from the top, and its index in the last one",
      "cuttle-close": "When the reader closes a row. detail as in cuttle-open",
      "cuttle-page":
        "When the reader goes to another page. detail has the row with the pages in it, its parents and index, the page and the pageSize",
      "cuttle-load":
        "When rows on the page are missing. detail has the row that they are in, or none at the top, its parents and index, and the places first and last, from 0",
      input: "As change",
      change:
        "When another row is chosen or checked. detail has the row, parents, index, its new state, the changes, which are all rows in data that change by it, each with its row and its state (true, false or mixed), and the lists checked and unchecked. Those of your fields stay in the row",
    },
    slots: { default: "The rows. The tree puts them there" },
    parts: parts("base", {
      menu: "The menu of a row. There is one, which goes to the row that it is for. Its popup is menu-popup",
      "menu-item": "Each way to move a row in it. Your own items are yours",
      "move-top": "Also on the one to the top",
      "move-up": "Also on the one that goes one up",
      "move-down": "Also on the one that goes one down",
      "move-bottom": "Also on the one to the bottom",
      "move-position": "Also on the one that asks for a number",
      "move-folder": "Also on the one that asks for another parent",
      keys: "The keys that do the same, beside it",
      dialog:
        "What asks for a number or a parent. Its panel is dialog-panel, and its title dialog-title",
      position: "The field for a number in it",
      folders: "The tree with the parents in it, which is a data tree too",
      cancel: "The button that leaves it",
      move: "The button that moves the row",
      "drop-line": "The line where a dragged row would go",
      "moving-name": "Its name, beside the pointer",
      "moving-refused": "Also on that name where the row cannot go",
    }),
  },
  "cuttle-data-tree-item": {
    slots: {
      default: "What draws the row. The tree puts it there",
      form: "The form under it. The tree puts it there",
      items: "Where the rows in it go, by themselves",
      ...icons("arrow, more-icon"),
      mark: "Another icon for what is checked",
      dash: "Another icon for what is half checked",
    },
    states: {
      ...states("found, open, selected, disabled"),
      active: "Its menu is open",
      moving: "The reader drags it",
      receiving: "A dragged row would go in it",
      checked: "It is checked, with multiple",
      indeterminate: "Only some of the rows in it are checked",
    },
    parts: {
      ...parts("base, arrow, text, effects"),
      row: "The row itself, without what is in it",
      checkbox: "The box, with multiple",
      mark: "The icon in it",
      items: "Around the form and the rows in it",
      form: "Around the form",
      guide: "The line that shows which rows are in it",
      skeleton: "The gray shape in a row that is still to come",
      more: "The button for its menu, which shows on the row that the mouse is on. Not on a touch screen: there, holding the row opens it",
      "more-icon": "The three dots in it",
    },
  },
  "cuttle-data-tree-pager": {
    slots: icons("previous-icon, next-icon"),
    parts: {
      ...parts("base, previous-icon, next-icon"),
      row: "The row itself, as high as the others",
      previous: "The button to the page before",
      "previous-over": "Also on it while a dragged row is held over it",
      number: "The button with the page and how many there are",
      field: "The field for another number, in the place of that button",
      next: "The button to the page after",
      "next-over": "Also on it while a dragged row is held over it",
      range: "Which rows are on the page, out of how many",
    },
  },
  "cuttle-breadcrumb": {
    attributes: { label: ["text", "Its name for a screen reader. Default: Breadcrumb"] },
    slots: { default: "The <cuttle-breadcrumb-item> elements. The last one is this page" },
    parts: parts("base"),
  },
  "cuttle-breadcrumb-item": {
    attributes: { href: ["address", "Where it leads"] },
    slots: { ...LABEL, ...ICON, separator: "Another sign between this step and the next" },
    states: states("current"),
    parts: parts("base", { separator: "The sign between this step and the next" }),
  },
  "cuttle-pagination": {
    attributes: {
      page: ["number", "The page that is shown. The first one is 1"],
      pages: ["number", "How many there are"],
      around: ["number", "How many show on each side of the current one. Default: 1"],
      ...size,
      ...intent("primary"),
      ...disabled,
      label: ["text", "Its name for a screen reader. Default: Pagination"],
      "page-label": ["text", "What comes before a number for a screen reader. Default: Page"],
      ...steps("page"),
    },
    events: { change: "When the reader goes to another page" },
    slots: icons("previous-icon, next-icon"),
    parts: parts("base, previous, next, previous-icon, next-icon", {
      page: "Every button",
      "page-current": "Also on the page that is shown",
      gap: "The dots where pages are left out",
    }),
  },
  "cuttle-drawer": {
    attributes: {
      open: [YES, "Whether it is shown. The methods show() and close() do the same"],
      side: ["start, end, top, bottom", "Default: end"],
      "non-modal": [YES, "The page beside it stays usable. Set it before it opens"],
      ...close,
      label: ["text", "Its name, when it has no title"],
    },
    events: {
      "cuttle-open": "When it opens",
      "cuttle-close": "As in the dialog",
      "cuttle-closed": "When it is gone",
    },
    slots: {
      default: "The content",
      title: "The title",
      description: "A short text under the title",
      actions: "The buttons at the end",
      ...icons("close-icon"),
      toasts: "For the messages of toast(), which puts them here itself",
    },
    states: states("open"),
    parts: parts(
      "base, scrim, panel, header, title, description, close, close-icon, content, actions",
    ),
  },
  "cuttle-swipe": {
    attributes: {
      "more-label": ["text", "The name of the button with the three dots. Default: More"],
      "own-menu": [YES, "Has no three dots, because the page offers the same in another way"],
      mouse: [YES, "A mouse can drag it too. It cannot select the text in it then"],
      disabled: [YES, "Cannot be swiped, and has no menu"],
    },
    events: {
      "cuttle-select":
        "When one of its buttons is chosen, also from the menu. detail.value says which. preventDefault() keeps the row as it is",
      "cuttle-closed": "When a button with removes has taken the row away. detail.value says which",
    },
    slots: {
      default: "The row",
      start: "The buttons that show when it goes to the right",
      end: "The buttons that show when it goes to the left",
      ...icons("more-icon"),
    },
    parts: parts("base", {
      row: "What moves",
      content: "Around your row, without the three dots",
      actions: "Around the buttons of each side",
      "actions-start": "Also around those at the start",
      "actions-end": "Also around those at the end",
      menu: "The menu with the same buttons. Its popup is menu-popup",
      more: "The button with the three dots. Its base is more-base",
      "more-icon": "The three dots",
    }),
  },
  "cuttle-swipe-action": {
    attributes: {
      value: ["text", "What the event says"],
      ...intent("neutral"),
      "full-swipe": [
        YES,
        "Happens at once when the row is swiped all the way. For one button of a side",
      ],
      removes: [YES, "The row goes away after it"],
      ...disabled,
    },
    events: { "cuttle-select": "When it is chosen. It bubbles, so listen on the row or the list" },
    slots: { ...LABEL, ...ICON },
    states: states("disabled"),
    parts: parts("base"),
  },
  "cuttle-refresh": {
    attributes: {
      loading: [YES, "Whether it loads. Pulling sets it, and your app takes it away"],
      disabled: [YES, "Cannot be pulled"],
      mouse: [YES, "A mouse can drag it too. It cannot select the text in it then"],
      label: ["text", "The name of the button for the keyboard. Default: Refresh"],
      "loading-label": ["text", "What a screen reader hears while it loads. Default: Loading"],
      "updated-label": ["text", "What a screen reader hears after it. Default: Updated"],
    },
    events: {
      "cuttle-refresh":
        "When the reader wants to load again. Set loading to false when that is done",
    },
    slots: { default: "The content", ...icons("icon") },
    states: states("loading"),
    parts: parts("base, content", {
      sign: "Around the circle",
      circle: "What comes down from the top",
      icon: "The arrow in it",
      button: "The button for the keyboard. It only shows when it has the focus",
      status: "What a screen reader hears. It does not show",
    }),
  },
  "cuttle-sheet": {
    attributes: {
      open: [YES, "Whether it is shown. The methods show() and close() do the same"],
      stops: [
        "20 50 95",
        "The heights that it stops at, from low to high: percentages, or pixels such as 96px",
      ],
      height: ["50", "The one of them that it is at. Default: the second"],
      closable: [YES, "The reader can close it: with a cross, Escape, or by dragging it down"],
      "close-label": ["text", "The name of the cross. Default: Close"],
      "handle-label": ["text", "The name of the handle. Default: Height"],
      label: ["text", "Its name, when it has no title"],
    },
    events: {
      change: "When the reader has put it at another height",
      "cuttle-open": "When it opens",
      "cuttle-close":
        "When the reader wants to close it. detail.reason is drag, escape or button. preventDefault() keeps it open",
      "cuttle-closed": "When it is gone",
    },
    slots: {
      default: "The content",
      title: "The title",
      description: "A short text under the title",
      ...icons("close-icon"),
    },
    states: states("open"),
    parts: parts("base, header, title, description, close, close-icon, content", {
      handle: "The button at the top that changes its height",
      grip: "The short line in it",
    }),
  },
  "cuttle-carousel": {
    attributes: {
      label: ["text", "Its name for a screen reader"],
      index: ["number", "Which place it is at. The first is 0"],
      several: [YES, "Shows more than one. Give the items a width"],
      "previous-label": ["text", "The name of the arrow to the one before. Default: Previous"],
      "next-label": ["text", "The name of the arrow to the one after. Default: Next"],
    },
    events: { change: "When the reader has gone to another one" },
    slots: { default: "The items", ...icons("previous-icon, next-icon") },
    parts: parts("base, previous, next, previous-icon, next-icon", {
      view: "Around the items and the arrows",
      track: "What scrolls",
      arrow: "Both arrows",
      dots: "Around the dots",
      dot: "Every dot, which is a button",
      "dot-current": "Also on the dot of what shows now",
      mark: "What shows of a dot",
    }),
  },
  "cuttle-carousel-item": {
    attributes: { label: ["text", "The name of its dot. Default: its caption, or its number"] },
    slots: { default: "The content", caption: "A text over the lower edge" },
    parts: parts("base", { caption: "Around that text" }),
  },
  "cuttle-popover": {
    attributes: {
      open: [YES, "Whether it is open. The methods show() and close() do the same"],
      side: ["bottom, top, left, right", "Where it is, when there is room. Default: bottom"],
      align: ["start, center, end", "How it lines up with the button. Default: start"],
      label: ["text", "Its name, when it has no title. Default: the text of the button"],
    },
    events: { "cuttle-open": "When it opens", "cuttle-close": "When it closes" },
    slots: { default: "The content", trigger: "The button that opens it", title: "The title" },
    states: states("open"),
    parts: parts("popup, title, content", { arrow: "The corner that points at the button" }),
  },
  "cuttle-skeleton": {
    attributes: { shape: ["text, circle, box", "Default: text. Set the size with CSS"] },
    parts: parts("base"),
  },
  "cuttle-accordion": {
    attributes: { single: [YES, "Opening one closes the others"] },
    slots: { default: "The <cuttle-accordion-item> elements" },
    parts: parts("base"),
  },
  "cuttle-accordion-item": {
    attributes: {
      open: [YES, "Whether its content is shown"],
      ...disabled,
      level: ["1 to 6", "The level of its heading on the page. Default: 3"],
    },
    events: { "cuttle-open": "When it opens", "cuttle-close": "When it closes" },
    slots: { default: "The content", title: "The title", ...ICON, ...icons("arrow") },
    states: states("disabled, open"),
    parts: parts("base, title, arrow, content", {
      trigger: "The button that opens it",
      panel: "What grows when it opens",
    }),
  },
  "cuttle-avatar": {
    attributes: {
      src: ["address", "The picture"],
      name: ["text", "Who it is. Its first letters show when there is no picture"],
      ...size,
      shape: ["round, square", "Default: round"],
      ...intent("neutral"),
    },
    slots: { default: "An icon or text to show instead" },
    parts: parts("base", {
      image: "The picture",
      letters: "The first letters of the name",
      icon: "The person, when there is no name",
    }),
  },
  "cuttle-chip": {
    attributes: {
      variant: ["solid, soft, outline", "Default: solid"],
      ...intent("neutral"),
      ...size,
      selectable: [YES, "The reader can choose it"],
      selected: [YES, "Whether it is chosen"],
      removable: [YES, "Has a button with a cross"],
      "remove-label": ["text", "The name of that button. Default: Remove"],
      ...disabled,
    },
    events: {
      change: "When it is chosen or not",
      "cuttle-remove": "When its cross is pressed. preventDefault() keeps it",
    },
    slots: { ...LABEL, start: "An icon or an avatar", ...icons("mark, remove-icon") },
    states: states("disabled, selected"),
    parts: parts("base, action, mark, label, effects", {
      remove: "The button with a cross",
      "remove-icon": "The cross in it",
    }),
  },
  "cuttle-divider": {
    attributes: { orientation: ["horizontal, vertical", "Default: horizontal"] },
    slots: { default: "A word in the middle of the line" },
    parts: parts("base", { label: "The word in the line" }),
  },
  "cuttle-list": {
    attributes: { label: ["text", "Its name for a screen reader"] },
    slots: { default: "The <cuttle-list-item> elements" },
    parts: parts("base"),
  },
  "cuttle-list-item": {
    attributes: {
      href: ["address", "Where it leads"],
      interactive: [YES, "Can be pressed. Listen to click"],
      selected: [YES, "Whether it is the chosen one"],
      ...disabled,
    },
    slots: {
      default: "The text",
      description: "A second line",
      start: "An icon or an avatar",
      end: "Something at the end. It can be a button of its own",
    },
    states: states("disabled, selected"),
    parts: parts("base, action, text, description, effects"),
  },
  "cuttle-chart": {
    attributes: {
      label: ["text", "What it is about, above it"],
      shape: [
        "line, area, bars, dots",
        "For the series without a shape of their own. Default: line",
      ],
      x: ["key", "What the rows are about, such as month. Default: the first key"],
      "x-type": [
        "group, number, time",
        "group gives each row the same room. The others put it where its number or time is. Default: number for numbers without bars, and else group",
      ],
      "x-label": ["text", "The name of that in the table. Default: the key, made readable"],
      stacked: [YES, "Puts bars on each other, and areas too"],
      horizontal: [YES, "Lets bars lie down. Only when every series is bars"],
      smooth: [YES, "Makes lines and areas round"],
      names: ["legend, lines", "Where the names of lines are. Default: legend"],
      patterns: [YES, "Gives each series a pattern too"],
      table: [YES, "Shows the table. The reader changes this with the button"],
      "time-zone": ["Europe/Oslo, UTC+3…", "Of all times. Default: that of the reader"],
      locale: LOCALE,
    },
    properties: {
      rows: ["list of objects", "The data. Set another list to change it"],
      series: [
        "list of objects",
        "Which keys of the rows show, and in which order: key, label, shape and color. Default: all with numbers",
      ],
      targets: ["list of objects", "Lines across the chart, such as a goal: value and label"],
      hiddenSeries: ["list of texts", "The keys of the series that the reader has hidden"],
      format: [
        "object or function",
        "How the values are written: the options of Intl.NumberFormat, or a function that gets a number",
      ],
      xFormat: [
        "object or function",
        "How x is written: the options of Intl.NumberFormat or Intl.DateTimeFormat, or a function",
      ],
      from: ["number", "Together with time: where the period starts that shows clearly"],
      time: [
        "number",
        "Shows what is until this moment clearly, and what is later faintly. Give it what the player says",
      ],
      labels: [
        "object",
        'The texts, for another language, such as { table: "Som tabell", total: "Til sammen", empty: "Ingen data" }',
      ],
    },
    events: {
      change: "The reader hides or shows a series. hiddenSeries has those that do not show",
      "cuttle-click":
        "The reader presses a row, also with Enter. detail has the row, and the key and the value when a series is there",
    },
    slots: {
      label: "The label, when it has markup",
      tools: "Buttons and menus beside the label",
      "table-icon": "The icon of the button for the table",
      empty: "What to show without rows",
    },
    parts: parts("base, header, label", {
      "table-button": "The button that shows the table. Its base is table-button-base",
      "table-icon": "The icon in that button",
      legend: "Around the names of the series",
      "legend-item": "One of them. The reader hides the series with it",
      "legend-value": "Its value, while the chart follows the player",
      mark: "The small sign of a series, in its color",
      plot: "What gets the focus, over the lines and the bars",
      "axis-label": "A text at an axis",
      "axis-line": "The line at zero",
      "grid-line": "A line behind the values",
      line: "The line of a series",
      area: "What is under a line",
      bar: "All bars of a series",
      dot: "One dot",
      "line-name": "A name at the end of a line",
      target: "A line across the chart",
      "target-label": "The text at that line",
      band: "Behind the bars that the reader points at",
      cross: "The line that the reader points at",
      point: "The dot on each line there",
      later: "Around what comes after the time of the player",
      now: "The line at the time of the player",
      tip: "The box with the values",
      "tip-title": "What the values are of",
      "tip-item": "One value, with its name",
      "tip-value": "That value",
      table: "The table. Its base is table-base",
      empty: "What shows without rows",
    }),
  },
  "cuttle-donut": {
    attributes: {
      label: ["text", "What it is about, above it"],
      shape: ["donut, pie", "Default: donut"],
      "other-below": [
        "number",
        "Parts smaller than this many percent go together as Other, when there are at least two. Default: 0, so all of them show",
      ],
      patterns: [YES, "Gives each part a pattern too"],
      locale: LOCALE,
    },
    properties: {
      segments: [
        "list of objects",
        "The parts: label, value, and color for another one than that of the series. Set another list to change them",
      ],
      format: [
        "object or function",
        "How the values are written: the options of Intl.NumberFormat, or a function that gets a number",
      ],
      labels: [
        "object",
        'The texts, for another language, such as { total: "Totalt", other: "Annet", empty: "Ingen data" }',
      ],
    },
    events: {
      "cuttle-click":
        "The reader presses a part, also with Enter. detail.segments has it, or several when small ones are together",
    },
    slots: {
      label: "The label, when it has markup",
      value: "What to show in the middle instead of the sum",
      note: "The text under that, instead of Total",
      empty: "What to show without parts",
    },
    parts: parts("base, label", {
      plot: "Around the drawing. It gets the focus, and has the size: 220px wide by default",
      slice: "One part of the circle",
      "slice-active": "Also on the one that the reader looks at",
      middle: "Around the texts in the hole",
      "middle-value": "The sum, or the value of the part that the reader looks at",
      "middle-label": "What that value is of",
      legend: "Around the names of the parts",
      "legend-item": "One of them",
      "legend-item-active": "Also on the one that the reader looks at",
      "legend-value": "Its value",
      "legend-share": "How much of the whole that is",
      mark: "The square in its color",
      empty: "What shows without parts",
    }),
  },
  "cuttle-sparkline": {
    attributes: {
      shape: ["line, area, bars", "Default: line"],
      values: [
        "numbers",
        "With a space between them, such as 3 5 8, and a - for a gap. As a property also a list, with null for a gap",
      ],
      label: ["text", "What the numbers are, for a screen reader"],
      locale: LOCALE,
    },
    properties: {
      format: [
        "object or function",
        "How the numbers are written: the options of Intl.NumberFormat, or a function that gets a number",
      ],
      labels: [
        "object",
        'The texts, for another language, such as { summary: "Fra {first} til {last}", empty: "Ingen" }',
      ],
      cell: ["object", "What a data grid gives it as the component of a cell"],
    },
    parts: parts("base", {
      line: "The line",
      area: "What is under the line, with the shape area",
      bar: "The bars, with the shape bars",
      "bar-last": "Also on the last bar",
      dot: "The dot at the last value",
    }),
  },
  "cuttle-meter": {
    attributes: {
      label: ["text", "What it is about"],
      shape: ["bar, arc", "Default: bar. With segments it is always a bar"],
      value: ["number", "Without it, it says No value. With segments it is all of them together"],
      min: ["number", "Default: 0"],
      max: ["number", "Default: 100"],
      shows: [
        "share, value",
        "The text: how much of the range it is, in percent, or the value and the maximum. Default: share",
      ],
      unit: ["text", "What the numbers are of, such as GB. It follows the last one"],
      patterns: [YES, "Gives each segment a pattern too"],
      locale: LOCALE,
      ...intent("primary"),
      ...size,
    },
    properties: {
      limits: [
        "list of objects",
        "From where on something else is true: from, intent for the color, and label for what it means",
      ],
      segments: [
        "list of objects",
        "The parts of the bar: label, value, and color for another one than that of the series",
      ],
      format: [
        "object or function",
        "How the numbers are written: the options of Intl.NumberFormat, or a function that gets a number",
      ],
      labels: [
        "object",
        'The texts, for another language, such as { value: "{value} av {max}", empty: "Ingen" }',
      ],
    },
    slots: {
      label: "The label, when it has markup",
      value: "What to show instead of the value",
      state: "What the value means, instead of the label of its limit",
    },
    parts: parts("base, header, label", {
      value: "The number",
      track: "The bar or the arc behind it",
      fill: "The part up to the value",
      limit: "The line where a limit is",
      state: "The text that says what the value means",
      segment: "One of the parts of the bar",
      legend: "The list with the names of the segments",
      "legend-item": "One of them, with its color, its name and its value",
      "legend-value": "The value in it",
      mark: "The color in it",
    }),
  },
  "cuttle-player": {
    attributes: {
      min: ["timestamp", "The first moment that there is data for, in milliseconds since 1970"],
      max: ["timestamp", "The last one"],
      start: ["timestamp", "Where the period starts. Default: min"],
      end: ["timestamp", "Where the period ends. Default: max"],
      time: ["timestamp", "Where the clock is. Default: the start of the period"],
      speed: [
        "number",
        "How much faster than real time it plays. 3600 is one hour in a second. Default: 60",
      ],
      step: [
        "milliseconds",
        "How far one step goes, and the shortest period. Default: a round time that fits",
      ],
      span: ["milliseconds", "How much before the clock shows. Default: 0, for all from the start"],
      waiting: [YES, "Set it while you load data. The clock stands still until it is off"],
      loop: [YES, "Starts again at the end"],
      open: [YES, "Shows the period and the timeline"],
      size: ["small or medium", "small is 32px high, with extra small buttons. Default: medium"],
      "time-zone": ["Europe/Oslo, UTC+3…", "Of all times. Default: that of the reader"],
      locale: LOCALE,
      label: ["text", "Its name for a screen reader. Default: Player"],
    },
    properties: {
      speeds: ["list of numbers", "The speeds to choose from. Default: [1, 60, 600, 1800, 3600]"],
      spans: [
        "list of milliseconds",
        "What the reader can choose for span, such as [0, 3600000]. Without two of them there is no menu",
      ],
      bars: [
        "list of numbers",
        "How much data there is, for equal parts of all the time. Any number of them",
      ],
      marks: [
        "list of objects",
        "What happened: time, label and intent. A press on one brings the clock there",
      ],
      labels: ["object", 'The texts, for another language, such as { play: "Spill av" }'],
      from: ["timestamp", "Where what shows begins, as in cuttle-time. Only to read"],
      playing: [YES, "Whether it plays. Only to read: use the methods play() and pause()"],
    },
    events: {
      "cuttle-time":
        "When the clock has moved, by itself or by the reader. While it plays that is once for each frame. detail has time, and from, where what shows begins",
      "cuttle-period":
        "When the reader has chosen another period, and let go. detail has start and end",
      "cuttle-play": "Before it plays. preventDefault() stops it",
      "cuttle-pause": "When it stops, also at the end",
      "cuttle-open": "When the reader opens it",
      "cuttle-close": "When the reader closes it",
    },
    slots: {
      tools:
        "Menus, buttons and other controls of your app, at the end of the period. When it is open",
      content: "A line of its own above the timeline, for anything. When it is open",
      end: "In the bar, before the speed. Always. A button there gets the size of the others",
      ...icons(
        "play-icon, pause-icon, to-start-icon, to-end-icon, back-icon, forward-icon, loop-icon, open-icon, close-icon",
      ),
    },
    states: states("open, playing, waiting"),
    parts: {
      base: PARTS.base,
      bar: "The bar with the buttons",
      buttons: "Around the buttons that move the clock",
      button: "Every button, except for that to play. Its base is button-base",
      play: "The button to play and to pause. Its base is play-base",
      "to-start": "Also on the button to the start",
      "to-end": "Also on the button to the end",
      back: "Also on the button for one step back",
      forward: "Also on the button for one step on",
      loop: "Also on the button that lets it start again",
      span: "Also on the button for what shows",
      speed: "Also on the button for the speed",
      toggle: "Also on the button that opens it",
      "menu-item": "A choice in those two menus. The menu itself is menu",
      loading: "What turns in the button to play while it waits",
      time: "The day and the time",
      line: "The line in the bar, around the next three",
      ...parts("track, thumb"),
      fill: "The line up to the handle",
      form: "What is above the bar when it is open",
      period: "Around the fields and the tools",
      fields: "Around the two fields",
      field:
        "The fields for the period. Their own parts are field-label, field-control, field-input, field-toggle and field-popup",
      "field-start": "Also on the first field",
      "field-end": "Also on the second one",
      tools: "Around what is in the slot tools",
      timeline: "The timeline, with the times under it",
      plot: "Its background",
      bars: "The bars",
      "bars-chosen": "The same once more, for the part in the period",
      chosen: "The lines above and under the period",
      shown: "What shows, up to the clock",
      mark: "Something that happened. Its color is that of its intent",
      tick: "A time under the timeline",
      edge: "The two handles of the period",
      "edge-start": "Also on the first one",
      "edge-end": "Also on the second one",
      head: "The line of the clock",
      ...Object.fromEntries(
        "play, pause, to-start, to-end, back, forward, loop, open, close"
          .split(", ")
          .map((name) => [`${name}-icon`, "The icon in that button"]),
      ),
    },
  },
  "cuttle-data-grid": {
    attributes: {
      label: ["text", "Its name for a screen reader"],
      size: [SIZE, "The height of the rows. Default: medium"],
      borders: [
        "all (default), rows, none",
        "Lines around it and between all cells, only between the rows, or none",
      ],
      striped: [YES, "Every other row has a background"],
      choose: [
        "none, one, several",
        "How many rows can be chosen, with a press on the row. Several have checkboxes too. Default: none",
      ],
      "row-key": ["text", "The key that tells rows apart. Default: id"],
      "time-zone": ["Europe/Oslo, UTC+3…", "Of all times. Default: that of the reader"],
      locale: LOCALE,
      "empty-label": ["text", "The text without rows. Default: No rows"],
      "yes-label": ["text", "The text for true. Default: Yes"],
      "no-label": ["text", "The text for false. Default: No"],
      "choose-label": ["text", "The name of a checkbox, before that of its row. Default: Choose"],
      "choose-all-label": ["text", "The name of the one in the header. Default: Choose all rows"],
      "no-matches-label": [
        "text",
        "The text when no row matches. Default: No rows match the filters",
      ],
      "count-label": [
        "text",
        "What a screen reader hears after filtering. Default: {shown} of {all} rows",
      ],
      "filter-label": ["text", "The name of a filter, before the title. Default: Filter"],
      "filtered-label": [
        "text",
        "What a screen reader hears about a header with a filter. Default: filtered",
      ],
      "filter-chips": [
        "auto, never",
        "Whether a chip shows by itself for a filter on a hidden column. Default: auto",
      ],
      server: [
        YES,
        "The page sorts and filters, and the rows come in parts. The grid asks with cuttle-load",
      ],
      total: ["number", "With server: how many rows match"],
      loading: [YES, "Rows are on their way. With server the grid sets it"],
      error: ["text", "What went wrong. With server there is a button to try again"],
      "loading-label": ["text", "For rows that are still to come. Default: Loading rows"],
      "retry-label": ["text", "The button after an error. Default: Try again"],
      "rows-label": ["text", "With server: how many rows there are. Default: {all} rows"],
      "choose-page-label": [
        "text",
        "With server and pages: the name of the checkbox in the header. Default: Choose the rows of this page",
      ],
      "default-cell": [
        "tag name",
        "A web component for the cells of every column that has none of its own",
      ],
      "default-header": [
        "tag name",
        "A web component for the header of every column that has none of its own",
      ],
      page: ["number", "The page that shows, from 1. Needs pageSizes"],
      "ascending-label": ["text", "What a screen reader hears. Default: ascending"],
      "descending-label": ["text", "Default: descending"],
      "unsorted-label": ["text", "Default: not sorted"],
    },
    properties: {
      rows: [
        "list of objects",
        "The data. The grid never changes it. Set another list to change it",
      ],
      uiSchema: [
        "object",
        "For each key, or path such as address.city: title, humanize, type, unit, format, cell, header, sort, filter, filterMenu, derived, hide, width, pinned, pinnable and rowHeader. $choose is the column with the checkboxes",
      ],
      schema: ["JSON Schema", "What the data of one row is. uiSchema wins over it"],
      columnOrder: [
        "list of keys",
        "The columns that come first. When the page sets it later, it wins over what the reader has moved",
      ],
      formatters: ["functions by name", "Make a text of the value, the row and the column"],
      cellWidgets: ["tag names by name", "Web components for a cell. They get the property cell"],
      headerWidgets: [
        "tag names by name",
        "Web components for a header. They get the property header",
      ],
      state: [
        "object",
        "What the reader has changed, as JSON: sort, filters, visible, pinned, columnOrder, widths and pageSize. To read, to set and to save",
      ],
      values: ["list of keys", "The chosen rows"],
      view: ["list of objects", "The rows that match, in the order of the reader. Only to read"],
      toolbar: [
        "list of names",
        "What is in the toolbar: columns, export, count, filters, and names in toolbarWidgets",
      ],
      toolbarWidgets: [
        "tag names by name",
        "Web components for the toolbar. They get the grid in their property grid",
      ],
      pageSizes: [
        "list of numbers",
        "How many rows a page can have. Without it, all rows scroll. The first one is the default",
      ],
      labels: [
        "object",
        'The texts of the menus, the toolbar, the export and the pages, such as { columns: "Kolonner" }',
      ],
      filterTypes: [
        "conditions by name",
        "For a type of data, or for the name in filter. Each has operators with a label, query and read. Ours are filterTypes in cuttle-ui/data-grid.js",
      ],
      filterMenus: [
        "tag names by name",
        "Web components for the menu of a filter, for a type or for the name in filterMenu. They get the property filter",
      ],
      createFilter: [
        "function",
        "Decides which rows match. It gets the filters and what is usual, and gives a function for a row",
      ],
      sortTypes: [
        "functions by name",
        "Compare two values, for a type of data or for the name in sort",
      ],
      sortRows: [
        "function",
        "Puts all rows in order. It gets the rows, the order and what is usual",
      ],
      collation: [
        "object or false",
        "How texts are sorted: locale, strength, caseLevel, numericOrdering and more. Default: as in the language",
      ],
    },
    events: {
      "input, change": "The reader has chosen other rows. values has them",
      "cuttle-click":
        "The reader presses a cell or a header, also with Enter. detail has the area, which is cell or header, the row, the key, the value, the text, and the event of the browser. Stop it, and nothing is sorted or chosen",
      "cuttle-dblclick": "The same for a double click, after two of cuttle-click",
      "cuttle-export":
        "The reader exports. detail has the format, headers, rows, columns and values. Stop it to make the file yourself",
      "cuttle-filter": "The reader filters. detail.filters has all filters. Can be stopped",
      "cuttle-load":
        "With server: rows are needed. detail has the first and the last, from 0, the sort, the filters, a signal for fetch, and show(rows, total) to give them. The method reload() asks for all again",
      "cuttle-page": "The reader goes to another page. detail has the page and the pageSize",
      "cuttle-reorder":
        "The reader has put the columns in another order. detail.columnOrder has all keys. Set columnOrder to undo it, or to have another order",
      "cuttle-resize":
        "The reader changes a width. detail has the key and the width. Can be stopped",
      "cuttle-sort": "The reader sorts. detail.sort is the new order. Can be stopped",
      "cuttle-state": "The reader has changed something. detail.state has all of it",
    },
    slots: {
      empty: "What shows without rows",
      loading: "What shows when they are on their way",
      error: "Another text for the error",
      retry: "Another text for its button",
      "toolbar-start": "At the start of the toolbar, such as a title",
      "toolbar-end": "At its end, such as a button",
    },
    states: { loading: "Rows are on their way" },
    parts: {
      ...parts("base"),
      toolbar:
        "The toolbar. What is in it is toolbar-content, for how the room is divided, toolbar-count, toolbar-columns, toolbar-export, filter-chips, filter-chip and filter-clear-all",
      pages:
        "The bar with the pages. What is in it is pages-content, page-size, page-range and pagination",
      grid: "The headers and the rows, which scroll",
      "header-row": "The row with the headers",
      header:
        "One header. What is in it is header-title, sort-icon, sort-number, filter and filter-icon",
      popup:
        "The box around that menu. What is in ours is filter-condition, filter-field, filter-clear and filter-apply",
      resizer: "The edge that changes the width",
      "header-moving": "The header of the column that the reader drags",
      "cell-moving": "A cell of that column",
      "moving-frame": "The frame around that column, with its shadow",
      "drop-line":
        "The line where it would go, for a reader who has asked for less motion. Nothing moves then",
      row: "One row",
      "row-odd": "The first row, the third and so on",
      "row-even": "The second row, the fourth and so on",
      "row-selected": "A chosen row",
      cell: "One cell",
      "cell-odd": "A cell in the first row, the third and so on",
      "cell-even": "A cell in the second row, the fourth and so on",
      "cell-selected": "A cell in a chosen row",
      "column-KEY":
        "The header and the cells of one column, such as column-name. Only its cells: ::part(cell column-name)",
      "column-choose": "The header and the cells of the column with the checkboxes",
      checkbox: "A checkbox to choose rows, unless the page has its own component",
      mark: "The mark in it",
      skeleton: "The gray shape in a cell that is still to come",
      error: "The line with an error",
      "error-text": "The text in it",
      retry: "Its button",
      empty: "The text without rows",
    },
    variables: {
      "--cuttle-grid-row-height":
        "The height of every row, such as 32px. Default: that of the size",
      "--cuttle-grid-header-height": "The height of the headers. Default: that of the size",
      "--cuttle-grid-cell-padding": "The room at both sides of a text. Default: that of the size",
    },
  },
  "cuttle-grid-header": {
    properties: {
      header: ["object", "What the grid gives to a header component. Pass it on"],
    },
    slots: {
      start: "Before the title. Default: the arrow of the order",
      default: "The title. Default: that of the column",
      end: "After the title. Default: the button of the filter",
    },
    parts: {
      ...parts("base"),
      title: "The title",
      "sort-icon": "The arrow of the order",
      "sort-number": "Its place, when there are several",
      filter: "The button that opens the menu of a filter",
      "filter-icon": "The icon in it",
    },
  },
  "cuttle-table": {
    attributes: {
      ...size,
      borders: [
        "rows (default), all, none",
        "Lines only between the rows, around all cells, or none",
      ],
      striped: [YES, "Every other row has a background"],
      hover: [YES, "The row under the mouse stands out"],
      label: ["text", "Its name for a screen reader when it scrolls. Default: its caption"],
    },
    slots: {
      default:
        'The <table>. data-numeric lines a cell up at the end, and aria-selected="true" marks a row',
    },
    parts: parts("base"),
  },
};
