/** Keeps the last result of a function, for what is drawn again in every frame. */

type Options = Readonly<Record<string, unknown>> | readonly unknown[];

const isSame = (one: Options, other: Options): boolean => {
  if (one === other) return true;
  if (Array.isArray(one) || Array.isArray(other)) return false;
  const [first, second] = [Object.entries(one), Object.entries(other)];
  return (
    first.length === second.length &&
    first.every(([key, value]) => Object.is(value, (other as Record<string, unknown>)[key]))
  );
};

/** Only runs `make` when it gets another list, or an object with something else in it. */
export const latest = <Given extends object, Made>(
  make: (given: Given) => Made,
): ((given: Given) => Made) => {
  let last: { readonly given: Given; readonly made: Made } | undefined;
  return (given) => {
    if (!last || !isSame(last.given as Options, given as Options))
      last = { given, made: make(given) };
    return last.made;
  };
};
