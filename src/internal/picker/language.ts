/** The language that a component writes in. */

/** The one that was given, or that of the page, or that of the browser. */
export const languageOf = (element: Element, wanted: string): string => {
  const candidates = [wanted, element.closest("[lang]")?.getAttribute("lang"), navigator.language];
  for (const candidate of candidates) {
    if (!candidate) continue;
    try {
      const [known] = Intl.getCanonicalLocales(candidate);
      if (known) return known;
    } catch {
      // Not a language, so the next one.
    }
  }
  return "en";
};
