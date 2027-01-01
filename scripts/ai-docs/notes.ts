/**
 * What an AI got wrong, guessed, or looked up in our code when it built pages with Cuttle. Each note
 * was tried in a browser. Add one here when an AI, or somebody, has to ask.
 */

/** For the list on the start page, where the name alone does not say when to use it. */
export const HINTS: Readonly<Record<string, string>> = {
  combobox: "type to find a choice, or several",
  "toggle-group": "joined buttons, one or several on",
  "date-range-picker": "a first and a last day",
  "data-grid": "many rows: sort, filter, choose, pages",
  "data-tree": "rows in rows from your data, drawn by you",
  tree: "a short one, written in HTML",
  table: "the look for a `<table>` of yours",
  player: "a clock that goes through a period, not video",
  sparkline: "tiny, without axes",
  meter: "how full something is",
  chart: "lines, areas, bars and dots",
  donut: "parts of a whole, also as a pie",
  ribbon: "tabs with groups of commands, instead of an app bar",
  nav: "links at the side",
  "tab-bar": "at the bottom of a phone",
  tabs: "parts of one page",
  dialog: "in the middle, blocks the page",
  drawer: "from a side",
  popover: "anything beside a button",
  tooltip: "a short text when pointed at",
  swipe: "buttons behind a row",
  refresh: "pull down to load again",
  sheet: "from the bottom of a phone",
  alert: "a message that stays in the page",
  toast: "a message in a corner that leaves by itself",
  progress: "until something is done",
  skeleton: "gray shapes while it loads",
};

const HEADING =
  'is not a heading. Where the page needs one, put it in the slot: `<h2 slot="title" style="margin: 0; font: inherit">`';
const REFUSE = 'on `change` with `setCustomValidity()`, and set `""` when it is right';
const DAYS = `Single days, such as weekends, cannot be switched off. Refuse them ${REFUSE}.`;
const STEPS = `\`minute-step\` says which times are offered. A reader can type another one: refuse it ${REFUSE}.`;
const VALUES = "Give each choice a `value`. Without one it is empty, and not its text.";

/** What to know about a component that its attributes do not say. */
export const NOTES: Readonly<Record<string, readonly string[]>> = {
  button: [
    "An icon is an `<svg>` directly in the button. In a `<span>` it gets no size, and nothing shows. For a button that switches, change the `d` of the `<path>`, or give one of two `<svg>` the style `display: none`. The attribute `hidden` does nothing on an `<svg>`.",
    'Two buttons in a form: `type="submit"` sends it, and `type="reset"` puts it back. The default is `button`, which does neither.',
  ],
  "text-field": [
    'Your own words for a wrong address, which show at the usual moment: `field.addEventListener("input", () => { field.setCustomValidity(""); if (field.validity.typeMismatch) field.setCustomValidity("Write it like kim@example.com"); })`.',
  ],
  "file-field": [
    "`accept` is checked for files that are dropped. In the window of the browser a reader can get around it, so also check `field.files[0]` " +
      `${REFUSE}.`,
  ],
  select: [VALUES],
  combobox: [
    VALUES,
    "With `multiple` the choices are chips with a cross. `required` then asks for at least one.",
  ],
  "radio-group": [VALUES],
  "toggle-group": [
    "Pressing the chosen one again leaves none chosen. With `required` one always stays chosen.",
  ],
  calendar: [DAYS.replace("Refuse them", "In a date picker, refuse them")],
  "date-picker": [DAYS],
  "date-range-picker": [
    'The first day is `value` and the last one `end`. To clear it, set both to `""`.',
    DAYS,
  ],
  "time-picker": [STEPS],
  "date-time-picker": [DAYS, STEPS],
  "data-grid": [
    'A badge, a button or a link in a cell is a small component of your own, named in `cellWidgets`. See "Components in cells".',
    'Money: `formatters: { euro: (value) => new Intl.NumberFormat("en", { style: "currency", currency: "EUR" }).format(value) }`, with `format: "euro"` for the column.',
    "`type` of a column is `string`, `number`, `integer`, `boolean`, `timestamp`, `enum`, `array` or `object`, and mostly found from the data. `format` is `number`, `percent`, `datetime`, `datetime-seconds`, `date`, `date-short`, `time`, `utc`, `relative`, or a name in `formatters`. A date is a timestamp in milliseconds, with its `type`.",
    'Readers filter in the header of each column. A search field of your own sets the same: `grid.state = { ...grid.state, filters: { name: { $regex: "ada", $options: "i" } } }`. It goes to page 1 by itself. Escape what a reader types. `{ status: { $in: ["new"] } }` and `{ date: { $gte: from, $lte: to } }` work too.',
    "`filter: false` for a column takes the button in its header away. A filter in `state` still counts.",
    "The checkbox in the header chooses all rows that match, on all pages. `values` has the `id` of each chosen row, and `change` says that it is another choice.",
    "To delete: set `rows` to a new list, and `values` to `[]`, because chosen rows stay chosen. The page stays the same, or becomes the last one.",
    'A press on a row that opens it, while only the checkbox chooses: in `cuttle-click`, `if (detail.key && detail.area === "cell") { event.preventDefault(); open(detail.row); }`. Enter sends the event too. A press on a checkbox has no `key`.',
    "Without a height it is 400px high. It scrolls sideways by itself on a phone.",
  ],
  "data-tree": [
    "It never changes `data`, and does not see a change in it. Hand in another list, with other objects for what is new.",
    "Each row needs an `id` of its own in the entire tree, and a `name`, which a screen reader hears.",
    "With `total`, put each row at its place in `children`, also when those before it are missing. `cuttle-load` comes once, and again when the reader comes back to the page.",
    "With a `height` and `overflow: auto` in CSS, the tree scrolls by itself.",
    "Checking: to keep a flag on each row, go through `detail.changes` of `change`, and hand in new `data`. To keep lists, save `detail.checked` and `detail.unchecked`. For a server, send `row.id` and `state`: everything in the row follows, also what it has not sent yet.",
    "For your own sign instead of the checkbox: hide it with `cuttle-data-tree-item::part(checkbox) { display: none }`, show `info.checked`, and call `info.choose()`. Space still checks the row, and a screen reader hears it.",
    "Moving rows in rows: `const { items: [{ row }], parents, index } = detail; const put = (rows, into) => { const rest = rows.filter((one) => one.id !== row.id).map((one) => (one.children ? { ...one, children: put(one.children, one.id) } : one)); return into === parents.at(-1)?.id ? rest.toSpliced(index, 0, row) : rest; }; tree.data = put(tree.data);`. For a server, send `row.id`, `parents.at(-1)?.id` and `index`. The answer can come later.",
    "`menuItems` makes a new `<cuttle-menu-item value>` each time.",
    "Keep `renderRow` the same function. With another one, every row is drawn again.",
    "`input` and `change` of a field in a row or a form do not leave the row. Listen in your component, and send an event with a name of your own that bubbles, such as `my-edit`.",
    "A form stays the same element while its row is open, and goes away when it closes. So save what the reader does at once.",
  ],
  meter: [
    '`limits` is such as `[{ from: 375, intent: "warning", label: "Almost full" }]`. `from` is a value and not a percentage, and counts itself.',
  ],
  chart: [
    `Its \`label\` ${HEADING.replace('slot="title"', 'slot="label"')}.`,
    "It is as wide as its place. Set `height` with CSS for another height than about 340px.",
    "To switch between lines and bars, set `shape`. One small control for that goes in the slot `tools`. The header does not wrap, so put more of them above the chart.",
  ],
  donut: [`Its \`label\` ${HEADING.replace('slot="title"', 'slot="label"')}.`],
  card: [`Its title ${HEADING}.`],
  tooltip: [
    'It describes, and does not name: a button with only an icon still needs an `aria-label`. When both say the same, put `aria-description=""` on the button, or a screen reader says it twice.',
    "For the button of a menu, put the tooltip around the whole `<cuttle-menu>`, because the button has to be directly in the menu. It goes away while the menu is open.",
  ],
  "app-bar": [
    "A button, a tooltip around one, a menu or an avatar go directly in a slot. For a button that is only there on a phone, put `display: none` on it, or on its tooltip, in a `@media` rule.",
  ],
  menu: [
    'The trigger is a `<cuttle-button slot="trigger">` directly in the menu. For an avatar, put `<cuttle-avatar>` in that button, with `variant="text" icon-only aria-label="Account"`.',
    "`cuttle-select` bubbles, so one listener on the menu is enough.",
  ],
  nav: [
    "Your page says where the reader is: set `current` on that item, and take it from the others.",
    "For a sidebar that is a drawer on a phone, move the same `<cuttle-nav>` into a `<cuttle-drawer>` with `append()`, and back.",
  ],
  breadcrumb: [
    "The last one is this page by itself, and needs no `href`. For another path, replace the items.",
  ],
  dialog: [
    "`show()` opens it. A button in `actions` does not close it: call `close()`, which sends no `cuttle-close`.",
    "The title is a heading already. The focus goes to the first button or field in it, or to the cross with `closable`, so put Cancel before Delete. Afterwards it goes back to where it was. To put it somewhere else, do that on `cuttle-closed`, which also comes after `close()`.",
  ],
  drawer: ["`show()` opens it, and `close()` closes it. The focus goes in and back by itself."],
  toast: [
    'From a script: `import { toast } from "cuttle-ui/toast.js"`, and `toast("Saved", { intent: "success" })`. It needs no `<cuttle-toaster>`, shows above an open dialog too, and a screen reader hears it.',
  ],
};
