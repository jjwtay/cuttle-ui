/** Keeps what the reader chose in the address. Edited code is not part of it. */

export const readAddress = () => {
  const query = new URLSearchParams(location.search);
  return {
    component: query.get("component"),
    theme: query.get("theme"),
    color: query.get("color"),
    original: query.has("original"),
    section: decodeURIComponent(location.hash.slice(1)),
  };
};

export const addressOf = ({ component, theme, color, original, section }) => {
  const query = new URLSearchParams({ component, theme, color });
  if (original) query.set("original", "");
  return `?${query}${section ? `#${encodeURIComponent(section)}` : ""}`;
};
