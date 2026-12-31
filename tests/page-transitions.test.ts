/** The code in the guide about going from page to page is that of its demo, which runs. */
import { readFileSync } from "node:fs";

import { expect, it } from "vitest";

const DEMO = "demo/playground/transitions";
const guide = readFileSync("docs/page-transitions.md", "utf8");
const codeOf = (language: string): readonly string[] =>
  [...guide.matchAll(new RegExp(`^\`\`\`${language}\\n([\\s\\S]*?)^\`\`\``, "gm"))].map(
    ([, code = ""]) => code.trim(),
  );

it("shows the CSS that the demo uses", () => {
  const css = readFileSync(`${DEMO}/transitions.css`, "utf8");
  // What is for pages that load is not in the demo.
  const blocks = codeOf("css").filter((block) => !block.includes("@view-transition {"));
  expect(blocks).toHaveLength(3);
  for (const block of blocks) expect(css).toContain(block);
});

it("shows the function that the demo uses", () => {
  const [code = ""] = codeOf("js");
  expect(readFileSync(`${DEMO}/change-page.js`, "utf8").trim()).toBe(code);
});
