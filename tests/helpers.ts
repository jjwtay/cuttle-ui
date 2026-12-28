/** What the browser tests share. */

/** Puts markup in the page, and returns the first element of it when all have rendered. */
export const mount = async <T extends HTMLElement>(html: string, selector?: string): Promise<T> => {
  document.body.innerHTML = html;
  for (const element of document.body.querySelectorAll("*")) await rendered(element);
  const element = document.body.querySelector<T>(selector ?? "*");
  if (!element) throw new Error(`There is no ${selector} in the markup`);
  return element;
};

/** Waits until a component shows its last changes. */
export const rendered = async (element: Element): Promise<void> => {
  await (element as Element & { updateComplete?: Promise<unknown> }).updateComplete;
};

/** An element inside a component. */
export const inside = <T extends Element = HTMLElement>(host: Element, selector: string): T => {
  const found = host.shadowRoot?.querySelector<T>(selector);
  if (!found) throw new Error(`There is no ${selector} in ${host.localName}`);
  return found;
};

/** The entries that a form would send. */
export const entries = (form: HTMLFormElement): [string, FormDataEntryValue][] => [
  ...new FormData(form).entries(),
];
