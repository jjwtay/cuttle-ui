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
    events: TYPING,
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
};
