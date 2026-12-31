/** The color panel: a color to choose in one of several designs. */
import { CuttleElement } from "../element.js";
import { html, nothing } from "../lit.js";
import type { PropertyOptions } from "../lit.js";
import { SlotText } from "../slot-text.js";
import { codeRow, fieldOf } from "./code-row.js";
import { colorBase, colorForcedColors } from "./color-styles.js";
import { shownView } from "./color-view.js";
import type { ColorView } from "./color-view.js";
import { fromRgb, hexOf, readHex, rgbOf } from "./colors.js";
import type { Color } from "./colors.js";
import { takeColor } from "./dropper.js";
import { LABELS } from "./labels.js";
import type { ColorLabels } from "./labels.js";
import {
  familyNear,
  GRID_ACROSS,
  gridTiles,
  MIDDLE,
  SHADES,
  SWATCHES_ACROSS,
  swatchTiles,
} from "./palettes.js";
import type { Family, Tile } from "./palettes.js";
import { planeOf } from "./plane.js";
import { railOf } from "./rail.js";
import { readColor } from "./read-color.js";
import { swatchesFrom } from "./swatches.js";
import type { ColorSwatches } from "./swatches.js";
import { tilesOf } from "./tiles.js";

/** The attributes that every component with this panel has for it. */
export const COLOR_PROPERTIES: Readonly<Record<string, PropertyOptions>> = {
  colorView: { attribute: "color-view" },
  alpha: { type: Boolean },
  swatches: {},
  labels: { attribute: false },
};
/** The names above the sliders, which a page can replace. */
export const AMOUNTS = ["red", "green", "blue"] as const;

const solid = (color: Color): string => hexOf({ ...color, a: 1 });
const HUES = [0, 60, 120, 180, 240, 300, 360].map((h) => solid({ h, s: 1, v: 1, a: 1 })).join(", ");

/**
 * A color panel: chooses a color, and stays where it is. `color-view` says from what: an area, a few
 * ready colors, shades, a grid, a wheel or sliders. Its value is always such as `#2885fd`, or
 * `#2885fd80` with `alpha`.
 *
 * Events: `input` while something is dragged, and `change` when the reader has chosen.
 * Slots: `red`, `green` and `blue` for the names above the sliders, and `dropper-icon`.
 * Parts: `base`. Each design has some of these: `area` and `wheel` with a `knob`, `rail`, also
 * `rail-hue` and so on, `swatches`, `families`, `shades` and `grid` with a `swatch` for each color,
 * also `family`, `shade` or `cell`, and `swatch-selected`, and `amount` with a `number`. Below them
 * are `sample`, `code`, `dropper` and `dropper-icon`.
 */
export class CuttleColorPanel extends CuttleElement {
  static override properties: Readonly<Record<string, PropertyOptions>> = {
    value: {},
    label: {},
    ...COLOR_PROPERTIES,
  };

  /** The color, such as `#2885fd`. It can be set to every color that CSS knows. */
  declare value: string;
  /** Its name for a screen reader. */
  declare label: string;
  /** What a color is chosen from. Default: `area`. */
  declare colorView: ColorView;
  /** Whether a color can let something through. */
  declare alpha: boolean;
  /** Colors of the page. They replace ours in the design `swatches`, and are under some others. */
  declare swatches: ColorSwatches;
  /** The texts, in another language. */
  declare labels: Partial<ColorLabels>;

  protected override readonly component = "color-panel";
  protected override readonly componentStyles = {
    base: colorBase,
    forcedColors: colorForcedColors,
  };
  readonly #texts = new SlotText(this, AMOUNTS);
  /** The chosen color. Unlike its code it also has a hue when it is gray. */
  #color: Color | undefined;
  /** The family that the reader has opened. */
  #family: Family | undefined;
  /** Whether the reader has changed the value and is not ready yet. */
  #isChanging = false;

  constructor() {
    super();
    this.value = "";
    this.label = "";
    this.colorView = "area";
    this.alpha = false;
    this.swatches = "";
    this.labels = {};
  }

  /** Focuses the chosen color, or the first thing that chooses one. */
  override focus(options?: FocusOptions): void {
    void this.updateComplete.then(() =>
      this.shadowRoot?.querySelector<HTMLElement>('[tabindex="0"]')?.focus(options),
    );
  }

  #codeOf(color: Color): string {
    return this.alpha ? hexOf(color) : solid(color);
  }
  protected override willUpdate(changed: ReadonlyMap<PropertyKey, unknown>): void {
    super.willUpdate(changed);
    this.value ??= "";
    if (!changed.has("value") || (this.#color && this.#codeOf(this.#color) === this.value)) return;
    this.#color = readColor(this.value, this.#color);
    this.#family = undefined;
  }

  /** Takes another color, and tells the page. */
  #choose(change: Partial<Color>): void {
    const before = this.#color;
    const color = { h: 0, s: 1, v: 1, a: 1, ...before, ...change };
    this.#color = color;
    this.requestUpdate();
    const value = this.#codeOf(color);
    if (before && value === this.#codeOf(before)) return;
    this.value = value;
    this.#isChanging = true;
    this.#announce("input");
  }
  /** The reader has let it go. */
  readonly #done = (): void => {
    if (!this.#isChanging) return;
    this.#isChanging = false;
    this.#announce("change");
  };
  #announce(type: "input" | "change"): void {
    this.dispatchEvent(new Event(type, { bubbles: true, composed: type === "input" }));
  }
  /** What is not a color changes nothing, and the field shows again what it was. */
  #write(text: string): void {
    const color = readColor(text, this.#color);
    if (color) this.#choose(color);
    this.#done();
    this.requestUpdate();
  }

  get #texted(): ColorLabels {
    const labels = { ...LABELS, ...this.labels };
    const [red, green, blue] = AMOUNTS.map((name) => this.#texts.read(name, labels[name]));
    return { ...labels, ...(red && green && blue ? { red, green, blue } : {}) };
  }
  protected override render(): unknown {
    const view = shownView(this.colorView);
    const isEmpty = this.#color === undefined;
    return html`<div
      part="base"
      role="group"
      aria-label=${this.label || nothing}
      data-view=${view}
      ?data-empty=${isEmpty}
    >
      ${this.#draw(view, this.#texted)}
    </div>`;
  }
  #draw(view: ColorView, labels: ColorLabels): unknown {
    const color = this.#color ?? { h: 0, s: 1, v: view === "sliders" ? 0 : 1, a: 1 };
    const opacity = this.alpha ? this.#opacity(color, labels) : nothing;
    const own = this.#ownSwatches();
    const swatches = (tiles: readonly Tile[]): unknown =>
      this.#tiles({ part: "swatches", tiles, across: SWATCHES_ACROSS, label: labels.colors });
    if (view === "swatches") return [swatches(own.length > 0 ? own : swatchTiles(labels)), opacity];
    if (view === "shades") return [this.#shades(labels), opacity];
    if (view === "grid")
      return [
        this.#tiles({
          part: "grid",
          kind: "cell",
          tiles: gridTiles(labels),
          across: GRID_ACROSS,
          label: labels.colors,
        }),
        opacity,
      ];
    const code = codeRow({
      value: this.#color ? this.#codeOf(this.#color) : "",
      labels,
      write: (text) => this.#write(text),
      take: this.#take,
    });
    const more = own.length > 0 ? swatches(own) : nothing;
    if (view === "wheel") return [this.#wheel(color, labels), opacity, code, more];
    if (view === "sliders") return [this.#amounts(color, labels), opacity, code, more];
    return [this.#area(color, labels), opacity, code, more];
  }
  readonly #take = async (): Promise<void> => {
    const code = await takeColor();
    if (code) this.#write(code);
  };

  #ownSwatches(): readonly Tile[] {
    return swatchesFrom(this.swatches).flatMap(({ value, label }) => {
      const color = readColor(value);
      if (!color) return [];
      const code = this.#codeOf(color);
      return [{ value: code, name: label ?? code }];
    });
  }
  #tiles(options: Omit<Parameters<typeof tilesOf>[0], "isChosen" | "choose">): unknown {
    const color = this.#color;
    return tilesOf({
      ...options,
      // A solid one stays chosen with another opacity.
      isChosen: ({ value }) =>
        color !== undefined && [solid(color), this.#codeOf(color)].includes(value),
      choose: ({ value }) => this.#press(value),
    });
  }
  #press(code: string): void {
    const color = readHex(code, this.#color);
    if (!color) return;
    this.#choose({ ...color, a: color.a < 1 ? color.a : (this.#color?.a ?? 1) });
    this.#done();
  }
  #shades(labels: ColorLabels): unknown {
    const color = this.#color;
    const code = color && solid(color);
    const isOf = ({ shades }: Family): boolean => shades.some(({ value }) => value === code);
    const open =
      SHADES.find(isOf) ?? this.#family ?? (color ? familyNear(color) : (SHADES[0] as Family));
    const at = open.shades.findIndex(({ value }) => value === code);
    const nameOf = ({ name }: Family): string => labels[name];
    const families = SHADES.map((family) => ({
      name: nameOf(family),
      value: family.shades[MIDDLE]?.value ?? "",
    }));
    return [
      tilesOf({
        part: "families",
        kind: "family",
        tiles: families,
        across: 6,
        label: labels.colors,
        isChosen: ({ name }) => color !== undefined && name === nameOf(open),
        choose: (tile) => {
          const family = SHADES[families.indexOf(tile)];
          if (!family) return;
          this.#family = family;
          // The same shade of the other color.
          this.#press(family.shades[at < 0 ? MIDDLE : at]?.value ?? tile.value);
        },
      }),
      this.#tiles({
        part: "shades",
        kind: "shade",
        tiles: open.shades.map(({ step, value }) => ({
          value,
          name: `${nameOf(open)} ${step}`,
          text: String(step),
        })),
        across: 5,
        label: `${labels.shades}: ${nameOf(open)}`,
      }),
    ];
  }

  #opacity(color: Color, labels: ColorLabels): unknown {
    return railOf({
      name: "opacity",
      label: labels.opacity,
      max: 100,
      unit: "%",
      at: color.a,
      colors: `transparent, ${solid(color)}`,
      color: solid(color),
      moved: (a) => this.#choose({ a }),
      done: this.#done,
    });
  }
  #area(color: Color, labels: ColorLabels): unknown {
    const { h, s, v } = color;
    const hue = solid({ h, s: 1, v: 1, a: 1 });
    return [
      planeOf({
        part: "area",
        axes: [
          { label: labels.saturation, max: 100, unit: "%", value: s * 100, step: 1 },
          { label: labels.brightness, max: 100, unit: "%", value: v * 100, step: 1 },
        ],
        at: [s, 1 - v],
        look: `--_hue: ${hue}`,
        color: solid(color),
        pointedAt: (x, y) => this.#choose({ s: x, v: 1 - y }),
        set: (axis, value) => this.#choose(axis === 0 ? { s: value / 100 } : { v: value / 100 }),
        done: this.#done,
      }),
      railOf({
        name: "hue",
        label: labels.hue,
        max: 360,
        unit: "°",
        at: h / 360,
        colors: HUES,
        color: hue,
        moved: (at) => this.#choose({ h: at * 360 }),
        done: this.#done,
      }),
    ];
  }
  #wheel(color: Color, labels: ColorLabels): unknown {
    const { h, s, v } = color;
    const angle = (h * Math.PI) / 180;
    return [
      planeOf({
        part: "wheel",
        axes: [
          { label: labels.hue, max: 360, unit: "°", value: h, step: 3, isRound: true },
          { label: labels.saturation, max: 100, unit: "%", value: s * 100, step: 1 },
        ],
        at: [0.5 + (s * Math.cos(angle)) / 2, 0.5 + (s * Math.sin(angle)) / 2],
        look: `--_dark: ${1 - v}`,
        color: solid(color),
        pointedAt: (x, y) => {
          const [across, down] = [2 * x - 1, 2 * y - 1];
          const turned = (Math.atan2(down, across) * 180) / Math.PI;
          this.#choose({ h: (turned + 360) % 360, s: Math.min(1, Math.hypot(across, down)) });
        },
        set: (axis, value) => this.#choose(axis === 0 ? { h: value } : { s: value / 100 }),
        done: this.#done,
      }),
      railOf({
        name: "brightness",
        label: labels.brightness,
        max: 100,
        unit: "%",
        at: v,
        colors: `#000, ${solid({ h, s, v: 1, a: 1 })}`,
        color: solid(color),
        moved: (at) => this.#choose({ v: at }),
        done: this.#done,
      }),
    ];
  }
  #amounts(color: Color, labels: ColorLabels): unknown {
    const rgb = rgbOf(color);
    return AMOUNTS.map((name, index) => {
      const amount = rgb[index] ?? 0;
      const withAmount = (other: number): Color => {
        const [red, green, blue] = rgb.map((one, at) => (at === index ? other : one));
        return fromRgb([red ?? 0, green ?? 0, blue ?? 0], color.a, color);
      };
      const typed = (text: string): void => {
        const number = Number(text);
        if (/^\d+$/.test(text.trim()) && number <= 255) this.#choose(withAmount(number));
        this.#done();
        this.requestUpdate();
      };
      return html`<div class="amount">
        <span part="amount" aria-hidden="true"
          ><slot name=${name} @slotchange=${this.#texts.changed}>${labels[name]}</slot></span
        >
        ${railOf({
          name,
          label: labels[name],
          max: 255,
          unit: "",
          at: amount / 255,
          colors: `${solid(withAmount(0))}, ${solid(withAmount(255))}`,
          color: solid(color),
          moved: (at) => this.#choose(withAmount(Math.round(at * 255))),
          done: this.#done,
        })}
        ${fieldOf("number", this.#color ? String(amount) : "", labels[name], typed)}
      </div>`;
    });
  }
}
