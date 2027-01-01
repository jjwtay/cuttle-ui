/** Room for the label of a Material field, which sits on its border and sticks out above it. */

/** For what scrolls under a title, and would cut it off. Nothing else moves by it. */
export const LABEL_ROOM = `
  :is([data-has-title], [data-has-description], [data-closable]) [part="content"] { margin-top: -10px; padding-top: 10px; }
`;
