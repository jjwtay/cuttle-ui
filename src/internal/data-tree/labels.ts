/** The texts of a data tree. */

/** All of them. Numbers go in the place of what is in curly brackets. */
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
};
