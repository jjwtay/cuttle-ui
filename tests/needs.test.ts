/** Every widget that needs an optional dependency says so, everywhere where a reader meets it. */
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { describe, expect, it } from "vitest";

const read = (path: string): string => readFileSync(path, "utf8");
const { peerDependencies, peerDependenciesMeta } = JSON.parse(read("package.json")) as {
  readonly peerDependencies: Readonly<Record<string, string>>;
  readonly peerDependenciesMeta: Readonly<Record<string, { readonly optional: boolean }>>;
};
const OPTIONAL = Object.keys(peerDependencies);

/** The optional dependencies that a module imports, also by way of others. Types do not count. */
const neededBy = (entry: string): readonly string[] => {
  const seen = new Set<string>();
  const found = new Set<string>();
  const visit = (file: string): void => {
    if (seen.has(file)) return;
    seen.add(file);
    for (const [, name = ""] of read(file).matchAll(
      /^(?:import|export)\s+(?!type\b)(?:[^"';]*?\bfrom\s+)?"([^"]+)";/gm,
    )) {
      if (name.startsWith(".")) visit(join(dirname(file), name.replace(/\.js$/, ".ts")));
      else if (OPTIONAL.includes(name)) found.add(name);
    }
  };
  visit(entry);
  return [...found].toSorted();
};

const [examples, needs]: readonly string[] = ["examples.js", "needs.js"].map(
  (name) => `../demo/playground/${name}`,
);
const { COMPONENTS } = (await import(examples ?? "")) as {
  readonly COMPONENTS: readonly { readonly name: string; readonly needs?: readonly string[] }[];
};
const { FILES } = (await import(needs ?? "")) as {
  readonly FILES: Readonly<Record<string, string>>;
};
const needing = COMPONENTS.map(({ name }) => ({
  name,
  packages: neededBy(`src/${name}.ts`),
})).filter(({ packages }) => packages.length > 0);

it("has dependencies that nobody has to install", () => {
  expect(OPTIONAL.toSorted()).toEqual(["d3-array", "d3-shape"]);
  expect(OPTIONAL.every((name) => peerDependenciesMeta[name]?.optional)).toBe(true);
});

it("marks the widgets that need one in the playground, and no others", () => {
  const marked = COMPONENTS.filter((one) => one.needs).map((one) => ({
    name: one.name,
    packages: one.needs?.toSorted(),
  }));
  expect(marked).toEqual(needing);
  expect(needing.map(({ name }) => name)).toContain("chart");
});

describe.each(needing)("$name", ({ name, packages }) => {
  it.each(["README.md", "docs/charts.md"])("is marked in %s", (file) => {
    const row = read(file)
      .split("\n")
      .find((line) => line.startsWith(`| \`<cuttle-${name}>\``) && line.includes("npm install"));
    for (const one of packages) expect(row).toContain(one);
  });

  it("is marked in its own description", () => {
    const text = read(`src/internal/${name}/${name}.ts`);
    const [, own = ""] = /\/\*\*((?:(?!\*\/).)*)\*\/\nexport class/s.exec(text) ?? [];
    expect(own).toContain("**Needs");
    for (const one of packages) expect(own).toContain(`\`${one}\``);
  });
});

it("has a file for the import map for each one, and for what they need themselves", () => {
  for (const name of OPTIONAL) expect(FILES).toHaveProperty([name]);
  for (const path of Object.values(FILES)) {
    expect(existsSync(path), path).toBe(true);
    const names = [...read(path).matchAll(/^import .*? from ['"]([^'"]+)['"]/gm)].map(
      ([, name]) => name,
    );
    for (const name of names) expect(FILES).toHaveProperty([name ?? ""]);
  }
  const guides = ["README.md", "docs/charts.md"].map(read);
  for (const path of Object.values(FILES))
    for (const guide of guides) expect(guide).toContain(`"/${path}"`);
});
