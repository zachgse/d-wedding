import { expect, test } from "@playwright/test";
import { loginAdmin, newPage, signUp, uniqueName, uploadPhotos } from "./helpers";

test("admin picks 2, locks and reveals while /winners follows", async ({ browser }) => {
  const guestA = await newPage(browser);
  const nameA = "Uma Winner";
  await signUp(guestA, nameA, uniqueName("uma"));
  await uploadPhotos(guestA, [30, 120]);

  const admin = await newPage(browser);
  const screen = await newPage(browser, 1280, 720);
  await screen.goto("/winners");
  await expect(screen.getByText("Waiting for the reveal")).toBeVisible();

  await loginAdmin(admin);
  await admin.goto("/admin/gallery");
  const tiles = admin.getByRole("button", { name: "Open photo" });
  await expect(tiles.first()).toBeVisible();
  for (let i = 0; i < 2; i++) {
    await tiles.nth(i).click();
    await admin.getByRole("button", { name: "Pick as winner" }).click();
    await expect(admin.getByText(`${i + 1} / 10 picked`)).toBeVisible();
    await admin.keyboard.press("Escape");
  }

  await admin.goto("/admin/winners");
  await admin.getByRole("button", { name: "Lock winners" }).click();
  await admin
    .getByRole("alertdialog")
    .getByRole("button", { name: "Lock winners" })
    .click();
  await expect(admin.getByText("0 of 2 revealed")).toBeVisible();

  await admin.getByRole("button", { name: "Reveal next: 2nd place" }).click();
  await expect(screen.getByText("2nd place", { exact: false }).first()).toBeAttached();
  await expect(screen.getByText(nameA, { exact: true })).toBeVisible({ timeout: 10_000 });

  await admin.getByRole("button", { name: "Reveal next: 1st place" }).click();
  await expect(screen.getByRole("list", { name: "Winners" })).toBeVisible({
    timeout: 10_000,
  });
  await expect(
    screen.getByRole("list", { name: "Winners" }).getByRole("listitem"),
  ).toHaveCount(2);
  await expect(admin.getByText("Every winner has been revealed.")).toBeVisible();
});
