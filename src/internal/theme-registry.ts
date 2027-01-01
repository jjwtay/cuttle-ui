/** Holds the style theme of the page, and tells the components when it changes. */
import { defaultDeclarations } from "./variables.js";

/** The components that a theme can style. */
export type ComponentName = (typeof COMPONENT_NAMES)[number];

/** All of them, for checking that a theme is complete. */
export const COMPONENT_NAMES = [
  "button",
  "text-field",
  "textarea",
  "select",
  "option",
  "combobox",
  "checkbox",
  "radio-group",
  "radio",
  "switch",
  "dialog",
  "menu",
  "menu-item",
  "menu-group",
  "menu-divider",
  "tooltip",
  "alert",
  "toast",
  "toaster",
  "badge",
  "progress",
  "tabs",
  "tab",
  "tab-panel",
  "card",
  "divider",
  "accordion",
  "accordion-item",
  "popover",
  "drawer",
  "chip",
  "button-group",
  "toggle",
  "toggle-group",
  "avatar",
  "skeleton",
  "list",
  "list-item",
  "breadcrumb",
  "breadcrumb-item",
  "pagination",
  "app-bar",
  "nav",
  "nav-item",
  "nav-group",
  "toolbar",
  "tab-bar",
  "tab-bar-item",
  "table",
  "data-grid",
  "grid-header",
  "tree",
  "tree-item",
  "data-tree",
  "data-tree-item",
  "data-tree-pager",
  "slider",
  "file-field",
  "calendar",
  "date-picker",
  "date-range-picker",
  "date-shortcut",
  "time-picker",
  "date-time-picker",
  "color-panel",
  "color-picker",
  "player",
  "sparkline",
  "meter",
  "chart",
  "donut",
  "ribbon",
  "ribbon-tab",
  "ribbon-group",
  "ribbon-item",
  "swipe",
  "swipe-action",
  "refresh",
  "sheet",
  "carousel",
  "carousel-item",
] as const;

/** What a behavior gets to work with. */
export interface ThemeBehaviorContext {
  /** The component. */
  readonly host: HTMLElement;
  /** An empty layer to draw in. It is emptied when the behavior ends. */
  readonly effects: HTMLElement;
  /** Aborted when the component is removed or the theme changes. */
  readonly signal: AbortSignal;
}

/** Decorates a component with something that CSS cannot do, such as a ripple. */
export interface ThemeBehavior {
  /** Starts it. It may draw and listen, and never changes values, focus or ARIA. */
  attach(context: ThemeBehaviorContext): void;
}

/** The look of one UI framework. All CSS is text, so that a theme can be loaded without a DOM. */
export interface StyleTheme {
  /** A short name, such as `material-2`. */
  readonly name: string;
  /** What it looks like, with the version, such as `@mui/material 9.6.0`. */
  readonly target: string;
  /** Declarations of the style variables. */
  readonly variables: string;
  /** Declarations of the style variables that use a color. Each component calculates them. */
  readonly derived: string;
  /** The CSS of each component, for inside its shadow root. */
  readonly components: Readonly<Partial<Record<ComponentName, string>>>;
  /** What CSS cannot do, for each component. */
  readonly behaviors?: Readonly<Partial<Record<ComponentName, ThemeBehavior>>>;
  /** Declarations of the color variables of each color theme. `light` is the default. */
  readonly colors: Readonly<Record<string, string>> & {
    readonly light: string;
    readonly dark: string;
  };
}

/** A component that wants to know when the theme changes. */
export interface Themed {
  /** The style theme of the page has changed. */
  themeChanged(): void;
}

const sheets = new Map<string, CSSStyleSheet>();
const layered = new Map<string, CSSStyleSheet>();
const connected = new Set<Themed>();
let active: StyleTheme | undefined;
let installed: readonly CSSStyleSheet[] = [];
/** One sheet that changes, so that old themes do not stay in memory while someone edits one. */
let page: CSSStyleSheet | undefined;

/** A style sheet with this text. All components share it. */
export const sheetOf = (css: string): CSSStyleSheet => {
  let sheet = sheets.get(css);
  if (!sheet) {
    sheet = new CSSStyleSheet();
    sheet.replaceSync(css);
    sheets.set(css, sheet);
  }
  return sheet;
};

/**
 * A style sheet with this text, in a layer. What is in no layer wins from it, whatever selectors it
 * has. In the layer everything goes as usual.
 */
export const layeredSheetOf = (css: string): CSSStyleSheet => {
  let sheet = layered.get(css);
  if (!sheet) {
    sheet = sheetOf(`@layer cuttle { ${css} }`);
    layered.set(css, sheet);
  }
  return sheet;
};

/** The selectors have no specificity, so that any rule of the page can change a variable. */
const pageStyles = (theme: StyleTheme): string => {
  const { light, dark, ...others } = theme.colors;
  const colors = Object.entries({ light, dark, ...others }).map(([name, declarations]) => {
    if (!/^[\w-]+$/.test(name))
      throw new TypeError(`"${name}" cannot be the name of a color theme`);
    return `:where([data-cuttle-color="${name}"]) { ${declarations} }`;
  });
  return [`:where(:root) { ${theme.variables} ${light} }`, ...colors].join("\n");
};

const install = (): void => {
  if (active) {
    page ??= new CSSStyleSheet();
    page.replaceSync(pageStyles(active));
  }
  const next = [sheetOf(`:where(:root) { ${defaultDeclarations()} }`), ...(page ? [page] : [])];
  const others = document.adoptedStyleSheets.filter((sheet) => !installed.includes(sheet));
  document.adoptedStyleSheets = [...next, ...others];
  installed = next;
};

/** Gives all components of the page the look of a framework, now and later. */
export const setStyleTheme = (theme: StyleTheme): void => {
  if (theme === active) return;
  active = theme;
  install();
  for (const component of connected) component.themeChanged();
};

/** The style theme of the page, if one was set. */
export const getStyleTheme = (): StyleTheme | undefined => active;

/** Tells a component about changes, until it is disconnected. */
export const connect = (component: Themed): void => {
  if (installed.length === 0) install();
  connected.add(component);
};

/** Stops telling a component about changes. */
export const disconnect = (component: Themed): void => {
  connected.delete(component);
};
