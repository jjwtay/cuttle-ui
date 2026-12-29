/** Short ways to make elements and to download text. */

export const make = (tag, properties = {}, ...children) => {
  const element = Object.assign(document.createElement(tag), properties);
  element.append(...children);
  return element;
};

export const download = (file, text, type) => {
  const link = make("a", { download: file, href: URL.createObjectURL(new Blob([text], { type })) });
  link.click();
  // Some browsers still read it after the click.
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
};
