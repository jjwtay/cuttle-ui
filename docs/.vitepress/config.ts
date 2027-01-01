import process from "node:process";

import { defineConfig } from "vitepress";

import { siteLink } from "./links.ts";

/** GitHub Pages serves the site here. Set DOCS_BASE to serve it elsewhere. */
const base = process.env["DOCS_BASE"] ?? "/cuttle-ui/";
const SITE = "https://jjwtay.github.io/cuttle-ui/";
const REPOSITORY = "https://github.com/jjwtay/cuttle-ui";
/** The playground is not a page of VitePress, so its links must load it as a new page. */
const PLAYGROUND = { link: "/demo/playground/index.html", target: "_self" };

export default defineConfig({
  title: "Cuttle",
  description: "Web components that take on the look of different UI frameworks.",
  base,
  head: [
    // `base` is not added to the links in `head`.
    ["link", { rel: "icon", type: "image/svg+xml", href: `${base}logo.svg` }],
    ["meta", { property: "og:image", content: `${SITE}social.png` }],
    ["meta", { name: "twitter:card", content: "summary_large_image" }],
  ],
  cleanUrls: true,
  lastUpdated: true,
  markdown: {
    theme: { light: "github-light", dark: "github-dark" },
    config: (md) => {
      md.core.ruler.push("repository-links", (state) => {
        for (const child of state.tokens.flatMap((token) => token.children ?? [])) {
          const href = child.type === "link_open" ? child.attrGet("href") : null;
          if (href !== null) child.attrSet("href", siteLink(href));
          // Vue would run what is between the braces of `{{ }}` in code.
          if (child.type === "code_inline") child.attrSet("v-pre", "");
        }
      });
    },
  },
  themeConfig: {
    // These follow the theme of the site, not that of the system.
    logo: { light: "/logo-wordmark.svg", dark: "/logo-wordmark-dark.svg", alt: "Cuttle" },
    siteTitle: false,
    nav: [
      { text: "Guide", link: "/getting-started" },
      { text: "Playground", ...PLAYGROUND },
    ],
    sidebar: [
      { text: "Getting started", link: "/getting-started" },
      { text: "Using it in your app", link: "/frameworks" },
      { text: "The data grid", link: "/data-grid" },
      { text: "The data tree", link: "/data-tree" },
      { text: "The player", link: "/player" },
      { text: "The charts", link: "/charts" },
      { text: "The ribbon", link: "/ribbon" },
      { text: "From page to page", link: "/page-transitions" },
      { text: "Accessibility", link: "/accessibility" },
      { text: "Making a theme", link: "/custom-theme" },
      { text: "Reviewing the themes", link: "/review" },
      { text: "Playground", ...PLAYGROUND },
    ],
    outline: { level: [2, 3] },
    search: { provider: "local" },
    socialLinks: [{ icon: "github", link: REPOSITORY }],
    editLink: {
      pattern: `${REPOSITORY}/edit/main/docs/:path`,
      text: "Edit this page on GitHub",
    },
  },
});
