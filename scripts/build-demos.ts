/** Installs and builds the demos, each with the tools of its own framework. */
import { spawn } from "node:child_process";
import { join } from "node:path";

export const DEMOS = ["react", "angular", "vue", "svelte"] as const;

const run = (folder: string, args: readonly string[]): Promise<void> =>
  new Promise((resolve, reject) => {
    const child = spawn("npm", args, { cwd: folder, stdio: "inherit" });
    child.once("error", reject);
    child.once("exit", (code) =>
      code === 0 ? resolve() : reject(new Error(`npm ${args.join(" ")} failed in ${folder}`)),
    );
  });

await Promise.all(
  DEMOS.map(async (name) => {
    const folder = join(import.meta.dirname, "../demo", name);
    await run(folder, ["install", "--no-audit", "--no-fund"]);
    await run(folder, ["run", "build"]);
  }),
);
