/** One live code box: an editor, and the result of its code in a sandboxed frame. */
import { html } from "@codemirror/lang-html";
import { Compartment } from "@codemirror/state";
import { oneDark } from "@codemirror/theme-one-dark";
import { basicSetup, EditorView } from "codemirror";

import { FILES } from "./needs.js";

const TYPING_MS = 250;
const at = (path) => new URL(path, import.meta.url).href;
const FONTS = [400, 500]
  .map(
    (weight) => `@font-face { font-family: Roboto; font-weight: ${weight};
    src: url("${at(`../../node_modules/@fontsource/roboto/files/roboto-latin-${weight}-normal.woff2`)}"); }`,
  )
  .join("\n");

/** What every example can import. */
const IMPORTS = {
  "cuttle-ui/": at("../../dist/"),
  ...Object.fromEntries(Object.entries(FILES).map(([name, path]) => [name, at(`../../${path}`)])),
};

/** The page in the frame. The code comes from the reader, so the frame has no access to this page. */
const page = (code, look) => `<!doctype html>
<html lang="en" data-look="${JSON.stringify(look).replaceAll("&", "&amp;").replaceAll('"', "&quot;")}">
<head>
<meta charset="utf-8">
<style>
  ${FONTS}
  html { background: var(--cuttle-color-surface); color: var(--cuttle-color-on-surface);
    font-family: var(--cuttle-font-family); }
  body { margin: 0; padding: 24px; }
  @media (max-width: 480px) { body { padding: 16px; } }
  :not(:defined) { visibility: hidden; }
</style>
<script>
  const fail = (error) => parent.postMessage({ type: "error", message: String(error) }, "*");
  addEventListener("error", (event) => fail(event.message));
  addEventListener("unhandledrejection", (event) => fail(event.reason));
</script>
<script type="importmap">${JSON.stringify({ imports: IMPORTS })}</script>
<script type="module" src="${at("./frame.js")}"></script>
</head>
<body>
${code}
</body>
</html>`;

/** Popups stay inside the frame, so some examples need more room than their content. */
const heightOf = (example, reported = 80) =>
  `${Math.max(example.height ?? 80, Number(reported) || 0)}px`;

const make = (tag, className, ...children) => {
  const element = document.createElement(tag);
  if (className) element.className = className;
  element.append(...children);
  return element;
};

/** Makes the box of an example. `look` has the names of the theme and the color theme,
 * whether that is dark, and what the reader changed in them. */
export const makeBox = (example, look) => {
  let current = look;
  let frame;
  let next;
  let typing;
  const dark = new Compartment();
  const shade = () => (current.dark ? oneDark : []);

  const error = make("pre", "error");
  error.hidden = true;
  const result = make("div", "result");
  const original = make("div", "original");
  original.hidden = true;
  // What is for a phone shows as on one, also on a large screen.
  if (example.width)
    for (const one of [result, original]) one.style.maxWidth = `${example.width}px`;

  const showOriginal = () => {
    if (original.hidden) return original.replaceChildren();
    if (current.style || current.theme === "three-d" || !["light", "dark"].includes(current.color))
      return original.replaceChildren(make("div", "caption", "No original: this look is our own."));
    const view = make("iframe");
    view.title = `Original: ${example.title}`;
    const { theme, color } = current;
    const query = new URLSearchParams({ theme, color, example: example.original });
    view.src = `../originals/index.html?${query}`;
    original.replaceChildren(make("div", "caption", "Original"), make("div", "result", view));
  };

  // The old result stays until the new one is ready, so that typing does not make it flicker.
  const run = () => {
    next?.remove();
    error.hidden = true;
    next = make("iframe", "loading");
    next.title = `Result: ${example.title}`;
    next.setAttribute("sandbox", "allow-scripts allow-forms");
    next.srcdoc = page(editor.state.doc.toString(), current);
    result.append(next);
  };

  const editor = new EditorView({
    doc: example.code,
    extensions: [
      basicSetup,
      html(),
      dark.of(shade()),
      EditorView.contentAttributes.of({ "aria-label": `Code: ${example.title}` }),
      EditorView.updateListener.of((update) => {
        if (!update.docChanged) return;
        clearTimeout(typing);
        typing = setTimeout(run, TYPING_MS);
      }),
    ],
  });

  addEventListener("message", ({ source, data }) => {
    const view = [next, frame].find((one) => one && one.contentWindow === source);
    if (!view) {
      const shown = original.querySelector("iframe");
      if (shown && shown.contentWindow === source && data?.type === "height")
        shown.style.minHeight = heightOf(example, data.height);
      return;
    }
    if (data?.type === "height") view.style.minHeight = heightOf(example, data.height);
    if (data?.type === "error") {
      error.textContent = String(data.message);
      error.hidden = false;
    }
    if (data?.type === "ready" && view === next) {
      frame?.remove();
      frame = next;
      next = undefined;
      frame.classList.remove("loading");
      frame.contentWindow.postMessage(current, "*");
    }
  });

  const reset = make("cuttle-button", "", "Reset");
  reset.setAttribute("size", "small");
  reset.setAttribute("variant", "outline");
  reset.addEventListener("click", () =>
    editor.dispatch({ changes: { from: 0, to: editor.state.doc.length, insert: example.code } }),
  );

  const box = make(
    "div",
    // What needs the width of the page has its code below it.
    example.wide ? "box wide" : "box",
    make("div", "results", result, error, original),
    make("div", "code", editor.dom, reset),
  );
  run();

  return {
    element: box,
    /** Changes the theme of the result while it runs. Its state and the edited code stay. */
    setLook(changed) {
      current = changed;
      editor.dispatch({ effects: dark.reconfigure(shade()) });
      frame?.contentWindow?.postMessage(current, "*");
      showOriginal();
    },
    setOriginal(shown) {
      original.hidden = !shown || !example.original;
      showOriginal();
    },
  };
};
