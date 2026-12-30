/** Simple icons for the drafts, and small helpers to make elements. */
const PATHS = {
  down: "M6 9l6 6 6-6",
  up: "M6 15l6-6 6 6",
  right: "M9 6l6 6-6 6",
  dots: "M5 12h.01M12 12h.01M19 12h.01",
  menu: "M4 7h16M4 12h16M4 17h16",
  pointer: "M6 3l12 9-5.5 1L10 19z",
  hand: "M8 12V6a1.5 1.5 0 0 1 3 0v5-7a1.5 1.5 0 0 1 3 0v7-5a1.5 1.5 0 0 1 3 0v9a6 6 0 0 1-6 6c-3 0-4-1.5-7-6 0 0 2-2 4 1z",
  zoom: "M10.5 4a6.5 6.5 0 1 0 0 13a6.5 6.5 0 0 0 0-13M15.5 15.5 21 21M10.5 8v5M8 10.5h5",
  ruler: "M3 15 15 3l6 6L9 21zM7 11l2 2M10 8l3 3M13 5l2 2",
  pen: "M4 20l1-4L16 5l3 3L8 19z",
  text: "M5 6V4h14v2M12 4v16M9 20h6",
  shapes: "M4 4h8v8H4zM16 11a4.5 4.5 0 1 0 0 9a4.5 4.5 0 0 0 0-9",
  layers: "M12 3 3 8l9 5 9-5zM3 12.5l9 5 9-5M3 16.5l9 5 9-5",
  info: "M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18M12 11v6M12 7.5v.01",
  chat: "M4 5h16v11H9l-5 4z",
  history: "M4 12a8 8 0 1 0 2.5-5.8L4 8.500M4 4v4.500h4.500M12 8v4l3 2",
  settings: "M4 7h9M17 7h3M4 17h3M11 17h9M15 4.500v5M9 14.500v5",
  play: "M7 4.500v15l12-7.500z",
  pause: "M8 5v14M16 5v14",
  back: "M18 6l-8 6 8 6zM6 6v12",
  forward: "M6 6l8 6-8 6zM18 6v12",
  stepBack: "M15 6l-6 6 6 6",
  stepForward: "M9 6l6 6-6 6",
  loop: "M5 11V9a3 3 0 0 1 3-3h11M16 3l3 3-3 3M19 13v2a3 3 0 0 1-3 3H5M8 21l-3-3 3-3",
  bell: "M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4",
  camera: "M4 8h4l1.500-2.500h5L16 8h4v11H4zM12 10.500a3 3 0 1 0 0 6a3 3 0 0 0 0-6",
  calendar: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
  save: "M5 4h11l3 3v13H5zM8 4v5h7V4M8 20v-6h8v6",
  undo: "M8 5 4 9l4 4M4 9h10a5 5 0 0 1 0 10H9",
  redo: "M16 5l4 4-4 4M20 9H10a5 5 0 0 0 0 10h5",
  paste: "M8 5H5v16h14V5h-3M8 3h8v4H8zM8 12h8M8 16h5",
  cut: "M7 16a2.500 2.500 0 1 0 0 5a2.500 2.500 0 0 0 0-5M17 16a2.500 2.500 0 1 0 0 5a2.500 2.500 0 0 0 0-5M8.500 16.500 17 3M15.500 16.500 7 3",
  copy: "M9 9h11v11H9zM5 15H4V4h11v1",
  brush: "M5 4h14v5H5zM12 9v4M10.500 13h3v7h-3z",
  bold: "M7 5h6a3.500 3.500 0 0 1 0 7H7zM7 12h7a3.500 3.500 0 0 1 0 7H7z",
  italic: "M10 5h7M7 19h7M14 5l-4 14",
  underline: "M7 4v7a5 5 0 0 0 10 0V4M6 20h12",
  left: "M4 6h16M4 10h10M4 14h16M4 18h10",
  center: "M4 6h16M7 10h10M4 14h16M7 18h10",
  list: "M9 6h11M9 12h11M9 18h11M4.500 6h.01M4.500 12h.01M4.500 18h.01",
  refresh:
    "M20 11a8 8 0 0 0-14-4.500L4 8.500M4 4v4.500h4.500M4 13a8 8 0 0 0 14 4.500l2-2M20 20v-4.500h-4.500",
  import: "M12 3v11M8 10l4 4 4-4M5 15v5h14v-5",
  filter: "M4 5h16l-6 8v6l-4-2v-4z",
  sort: "M7 4v16M4 17l3 3 3-3M13 6h8M13 12h6M13 18h4",
  group: "M4 5h16M8 10h12M8 15h12M4 20h16",
  chart: "M4 4v16h16M8 16v-4M12 16V8M16 16v-6",
  line: "M4 4v16h16M7 15l4-5 3 3 5-7",
  pie: "M12 3v9h9A9 9 0 1 1 12 3M15 3.500A9 9 0 0 1 20.500 9H15z",
  table: "M4 5h16v14H4zM4 10h16M4 14.500h16M10 5v14",
  image: "M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15.500 8.500h.01",
  link: "M10 14a4 4 0 0 0 5.500 0l3-3a4 4 0 0 0-5.500-5.500l-1 1M14 10a4 4 0 0 0-5.500 0l-3 3A4 4 0 0 0 11 18.500l1-1",
  search: "M10.500 4a6.500 6.500 0 1 0 0 13a6.500 6.500 0 0 0 0-13M15.500 15.500 21 21",
  grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  palette:
    "M12 3a9 9 0 0 0 0 18c2 0 1.500-2 1-3s0-2.500 2-2.500h3c2 0 3-1.500 3-3.500a9 9 0 0 0-9-9M8 11h.01M12 7.500h.01M16 10.500h.01",
  share: "M12 15V3.500m-4 4 4-4 4 4M7 11H5v9.500h14V11h-2",
  corner: "M8 5H5v3M19 11v8h-8M10 10l9 9",
};

/** An icon, for a slot or as it is. */
export const icon = (name, slot = "") =>
  `<svg viewBox="0 0 24 24" aria-hidden="true"${slot && ` slot="${slot}"`}${
    name === "dots" ? ' style="stroke-width:3.5"' : ""
  }><path d="${PATHS[name]}"/></svg>`;

/** The first element of a piece of HTML. */
export const make = (html) => {
  const template = document.createElement("template");
  template.innerHTML = html.trim();
  return template.content.firstElementChild;
};

/** Toggles above a draft. Calls `change` with the value, also at the start. */
export const choice = (label, choices, value, change) => {
  const group = make(
    `<cuttle-toggle-group size="small" aria-label="${label}" value="${value}">${Object.entries(
      choices,
    )
      .map(([key, text]) => `<cuttle-toggle value="${key}">${text}</cuttle-toggle>`)
      .join("")}</cuttle-toggle-group>`,
  );
  let last = value;
  group.addEventListener("change", () => {
    // One is always chosen.
    if (group.value === "") group.value = last;
    last = group.value;
    change(last);
  });
  change(value);
  return group;
};
