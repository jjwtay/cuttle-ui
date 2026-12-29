/** The themes of the reader, kept in this browser only. */
import { jsonOf } from "./colors.js";
import { checkTheme } from "./file.js";
import { checkStyle, styleJsonOf } from "./styles.js";

const makeYours = (key, check, toJson) => {
  const load = () => {
    try {
      // Other pages of the same site can write here too, so it is checked like a file.
      const found = JSON.parse(localStorage.getItem(key) ?? "[]").map((one) => check(one));
      return found.filter(({ theme }) => theme).map(({ name, theme }) => [name, theme]);
    } catch {
      return [];
    }
  };
  const themes = new Map(load());
  const save = () => {
    const all = [...themes].map(([name, theme]) => JSON.parse(toJson(name, theme)));
    try {
      localStorage.setItem(key, JSON.stringify(all));
    } catch {
      // Without storage, they stay until the page is closed.
    }
  };
  return {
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
};

export const yourColors = makeYours("cuttle-playground-colors", checkTheme, jsonOf);
export const yourStyles = makeYours("cuttle-playground-styles", checkStyle, styleJsonOf);
