/** The same app in every framework: values, events, lists, forms and dialogs have to work the same. */
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { join } from "node:path";

import { chromium, firefox, webkit } from "playwright";
import type { Browser, Page } from "playwright";
import { afterAll, beforeAll, describe, it } from "vitest";

import { serve } from "../../scripts/serve.ts";

const DEMOS = ["react", "angular", "vue", "svelte"] as const;
/** The frameworks that also show a select of another library in our dialog. */
const WITH_OTHER_SELECT: readonly string[] = ["react", "angular"];

const textOf = async (page: Page, id: string): Promise<string> =>
  (await page.locator(`#${id}`).textContent())?.trim() ?? "";
const dataOf = async (page: Page): Promise<unknown> =>
  JSON.parse(await textOf(page, "state")) as unknown;
const press = (page: Page, name: string): Promise<void> =>
  page.getByRole("button", { name, exact: true }).click();
const choose = async (page: Page, label: string, option: string): Promise<void> => {
  await page.getByRole("combobox", { name: label }).click();
  await page.locator("cuttle-option:visible").getByText(option, { exact: true }).click();
};

let server: Server;
beforeAll(async () => {
  server = await serve(join(import.meta.dirname, "../.."), 0);
});
afterAll(() => server.close());

describe.each([
  ["chromium", chromium],
  ["firefox", firefox],
  ["webkit", webkit],
] as const)("demos in %s", (_, type) => {
  let browser: Browser;
  beforeAll(async () => {
    browser = await type.launch();
  });
  afterAll(() => browser.close());

  describe.concurrent.each(DEMOS)("%s", (demo) => {
    const open = async (): Promise<{ page: Page; errors: string[] }> => {
      const page = await browser.newPage({ viewport: { width: 900, height: 800 } });
      page.setDefaultTimeout(8000);
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("console", (message) => {
        if (message.type() === "error") errors.push(message.text());
      });
      const { port } = server.address() as AddressInfo;
      await page.goto(`http://127.0.0.1:${port}/demo/${demo}/dist/index.html`);
      return { page, errors };
    };

    it("gets what the reader enters, and sends it with the form", async ({ expect }) => {
      const { page, errors } = await open();
      await page.getByRole("textbox", { name: "Name" }).fill("Grace");
      await choose(page, "Kind", "Work");
      await page.getByRole("checkbox", { name: "I agree" }).click();
      const entered = { name: "Grace", kind: "work", agree: true };
      await expect.poll(() => dataOf(page)).toEqual(entered);
      await press(page, "Send");
      await expect
        .poll(() => textOf(page, "sent"))
        .toBe('[["name","Grace"],["kind","work"],["agree","on"]]');
      expect(errors).toEqual([]);
      await page.close();
    });

    it("shows what the app sets, and does not send an empty required field", async ({ expect }) => {
      const { page } = await open();
      await press(page, "Send");
      expect(await textOf(page, "sent")).toBe("");
      if (demo === "angular") expect(await textOf(page, "valid")).toBe("false");
      await press(page, "Fill in");
      const name = page.getByRole("textbox", { name: "Name" });
      await expect.poll(() => name.inputValue()).toBe("Ada");
      expect(await page.getByRole("combobox", { name: "Kind" }).textContent()).toContain("Home");
      expect(await page.getByRole("checkbox", { name: "I agree" }).isChecked()).toBe(true);
      if (demo === "angular") await expect.poll(() => textOf(page, "valid")).toBe("true");
      await page.close();
    });

    it("opens a dialog, and hears that it closes", async ({ expect }) => {
      const { page } = await open();
      await press(page, "Open");
      await page.getByRole("dialog", { name: "A dialog" }).waitFor();
      expect(await textOf(page, "open")).toBe("true");
      await page.keyboard.press("Escape");
      await expect.poll(() => textOf(page, "open")).toBe("false");
      await expect.poll(() => page.getByRole("dialog").count()).toBe(0);
      // The app and the dialog still agree, so that it opens again.
      await press(page, "Open");
      await page.getByRole("dialog", { name: "A dialog" }).waitFor();
      await page.close();
    });

    it("changes to another theme", async ({ expect }) => {
      const { page } = await open();
      const radius = (): Promise<string> =>
        page
          .locator("cuttle-button")
          .first()
          .evaluate(
            (button) =>
              getComputedStyle(button.shadowRoot?.querySelector("button") as Element).borderRadius,
          );
      expect(await radius()).toBe("4px");
      await choose(page, "Theme", "material-3");
      await expect.poll(radius).toBe("99px");
      await page.close();
    });

    it.runIf(WITH_OTHER_SELECT.includes(demo))(
      "can use the select of another library in a dialog",
      async ({ expect }) => {
        const { page } = await open();
        await press(page, "Open");
        const dialog = page.locator("cuttle-dialog");
        await dialog.getByRole("combobox").click();
        await page.getByRole("option", { name: "Two" }).click();
        await expect.poll(() => dialog.getByRole("combobox").textContent()).toContain("Two");
        expect(await textOf(page, "open")).toBe("true");
        await page.close();
      },
    );
  });
});
