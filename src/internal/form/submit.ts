/** Submits a form as the browser does when Enter is pressed in a field. */

const isSubmit = (element: Element): element is HTMLElement =>
  (element as Element & { readonly type?: unknown }).type === "submit";

/** Clicks the first submit button. A disabled one prevents it, as in the browser. */
export const submitImplicitly = (form: HTMLFormElement): void => {
  const button = [...form.elements].find((element) => isSubmit(element));
  if (!button) form.requestSubmit();
  else if (!button.matches(":disabled")) (button as HTMLElement).click();
};
