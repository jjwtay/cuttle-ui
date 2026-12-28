/** Registers a tag, unless another copy of the library already did. */
export const register = (tag: string, component: CustomElementConstructor): void => {
  if (!customElements.get(tag)) customElements.define(tag, component);
};
