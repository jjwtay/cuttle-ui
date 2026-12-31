# From Page to Page

On a phone, the next page of an app comes from the side. Every current browser can do this now, with a few lines of CSS, so Cuttle has no component for it. This page has the lines to copy.

[Try the three motions](https://jjwtay.github.io/cuttle-ui/demo/playground/transitions/index.html): switch between Slide, Grow and Fade at the top, and open a trip.

| Motion | What it does                                            | Good for                             |
| ------ | ------------------------------------------------------- | ------------------------------------ |
| Slide  | The next page comes from the side, over the one before  | Going deeper on a phone, and back    |
| Grow   | A picture goes to its place on the next page            | From a list of pictures to one of it |
| Fade   | One page becomes the other. This is what a browser does | Tabs, and wide screens               |

A motion says where the reader goes. When it does not say anything, leave it out. On a wide screen, a whole page that slides is much movement: use Fade there.

## What starts it

The browser takes a picture of the page, your code changes the page, and the browser moves from one to the other. This function does it, and says to the CSS which motion it is:

```js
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
```

```js
await changePage(() => showTrip(trip));
await changePage(() => showList(), { way: "back" });
```

- **An older browser, and a reader who asked for less motion,** get the next page at once.
- **`change` may be `async`.** The browser waits for it, for a few seconds. Load what the page needs before, so that nobody waits in front of a still picture.
- **Afterwards, set the focus,** as after every change of a page: to the heading or the back button of the new one, and on the way back to what was pressed. Scroll in `change`, and not after it.

## The bars stay

What has a name of its own does not move with the page. So give one to the bars:

```css
cuttle-app-bar {
  view-transition-name: app-bar;
}
cuttle-tab-bar {
  view-transition-name: tab-bar;
}
:root {
  --page-motion: 340ms cubic-bezier(0.25, 0.9, 0.3, 1);
  --page-side: 1;
}
/* Where a language starts at the right, the next page comes from the left. */
:root:dir(rtl) {
  --page-side: -1;
}
/* The reader can go on while it moves. */
::view-transition {
  pointer-events: none;
}
::view-transition-group(*),
::view-transition-old(*),
::view-transition-new(*) {
  animation-duration: 340ms;
  animation-timing-function: cubic-bezier(0.25, 0.9, 0.3, 1);
}
/* The old one stays under the new one, so that the page never shows through a bar or a picture. */
::view-transition-old(app-bar),
::view-transition-old(tab-bar),
::view-transition-old(picture) {
  animation: none;
}
::view-transition-new(app-bar),
::view-transition-new(tab-bar),
::view-transition-new(picture) {
  animation: appear var(--page-motion);
  mix-blend-mode: normal;
}
@keyframes appear {
  from {
    opacity: 0;
  }
}
```

A name can only be there once in a page. With two that are the same, the browser does nothing.

## Slide

```css
:root[data-motion="slide"]::view-transition-old(root),
:root[data-motion="slide"]::view-transition-new(root) {
  mix-blend-mode: normal;
}
:root[data-motion="slide"][data-way="forward"]::view-transition-new(root) {
  animation: page-from-end var(--page-motion);
}
:root[data-motion="slide"][data-way="forward"]::view-transition-old(root) {
  animation: page-to-start var(--page-motion);
}
:root[data-motion="slide"][data-way="back"]::view-transition-new(root) {
  animation: page-from-start var(--page-motion);
}
:root[data-motion="slide"][data-way="back"]::view-transition-old(root) {
  z-index: 1;
  animation: page-to-end var(--page-motion);
}
@keyframes page-from-end {
  from {
    translate: calc(100% * var(--page-side)) 0;
  }
}
@keyframes page-to-end {
  to {
    translate: calc(100% * var(--page-side)) 0;
  }
}
@keyframes page-from-start {
  from {
    translate: calc(-30% * var(--page-side)) 0;
  }
}
@keyframes page-to-start {
  to {
    translate: calc(-30% * var(--page-side)) 0;
  }
}
```

## Grow

Give the same name to the picture on both pages: to the old one before `changePage()`, and to the new one in `change`. The browser does the rest.

```css
::view-transition-group(picture) {
  overflow: clip;
  border-radius: 12px;
}
::view-transition-old(picture),
::view-transition-new(picture) {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
```

```js
const small = trip.querySelector("img");
small.style.viewTransitionName = "picture";

await changePage(
  () => {
    showTrip(trip);
    document.querySelector(".large").style.viewTransitionName = "picture";
  },
  { motion: "grow" },
);
document.querySelector(".large").style.viewTransitionName = "";
```

## Fade

There is nothing to write: it is what the browser does when no CSS says otherwise. Call `changePage(change, { motion: "fade" })`.

## With pages that load

Without an app that changes the page itself, a link loads the next one. Then no JavaScript is needed: put this in the CSS of both pages. They have to be on the same site.

```css
@view-transition {
  navigation: auto;
}
@media (prefers-reduced-motion: reduce) {
  @view-transition {
    navigation: none;
  }
}
```

They fade then, and what has the same `view-transition-name` on both pages goes to its new place, so Grow works too. Chrome, Edge and Safari do this, and newer versions of Firefox [do a part of it](https://caniuse.com/cross-document-view-transitions). A browser that cannot do it shows the next page at once.

## In your framework

The CSS stays the same. The router starts the motion, so set `data-motion` and `data-way` on `<html>` before it goes to the next page.

- **Angular:** [`provideRouter(routes, withViewTransitions())`](https://angular.dev/api/router/withViewTransitions). Its `onViewTransitionCreated` is the place to set them.
- **SvelteKit:** [`onNavigate`](https://svelte.dev/blog/view-transitions) in the layout.
- **React Router:** [its guide](https://reactrouter.com/how-to/view-transitions) says how, for the version of React that you have.
- **Vue:** change the page in `changePage(async () => { …; await nextTick(); })`.

## See also

A panel that slides over a page is a [drawer](https://jjwtay.github.io/cuttle-ui/demo/playground/index.html?component=drawer) or a [bottom sheet](https://jjwtay.github.io/cuttle-ui/demo/playground/index.html?component=sheet). Pictures beside each other are a [carousel](https://jjwtay.github.io/cuttle-ui/demo/playground/index.html?component=carousel).
