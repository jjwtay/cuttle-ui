/**
 * The only module that imports Lit. The build bundles Lit into it, so that nobody has to install
 * it, and gives it types of our own, so that our published types do not need those of Lit.
 */
import {
  html as litHtml,
  LitElement as OriginalLitElement,
  nothing as litNothing,
  render as litRender,
  svg as litSvg,
} from "lit";
import { guard as litGuard } from "lit/directives/guard.js";
import { live as litLive } from "lit/directives/live.js";

/** How one reactive property behaves. */
export interface PropertyOptions {
  readonly type?: unknown;
  readonly attribute?: string | boolean;
  readonly reflect?: boolean;
  /** Do not write the default value to the attribute. */
  readonly useDefault?: boolean;
  /** Has no attribute. */
  readonly state?: boolean;
}

/** The part of `LitElement` that Cuttle uses. */
declare class LitElementShape extends HTMLElement {
  static properties: Readonly<Record<string, PropertyOptions>>;
  static shadowRootOptions: ShadowRootInit;
  static get observedAttributes(): string[];
  /** Resolves when the element has rendered all changes. */
  readonly updateComplete: Promise<boolean>;
  /** Whether it has rendered before. */
  readonly hasUpdated: boolean;
  /** Renders again soon. */
  requestUpdate(name?: PropertyKey, old?: unknown, options?: PropertyOptions): void;
  connectedCallback(): void;
  disconnectedCallback(): void;
  attributeChangedCallback(name: string, old: string | null, value: string | null): void;
  protected createRenderRoot(): HTMLElement | DocumentFragment;
  /** Called before each time it renders. */
  protected willUpdate(changed: ReadonlyMap<PropertyKey, unknown>): void;
  protected render(): unknown;
  /** Called after each time it has rendered. */
  protected updated(changed: ReadonlyMap<PropertyKey, unknown>): void;
}

// The casts narrow what Lit exports to the types above, which is the purpose of this module.
export const LitElement: typeof LitElementShape =
  OriginalLitElement as unknown as typeof LitElementShape;

/** Makes a template. */
export const html: (strings: TemplateStringsArray, ...values: readonly unknown[]) => unknown =
  litHtml;

/** Makes a template for a part of an `<svg>`. */
export const svg: (strings: TemplateStringsArray, ...values: readonly unknown[]) => unknown =
  litSvg;

/** Renders in an element that a component manages by itself. */
export const render: (template: unknown, container: HTMLElement) => void = (
  template,
  container,
) => {
  litRender(template, container);
};

/** Removes an attribute, or renders nothing. */
export const nothing: unknown = litNothing;

/** Sets a property when the element has another value, also when a reader changed it. */
export const live: (value: unknown) => unknown = litLive;

/** Only makes a template again when one of these values is another one. */
export const guard = (values: readonly unknown[], template: () => unknown): unknown =>
  litGuard([...values], template);
