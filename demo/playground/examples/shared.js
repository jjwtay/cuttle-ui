/** What several examples use. */
export const INTENTS = ["neutral", "primary", "secondary", "success", "warning", "danger", "info"];

/** The lines of the icons. */
export const SHAPES = {
  plus: "M12 5v14M5 12h14",
  search: "M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14M16 16l5 5",
  copy: "M9 9h11v11H9zM5 15H4V4h11v1",
  trash: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13",
  down: "M6 9l6 6 6-6",
  home: "M4 11l8-7 8 7v9h-6v-6h-4v6H4z",
  mail: "M3 6h18v12H3zM3 7l9 7 9-7",
  menu: "M4 6h16M4 12h16M4 18h16",
  left: "M4 6h16M4 12h10M4 18h13",
  center: "M4 6h16M7 12h10M6 18h12",
  right: "M4 6h16M10 12h10M7 18h13",
  person: "M12 4a4 4 0 1 0 0 8a4 4 0 1 0 0-8M4 20c0-4 3.5-5 8-5s8 1 8 5z",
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

/** A picture that needs no network. */
export const FACE =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><path fill="#7aa7c7" d="M0 0h40v40H0z"/><circle cx="20" cy="16" r="8" fill="#f4d3b5"/><path fill="#4c7a5a" d="M4 40c0-10 7-15 16-15s16 5 16 15z"/></svg>',
  );
