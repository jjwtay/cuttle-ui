/** Links of the guides that work on GitHub and on the site. */

const REPOSITORY = "https://github.com/jjwtay/cuttle-ui";

/** The site only has `docs/`, so a link to another file of the repository goes to GitHub. */
export const siteLink = (href: string): string =>
  href.startsWith("../") ? `${REPOSITORY}/blob/main/${href.slice("../".length)}` : href;
