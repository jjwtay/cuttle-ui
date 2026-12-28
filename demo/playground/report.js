/** The address of a new issue on GitHub, with the fields about what is shown filled in. */
import { addressOf } from "./address.js";

const FORM = "https://github.com/jjwtay/cuttle-ui/issues/new";
/** Always the public playground, because nobody else can open one on your own computer. */
const PLAYGROUND = "https://jjwtay.github.io/cuttle-ui/demo/playground/index.html";

/** `component` and `theme` are the names that the reader sees. The rest is from the address. */
export const reportAddress = ({ component, theme, state, browser }) =>
  `${FORM}?${new URLSearchParams({
    template: "problem.yml",
    title: `${component}: `,
    component,
    theme: `${theme}, ${state.color}`,
    browser,
    link: PLAYGROUND + addressOf(state),
  })}`;
