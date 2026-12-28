/** What several examples use. */
export const INTENTS = ["neutral", "primary", "secondary", "success", "warning", "danger", "info"];

const SHAPES = {
  plus: "M12 5v14M5 12h14",
  search: "M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14M16 16l5 5",
  copy: "M9 9h11v11H9zM5 15H4V4h11v1",
  trash: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13",
};

/** The markup of an icon. */
export const icon = (name, slot) =>
  `<svg${slot ? ` slot="${slot}"` : ""} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="${SHAPES[name]}" /></svg>`;

/** Lays examples out under each other, or beside each other. */
export const COLUMN = `<style>
  body { display: grid; gap: 16px; max-width: 360px; }
</style>

`;
export const ROW = `<style>
  body { display: flex; flex-wrap: wrap; gap: 16px; align-items: center; }
</style>

`;
