/** Shows one example with the original components, and tells the playground how high it is. */
import { createRoot } from "react-dom/client";

const LOADERS = {
  "material-2": () => import("./material-2.jsx"),
  "material-3": () => import("./material-3.jsx"),
  bootstrap: () => import("./bootstrap.jsx"),
  shadcn: () => import("./shadcn.jsx"),
  fluent: () => import("./fluent.jsx"),
  ios: () => import("./ios.jsx"),
};
const STYLES = {
  shadcn: "./dist/shadcn.css",
  bootstrap: "./node_modules/bootstrap/dist/css/bootstrap.min.css",
  ios: "./node_modules/framework7/framework7-bundle.min.css",
};

const query = new URLSearchParams(location.search);
const theme = query.get("theme");
const color = query.get("color") === "dark" ? "dark" : "light";
const root = document.documentElement;
root.classList.toggle("dark", color === "dark");
root.dataset.bsTheme = color;
root.style.colorScheme = color;

if (STYLES[theme]) {
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = STYLES[theme];
  document.head.append(link);
}

const { EXAMPLES, Page = ({ children }) => children } = await LOADERS[theme]();
const Example =
  EXAMPLES[query.get("example")] ??
  (() => <p>This framework does not have this component, or only in a separate package.</p>);
createRoot(document.querySelector("#root")).render(
  <Page color={color}>
    <Example />
  </Page>,
);
new ResizeObserver(() =>
  parent.postMessage({ type: "height", height: root.offsetHeight }, "*"),
).observe(root);
