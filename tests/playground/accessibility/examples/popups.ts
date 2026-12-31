/** What opens over a page. Fields with a popup are closed until somebody presses them. */

export const MENU: string = `<cuttle-menu open><cuttle-button slot="trigger">Edit</cuttle-button>
  <cuttle-menu-group label="Group"><cuttle-menu-item type="checkbox" checked>Grid</cuttle-menu-item></cuttle-menu-group>
  <cuttle-menu-divider></cuttle-menu-divider>
  <cuttle-menu-item intent="danger">Delete</cuttle-menu-item></cuttle-menu>`;

/** The same, where a thumb reaches it. */
export const MENU_BELOW: string = MENU.replace("open", 'open from-bottom="always"');

export const SHEET: string = `<cuttle-sheet open closable><span slot="title">Title</span>
  <span slot="description">Description</span><cuttle-list label="Places"><cuttle-list-item interactive>Reine</cuttle-list-item></cuttle-list></cuttle-sheet>`;

export const DIALOG: string = `<cuttle-dialog open closable><span slot="title">Title</span>
  <span slot="description">Description</span>Text
  <cuttle-button slot="actions" intent="primary">Save</cuttle-button></cuttle-dialog>`;

export const POPOVER: string = `<cuttle-popover open><cuttle-button slot="trigger">More</cuttle-button>
  <span slot="title">Title</span>Text <cuttle-button intent="primary">Save</cuttle-button></cuttle-popover>`;

export const DRAWER: string = `<cuttle-drawer open closable><span slot="title">Title</span>
  <span slot="description">Description</span><cuttle-nav label="Main">
    <cuttle-nav-item href="#a" current>Home</cuttle-nav-item><cuttle-nav-item href="#b">Mail</cuttle-nav-item>
  </cuttle-nav><cuttle-button slot="actions" intent="primary">Save</cuttle-button></cuttle-drawer>`;

export const DATES: string = `<cuttle-date-picker label="Day" value="2026-12-24" min="2026-12-05"></cuttle-date-picker>`;

export const PERIOD: string = `<cuttle-date-range-picker label="Holiday" value="2026-12-24" end="2027-01-03" min="2026-12-05">
  <cuttle-date-shortcut value="2026-12-24" end="2027-01-03">Christmas</cuttle-date-shortcut>
  <cuttle-date-shortcut value="0" end="6">A week</cuttle-date-shortcut></cuttle-date-range-picker>`;

export const TIMES: string = `<cuttle-time-picker label="Time" value="14:30" locale="en-US"></cuttle-time-picker>`;

export const DATE_TIMES: string = `<cuttle-date-time-picker label="Starts" value="2026-12-30T14:30:15" min="2026-12-05T10:00" locale="en-US" seconds></cuttle-date-time-picker>`;

export const COMBOBOX: string = `<cuttle-combobox label="Fruit" multiple clearable>
  <cuttle-option value="a" selected>Apple</cuttle-option><cuttle-option value="b">Banana</cuttle-option>
  <cuttle-option value="c">Cherry</cuttle-option></cuttle-combobox>`;

export const COLORS: string = `<cuttle-color-picker label="Line" value="#2885fd" alpha swatches="gold #08a045"></cuttle-color-picker>`;
/** The designs to choose a color from. */
export const COLOR_VIEWS: readonly string[] = [
  "area",
  "swatches",
  "shades",
  "grid",
  "wheel",
  "sliders",
];
