/** The examples of what puts a page together. */
const PICTURE =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 120"><path fill="#7aa7c7" d="M0 0h320v120H0z"/><path fill="#4c7a5a" d="M0 120L90 40l60 50 50-40 120 70z"/></svg>',
  );

export const tabs = {
  name: "tabs",
  tags: ["cuttle-tab", "cuttle-tab-panel"],
  title: "Tabs",
  category: "Layout",
  examples: [
    {
      title: "Basic",
      original: "tabs-basic",
      code: `<cuttle-tabs label="Account">
  <cuttle-tab value="profile">Profile</cuttle-tab>
  <cuttle-tab value="password">Password</cuttle-tab>
  <cuttle-tab value="billing" disabled>Billing</cuttle-tab>

  <cuttle-tab-panel value="profile">Your name and picture.</cuttle-tab-panel>
  <cuttle-tab-panel value="password">Change your password.</cuttle-tab-panel>
  <cuttle-tab-panel value="billing">Your invoices.</cuttle-tab-panel>
</cuttle-tabs>`,
    },
    {
      title: "Many tabs",
      text: "They scroll when they do not fit.",
      code: `<cuttle-tabs label="Months" value="Mar">
${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
  .map(
    (month) => `  <cuttle-tab value="${month}">${month}</cuttle-tab>
  <cuttle-tab-panel value="${month}">What happened in ${month}</cuttle-tab-panel>`,
  )
  .join("\n")}
</cuttle-tabs>`,
    },
  ],
};

export const card = {
  name: "card",
  title: "Card",
  category: "Layout",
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
