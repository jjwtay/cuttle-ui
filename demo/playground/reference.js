/** What every tag has: shown under the examples. A test checks that no attribute is missing. */
const YES = "yes or no";
const INTENT = "neutral, primary, secondary, success, warning, danger, info";
const SIZE = "small, medium, large";

const intent = (standard) => ({ intent: [INTENT, `What it is about. Default: ${standard}`] });
const size = { size: [SIZE, "Default: medium"] };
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
  error: ["text", "A problem that your app found. It also stops the form"],
};
const field = {
  label: ["text", "Its name"],
  ...form,
  ...size,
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
const LABEL = { default: "The label" };
const ICON = { start: "An icon" };
const FIELD_PARTS = "base, label, required, control, input, outline, status-icon, help";
const TYPING = { input: "On every change", change: "When a change is complete" };
const CLOSING = { "cuttle-close": "When it closes. preventDefault() keeps it" };

export const REFERENCE = {
  "cuttle-button": {
    attributes: {
      variant: ["solid, soft, outline, text", "Default: solid"],
      ...intent("neutral"),
      ...size,
      "icon-only": [YES, "For a button with only an icon. Add an aria-label"],
      ...disabled,
      type: ["button, submit, reset", "Default: button"],
      name: ["text", "Sent with the form when this button sends it"],
      value: ["text", "Sent with the form when this button sends it"],
    },
    slots: { ...LABEL, start: "An icon before the label", end: "An icon after the label" },
    parts: "base, label, effects",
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
    slots: { start: "An icon or a unit", end: "An icon or a unit" },
    parts: FIELD_PARTS,
  },
  "cuttle-textarea": {
    attributes: {
      ...text,
      rows: ["number", "Its height in lines. Default: 3"],
      resize: ["vertical, none, auto", "auto grows with the text. Default: vertical"],
    },
    events: TYPING,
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
    slots: { default: "The options", ...ICON },
    parts: `${FIELD_PARTS}, popup, arrow`,
  },
  "cuttle-option": {
    attributes: {
      value: ["text", "Its value"],
      ...disabled,
      selected: [YES, "Chosen at the start"],
    },
    slots: { ...LABEL, ...ICON },
    parts: "base, label, mark, effects",
  },
  "cuttle-checkbox": {
    attributes: { ...toggle, indeterminate: [YES, "Neither on nor off, for a part of a list"] },
    events: { change: TYPING.change },
    slots: LABEL,
    parts: "base, control, box, mark, label, help, effects",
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
    slots: { default: "The <cuttle-radio> elements" },
    parts: "base, label, required, items, help",
  },
  "cuttle-radio": {
    attributes: { value: ["text", "Its value"], ...disabled },
    slots: LABEL,
    parts: "base, control, box, mark, label, effects",
  },
  "cuttle-switch": {
    attributes: toggle,
    events: { change: TYPING.change },
    slots: LABEL,
    parts: "base, control, track, thumb, label, help, effects",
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
    },
    parts: "base, scrim, panel, header, title, description, close, content, actions",
  },
  "cuttle-menu": {
    attributes: {
      open: [YES, "Whether it is shown. The methods show() and close() do the same"],
      align: ["start, end", "The side of the trigger that it lines up with. Default: start"],
      label: ["text", "Its name, when the trigger has none"],
      "back-label": ["text", "The name of the first item of a submenu on a phone. Default: Back"],
    },
    events: {
      "cuttle-select":
        "When an item is chosen. detail has value and checked. preventDefault() keeps the menu open",
      "cuttle-open": "When it opens",
      "cuttle-close": "When it closes",
    },
    slots: { default: "The items", trigger: "The button that opens it" },
    parts: "popup, back",
  },
  "cuttle-menu-item": {
    attributes: {
      value: ["text", "Its value, for the event"],
      type: ["normal, checkbox", "Default: normal"],
      checked: [YES, "For the type checkbox"],
      ...disabled,
      ...intent("neutral"),
    },
    slots: {
      ...LABEL,
      ...ICON,
      end: "A shortcut or a note",
      submenu: "A <cuttle-menu> with more items",
    },
    parts: "base, mark, label, arrow, effects",
  },
  "cuttle-menu-group": {
    attributes: { label: ["text", "A heading"] },
    slots: { default: "The items" },
    parts: "base, label",
  },
  "cuttle-menu-divider": { parts: "base" },
  "cuttle-tooltip": {
    attributes: {
      content: ["text", "The text"],
      side: ["top, right, bottom, left", "Where it goes when there is room"],
      delay: ["number", "Milliseconds before the mouse shows it"],
    },
    slots: { default: "What it is about", content: "The text, when it has markup" },
    parts: "popup, arrow",
  },
  "cuttle-alert": {
    attributes: { ...intent("info"), ...close },
    events: CLOSING,
    slots: {
      default: "The message",
      title: "A title",
      start: "Another icon",
      end: "A button",
    },
    parts: "base, icon, body, title, message, close",
  },
  "cuttle-toast": {
    attributes: {
      ...intent("neutral"),
      duration: ["number", "Milliseconds that it stays. With 0 it stays. Default: 5000"],
      ...close,
    },
    events: { "cuttle-close": "When it starts to leave" },
    slots: { default: "The message", title: "A title", start: "Another icon", end: "A button" },
    parts: "base, icon, body, title, message, close",
  },
  "cuttle-toaster": {
    attributes: {
      placement: ["text", "Such as top, bottom or bottom-end, which is the default"],
      label: ["text", "Its name for a screen reader"],
    },
    slots: { default: "The toasts. The function toast() adds them" },
    parts: "base",
  },
  "cuttle-badge": {
    attributes: {
      variant: ["solid, soft, outline", "Default: solid"],
      ...intent("neutral"),
      ...size,
    },
    slots: { default: "The text", ...ICON },
    parts: "base",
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
    parts: "base, track, indicator",
  },
  "cuttle-tabs": {
    attributes: {
      value: ["text", "The value of the chosen tab. Default: the first one"],
      label: ["text", "Its name for a screen reader"],
      ...intent("primary"),
    },
    events: { change: "When another tab is chosen" },
    slots: { default: "The tabs, and a panel with the same value for each" },
    parts: "base, list, indicator, panels",
  },
  "cuttle-tab": {
    attributes: { value: ["text", "Its value"], ...disabled },
    slots: { ...LABEL, ...ICON },
    parts: "base, effects",
  },
  "cuttle-tab-panel": {
    attributes: { value: ["text", "The value of its tab"] },
    slots: { default: "The content" },
    parts: "base",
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
    parts: "base, media, header, heading, title, description, content, actions",
  },
  "cuttle-button-group": {
    attributes: { label: ["text", "What the buttons are for, for a screen reader"] },
    slots: { default: "The buttons, and a <cuttle-menu> with a button in it" },
    parts: "base",
  },
  "cuttle-toggle-group": {
    attributes: {
      label: ["text", "Its name"],
      value: ["text", "The value of the chosen one"],
      multiple: [YES, "Several can be chosen. The property values has all of them"],
      ...form,
      ...size,
    },
    events: { change: "When another one is chosen" },
    slots: { default: "The <cuttle-toggle> elements" },
    parts: "base, label, required, items, help",
  },
  "cuttle-toggle": {
    attributes: {
      value: ["text", "Its value"],
      ...disabled,
      selected: [YES, "Chosen at the start"],
    },
    slots: { default: "The label, or an icon with an aria-label" },
    parts: "base, effects",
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
    parts: "base, header, label, value, control, track, fill, thumb, effects, help",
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
    slots: ICON,
    parts: `${FIELD_PARTS}, browse, names`,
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
    parts: "base, header, title, step, previous, next, weekday, day, years, year",
  },
  "cuttle-date-picker": {
    attributes: { ...picker("2026-12-31", "Choose a date", "Write a date like this"), ...calendar },
    events: {
      "cuttle-open": "When its popup opens",
      "cuttle-close": "When its popup closes",
      input: "As change",
      change: "When the date is complete",
    },
    slots: ICON,
    parts: `${FIELD_PARTS}, toggle, popup, calendar`,
  },
  "cuttle-time-picker": {
    attributes: {
      ...picker("14:30", "Choose a time", "Write a time like this"),
      "minute-step": ["number", "The minutes between the choices in the list. Default: 5"],
      "hour-label": ["text", "The name of the list of hours. Default: Hour"],
      "minute-label": ["text", "The name of the list of minutes. Default: Minute"],
      "half-label": ["text", "The name of the list with AM and PM. Default: Half of the day"],
    },
    events: {
      "cuttle-open": "When its popup opens",
      "cuttle-close": "When its popup closes",
      input: "As change",
      change: "When the time is complete",
    },
    slots: ICON,
    parts: `${FIELD_PARTS}, toggle, popup, column, cell`,
  },
  "cuttle-app-bar": {
    attributes: {
      ...intent("neutral, the color of the page"),
      sticky: [YES, "Stays at the top while the page scrolls"],
    },
    slots: {
      default: "Links or buttons",
      start: "A menu button or a logo",
      title: "The name of the app or the page",
      end: "Actions",
    },
    parts: "base, title, content, end",
  },
  "cuttle-nav": {
    attributes: { label: ["text", "Its name for a screen reader"] },
    slots: { default: "The items and groups" },
    parts: "base",
  },
  "cuttle-nav-item": {
    attributes: {
      href: ["address", "Where it leads. Without it, it is a button"],
      current: [YES, "Whether it is the page that is shown"],
      ...disabled,
    },
    slots: { ...LABEL, ...ICON, end: "Something at the end, such as a badge" },
    parts: "base, action, text, effects",
  },
  "cuttle-nav-group": {
    attributes: {
      label: ["text", "Its heading"],
      collapsible: [YES, "The reader can open and close it"],
      open: [YES, "Whether a collapsible one is open"],
    },
    events: { "cuttle-open": "When it opens", "cuttle-close": "When it closes" },
    slots: { default: "The items", ...ICON },
    parts: "base, label, arrow, items",
  },
  "cuttle-breadcrumb": {
    attributes: { label: ["text", "Its name for a screen reader. Default: Breadcrumb"] },
    slots: { default: "The <cuttle-breadcrumb-item> elements. The last one is this page" },
    parts: "base",
  },
  "cuttle-breadcrumb-item": {
    attributes: { href: ["address", "Where it leads"] },
    slots: { ...LABEL, ...ICON },
    parts: "base, separator",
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
    parts: "base, page, previous, next, gap",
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
    },
    parts: "base, scrim, panel, header, title, description, close, content, actions",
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
    parts: "popup, title, content, arrow",
  },
  "cuttle-skeleton": {
    attributes: { shape: ["text, circle, box", "Default: text. Set the size with CSS"] },
    parts: "base",
  },
  "cuttle-accordion": {
    attributes: { single: [YES, "Opening one closes the others"] },
    slots: { default: "The <cuttle-accordion-item> elements" },
    parts: "base",
  },
  "cuttle-accordion-item": {
    attributes: {
      open: [YES, "Whether its content is shown"],
      ...disabled,
      level: ["1 to 6", "The level of its heading on the page. Default: 3"],
    },
    events: { "cuttle-open": "When it opens", "cuttle-close": "When it closes" },
    slots: { default: "The content", title: "The title", ...ICON },
    parts: "base, trigger, title, arrow, panel, content",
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
    parts: "base, image, letters, icon",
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
    slots: { ...LABEL, start: "An icon or an avatar" },
    parts: "base, action, mark, label, remove, effects",
  },
  "cuttle-divider": {
    attributes: { orientation: ["horizontal, vertical", "Default: horizontal"] },
    slots: { default: "A word in the middle of the line" },
    parts: "base, label",
  },
  "cuttle-list": {
    attributes: { label: ["text", "Its name for a screen reader"] },
    slots: { default: "The <cuttle-list-item> elements" },
    parts: "base",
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
    parts: "base, action, text, description, effects",
  },
  "cuttle-table": {
    attributes: {
      ...size,
      striped: [YES, "Every other row has a background"],
      hover: [YES, "The row under the mouse stands out"],
      label: ["text", "Its name for a screen reader when it scrolls. Default: its caption"],
    },
    slots: {
      default:
        'The <table>. data-numeric lines a cell up at the end, and aria-selected="true" marks a row',
    },
    parts: "base",
  },
};
