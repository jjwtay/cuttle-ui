import { mount } from "svelte";

import "../../shared.css";
import App from "./App.svelte";

mount(App, { target: document.querySelector("#app")! });
