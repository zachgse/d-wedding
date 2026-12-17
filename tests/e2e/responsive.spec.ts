import { expect, test } from "@playwright/test";
import { loginAdmin, newPage, settle, signUp, uniqueName, uploadPhotos } from "./helpers";

const WIDTHS = [360, 768, 1280];

for (const width of WIDTHS) {
  test(`no horizontal overflow at ${width}px`, async ({ browser }) => {
    const guest = await newPage(browser, width, 800);
    await signUp(guest, "Resp Guest", uniqueName("resp"));
    await uploadPhotos(guest, [90]);
    const admin = await newPage(browser, width, 800);
    await loginAdmin(admin);

    const checks: [typeof guest, string][] = [
      [guest, "/"],
      [guest, "/drive"],
      [guest, "/feed"],
      [admin, "/admin"],
      [admin, "/admin/gallery"],
      [admin, "/admin/winners"],
      [admin, "/admin/guests"],
      [admin, "/admin/settings"],
    ];
    for (const [page, path] of checks) {
      await page.goto(path);
      await settle(page);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow, `${path} at ${width}px`).toBeLessThanOrEqual(0);
      await page.screenshot({
        path: `test-results/responsive-${width}-${path.replace(/\W+/g, "_") || "home"}.png`,
      });
    }
  });
}
