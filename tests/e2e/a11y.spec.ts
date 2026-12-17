import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { loginAdmin, newPage, settle, signUp, uniqueName, uploadPhotos } from "./helpers";

async function scan(page: Page, path: string) {
  await page.goto(path);
  await settle(page);
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  const summary = results.violations.map(
    (v) => `${v.id} (${v.nodes.length}): ${v.nodes[0]?.target.join(" ")}`,
  );
  expect(summary, `${path}\n${summary.join("\n")}`).toEqual([]);
}

test("public pages have no axe violations", async ({ browser }) => {
  const page = await newPage(browser);
  for (const path of ["/", "/login", "/signup", "/admin/login", "/winners"])
    await scan(page, path);
});

test("guest pages have no axe violations", async ({ browser }) => {
  const page = await newPage(browser);
  await signUp(page, "Axe Guest", uniqueName("axe"));
  await uploadPhotos(page, [60]);
  await scan(page, "/drive");
  await scan(page, "/feed");
});

test("admin pages have no axe violations", async ({ browser }) => {
  const page = await newPage(browser, 1280, 800);
  await loginAdmin(page);
  for (const path of [
    "/admin",
    "/admin/gallery",
    "/admin/winners",
    "/admin/guests",
    "/admin/settings",
  ])
    await scan(page, path);
});
