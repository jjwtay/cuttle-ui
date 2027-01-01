/** Remembers which themes the reader chose last, in this browser only. The address goes before it. */
const KEY = "cuttle-playground-chosen";

export const remembered = () => {
  try {
    // It can be from an older version, so whoever reads it checks that the themes exist.
    const { theme, color } = JSON.parse(localStorage.getItem(KEY)) ?? {};
    return { theme, color };
  } catch {
    return {};
  }
};
export const remember = ({ theme, color }) => {
  try {
    localStorage.setItem(KEY, JSON.stringify({ theme, color }));
  } catch {
    // Without storage, they stay in the address.
  }
};
