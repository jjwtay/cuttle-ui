/** The examples of what a finger moves. They also listen to the mouse, so that everybody can try them. */
import { icon } from "./shared.js";

const PHONE = 390;
const PLACES = [
  ["reine", "Reine"],
  ["senja", "Senja"],
  ["geiranger", "Geiranger"],
  ["svolvaer", "Svolvær"],
  ["alesund", "Ålesund"],
];
const FLUSH = `<style>
  body { padding: 0; }
</style>

`;
const MAILS = [
  ["ida", "Ida Berg", "The boat leaves at nine"],
  ["jonas", "Jonas Holm", "Photos from the weekend"],
  ["mira", "Mira Lund", "Can we move the meeting?"],
];
const swipeRow = ([
  value,
  name,
  text,
]) => `  <cuttle-swipe id="${value}" mouse more-label="More for ${name}">
    <cuttle-list-item interactive>${name}<span slot="description">${text}</span></cuttle-list-item>
    <cuttle-swipe-action slot="start" value="read" intent="primary" full-swipe>${icon("mail", "start")}Read</cuttle-swipe-action>
    <cuttle-swipe-action slot="end" value="copy">${icon("copy", "start")}Copy</cuttle-swipe-action>
    <cuttle-swipe-action slot="end" value="delete" intent="danger" full-swipe removes>${icon("trash", "start")}Delete</cuttle-swipe-action>
  </cuttle-swipe>`;

export const swipe = {
  name: "swipe",
  tags: ["cuttle-swipe-action"],
  title: "Swipe actions",
  category: "Touch",
  examples: [
    {
      title: "In a list",
      text: "Drag a row to the side. A little shows its buttons, and all the way does the outermost one at once. The three dots have the same in a menu, for a mouse, a keyboard and a screen reader. The attribute mouse is only here so that you can try it without a finger.",
      height: 420,
      width: PHONE,
      code: `${FLUSH}<cuttle-list label="Messages">
${MAILS.map(swipeRow).join("\n")}
</cuttle-list>

<script type="module">
  import { toast } from "cuttle-ui/toast.js";

  document.querySelector("cuttle-list").addEventListener("cuttle-select", (event) => {
    const row = event.target.closest("cuttle-swipe");
    const undo = { label: "Undo", onClick: () => (row.hidden = false) };
    const { value } = event.detail;
    toast(\`\${value}: \${row.id}\`, value === "delete" ? { action: undo } : {});
  });
</script>`,
    },
    {
      title: "Ask before it happens",
      text: "preventDefault() keeps the row as it is. The method close() puts it back, and hidden takes it away.",
      height: 320,
      width: PHONE,
      code: `${FLUSH}<cuttle-swipe mouse>
  <p style="margin: 0; padding: 20px 16px">Trip to Reine</p>
  <cuttle-swipe-action slot="end" value="delete" intent="danger">Delete</cuttle-swipe-action>
</cuttle-swipe>
<cuttle-dialog>
  <span slot="title">Delete this trip?</span>
  <cuttle-button slot="actions" variant="text" id="keep">Keep it</cuttle-button>
  <cuttle-button slot="actions" intent="danger" id="delete">Delete</cuttle-button>
</cuttle-dialog>

<script type="module">
  const row = document.querySelector("cuttle-swipe");
  const dialog = document.querySelector("cuttle-dialog");

  row.addEventListener("cuttle-select", (event) => {
    event.preventDefault();
    dialog.show();
  });
  document.querySelector("#keep").addEventListener("click", () => {
    dialog.close();
    row.close();
  });
  document.querySelector("#delete").addEventListener("click", () => {
    dialog.close();
    row.hidden = true;
  });
</script>`,
    },
    {
      title: "With buttons of your own",
      text: "own-menu takes the three dots away. Only do that when the page offers the same in another way that does not need a finger.",
      height: 120,
      width: PHONE,
      code: `${FLUSH}<cuttle-swipe mouse own-menu>
  <div style="display: flex; align-items: center; padding: 8px 16px">
    <span style="flex: 1">Milk</span>
    <cuttle-button id="remove" variant="text" icon-only aria-label="Remove milk">${icon("trash")}</cuttle-button>
  </div>
  <cuttle-swipe-action slot="end" value="remove" intent="danger" full-swipe removes>Remove</cuttle-swipe-action>
</cuttle-swipe>

<script type="module">
  const row = document.querySelector("cuttle-swipe");
  document.querySelector("#remove").addEventListener("click", () => (row.hidden = true));
</script>`,
    },
  ],
};

export const refresh = {
  name: "refresh",
  title: "Pull to refresh",
  category: "Touch",
  examples: [
    {
      title: "A list that loads again",
      text: "Drag it down from its top, and let go. The button does the same for a mouse. Without one of yours, the keyboard still has a button that shows when it gets the focus. The attribute mouse is only here so that you can try it without a finger.",
      height: 380,
      width: PHONE,
      code: `<style>
  body { padding: 0; }
  header { display: flex; align-items: center; justify-content: space-between; padding: 8px 16px; }
</style>

<header>News <cuttle-button size="small" variant="outline">Refresh</cuttle-button></header>
<cuttle-refresh mouse>
  <cuttle-list label="News">
    <cuttle-list-item>The ferry is back<span slot="description">8:40</span></cuttle-list-item>
    <cuttle-list-item>Rain until noon<span slot="description">8:15</span></cuttle-list-item>
    <cuttle-list-item>A new path to the lake<span slot="description">Yesterday</span></cuttle-list-item>
  </cuttle-list>
</cuttle-refresh>

<script type="module">
  const refresh = document.querySelector("cuttle-refresh");
  document.querySelector("cuttle-button").addEventListener("click", () => refresh.refresh());

  refresh.addEventListener("cuttle-refresh", async () => {
    // Your app loads something here.
    await new Promise((done) => setTimeout(done, 1500));
    const item = document.createElement("cuttle-list-item");
    item.textContent = \`Loaded at \${new Date().toLocaleTimeString()}\`;
    document.querySelector("cuttle-list").prepend(item);
    refresh.loading = false;
  });
</script>`,
    },
    {
      title: "It loads by itself",
      text: "Set loading when your app loads without being asked. It sends no event then.",
      height: 160,
      width: PHONE,
      code: `<cuttle-refresh loading>
  <p style="margin: 0; padding: 48px 0">What was there before.</p>
</cuttle-refresh>`,
    },
  ],
};

export const sheet = {
  name: "sheet",
  title: "Bottom sheet",
  category: "Touch",
  examples: [
    {
      title: "Beside a map",
      text: "Drag its top up and down, or press the handle. With a finger the list does it too, until the sheet is at its highest and the list scrolls. The page behind it stays usable. When it must not be, use a drawer at the bottom.",
      height: 560,
      width: PHONE,
      code: `<style>
  body { height: 512px; padding: 0; background: url("./pictures/senja.svg") center 0 / auto 320px; }
</style>

<cuttle-sheet open height="50">
  <span slot="title">Near you</span>
  <span slot="description">Five places in Norway</span>
  <cuttle-list label="Places">
${PLACES.map(([, name], index) => `    <cuttle-list-item interactive>${name}<span slot="description">${(index + 1) * 12} km</span></cuttle-list-item>`).join("\n")}
  </cuttle-list>
</cuttle-sheet>`,
    },
    {
      title: "Your own heights, and a cross",
      text: "stops has percentages of the window, or pixels. With closable the reader can close it: with the cross, with Escape, and by dragging it down.",
      height: 480,
      width: PHONE,
      code: `<cuttle-button>Show the sheet</cuttle-button>
<p id="now"></p>

<cuttle-sheet open closable stops="120px 60" height="120px">
  <span slot="title">Reine</span>
  <p>A village on an island, with red houses and steep mountains. The boat goes three times a day.</p>
  <cuttle-button intent="primary">Book the boat</cuttle-button>
</cuttle-sheet>

<script type="module">
  const sheet = document.querySelector("cuttle-sheet");
  const now = document.querySelector("#now");
  document.querySelector("cuttle-button").addEventListener("click", () => sheet.show());
  sheet.addEventListener("change", () => (now.textContent = \`It is at \${sheet.height}\`));
  sheet.addEventListener("cuttle-closed", () => (now.textContent = "It is gone"));
</script>`,
    },
  ],
};

const slide = ([file, name], caption = true) =>
  `  <cuttle-carousel-item${caption ? "" : ` label="${name}"`}>
    <img src="./pictures/${file}.svg" alt="" />${caption ? `\n    <span slot="caption">${name}</span>` : ""}
  </cuttle-carousel-item>`;

export const carousel = {
  name: "carousel",
  tags: ["cuttle-carousel-item"],
  title: "Carousel",
  category: "Touch",
  examples: [
    {
      title: "One at a time",
      text: "Swipe, or drag it with the mouse. There are also arrows, dots and the arrow keys. On a touch screen the arrows go away. It never moves by itself.",
      height: 360,
      width: 520,
      code: `<style>
  img { display: block; width: 100%; height: 260px; object-fit: cover; }
</style>

<cuttle-carousel label="Places in Norway">
${PLACES.map((place) => slide(place)).join("\n")}
</cuttle-carousel>`,
    },
    {
      title: "Several beside each other",
      text: "With several you give the items a width. A dot is for each place where it can stop, so there can be fewer dots than items.",
      height: 240,
      width: 520,
      code: `<style>
  cuttle-carousel-item { width: 180px; }
  img { display: block; width: 100%; height: 130px; object-fit: cover; }
</style>

<cuttle-carousel several label="Places in Norway">
${PLACES.map((place) => slide(place)).join("\n")}
</cuttle-carousel>`,
    },
    {
      title: "Cards, and which one shows",
      text: "Anything can be in it. change comes when the reader has gone to another one, and index says which. Set index to go there.",
      height: 300,
      width: PHONE,
      code: `<cuttle-carousel label="Tips">
  <cuttle-carousel-item label="Rain"><cuttle-card><h3>Rain</h3><p>Take a jacket. It rains two days of three.</p></cuttle-card></cuttle-carousel-item>
  <cuttle-carousel-item label="Boats"><cuttle-card><h3>Boats</h3><p>Book early in July.</p></cuttle-card></cuttle-carousel-item>
  <cuttle-carousel-item label="Light"><cuttle-card><h3>Light</h3><p>In June the sun does not set.</p></cuttle-card></cuttle-carousel-item>
</cuttle-carousel>
<p id="now">1 of 3</p>

<script type="module">
  const carousel = document.querySelector("cuttle-carousel");
  carousel.addEventListener("change", () => {
    document.querySelector("#now").textContent = \`\${carousel.index + 1} of 3\`;
  });
</script>`,
    },
  ],
};
