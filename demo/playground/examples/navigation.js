/** The examples of what brings people to other pages, or to other parts of one. */
import { COLUMN, icon } from "./shared.js";

export const tabs = {
  name: "tabs",
  tags: ["cuttle-tab", "cuttle-tab-panel"],
  title: "Tabs",
  category: "Navigation",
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

export const breadcrumb = {
  name: "breadcrumb",
  tags: ["cuttle-breadcrumb-item"],
  title: "Breadcrumb",
  category: "Navigation",
  examples: [
    {
      title: "Basic",
      original: "breadcrumb-basic",
      code: `<cuttle-breadcrumb>
  <cuttle-breadcrumb-item href="#home">Home</cuttle-breadcrumb-item>
  <cuttle-breadcrumb-item href="#books">Books</cuttle-breadcrumb-item>
  <cuttle-breadcrumb-item>Poetry</cuttle-breadcrumb-item>
</cuttle-breadcrumb>`,
    },
  ],
};

export const pagination = {
  name: "pagination",
  title: "Pagination",
  category: "Navigation",
  examples: [
    {
      title: "Basic",
      original: "pagination-basic",
      code: `<cuttle-pagination page="3" pages="10"></cuttle-pagination>`,
    },
    {
      title: "Sizes",
      code: `${COLUMN}<cuttle-pagination size="small" page="1" pages="5"></cuttle-pagination>
<cuttle-pagination page="1" pages="5"></cuttle-pagination>
<cuttle-pagination size="large" page="1" pages="5"></cuttle-pagination>`,
    },
    {
      title: "In use",
      code: `<p id="text">Page 5</p>
<cuttle-pagination page="5" pages="20" around="2"></cuttle-pagination>

<script type="module">
  const text = document.querySelector("#text");
  document.querySelector("cuttle-pagination").addEventListener("change", ({ target }) => {
    text.textContent = "Page " + target.page;
  });
</script>`,
    },
  ],
};

export const appBar = {
  name: "app-bar",
  title: "App bar",
  category: "Navigation",
  examples: [
    {
      title: "Basic",
      original: "app-bar-basic",
      code: `<cuttle-app-bar intent="primary">
  <cuttle-button slot="start" variant="text" icon-only aria-label="Menu">
    ${icon("menu")}
  </cuttle-button>
  <span slot="title">Notes</span>
  <cuttle-button slot="end" variant="text">Log in</cuttle-button>
</cuttle-app-bar>`,
    },
    {
      title: "In the color of the page",
      code: `<cuttle-app-bar>
  <span slot="title">Notes</span>
  <cuttle-button variant="text">Mine</cuttle-button>
  <cuttle-button variant="text">Shared</cuttle-button>
  <cuttle-avatar slot="end" name="Ada Lovelace"></cuttle-avatar>
</cuttle-app-bar>`,
    },
    {
      title: "Skinny",
      text: "With the size small it is 32px high. The buttons in it are extra small then, without saying so.",
      code: `<cuttle-app-bar size="small">
  <cuttle-button slot="start" variant="text" icon-only aria-label="Menu">
    ${icon("menu")}
  </cuttle-button>
  <span slot="title">Notes</span>
  <cuttle-button variant="text">File</cuttle-button>
  <cuttle-button variant="text">Edit</cuttle-button>
  <cuttle-button slot="end" variant="text" icon-only aria-label="Search">
    ${icon("search")}
  </cuttle-button>
  <cuttle-button slot="end" intent="primary">Share</cuttle-button>
</cuttle-app-bar>`,
    },
  ],
};

export const nav = {
  name: "nav",
  tags: ["cuttle-nav-item", "cuttle-nav-group"],
  title: "Navigation",
  category: "Navigation",
  examples: [
    {
      title: "Basic",
      original: "nav-basic",
      code: `<cuttle-nav label="Main" style="max-width: 280px">
  <cuttle-nav-item href="#home" current>
    ${icon("home", "start")}
    Home
  </cuttle-nav-item>
  <cuttle-nav-item href="#mail">
    ${icon("mail", "start")}
    Mail
    <cuttle-badge slot="end" intent="primary">3</cuttle-badge>
  </cuttle-nav-item>
  <cuttle-nav-group label="Settings">
    <cuttle-nav-item href="#profile">Profile</cuttle-nav-item>
    <cuttle-nav-item href="#security">Security</cuttle-nav-item>
  </cuttle-nav-group>
</cuttle-nav>`,
    },
    {
      title: "Groups that open",
      code: `<cuttle-nav label="Main" style="max-width: 280px">
  <cuttle-nav-group label="Mail" collapsible open>
    ${icon("mail", "start")}
    <cuttle-nav-item href="#inbox" current>Inbox</cuttle-nav-item>
    <cuttle-nav-item href="#sent">Sent</cuttle-nav-item>
  </cuttle-nav-group>
  <cuttle-nav-group label="Trash" collapsible>
    ${icon("trash", "start")}
    <cuttle-nav-item href="#old">Old</cuttle-nav-item>
  </cuttle-nav-group>
</cuttle-nav>`,
    },
    {
      title: "In a drawer",
      text: "For a small window.",
      height: 360,
      code: `<cuttle-button icon-only variant="text" aria-label="Menu">${icon("menu")}</cuttle-button>

<cuttle-drawer side="start" label="Menu">
  <cuttle-nav label="Main">
    <cuttle-nav-item href="#home" current>Home</cuttle-nav-item>
    <cuttle-nav-item href="#mail">Mail</cuttle-nav-item>
  </cuttle-nav>
</cuttle-drawer>

<script type="module">
  const drawer = document.querySelector("cuttle-drawer");
  document.querySelector("cuttle-button").addEventListener("click", () => drawer.show());
  drawer.addEventListener("click", ({ target }) => {
    if (target.closest("cuttle-nav-item")) drawer.close();
  });
</script>`,
    },
  ],
};

export const tree = {
  name: "tree",
  tags: ["cuttle-tree-item"],
  title: "Tree view",
  category: "Data",
  examples: [
    {
      title: "Basic",
      text: "The arrow opens a row, and the rest of it chooses it. For the pages of an app, use the navigation.",
      code: `<cuttle-tree label="Files" value="logo" style="max-width: 320px">
  <cuttle-tree-item value="images" open>
    Images
    <cuttle-tree-item value="logo">logo.svg</cuttle-tree-item>
    <cuttle-tree-item value="holiday">
      Holiday
      <cuttle-tree-item value="beach">beach.jpg</cuttle-tree-item>
      <cuttle-tree-item value="hotel">hotel.jpg</cuttle-tree-item>
    </cuttle-tree-item>
  </cuttle-tree-item>
  <cuttle-tree-item value="system" disabled>
    System
    <cuttle-tree-item value="log">log.txt</cuttle-tree-item>
  </cuttle-tree-item>
  <cuttle-tree-item value="readme">readme.md</cuttle-tree-item>
</cuttle-tree>`,
    },
    {
      title: "Several",
      text: "Checking a parent checks everything in it. A parent with only some of it checked is half checked. When you save values with a parent in it and set them again later, rows that are new in that parent are checked too.",
      code: `<cuttle-tree label="Categories" multiple value="shoes" style="max-width: 320px">
  <cuttle-tree-item value="clothes" open>
    Clothes
    <cuttle-tree-item value="shoes">Shoes</cuttle-tree-item>
    <cuttle-tree-item value="hats">Hats</cuttle-tree-item>
    <cuttle-tree-item value="old" disabled>Last year</cuttle-tree-item>
  </cuttle-tree-item>
  <cuttle-tree-item value="books">
    Books
    <cuttle-tree-item value="poetry">Poetry</cuttle-tree-item>
    <cuttle-tree-item value="travel">Travel</cuttle-tree-item>
  </cuttle-tree-item>
</cuttle-tree>
<p id="what">shoes</p>

<script type="module">
  const tree = document.querySelector("cuttle-tree");
  tree.addEventListener("change", () => {
    document.querySelector("#what").textContent = tree.values.join(", ");
  });
</script>`,
    },
    {
      title: "Parents by themselves",
      text: "With independent, a department and its teams are different choices.",
      code: `<cuttle-tree label="Departments" multiple independent style="max-width: 320px">
  <cuttle-tree-item value="design" open>
    Design
    <cuttle-tree-item value="brand">Brand</cuttle-tree-item>
    <cuttle-tree-item value="product">Product</cuttle-tree-item>
  </cuttle-tree-item>
  <cuttle-tree-item value="sales">Sales</cuttle-tree-item>
</cuttle-tree>`,
    },
    {
      title: "Only the ends",
      text: "With ends-only, pressing a parent opens it.",
      code: `<cuttle-tree label="Cities" ends-only style="max-width: 320px">
  <cuttle-tree-item open>
    Norway
    <cuttle-tree-item value="oslo">Oslo</cuttle-tree-item>
    <cuttle-tree-item value="bergen">Bergen</cuttle-tree-item>
  </cuttle-tree-item>
  <cuttle-tree-item>
    Sweden
    <cuttle-tree-item value="malmo">Malmö</cuttle-tree-item>
  </cuttle-tree-item>
</cuttle-tree>`,
    },
    {
      title: "Rows from a server",
      text: "The rows of a lazy row come when it opens. Here, the second one fails the first time.",
      code: `<cuttle-tree label="Projects" style="max-width: 320px">
  <cuttle-tree-item value="notes" lazy>Notes</cuttle-tree-item>
  <cuttle-tree-item value="archive" lazy>Archive</cuttle-tree-item>
</cuttle-tree>

<script type="module">
  const tree = document.querySelector("cuttle-tree");
  let hasFailed = false;
  // This stands in for your server.
  const get = async (name) => {
    await new Promise((resolve) => setTimeout(resolve, 1500));
    if (name === "archive" && !hasFailed) {
      hasFailed = true;
      throw new Error("No connection");
    }
    return ["First", "Second", "Third"];
  };

  tree.addEventListener("cuttle-load", async ({ detail: { item } }) => {
    try {
      for (const name of await get(item.value)) {
        const row = document.createElement("cuttle-tree-item");
        row.value = item.value + "/" + name;
        row.textContent = name;
        item.append(row);
      }
      item.lazy = false;
    } catch (error) {
      item.error = error.message;
    }
  });
</script>`,
    },
    {
      title: "Lines, icons and badges",
      code: `<cuttle-tree label="Mail" guides style="max-width: 320px">
  <cuttle-tree-item value="mail" open>
    ${icon("mail", "start")}
    Mail
    <cuttle-badge slot="end" intent="primary">3</cuttle-badge>
    <cuttle-tree-item value="work" open>
      Work
      <cuttle-tree-item value="invoices">Invoices</cuttle-tree-item>
      <cuttle-tree-item value="travel">Travel</cuttle-tree-item>
    </cuttle-tree-item>
    <cuttle-tree-item value="home">Home</cuttle-tree-item>
  </cuttle-tree-item>
  <cuttle-tree-item value="trash">
    ${icon("trash", "start")}
    Trash
  </cuttle-tree-item>
</cuttle-tree>`,
    },
    {
      title: "Small, with events",
      code: `<cuttle-tree label="Departments" size="small" style="max-width: 320px">
  <cuttle-tree-item value="design">
    Design
    <cuttle-tree-item value="brand">Brand</cuttle-tree-item>
    <cuttle-tree-item value="product">Product</cuttle-tree-item>
  </cuttle-tree-item>
  <cuttle-tree-item value="sales">Sales</cuttle-tree-item>
</cuttle-tree>
<p id="what">Nothing yet</p>

<script type="module">
  const tree = document.querySelector("cuttle-tree");
  const say = (text) => (document.querySelector("#what").textContent = text);
  tree.addEventListener("change", () => say("Chosen: " + tree.value));
  tree.addEventListener("cuttle-open", ({ detail }) => say("Opened: " + detail.item.value));
  tree.addEventListener("cuttle-close", ({ detail }) => say("Closed: " + detail.item.value));
</script>`,
    },
  ],
};

/** A few lines that stand in for the router of an app. */
const ROUTER = `<script>
  // In your app, the router says which page is shown.
  const bar = document.querySelector("cuttle-tab-bar");
  bar.addEventListener("click", (event) => {
    const pressed = event.target.closest("cuttle-tab-bar-item");
    for (const tab of bar.children) tab.current = tab === pressed;
  });
</script>`;
/** The same icon, but filled. */
const filled = (name) => icon(name, "current").replace('fill="none"', 'fill="currentColor"');

export const tabBar = {
  name: "tab-bar",
  tags: ["cuttle-tab-bar-item"],
  title: "Tab bar",
  category: "Navigation",
  examples: [
    {
      title: "Basic",
      text: "The main pages of an app on a phone. It is always at the bottom of the window, and keeps its own place free at the end of the page. Three to five tabs work best.",
      original: "tab-bar-basic",
      width: 390,
      height: 220,
      code: `<p>The end of a page is never behind it.</p>

<cuttle-tab-bar label="My app">
  <cuttle-tab-bar-item href="#home" current>
    ${icon("home", "start")}
    Home
  </cuttle-tab-bar-item>
  <cuttle-tab-bar-item href="#search">
    ${icon("search", "start")}
    Search
  </cuttle-tab-bar-item>
  <cuttle-tab-bar-item href="#mail">
    ${icon("mail", "start")}
    Mail
    <cuttle-badge slot="end" size="small" intent="danger" aria-label="3 new">3</cuttle-badge>
  </cuttle-tab-bar-item>
  <cuttle-tab-bar-item href="#me">
    ${icon("person", "start")}
    Me
  </cuttle-tab-bar-item>
</cuttle-tab-bar>

${ROUTER}`,
    },
    {
      title: "Another icon for the current tab",
      text: "Put a second icon in the slot current, such as a filled one. An empty badge is a dot.",
      width: 390,
      height: 180,
      code: `<cuttle-tab-bar label="My app">
  <cuttle-tab-bar-item href="#home" current>
    ${icon("home", "start")}
    ${filled("home")}
    Home
  </cuttle-tab-bar-item>
  <cuttle-tab-bar-item href="#mail">
    ${icon("mail", "start")}
    ${filled("mail")}
    Mail
  </cuttle-tab-bar-item>
  <cuttle-tab-bar-item href="#me">
    ${icon("person", "start")}
    ${filled("person")}
    Me
    <cuttle-badge slot="end" size="small" intent="danger" aria-label="New"></cuttle-badge>
  </cuttle-tab-bar-item>
</cuttle-tab-bar>

${ROUTER}`,
    },
    {
      title: "Buttons",
      text: "Without an address a tab is a button, and your app listens to click.",
      width: 390,
      height: 180,
      code: `<cuttle-tab-bar label="My app">
  <cuttle-tab-bar-item current>
    ${icon("home", "start")}
    Home
  </cuttle-tab-bar-item>
  <cuttle-tab-bar-item>
    ${icon("mail", "start")}
    Mail
  </cuttle-tab-bar-item>
  <cuttle-tab-bar-item disabled>
    ${icon("person", "start")}
    Me
  </cuttle-tab-bar-item>
</cuttle-tab-bar>

${ROUTER}`,
    },
    {
      title: "A navigation on a wide window",
      text: "From 600 pixels on, the tabs are in the middle and the text is beside the icon. Your page can also hide the bar then, and show a navigation. Make the window wider to see it.",
      height: 260,
      code: `<style>
  body { padding: 0; }
  main { padding: 24px; }
  cuttle-nav { display: none; }
  @media (min-width: 600px) {
    body { display: grid; grid-template-columns: 200px 1fr; }
    cuttle-nav { display: block; }
    cuttle-tab-bar { display: none; }
  }
</style>

<cuttle-nav label="My app">
  <cuttle-nav-item href="#home" current>
    ${icon("home", "start")}
    Home
  </cuttle-nav-item>
  <cuttle-nav-item href="#mail">
    ${icon("mail", "start")}
    Mail
  </cuttle-nav-item>
</cuttle-nav>

<main>The page.</main>

<cuttle-tab-bar label="My app">
  <cuttle-tab-bar-item href="#home" current>
    ${icon("home", "start")}
    Home
  </cuttle-tab-bar-item>
  <cuttle-tab-bar-item href="#mail">
    ${icon("mail", "start")}
    Mail
  </cuttle-tab-bar-item>
</cuttle-tab-bar>`,
    },
  ],
};
