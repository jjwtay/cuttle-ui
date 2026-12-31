/** Finds colors that the system did not choose. It runs in the page, so it uses nothing from here. */

/** What to look at: everything, or only the component at this place. */
export interface Place {
  readonly x: number;
  readonly y: number;
}

/**
 * The names of what has a color that the system did not choose, or a text that cannot be read. The
 * system chooses all colors by itself, except where a component has `forced-color-adjust: none`.
 */
export const wrongColors = (place: Place | null): string[] => {
  const NAMES =
    "Canvas CanvasText LinkText VisitedText ActiveText GrayText Highlight HighlightText ButtonFace ButtonText ButtonBorder Field FieldText Mark MarkText";
  /** Shows a color that a reader can choose, so that color is what it is about. */
  const SHOWS_A_COLOR = /^(?:area|knob|rail|sample|swatch|wheel)\b/;
  /** For a color that cannot be seen. Black ends with a 0 too. */
  const CLEAR = /^rgba\(.*, 0\)$|\/ 0\)$/;
  const sample = document.createElement("i");
  sample.style.setProperty("forced-color-adjust", "none");
  document.body.append(sample);
  const system = new Set(
    NAMES.split(" ").map((name) => {
      sample.style.color = name;
      return getComputedStyle(sample).color;
    }),
  );
  sample.remove();

  /** The component that something is drawn by. */
  const hosts = new Map<Element, Element>();
  const all = (root: ParentNode, host?: Element): Element[] =>
    [...root.querySelectorAll("*")].flatMap((one) => {
      if (host) hosts.set(one, host);
      return [one, ...(one.shadowRoot ? all(one.shadowRoot, one) : [])];
    });
  const everything = all(document.querySelector("main") ?? document);
  const parentOf = (one: Element): Element | null =>
    one.assignedSlot ?? one.parentElement ?? hosts.get(one) ?? null;
  const behind = (one: Element | null): string => {
    if (!one) return "rgb(255, 255, 255)";
    const { backgroundColor } = getComputedStyle(one);
    return CLEAR.test(backgroundColor) ? behind(parentOf(one)) : backgroundColor;
  };
  /** How well two colors can be told apart, of those that the page has. */
  const contrasts = new Map<string, number>();
  const contrast = (first: string, second: string): number => {
    const key = `${first} ${second}`;
    const known = contrasts.get(key);
    if (known !== undefined) return known;
    const [dark = 0, bright = 0] = [first, second]
      .map((color) => {
        const [red = 0, green = 0, blue = 0] = (color.match(/[\d.]+/g) ?? [])
          .map((part) => Number(part) / 255)
          .map((part) => (part <= 0.03928 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4));
        return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
      })
      .toSorted((a, b) => a - b);
    const ratio = (bright + 0.05) / (dark + 0.05);
    contrasts.set(key, ratio);
    return ratio;
  };
  /** The component at a place, with what is in it. */
  const at = ({ x, y }: Place): Element[] => {
    let one = document.elementFromPoint(x, y);
    while (one?.shadowRoot) {
      const inner = one.shadowRoot.elementFromPoint(x, y);
      if (!inner || inner === one) break;
      one = inner;
    }
    const host = one && (hosts.get(one) ?? one);
    return host ? [host, ...all(host), ...(host.shadowRoot ? all(host.shadowRoot, host) : [])] : [];
  };

  const wrong = (place ? at(place) : everything).flatMap((one) => {
    const style = getComputedStyle(one);
    const { width, height } = one.getBoundingClientRect();
    // A drawing keeps a color that is not that of the text around it.
    const isDrawing = one instanceof SVGGeometryElement;
    if (style.getPropertyValue("forced-color-adjust") !== "none" && !isDrawing) return [];
    if (width * height === 0 || style.visibility === "hidden") return [];
    const name = `${hosts.get(one)?.localName ?? "page"} ${one.getAttribute("part") ?? one.localName}`;
    const { backgroundColor, color, fill, stroke } = style;
    const found: string[] = [];
    const has = (what: string, value: string): void => {
      // A shadow and a gradient have a color among other things.
      const colors = value.match(/[a-z-]+\([^()]*\)/g) ?? (value === "none" ? [] : [value]);
      if (colors.some((part) => !system.has(part) && !CLEAR.test(part)))
        found.push(`${name}: ${what} ${value}`);
    };
    if (isDrawing) {
      // A pattern lies over a shape that has a color, and is looked at by itself.
      const paints = [stroke, fill].filter((paint) => !paint.startsWith("url("));
      for (const paint of paints) has("drawn", paint);
      const drawn = paints.filter((paint) => paint !== "none" && !CLEAR.test(paint));
      if (drawn.length > 0 && drawn.every((paint) => contrast(paint, behind(one)) < 3))
        found.push(`${name}: drawn with ${drawn.join(" and ")} on ${behind(one)}`);
      return found;
    }
    const isAColor = SHOWS_A_COLOR.test(one.getAttribute("part") ?? "");
    if (!isAColor) {
      has("background", backgroundColor);
      has("picture", style.backgroundImage);
    }
    has("shadow", style.boxShadow);
    for (const drawn of ["::before", "::after"]) {
      const { content, opacity, ...more } = getComputedStyle(one, drawn);
      if (content === "none" || content === "normal" || opacity === "0") continue;
      has(`${drawn} background`, more.backgroundColor);
      has(`${drawn} picture`, more.backgroundImage);
      has(`${drawn} shadow`, more.boxShadow);
    }
    const isText = [...one.childNodes].some(
      ({ nodeType, textContent }) => nodeType === Node.TEXT_NODE && textContent?.trim(),
    );
    if (!isText || one.localName === "style") return found;
    if (!isAColor) has("text", color);
    if (contrast(color, behind(one)) < 4.5) found.push(`${name}: ${color} on ${behind(one)}`);
    return found;
  });
  return [...new Set(wrong)];
};

/** The middle of one of each kind of thing that can be pressed, where the pointer reaches it. */
export const pressable = (): (Place & { readonly name: string })[] => {
  const all = (root: ParentNode): Element[] =>
    [...root.querySelectorAll("*")].flatMap((one) => [
      one,
      ...(one.shadowRoot ? all(one.shadowRoot) : []),
    ]);
  const seen = new Set<string>();
  return all(document.querySelector("main") ?? document).flatMap((one) => {
    const root = one.getRootNode();
    if (!(root instanceof ShadowRoot)) return [];
    const isPressable = one.matches("button, a, input, [role], [part='base'], [part='row']");
    const { left, top, width, height } = one.getBoundingClientRect();
    const [x, y] = [left + width / 2, top + height / 2];
    if (!isPressable || width * height === 0 || y > innerHeight || x > innerWidth) return [];
    const states = [...one.attributes, ...root.host.attributes]
      .filter(({ name }) => /^(?:aria-(?!label|control|describe|owns)|data-|variant)/.test(name))
      .filter(({ name }) => !/intent|value|time|index|column/.test(name))
      .map(({ name, value }) => `${name}=${value}`)
      .filter((state) => !/\d/.test(state));
    const name = [root.host.localName, one.getAttribute("part") ?? one.localName].join(" ");
    const kind = [name, ...states].join(" ");
    if (seen.has(kind)) return [];
    seen.add(kind);
    return [{ x, y, name }];
  });
};
