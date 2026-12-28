/** Waits for the animations of a theme, so that something can leave before it is hidden. */

/** Resolves when everything that moves in an element has stopped. Endless animations do not count. */
export const animationsEnded = async (element: Element): Promise<void> => {
  const running = element
    .getAnimations({ subtree: true })
    .map((animation) => ({ animation, end: Number(animation.effect?.getComputedTiming().endTime) }))
    .filter(({ end }) => Number.isFinite(end));
  if (running.length === 0) return;
  // Not every browser always says that an animation has finished, so this does not wait forever.
  const limit = Math.max(...running.map(({ end }) => end)) + 50;
  await Promise.race([
    Promise.all(running.map(({ animation }) => animation.finished.catch(() => undefined))),
    new Promise((resolve) => setTimeout(resolve, limit)),
  ]);
};
