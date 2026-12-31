/** Checks that the published files work in a browser with an import map and nothing else. */
import { existsSync, globSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import process from "node:process";

/** The types for React need the types of React. No code does. Who uses a chart installs d3. */
const ALLOWED: Readonly<Record<string, readonly string[]>> = {
  "dist/react.d.ts": ["react"],
  "dist/internal/d3-array.js": ["d3-array"],
  "dist/internal/d3-shape.js": ["d3-shape"],
};

/** What is wrong with a published file: imports that a browser cannot find, or Node.js globals. */
export function problemsOf(text: string, allowed: readonly string[] = []): readonly string[] {
  // Without white space, which a name never has, but an error text such as `from" must be` does.
  const specifiers = [
    ...text.matchAll(/(?<!["'])\b(?:from|import)\s*\(?\s*["']([^"'\s]+)["']/g),
  ].map((match) => match[1] ?? "");
  return [
    ...specifiers
      .filter((specifier) => !/^\.{1,2}\/.*\.js$/.test(specifier) && !allowed.includes(specifier))
      .map((specifier) => `imports "${specifier}"`),
    ...(/\bprocess\.env\b/.test(text) ? ["uses process.env"] : []),
  ];
}

/** Whether there are comments left, apart from licenses. Those in the text of a CSS rule stay. */
export const hasComments = (text: string): boolean =>
  /^[ \t]*(?:\/\/(?!# source)|\/\*\*(?!\s*\*?\s*@license))/m.test(text);

/** Whether a statement still has a line of its own. The CSS in a file keeps its lines. */
export const isMinified = (text: string): boolean =>
  !/(?:^|\n)[ \t]*(?:import \{|export const \w+ =|const \w+ =|return\b)/.test(text);

if (process.argv[1] === import.meta.filename) {
  const problems: string[] = [];
  for (const file of globSync("dist/**/*.{js,d.ts}")) {
    const text = readFileSync(file, "utf8");
    problems.push(...problemsOf(text, ALLOWED[file]).map((problem) => `${file} ${problem}`));
    if (file.endsWith(".js") && hasComments(text)) problems.push(`${file} has comments`);
    if (file.endsWith(".js") && !isMinified(text)) problems.push(`${file} is not minified`);
    for (const [, path] of text.matchAll(/\bfrom\s*["'](\.[^"']+)["']/g))
      if (path && !existsSync(resolve(dirname(file), path)))
        problems.push(`${file} imports ${path}, which does not exist`);
  }
  const { exports } = JSON.parse(readFileSync("package.json", "utf8")) as {
    exports: Record<string, Record<string, string>>;
  };
  for (const path of Object.values(exports).flatMap((entry) => Object.values(entry)))
    if (!existsSync(path)) problems.push(`package.json exports ${path}, which does not exist`);
  if (problems.length > 0) {
    console.error(problems.join("\n"));
    process.exitCode = 1;
  }
}
