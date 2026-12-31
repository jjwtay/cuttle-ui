/** Colors to press, in rows. The arrow keys go through them, and Tab goes to one of them. */
import { html, nothing } from "../lit.js";
import { inkOn, isFaint, readHex } from "./colors.js";
import type { Tile } from "./palettes.js";
import { tileAfter } from "./tile-keys.js";

/** Which colors there are, and what a press does. */
export interface TilesOptions {
  /** The name of the part around them. */
  readonly part: "swatches" | "families" | "shades" | "grid";
  /** What each of them is besides a `swatch`. */
  readonly kind?: "family" | "shade" | "cell";
  /** The name of all together. */
  readonly label: string;
  readonly tiles: readonly Tile[];
  readonly across: number;
  /** Whether it is the color that is chosen. */
  readonly isChosen: (tile: Tile) => boolean;
  readonly choose: (tile: Tile) => void;
}

const optionsIn = (list: Element): readonly HTMLElement[] => [
  ...list.querySelectorAll<HTMLElement>('[role="option"]'),
];

/** The colors. */
export const tilesOf = ({
  part,
  kind,
  label,
  tiles,
  across,
  isChosen,
  choose,
}: TilesOptions): unknown => {
  const chosen = tiles.findIndex(isChosen);
  const keyPressed = (event: KeyboardEvent): void => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const list = event.currentTarget as HTMLElement;
    const options = optionsIn(list);
    const current = options.indexOf(event.target as HTMLElement);
    const tile = tiles[current];
    if (!tile) return;
    const { key } = event;
    if (key === "Enter" || key === " ") choose(tile);
    else {
      const rtl = getComputedStyle(list).direction === "rtl";
      const next = options[tileAfter(key, { current, count: tiles.length, across, rtl }) ?? -1];
      if (!next && !key.startsWith("Arrow")) return;
      next?.focus();
    }
    event.preventDefault();
  };
  const option = (tile: Tile, index: number): unknown => {
    const color = readHex(tile.value);
    const isSelected = index === chosen;
    return html`<div
      part="swatch${kind ? ` ${kind}` : ""}${isSelected ? " swatch-selected" : ""}"
      role="option"
      tabindex=${index === Math.max(chosen, 0) ? 0 : -1}
      aria-label=${tile.name}
      aria-selected=${String(isSelected)}
      title=${tile.name}
      ?data-faint=${color && isFaint(color)}
      style="--_color: ${tile.value}; --_ink: ${color ? inkOn(color, tile.text ? 4.5 : 3) : ""}"
      @click=${() => choose(tile)}
    >
      ${tile.text ?? nothing}
    </div>`;
  };
  return html`<div
    part=${part}
    role="listbox"
    aria-label=${label}
    style="--_across: ${across}"
    @keydown=${keyPressed}
  >
    ${tiles.map(option)}
  </div>`;
};
