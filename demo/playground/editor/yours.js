/** The color themes of the reader, kept in this browser only. */
import { jsonOf } from "./colors.js";
import { checkTheme } from "./file.js";

const KEY = "cuttle-playground-colors";

const load = () => {
  try {
    // Other pages of the same site can write here too, so it is checked like a file.
    const found = JSON.parse(localStorage.getItem(KEY) ?? "[]").map(checkTheme);
    return found.filter(({ theme }) => theme).map(({ name, theme }) => [name, theme]);
  } catch {
    return [];
  }
};
const themes = new Map(load());

const save = () => {
  const all = [...themes].map(([name, theme]) => JSON.parse(jsonOf(name, theme)));
  try {
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    // Without storage, they stay until the page is closed.
  }
};

export const yours = {
  names: () => [...themes.keys()],
  has: (name) => themes.has(name),
  get: (name) => themes.get(name),
  set(name, theme) {
    themes.set(name, theme);
    save();
  },
  remove(name) {
    themes.delete(name);
    save();
  },
};
