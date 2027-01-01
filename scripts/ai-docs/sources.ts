/** What the docs for AI are made of: the reference and the examples of the playground, and our code. */
import { globSync, readFileSync } from "node:fs";
import { join } from "node:path";

/** A name, with what it takes and what it means. */
export type Described = Readonly<Record<string, readonly [type: string, text: string]>>;
/** A name with what it means. */
export type Named = Readonly<Record<string, string>>;

/** What a tag has. */
export interface TagReference {
  readonly attributes?: Described;
  readonly properties?: Described;
  readonly events?: Named;
  readonly slots?: Named;
  readonly parts?: Named;
  readonly states?: Named;
}
/** An example in the playground. */
export interface Example {
  readonly title: string;
  readonly text?: string;
  readonly code: string;
}
/** A component in the playground. */
export interface Component {
  readonly name: string;
  readonly title: string;
  readonly category: string;
  readonly text?: string;
  /** The packages that an app installs for it. */
  readonly needs?: readonly string[];
  /** The smaller tags that come with it. */
  readonly tags?: readonly string[];
  readonly examples: readonly Example[];
}
/** What a component cannot do for every reader. */
export interface Gap {
  /** Who has the problem. */
  readonly who: string;
  /** What does not work. */
  readonly what: string;
  /** What an app does about it. */
  readonly instead: string;
}
/** A public method of a component. */
export interface Method {
  readonly name: string;
  readonly text: string;
}

/** The root of the repository. */
export const ROOT: string = join(import.meta.dirname, "../..");

const playground = (name: string): Promise<unknown> => import(join(ROOT, "demo/playground", name));
/** What every tag has. Tests check that nothing is missing. */
export const { REFERENCE } = (await playground("reference.js")) as {
  readonly REFERENCE: Readonly<Record<string, TagReference>>;
};
/** The gaps of each component that has any. */
export const { GAPS } = (await playground("gaps.js")) as {
  readonly GAPS: Readonly<Record<string, readonly Gap[]>>;
};
/** All components, and the groups that they are in. */
export const { COMPONENTS, CATEGORIES } = (await playground("examples.js")) as {
  readonly COMPONENTS: readonly Component[];
  readonly CATEGORIES: readonly string[];
};

/** The tags of a component: its own first, and then the smaller ones that come with it. */
export const tagsOf = (name: string): readonly string[] => {
  const { tags = [] } = COMPONENTS.find((one) => one.name === name) ?? {};
  return [...new Set([`cuttle-${name}`, ...tags])];
};

interface Class {
  readonly parent: string;
  readonly methods: readonly Method[];
}
/** Called by the browser or by Lit, and not by a page. */
const NOT_FOR_PAGES = /Callback$|^(?:requestUpdate|themeChanged|focus|click|constructor)$/;
const oneLine = (comment: string): string => comment.replace(/\s*\n\s*\*?\s*/g, " ").trim();

/** Every class of ours by name, with the methods that have a comment. */
const classes: ReadonlyMap<string, Class> = new Map(
  globSync(join(ROOT, "src/internal/**/*.ts")).flatMap((file) => {
    const parts = readFileSync(file, "utf8").split(/^export (?:abstract )?class /m);
    return parts.slice(1).flatMap((text): readonly (readonly [string, Class])[] => {
      const [, name, parent] = /^(\w+)(?:<[^>]*>)? extends (\w+)/.exec(text) ?? [];
      if (!name || !parent) return [];
      const [body = ""] = text.split(/^\}/m);
      const methods = [
        ...body.matchAll(/^ {2}\/\*\*((?:(?!\*\/)[^])*)\*\/\n {2}(?:async )?([a-z]\w*)\(/gm),
      ]
        .map(([, comment = "", method = ""]) => ({ name: method, text: oneLine(comment) }))
        .filter((method) => !NOT_FOR_PAGES.test(method.name));
      return [[name, { parent, methods }]];
    });
  }),
);
/** What every field has is on the start page. */
const FIELDS = "FormControl";

/** The methods of a tag that a page can call, also those that it shares with other components. */
export const methodsOf = (tag: string): readonly Method[] => {
  const found = new Map<string, Method>();
  let name = tag.replace(/(?:^|-)(\w)/g, (_, letter: string) => letter.toUpperCase());
  for (let one = classes.get(name); one && name !== FIELDS; one = classes.get(name)) {
    for (const method of one.methods) if (!found.has(method.name)) found.set(method.name, method);
    name = one.parent;
  }
  return [...found.values()];
};
