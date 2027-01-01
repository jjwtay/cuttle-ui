/**
 * What the examples load. Here, each frame loads the files themselves, with an import map. On the site
 * they are in one download, which the page gives to every frame: see `scripts/playground-files.ts`.
 */
import { FILES } from "./needs.js";

const at = (path) => new URL(path, import.meta.url).href;
const FONTS = Object.fromEntries(
  [400, 500].map((weight) => [
    weight,
    at(`../../node_modules/@fontsource/roboto/files/roboto-latin-${weight}-normal.woff2`),
  ]),
);
/** What stands for a file in the code of a frame, until the frame has it. */
const nameIn = (file) => `cuttle-file:${file}`;

const single = () => ({
  imports: {
    "cuttle-ui/": at("../../dist/"),
    ...Object.fromEntries(Object.entries(FILES).map(([name, path]) => [name, at(`../../${path}`)])),
  },
  frame: at("./frame.js"),
  fonts: FONTS,
});
const arrived = async (request) => {
  const response = await request;
  if (!response.ok) throw new Error(`${response.status}: ${response.url}`);
  return response;
};
const load = async (download) => {
  const [{ imports, files }, ...fonts] = await Promise.all([
    arrived(download).then((response) => response.json()),
    ...Object.entries(FONTS).map(async ([weight, url]) => [
      weight,
      await (await arrived(fetch(url))).blob(),
    ]),
  ]);
  const code = Object.entries(files).map(([name, text]) => [
    name,
    new Blob([text], { type: "text/javascript" }),
  ]);
  return {
    imports: Object.fromEntries(
      Object.entries(imports).map(([name, file]) => [name, nameIn(file)]),
    ),
    frame: nameIn("frame.js"),
    fonts: Object.fromEntries(fonts.map(([weight]) => [weight, nameIn(`font-${weight}`)])),
    given: Object.fromEntries([
      ...code,
      ...fonts.map(([weight, blob]) => [`font-${weight}`, blob]),
    ]),
  };
};

/** The page on the site starts its download before this script is there. */
const download = globalThis.cuttleFiles;
/** The imports, the first script and the fonts of a frame, and the files to give it, if any. */
export const files = download ? load(download).catch(single) : Promise.resolve(single());

/** The page of a frame that gets its files. It asks for them, and then becomes the example. */
export const WAITING = `<!doctype html><script>
addEventListener("message", ({ source, data }) => {
  if (source !== parent) return;
  const page = data.page.replace(/cuttle-file:([\\w./-]+)/g, (_, name) => {
    data.urls ??= {};
    return (data.urls[name] ??= URL.createObjectURL(data.given[name]));
  });
  document.open();
  document.write(page);
  document.close();
}, { once: true });
parent.postMessage({ type: "waiting" }, "*");
</script>`;
