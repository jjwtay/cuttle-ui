/** The texts of a data tree. */

/** All of them. Numbers and names go in the place of what is in curly brackets. */
export interface DataTreeLabels {
  /** What a screen reader hears of a pager, after the name of the row that it is in. */
  readonly pageOf: string;
  /** What it hears of the keys there. */
  readonly pagerHelp: string;
  /** After the number in the name of its button, which goes to another one. */
  readonly goToPage: string;
  /** The field for the number. */
  readonly page: string;
  readonly previousPage: string;
  readonly nextPage: string;
  /** Beside the buttons. */
  readonly range: string;
  /** What a screen reader hears while rows are coming, and when they have come. */
  readonly loading: string;
  readonly loaded: string;
  /** What it hears after a move, and when the row has gone to another parent. */
  readonly moved: string;
  readonly movedInto: string;
  /** What the parent is called for a row that is in none. */
  readonly topLevel: string;
  /** The ways to move a row in its menu. */
  readonly moveToTop: string;
  readonly moveUp: string;
  readonly moveDown: string;
  readonly moveToBottom: string;
  readonly moveToPosition: string;
  readonly moveToFolder: string;
  /** The keys that do the same. */
  readonly keyTop: string;
  readonly keyUp: string;
  readonly keyDown: string;
  readonly keyBottom: string;
  /** The title of the question for a position, and of that for a folder. */
  readonly moveRow: string;
  readonly moveRowTo: string;
  /** The field for a position, and what is wrong with another number. */
  readonly position: string;
  readonly positionError: string;
  /** What a screen reader hears of the list of folders. */
  readonly folder: string;
  readonly move: string;
  readonly cancel: string;
}

/** In English. */
export const DEFAULT_LABELS: DataTreeLabels = {
  pageOf: "page {page} of {pages}",
  pagerHelp: "The left and right arrow turn the page. Enter is for typing a number",
  goToPage: "Go to a page",
  page: "Page",
  previousPage: "Previous page",
  nextPage: "Next page",
  range: "{from}–{to} of {all}",
  loading: "Loading",
  loaded: "Loaded",
  moved: "{name} is now {place} of {count}",
  movedInto: "{name} is now {place} of {count} in {parent}",
  topLevel: "Top level",
  moveToTop: "Move to top",
  moveUp: "Move up",
  moveDown: "Move down",
  moveToBottom: "Move to bottom",
  moveToPosition: "Move to position…",
  moveToFolder: "Move to folder…",
  keyTop: "Alt+Home",
  keyUp: "Alt+↑",
  keyDown: "Alt+↓",
  keyBottom: "Alt+End",
  moveRow: "Move {name}",
  moveRowTo: "Move {name} to",
  position: "Position, from 1 to {count}",
  positionError: "Fill in a number from 1 to {count}",
  folder: "Folder",
  move: "Move",
  cancel: "Cancel",
};
