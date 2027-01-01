/**
 * Which rows are checked, also when the app has handed in only some of them. A mark is `true` or
 * `false` for the id of a row, and also counts for what is in it, unless that has its own mark.
 */

/** How many rows are in this one, also those that the app has not handed in. */
export const countOf = (node) => node.total ?? node.children?.length ?? 0;
const knownIn = (node) => (node.children ?? []).filter(Boolean);

/** The state of every row: `true`, `false` or `mixed`. And `own`: what a new row in it would get. */
export const statesOf = (data, marks) => {
  const states = new Map();
  const look = (node, around) => {
    const own = marks.get(node.id) ?? around;
    const known = knownIn(node).map((child) => look(child, own));
    const isPartly = known.length < countOf(node);
    let state = own;
    if (known.length > 0) {
      const isAll = known.every((one) => one === true) && (own || !isPartly);
      const isNone = known.every((one) => one === false) && (!own || !isPartly);
      state = isAll ? true : isNone ? false : "mixed";
    }
    states.set(node.id, { state, own });
    return state;
  };
  for (const node of data.filter(Boolean)) look(node, false);
  return states;
};

const forget = (node, marks) => {
  marks.delete(node.id);
  for (const child of knownIn(node)) forget(child, marks);
};
/** The marks after the reader presses a row. */
export const toggledMarks = (node, state, marks) => {
  const next = new Map(marks);
  forget(node, next);
  return next.set(node.id, state !== true);
};

/** The shortest way to say it: what is checked, and what in that is not. */
export const shortest = (data, marks) => {
  const [checked, unchecked] = [[], []];
  const look = (node, around) => {
    const own = marks.get(node.id) ?? around;
    if (own !== around) (own ? checked : unchecked).push(node.id);
    for (const child of knownIn(node)) look(child, own);
  };
  for (const node of data.filter(Boolean)) look(node, false);
  return { checked, unchecked };
};
