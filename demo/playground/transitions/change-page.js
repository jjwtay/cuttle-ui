/** Changes the page with a motion. `change` puts the next page in the place of this one. */
export async function changePage(change, { motion = "slide", way = "forward" } = {}) {
  const isCalm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!document.startViewTransition || isCalm) {
    await change();
    return;
  }
  const { dataset } = document.documentElement;
  dataset.motion = motion;
  dataset.way = way;
  try {
    await document.startViewTransition(change).finished;
  } finally {
    delete dataset.motion;
    delete dataset.way;
  }
}
