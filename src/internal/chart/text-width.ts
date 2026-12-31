/** How wide a text is, without putting it in the page. */

let context: CanvasRenderingContext2D | null | undefined;

/** Measures in the font of an element. */
export const measurerFor = (element: Element): ((text: string) => number) => {
  context ??= document.createElement("canvas").getContext("2d");
  const { fontStyle, fontWeight, fontSize, fontFamily } = getComputedStyle(element);
  const font = `${fontStyle} ${fontWeight} ${fontSize} ${fontFamily}`;
  return (text) => {
    if (!context) return text.length * 7;
    context.font = font;
    return context.measureText(text).width;
  };
};
