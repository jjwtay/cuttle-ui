/**
 * What a component cannot do for every reader, and what an app does instead. It is also in
 * `docs/accessibility.md` and in the docs for AI, and a test compares them.
 */

/** `who` has the problem, `what` does not work, and `instead` is for the app. No full stop at the end. */
export const GAPS = {
  "data-grid": [
    {
      who: "Screen readers, and searching with Ctrl+F",
      what: "Only the rows in view are in the page",
      instead: "The arrow keys reach all rows, and the filters look in all of them",
    },
  ],
  "data-tree": [
    {
      who: "Screen readers",
      what: "A form under a row is not a part of what a tree can have. The focus gets to it, but nobody has heard yet what is said there",
      instead: "Offer the same form beside the tree too, or in a dialog",
    },
    {
      who: "Screen readers",
      what: "A button or a link in a row cannot be found",
      instead: "Put it in a menu or a toolbar beside the tree, for the row that is chosen",
    },
    {
      who: "Screen readers on a phone",
      what: "Nobody has tried yet whether a reader without a keyboard gets to the buttons that turn a page",
      instead: "Offer a search beside the tree, and go to what it finds",
    },
    {
      who: "Screen readers on a phone",
      what: "Nobody has tried yet whether a reader without a keyboard can check a row when the app uses a press for something else",
      instead: "Let a press check the row, and offer the other thing beside the tree",
    },
    {
      who: "Screen readers on a phone",
      what: "Nobody has tried yet whether a reader without a keyboard can open the menu of a row",
      instead: "Put a button beside the tree that calls showMenu() for the row that is chosen",
    },
  ],
  sparkline: [
    {
      who: "Screen readers",
      what: "It is one sentence, with the first, the last, the lowest and the highest value. The values between them cannot be heard",
      instead:
        "When a reader needs all values, use a chart, which also shows them as a table, or add a table",
    },
  ],
  toast: [
    {
      who: "Anybody who needs more time, such as with a keyboard",
      what: "It leaves after 5 seconds, and a button in it too. It only waits while the mouse or the focus is on it",
      instead: "With a button, set its duration to 0, or offer the same in the page too",
    },
  ],
  tooltip: [
    {
      who: "Anybody with a touch screen",
      what: "A finger on a button does not show its tooltip",
      instead:
        "Show what a reader has to know in the page, and only use a tooltip for what is extra",
    },
  ],
  tree: [
    {
      who: "Screen readers",
      what: "A button or a link in a row cannot be found",
      instead:
        "Put it in a menu or a toolbar beside the tree, for the row that is chosen. For links, use the navigation",
    },
  ],
};

const make = (tag, ...content) => {
  const element = document.createElement(tag);
  element.append(...content);
  return element;
};

/** The box at the top of the page of a component. */
export const gapsBox = (gaps) => {
  const box = make("div", make("strong", "Not yet for everybody"));
  box.className = "needs gaps";
  for (const { who, what, instead } of gaps)
    box.append(make("p", make("b", `${who}: `), `${what}.`), make("p", `Instead: ${instead}.`));
  return box;
};
