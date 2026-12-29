/** The examples of what shows the content of a page. */
import { COLUMN, FACE, icon, INTENTS, ROW } from "./shared.js";

const PICTURE =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 120"><path fill="#7aa7c7" d="M0 0h320v120H0z"/><path fill="#4c7a5a" d="M0 120L90 40l60 50 50-40 120 70z"/></svg>',
  );

export const card = {
  name: "card",
  title: "Card",
  category: "Content",
  examples: [
    {
      title: "Basic",
      original: "card-basic",
      code: `<cuttle-card style="max-width: 340px">
  <span slot="title">Oslo</span>
  <span slot="description">The capital of Norway</span>
  It lies at the end of a fjord, with forests on all other sides.
  <cuttle-button slot="actions" variant="text" intent="primary">Read more</cuttle-button>
</cuttle-card>`,
    },
    {
      title: "Picture and badge",
      code: `<cuttle-card style="max-width: 340px">
  <img slot="media" alt="Hills under a blue sky" src="${PICTURE}" />
  <span slot="title">Oslo</span>
  <cuttle-badge slot="end" intent="success">Open</cuttle-badge>
  It lies at the end of a fjord, with forests on all other sides.
</cuttle-card>`,
    },
  ],
};

export const accordion = {
  name: "accordion",
  tags: ["cuttle-accordion-item"],
  title: "Accordion",
  category: "Content",
  examples: [
    {
      title: "Basic",
      original: "accordion-basic",
      code: `<cuttle-accordion style="max-width: 480px">
  <cuttle-accordion-item open>
    <span slot="title">Delivery</span>
    We send your order on the same day.
  </cuttle-accordion-item>
  <cuttle-accordion-item>
    <span slot="title">Returns</span>
    You can send it back for 30 days.
  </cuttle-accordion-item>
  <cuttle-accordion-item disabled>
    <span slot="title">Repairs</span>
    Not yet.
  </cuttle-accordion-item>
</cuttle-accordion>`,
    },
    {
      title: "One at a time",
      text: "With single, opening one closes the others.",
      code: `<cuttle-accordion single style="max-width: 480px">
  <cuttle-accordion-item open>
    ${icon("home", "start")}
    <span slot="title">Home</span>
    Where you live.
  </cuttle-accordion-item>
  <cuttle-accordion-item>
    ${icon("mail", "start")}
    <span slot="title">Mail</span>
    Where we write to you.
  </cuttle-accordion-item>
</cuttle-accordion>`,
    },
  ],
};

export const avatar = {
  name: "avatar",
  title: "Avatar",
  category: "Content",
  examples: [
    {
      title: "Basic",
      original: "avatar-basic",
      code: `${ROW}<cuttle-avatar name="Ada Lovelace" src="${FACE}"></cuttle-avatar>
<cuttle-avatar name="Ada Lovelace"></cuttle-avatar>
<cuttle-avatar></cuttle-avatar>`,
    },
    {
      title: "Sizes, shapes and colors",
      code: `${ROW}<cuttle-avatar name="Ada Lovelace" size="small"></cuttle-avatar>
<cuttle-avatar name="Ada Lovelace"></cuttle-avatar>
<cuttle-avatar name="Ada Lovelace" size="large"></cuttle-avatar>
<cuttle-avatar name="Oslo" shape="square"></cuttle-avatar>
${INTENTS.slice(1)
  .map((intent) => `<cuttle-avatar name="Ada Lovelace" intent="${intent}"></cuttle-avatar>`)
  .join("\n")}`,
    },
  ],
};

export const chip = {
  name: "chip",
  title: "Chip",
  category: "Content",
  examples: [
    {
      title: "Basic",
      original: "chip-basic",
      code: `${ROW}<cuttle-chip>Plain</cuttle-chip>
<cuttle-chip variant="outline">Outline</cuttle-chip>
<cuttle-chip variant="outline" selectable>Filter</cuttle-chip>
<cuttle-chip variant="outline" selectable selected>Chosen</cuttle-chip>
<cuttle-chip removable>Remove me</cuttle-chip>
<cuttle-chip disabled>Disabled</cuttle-chip>`,
    },
    {
      title: "Sizes and an avatar",
      code: `${ROW}<cuttle-chip size="small" removable>Small</cuttle-chip>
<cuttle-chip removable>Medium</cuttle-chip>
<cuttle-chip size="large" removable>Large</cuttle-chip>
<cuttle-chip variant="outline" removable>
  <cuttle-avatar slot="start" size="small" name="Ada Lovelace"></cuttle-avatar>
  Ada
</cuttle-chip>`,
    },
    {
      title: "Colors",
      code: `${ROW}${INTENTS.map((intent) =>
        ["solid", "soft", "outline"]
          .map(
            (variant) =>
              `<cuttle-chip intent="${intent}" variant="${variant}">${intent}</cuttle-chip>`,
          )
          .join("\n"),
      ).join("\n")}`,
    },
  ],
};

export const divider = {
  name: "divider",
  title: "Divider",
  category: "Content",
  examples: [
    {
      title: "Basic",
      original: "divider-basic",
      code: `${COLUMN}<span>Above</span>
<cuttle-divider></cuttle-divider>
<span>Below</span>
<cuttle-divider>or</cuttle-divider>`,
    },
    {
      title: "Vertical",
      code: `<div style="display: flex; gap: 12px">
  <span>Left</span>
  <cuttle-divider orientation="vertical"></cuttle-divider>
  <span>Right</span>
</div>`,
    },
  ],
};

export const list = {
  name: "list",
  tags: ["cuttle-list-item"],
  title: "List",
  category: "Content",
  examples: [
    {
      title: "Basic",
      original: "list-basic",
      code: `<cuttle-list label="Mail" style="max-width: 360px">
  <cuttle-list-item interactive selected>
    ${icon("mail", "start")}
    Inbox
  </cuttle-list-item>
  <cuttle-list-item interactive>
    ${icon("home", "start")}
    Home
    <span slot="description">Bills and repairs</span>
  </cuttle-list-item>
  <cuttle-list-item interactive disabled>
    ${icon("trash", "start")}
    Trash
  </cuttle-list-item>
</cuttle-list>`,
    },
    {
      title: "Avatars, links and buttons",
      code: `<cuttle-list label="People" style="max-width: 360px">
  <cuttle-list-item>
    <cuttle-avatar slot="start" name="Ada Lovelace"></cuttle-avatar>
    Ada Lovelace
    <span slot="description">Not a link</span>
    <cuttle-button slot="end" size="small" variant="text" icon-only aria-label="Remove Ada">
      ${icon("trash")}
    </cuttle-button>
  </cuttle-list-item>
  <cuttle-list-item href="#grace">
    <cuttle-avatar slot="start" name="Grace Hopper"></cuttle-avatar>
    Grace Hopper
    <span slot="description">A link</span>
    <cuttle-badge slot="end" intent="success">New</cuttle-badge>
  </cuttle-list-item>
</cuttle-list>`,
    },
  ],
};

const ROWS = [
  ["Oslo", "Norway", "717,710"],
  ["Bergen", "Norway", "291,940"],
  ["Malmö", "Sweden", "362,133"],
];
const TABLE = `  <table>
    <thead>
      <tr>
        <th scope="col">City</th>
        <th scope="col">Country</th>
        <th scope="col" data-numeric>People</th>
      </tr>
    </thead>
    <tbody>
${ROWS.map(
  ([city, country, people]) => `      <tr>
        <td>${city}</td>
        <td>${country}</td>
        <td data-numeric>${people}</td>
      </tr>`,
).join("\n")}
    </tbody>
  </table>`;

export const table = {
  name: "table",
  title: "Table",
  category: "Content",
  examples: [
    {
      title: "Basic",
      text: "The look for an ordinary table. It scrolls when it does not fit.",
      original: "table-basic",
      code: `<cuttle-table>
${TABLE}
</cuttle-table>`,
    },
    {
      title: "Borders",
      text: "all puts a line around every cell, and none takes all lines away. Without it, there are lines between the rows.",
      code: `<cuttle-table borders="all">
${TABLE}
</cuttle-table>`,
    },
    {
      title: "Striped, small, and a chosen row",
      code: `<cuttle-table striped hover size="small">
${TABLE.replace("<tbody>\n      <tr>", '<tbody>\n      <tr aria-selected="true">')}
</cuttle-table>`,
    },
  ],
};
