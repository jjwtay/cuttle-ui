/** The skeleton: a gray shape in the place of something that is still loading. */
import { CuttleElement } from "../element.js";
import { html } from "../lit.js";
import type { PropertyOptions } from "../lit.js";

const base = `
  :host { display: block; }
  :host([shape="circle"]) { width: 40px; height: 40px; }
  :host([shape="box"]) { height: 120px; }
  [part="base"] {
    display: block;
    width: 100%;
    height: 100%;
    background-color: color-mix(in srgb, var(--cuttle-color-on-surface) 11%, transparent);
  }
  [data-shape="text"] { height: 1em; margin-block: 0.25em; }
  [data-shape="circle"] { border-radius: 50%; }
  @keyframes skeleton-pulse { 50% { opacity: 0.4; } }
  @media (prefers-reduced-motion: reduce) { [part="base"], [part="base"]::after { animation: none !important; } }
`;

/** What a skeleton stands for. */
export type SkeletonShape = "text" | "circle" | "box";

/**
 * A skeleton. Set its size with CSS. A screen reader does not see it, so mark what is loading with
 * `aria-busy`. Part: `base`.
 */
export class CuttleSkeleton extends CuttleElement {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    shape: { reflect: true, useDefault: true },
  };

  /** Default: `text`. */
  declare shape: SkeletonShape;

  protected override readonly component = "skeleton";
  protected override readonly componentStyles = {
    base,
    forcedColors: `[part="base"] { border: 1px solid GrayText; }`,
  };

  constructor() {
    super();
    this.shape = "text";
    this.attachInternals().ariaHidden = "true";
  }
  protected override render(): unknown {
    return html`<span part="base" data-shape=${this.shape}></span>`;
  }
}
