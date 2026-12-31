/** Windows high contrast mode, for every component. What a component adds to it comes after this. */

/**
 * Windows takes shadows and colors away by itself, except where a component chooses its own, such as
 * for what is selected. There these rules do it: no shadows, no decorations of a theme, and icons in
 * the color of the text. A component in a chosen row does not take over that this row chooses.
 */
export const forcedColorsBase = `
  :host { forced-color-adjust: auto; }
  *, ::before, ::after { box-shadow: none; }
  ::before, ::after { background: inherit; }
  svg, ::slotted(svg), .icon, [part="icon"] { color: inherit; }
`;
