import { readFileSync } from "node:fs";

import { expect, it } from "vitest";

const path: string = "../demo/playground/report.js";
const { reportAddress } = (await import(path)) as {
  reportAddress: (about: Readonly<Record<string, unknown>>) => string;
};
const { searchParams, origin, pathname } = new URL(
  reportAddress({
    component: "Text field",
    theme: "Tailwind (shadcn/ui)",
    browser: "Firefox & others",
    state: {
      component: "text-field",
      theme: "shadcn",
      color: "dark",
      original: true,
      section: "text-field-basic",
    },
  }),
);

it("fills in what is shown", () => {
  expect(origin + pathname).toBe("https://github.com/jjwtay/cuttle-ui/issues/new");
  expect(searchParams.get("component")).toBe("Text field");
  expect(searchParams.get("theme")).toBe("Tailwind (shadcn/ui), dark");
  expect(searchParams.get("browser")).toBe("Firefox & others");
  expect(searchParams.get("link")).toBe(
    "https://jjwtay.github.io/cuttle-ui/demo/playground/index.html?component=text-field&theme=shadcn&color=dark&original=#text-field-basic",
  );
});

it("only fills in fields that the form has, and that GitHub can fill in", () => {
  const form = readFileSync(`.github/ISSUE_TEMPLATE/${searchParams.get("template")}`, "utf8");
  const inputs = [...form.matchAll(/- type: input\n\s+id: (\w+)/g)].map(([, id]) => id);
  const filled = [...searchParams.keys()].filter((key) => key !== "template" && key !== "title");
  expect(filled.toSorted()).toEqual(inputs.toSorted());
});
