/** A small static server for the playground. It builds nothing: the files are sent as they are. */
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer } from "node:http";
import type { Server } from "node:http";
import { extname, join, normalize, sep } from "node:path";
import process from "node:process";

const TYPES: Readonly<Record<string, string>> = {
  ".css": "text/css",
  ".html": "text/html",
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".json": "application/json",
  ".map": "application/json",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
};
/** The only folders that are sent. */
const FOLDERS = ["demo", "dist", "docs", "node_modules"];

/** Starts a server for the files of the repository, on this computer only. */
export function serve(root: string, port: number): Promise<Server> {
  const server = createServer((request, response) => {
    const send = async (): Promise<void> => {
      const url = new URL(request.url ?? "/", "http://localhost");
      if (url.pathname === "/") {
        response.writeHead(302, { location: "/demo/playground/" }).end();
        return;
      }
      const path = normalize(decodeURIComponent(url.pathname));
      const file = join(root, path.endsWith(sep) ? join(path, "index.html") : path);
      const type = TYPES[extname(file)];
      const allowed = FOLDERS.some((folder) => file.startsWith(join(root, folder) + sep));
      if (!allowed || !type || !(await stat(file)).isFile()) throw new Error("Not found");
      response.writeHead(200, {
        "content-type": `${type}; charset=utf-8`,
        "cache-control": "no-cache",
        // The examples run in sandboxed frames, which count as another site.
        "access-control-allow-origin": "*",
      });
      createReadStream(file).pipe(response);
    };
    send().catch(() => response.writeHead(404).end("Not found"));
  });
  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, "127.0.0.1", () => resolve(server));
  });
}

if (process.argv[1] === import.meta.filename) {
  const port = Number(process.env["PORT"] ?? 4173);
  await serve(join(import.meta.dirname, ".."), port);
  console.log(`The playground is at http://localhost:${port}/`);
}
